-- =====================================================
-- STARBOOKS Map — latitude / longitude columns
-- Run this entire script in Supabase SQL Editor (copy all)
-- Free map uses OpenStreetMap tiles + Nominatim geocoding (no API key)
-- =====================================================

-- 1) Coordinates per deployed unit (exact site pin when filled)
ALTER TABLE starbooks_units
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS geocoded_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS geocode_source VARCHAR(50);

-- 2) Optional: constrain valid WGS84 ranges (NULL allowed)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'starbooks_units_latitude_range'
  ) THEN
    ALTER TABLE starbooks_units
      ADD CONSTRAINT starbooks_units_latitude_range
      CHECK (latitude IS NULL OR (latitude >= -90 AND latitude <= 90));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'starbooks_units_longitude_range'
  ) THEN
    ALTER TABLE starbooks_units
      ADD CONSTRAINT starbooks_units_longitude_range
      CHECK (longitude IS NULL OR (longitude >= -180 AND longitude <= 180));
  END IF;
END $$;

-- 3) Index for map queries
CREATE INDEX IF NOT EXISTS idx_starbooks_units_map_coords
  ON starbooks_units (latitude, longitude)
  WHERE latitude IS NOT NULL AND longitude IS NOT NULL AND (is_archived IS NULL OR is_archived = false);

-- 4) Column documentation
COMMENT ON COLUMN starbooks_units.latitude IS 'WGS84 latitude for STARBOOKS deployment map pin';
COMMENT ON COLUMN starbooks_units.longitude IS 'WGS84 longitude for STARBOOKS deployment map pin';
COMMENT ON COLUMN starbooks_units.geocoded_at IS 'When coordinates were last saved (manual or geocoded)';
COMMENT ON COLUMN starbooks_units.geocode_source IS 'manual | nominatim | import';

-- 5) Verify columns
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'starbooks_units'
  AND column_name IN ('latitude', 'longitude', 'geocoded_at', 'geocode_source')
ORDER BY column_name;

-- =====================================================
-- OPTIONAL: seed approximate coords from municipality name
-- (Run only after columns exist; uses simple province centers if no match)
-- Safe to skip — the app geocodes via Nominatim when lat/lng is empty.
-- =====================================================
