-- Add grade + LWD columns for RMG Template alignment
-- Run in Supabase → SQL Editor

ALTER TABLE associates
ADD COLUMN IF NOT EXISTS grade text;

ALTER TABLE associates
ADD COLUMN IF NOT EXISTS lwd_date date;

COMMENT ON COLUMN associates.grade IS 'Associate grade from RMG template (e.g. L3B, L7)';
COMMENT ON COLUMN associates.lwd_date IS 'Last Working Day — applicable only for RIF / RIF Initiated';
COMMENT ON COLUMN associates.bench_start_date IS 'Mandatory bench start date used for aging (30+ days)';
