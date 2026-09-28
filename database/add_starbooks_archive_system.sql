-- Add Archive System to STARBOOKS Units
-- This allows soft-delete functionality where deleted units are moved to archive instead of being permanently removed

-- Step 1: Add archive columns to starbooks_units table
DO $$
BEGIN
    -- Add is_archived column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'starbooks_units' 
        AND column_name = 'is_archived'
    ) THEN
        ALTER TABLE starbooks_units 
        ADD COLUMN is_archived BOOLEAN DEFAULT FALSE;
        
        RAISE NOTICE 'Added is_archived column to starbooks_units';
    END IF;
    
    -- Add archived_at column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'starbooks_units' 
        AND column_name = 'archived_at'
    ) THEN
        ALTER TABLE starbooks_units 
        ADD COLUMN archived_at TIMESTAMPTZ;
        
        RAISE NOTICE 'Added archived_at column to starbooks_units';
    END IF;
    
    -- Add archived_by column if it doesn't exist (optional - tracks who archived it)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'starbooks_units' 
        AND column_name = 'archived_by'
    ) THEN
        ALTER TABLE starbooks_units 
        ADD COLUMN archived_by VARCHAR(255);
        
        RAISE NOTICE 'Added archived_by column to starbooks_units';
    END IF;
    
    -- Add archive_reason column if it doesn't exist (optional - reason for archiving)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'starbooks_units' 
        AND column_name = 'archive_reason'
    ) THEN
        ALTER TABLE starbooks_units 
        ADD COLUMN archive_reason TEXT;
        
        RAISE NOTICE 'Added archive_reason column to starbooks_units';
    END IF;
END $$;

-- Step 2: Create indexes for better performance on archive queries
CREATE INDEX IF NOT EXISTS idx_starbooks_units_is_archived 
ON starbooks_units(is_archived);

CREATE INDEX IF NOT EXISTS idx_starbooks_units_archived_at 
ON starbooks_units(archived_at DESC);

CREATE INDEX IF NOT EXISTS idx_starbooks_units_active 
ON starbooks_units(is_archived, status) 
WHERE is_archived = FALSE;

-- Step 3: Create a view for active (non-archived) units
CREATE OR REPLACE VIEW starbooks_active_units AS
SELECT * FROM starbooks_units
WHERE is_archived = FALSE OR is_archived IS NULL;

-- Step 4: Create a view for archived units
CREATE OR REPLACE VIEW starbooks_archived_units AS
SELECT * FROM starbooks_units
WHERE is_archived = TRUE;

-- Step 5: Drop old UUID-only function signatures (if present)
DROP FUNCTION IF EXISTS archive_starbooks_unit(UUID, VARCHAR, TEXT);
DROP FUNCTION IF EXISTS archive_starbooks_unit(UUID, VARCHAR);
DROP FUNCTION IF EXISTS archive_starbooks_unit(UUID);
DROP FUNCTION IF EXISTS restore_starbooks_unit(UUID);
DROP FUNCTION IF EXISTS permanently_delete_starbooks_unit(UUID);

-- Step 6: Archive functions (TEXT id — works for UUID and BIGINT unit ids)
CREATE OR REPLACE FUNCTION archive_starbooks_unit(
    p_unit_id TEXT,
    p_archived_by VARCHAR(255) DEFAULT NULL,
    p_reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_unit_id_type TEXT;
BEGIN
    SELECT data_type INTO v_unit_id_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'starbooks_units'
      AND column_name = 'id';

    IF v_unit_id_type = 'uuid' THEN
        UPDATE starbooks_units
        SET
            is_archived = TRUE,
            archived_at = NOW(),
            archived_by = p_archived_by,
            archive_reason = p_reason,
            status = 'Inactive'
        WHERE id = p_unit_id::uuid
          AND (is_archived = FALSE OR is_archived IS NULL);
    ELSE
        UPDATE starbooks_units
        SET
            is_archived = TRUE,
            archived_at = NOW(),
            archived_by = p_archived_by,
            archive_reason = p_reason,
            status = 'Inactive'
        WHERE id = p_unit_id::bigint
          AND (is_archived = FALSE OR is_archived IS NULL);
    END IF;

    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION restore_starbooks_unit(p_unit_id TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    v_previous_status VARCHAR(50);
    v_unit_id_type TEXT;
BEGIN
    SELECT data_type INTO v_unit_id_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'starbooks_units'
      AND column_name = 'id';

    IF v_unit_id_type = 'uuid' THEN
        SELECT status INTO v_previous_status
        FROM starbooks_units
        WHERE id = p_unit_id::uuid;

        UPDATE starbooks_units
        SET
            is_archived = FALSE,
            archived_at = NULL,
            archived_by = NULL,
            archive_reason = NULL,
            status = CASE
                WHEN v_previous_status = 'Inactive' THEN 'Active'
                ELSE v_previous_status
            END
        WHERE id = p_unit_id::uuid
          AND is_archived = TRUE;
    ELSE
        SELECT status INTO v_previous_status
        FROM starbooks_units
        WHERE id = p_unit_id::bigint;

        UPDATE starbooks_units
        SET
            is_archived = FALSE,
            archived_at = NULL,
            archived_by = NULL,
            archive_reason = NULL,
            status = CASE
                WHEN v_previous_status = 'Inactive' THEN 'Active'
                ELSE v_previous_status
            END
        WHERE id = p_unit_id::bigint
          AND is_archived = TRUE;
    END IF;

    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION permanently_delete_starbooks_unit(p_unit_id TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    v_unit_id_type TEXT;
BEGIN
    SELECT data_type INTO v_unit_id_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'starbooks_units'
      AND column_name = 'id';

    IF v_unit_id_type = 'uuid' THEN
        DELETE FROM starbooks_units
        WHERE id = p_unit_id::uuid
          AND is_archived = TRUE;
    ELSE
        DELETE FROM starbooks_units
        WHERE id = p_unit_id::bigint
          AND is_archived = TRUE;
    END IF;

    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Step 8: Create function to get archive statistics
CREATE OR REPLACE FUNCTION get_starbooks_archive_stats()
RETURNS TABLE (
    total_units BIGINT,
    active_units BIGINT,
    archived_units BIGINT,
    archived_this_month BIGINT,
    archived_this_year BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::BIGINT as total_units,
        COUNT(*) FILTER (WHERE is_archived = FALSE OR is_archived IS NULL)::BIGINT as active_units,
        COUNT(*) FILTER (WHERE is_archived = TRUE)::BIGINT as archived_units,
        COUNT(*) FILTER (WHERE is_archived = TRUE AND archived_at >= DATE_TRUNC('month', NOW()))::BIGINT as archived_this_month,
        COUNT(*) FILTER (WHERE is_archived = TRUE AND archived_at >= DATE_TRUNC('year', NOW()))::BIGINT as archived_this_year
    FROM starbooks_units;
END;
$$ LANGUAGE plpgsql;

-- Step 9: Update RLS policies to include archived units
DROP POLICY IF EXISTS "Allow authenticated read access" ON starbooks_units;
DROP POLICY IF EXISTS "Allow authenticated write access" ON starbooks_units;
DROP POLICY IF EXISTS "Allow authenticated users to view all STARBOOKS units" ON starbooks_units;
DROP POLICY IF EXISTS "Allow authenticated users to modify STARBOOKS units" ON starbooks_units;

-- Create new policies that work with archived units
CREATE POLICY "Allow authenticated users to view all STARBOOKS units" 
ON starbooks_units FOR SELECT 
TO authenticated 
USING (true);  -- Can see both active and archived

CREATE POLICY "Allow authenticated users to modify STARBOOKS units" 
ON starbooks_units FOR ALL 
TO authenticated 
USING (true);  -- Can modify both active and archived

-- Step 10: Add comments for documentation
COMMENT ON COLUMN starbooks_units.is_archived IS 
    'Indicates whether this STARBOOKS unit has been archived (soft-deleted)';

COMMENT ON COLUMN starbooks_units.archived_at IS 
    'Timestamp when the unit was archived';

COMMENT ON COLUMN starbooks_units.archived_by IS 
    'User who archived this unit';

COMMENT ON COLUMN starbooks_units.archive_reason IS 
    'Reason for archiving this unit';

COMMENT ON FUNCTION archive_starbooks_unit IS 
    'Soft-delete a STARBOOKS unit by moving it to archive';

COMMENT ON FUNCTION restore_starbooks_unit IS 
    'Restore an archived STARBOOKS unit back to active status';

COMMENT ON FUNCTION permanently_delete_starbooks_unit IS 
    'Permanently delete an archived STARBOOKS unit (cannot be undone)';

-- Step 11: Verification queries
SELECT 
    'Archive System Setup' as check_type,
    'Columns Added' as status,
    COUNT(*) as column_count
FROM information_schema.columns
WHERE table_name = 'starbooks_units'
AND column_name IN ('is_archived', 'archived_at', 'archived_by', 'archive_reason');

SELECT 
    'Archive Statistics' as check_type,
    * 
FROM get_starbooks_archive_stats();

-- Show sample of units with archive status
SELECT 
    'Sample Units' as check_type,
    id,
    unit_code,
    location,
    status,
    is_archived,
    archived_at
FROM starbooks_units
LIMIT 5;

-- Done (SELECT shows in SQL Editor results; RAISE NOTICE must be inside DO/function)
SELECT
  'STARBOOKS ARCHIVE SYSTEM SETUP COMPLETE' AS status,
  'archive_starbooks_unit | restore_starbooks_unit | permanently_delete_starbooks_unit | get_starbooks_archive_stats' AS functions_ready;
