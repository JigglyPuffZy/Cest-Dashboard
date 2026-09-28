-- =====================================================
-- STARBOOKS Documentation + Storage Bucket (FULL SETUP)
-- Run this ENTIRE script in Supabase SQL Editor
-- Fixes: relation "starbooks_images" does not exist
-- =====================================================

-- 0) Helper: updated_at trigger (safe if already exists)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1) Extra columns on starbooks_units (documentation)
ALTER TABLE starbooks_units
  ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'Installation',
  ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS primary_image_url TEXT,
  ADD COLUMN IF NOT EXISTS documentation_notes TEXT;

-- 2) Create starbooks_images table (matches starbooks_units.id type: UUID or BIGINT)
DO $$
DECLARE
  unit_id_type TEXT;
BEGIN
  SELECT data_type INTO unit_id_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'starbooks_units'
    AND column_name = 'id';

  IF unit_id_type IS NULL THEN
    RAISE EXCEPTION 'Table starbooks_units not found. Set up STARBOOKS units first.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'starbooks_images'
  ) THEN
    IF unit_id_type = 'uuid' THEN
      EXECUTE $sql$
        CREATE TABLE starbooks_images (
          id BIGSERIAL PRIMARY KEY,
          unit_id UUID NOT NULL REFERENCES starbooks_units(id) ON DELETE CASCADE,
          image_url TEXT NOT NULL,
          storage_path TEXT,
          caption TEXT,
          category VARCHAR(50) DEFAULT 'General',
          is_primary BOOLEAN DEFAULT false,
          uploaded_at TIMESTAMPTZ DEFAULT NOW(),
          uploaded_by VARCHAR(255),
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      $sql$;
    ELSE
      EXECUTE $sql$
        CREATE TABLE starbooks_images (
          id BIGSERIAL PRIMARY KEY,
          unit_id BIGINT NOT NULL REFERENCES starbooks_units(id) ON DELETE CASCADE,
          image_url TEXT NOT NULL,
          storage_path TEXT,
          caption TEXT,
          category VARCHAR(50) DEFAULT 'General',
          is_primary BOOLEAN DEFAULT false,
          uploaded_at TIMESTAMPTZ DEFAULT NOW(),
          uploaded_by VARCHAR(255),
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      $sql$;
    END IF;
    RAISE NOTICE 'Created table starbooks_images (unit_id type: %)', unit_id_type;
  ELSE
    RAISE NOTICE 'Table starbooks_images already exists';
  END IF;
END $$;

-- 2b) storage_path column if table existed without it
ALTER TABLE starbooks_images
  ADD COLUMN IF NOT EXISTS storage_path TEXT;

COMMENT ON COLUMN starbooks_images.storage_path IS 'Path in bucket starbooks-images, e.g. {unit_id}/{filename}';

-- 3) Indexes
CREATE INDEX IF NOT EXISTS idx_starbooks_images_unit_id ON starbooks_images(unit_id);
CREATE INDEX IF NOT EXISTS idx_starbooks_images_primary ON starbooks_images(unit_id, is_primary);
CREATE INDEX IF NOT EXISTS idx_starbooks_units_category ON starbooks_units(category);

-- 4) Primary image sync trigger
CREATE OR REPLACE FUNCTION update_unit_primary_image()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_primary = true THEN
    UPDATE starbooks_images
    SET is_primary = false
    WHERE unit_id = NEW.unit_id AND id != NEW.id;

    UPDATE starbooks_units
    SET primary_image_url = NEW.image_url
    WHERE id = NEW.unit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_unit_primary_image ON starbooks_images;
CREATE TRIGGER trigger_update_unit_primary_image
  AFTER INSERT OR UPDATE OF is_primary ON starbooks_images
  FOR EACH ROW
  EXECUTE FUNCTION update_unit_primary_image();

DROP TRIGGER IF EXISTS update_starbooks_images_updated_at ON starbooks_images;
CREATE TRIGGER update_starbooks_images_updated_at
  BEFORE UPDATE ON starbooks_images
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 5) Documentation view (used by the app)
CREATE OR REPLACE VIEW starbooks_documentation AS
SELECT
  u.id,
  u.unit_code,
  u.location,
  u.municipality,
  u.province,
  u.status,
  u.category,
  u.tags,
  u.installation_date,
  u.primary_image_url,
  u.documentation_notes,
  u.notes,
  u.created_at,
  u.updated_at,
  u.is_archived,
  COALESCE(
    json_agg(
      json_build_object(
        'id', i.id,
        'image_url', i.image_url,
        'caption', i.caption,
        'category', i.category,
        'is_primary', i.is_primary,
        'uploaded_at', i.uploaded_at
      ) ORDER BY i.is_primary DESC, i.uploaded_at DESC
    ) FILTER (WHERE i.id IS NOT NULL),
    '[]'::json
  ) AS images,
  COUNT(i.id) AS image_count
FROM starbooks_units u
LEFT JOIN starbooks_images i ON u.id = i.unit_id
WHERE u.is_archived IS NULL OR u.is_archived = false
GROUP BY u.id, u.unit_code, u.location, u.municipality, u.province,
         u.status, u.category, u.tags, u.installation_date,
         u.primary_image_url, u.documentation_notes, u.notes,
         u.created_at, u.updated_at, u.is_archived;

-- 6) RLS on starbooks_images
ALTER TABLE starbooks_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated read access" ON starbooks_images;
DROP POLICY IF EXISTS "Allow authenticated insert access" ON starbooks_images;
DROP POLICY IF EXISTS "Allow authenticated update access" ON starbooks_images;
DROP POLICY IF EXISTS "Allow authenticated delete access" ON starbooks_images;

CREATE POLICY "Allow authenticated read access"
  ON starbooks_images FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated insert access"
  ON starbooks_images FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated update access"
  ON starbooks_images FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated delete access"
  ON starbooks_images FOR DELETE TO authenticated USING (true);

-- 7) RPC: add image record (TEXT unit id works for UUID and BIGINT)
CREATE OR REPLACE FUNCTION add_starbooks_image(
    p_unit_id TEXT,
    p_image_url TEXT,
    p_caption TEXT DEFAULT NULL,
    p_category VARCHAR(50) DEFAULT 'General',
    p_is_primary BOOLEAN DEFAULT false,
    p_uploaded_by VARCHAR(255) DEFAULT 'System',
    p_storage_path TEXT DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
  v_image_id BIGINT;
  v_unit_id_type TEXT;
BEGIN
  SELECT data_type INTO v_unit_id_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'starbooks_units'
    AND column_name = 'id';

  IF v_unit_id_type = 'uuid' THEN
    INSERT INTO starbooks_images (
      unit_id, image_url, caption, category, is_primary, uploaded_by, storage_path
    ) VALUES (
      p_unit_id::uuid, p_image_url, p_caption, p_category, p_is_primary, p_uploaded_by, p_storage_path
    )
    RETURNING id INTO v_image_id;
  ELSE
    INSERT INTO starbooks_images (
      unit_id, image_url, caption, category, is_primary, uploaded_by, storage_path
    ) VALUES (
      p_unit_id::bigint, p_image_url, p_caption, p_category, p_is_primary, p_uploaded_by, p_storage_path
    )
    RETURNING id INTO v_image_id;
  END IF;

  RETURN v_image_id;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 8) Supabase Storage bucket: starbooks-images
-- =====================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'starbooks-images',
  'starbooks-images',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "starbooks_images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "starbooks_images_authenticated_upload" ON storage.objects;
DROP POLICY IF EXISTS "starbooks_images_authenticated_update" ON storage.objects;
DROP POLICY IF EXISTS "starbooks_images_authenticated_delete" ON storage.objects;

CREATE POLICY "starbooks_images_public_read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'starbooks-images');

CREATE POLICY "starbooks_images_authenticated_upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'starbooks-images');

CREATE POLICY "starbooks_images_authenticated_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'starbooks-images');

CREATE POLICY "starbooks_images_authenticated_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'starbooks-images');

-- 9) Verify
SELECT 'starbooks_images table' AS check_item,
       EXISTS (
         SELECT 1 FROM information_schema.tables
         WHERE table_schema = 'public' AND table_name = 'starbooks_images'
       ) AS ok;

SELECT id, name, public FROM storage.buckets WHERE id = 'starbooks-images';

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'starbooks_images'
ORDER BY ordinal_position;
