-- RMG Template import: allow Type/Status values from Excel
-- Copy ALL of this into Supabase → SQL Editor → Run

-- Remove old / mistyped constraints (fixes typos like check_statuss or CHFCK)
ALTER TABLE associates DROP CONSTRAINT IF EXISTS check_status;
ALTER TABLE associates DROP CONSTRAINT IF EXISTS check_statuss;

ALTER TABLE associates
ADD CONSTRAINT check_status
CHECK (
  status IN (
    'Available',
    'Allocated',
    'Proposed',
    'Inactive',
    'RIF Initiated',
    'RIF',
    'On Leave',
    'Shadow'
  )
);

-- Verify (should list the new allowed values)
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'associates'::regclass
  AND conname LIKE 'check_status%';
