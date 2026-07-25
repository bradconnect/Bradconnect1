/*
# Add BradConnect fields to buyer_requests

1. Purpose
   Transform the buyer_requests table from a construction/renovation demo
   into a BradConnect table that stores buyer object searches for braderies,
   brocantes and vide-greniers.

2. New Columns on `buyer_requests`
   - `object_name` (text) — the object the buyer is searching for
   - `photo_url` (text) — optional URL to a photo of the desired object
   - `city` (text) — the city where the buyer will attend the braderie
   - `event_date` (date) — the date of the braderie event

   All four are nullable so existing rows (if any) remain valid.

3. Security
   No policy changes — existing RLS policies on buyer_requests remain in place
   (authenticated sellers can SELECT all, UPDATE ones they've claimed).

4. Notes
   - We do NOT drop the old construction columns (project_type, budget, message,
     buyer_phone) to preserve any existing data, per data-safety rules.
   - The frontend will simply stop reading/writing the old columns.
*/

ALTER TABLE buyer_requests
  ADD COLUMN IF NOT EXISTS object_name text DEFAULT '',
  ADD COLUMN IF NOT EXISTS photo_url text DEFAULT '',
  ADD COLUMN IF NOT EXISTS city text DEFAULT '',
  ADD COLUMN IF NOT EXISTS event_date date;

-- Backfill object_name from project_type for any existing rows so they still display
UPDATE buyer_requests
SET object_name = project_type
WHERE object_name = '' AND project_type IS NOT NULL AND project_type <> '';
