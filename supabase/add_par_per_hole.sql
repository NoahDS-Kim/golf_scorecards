-- Run this in Supabase SQL Editor to add par_per_hole support
ALTER TABLE rounds ADD COLUMN IF NOT EXISTS par_per_hole INTEGER[];
