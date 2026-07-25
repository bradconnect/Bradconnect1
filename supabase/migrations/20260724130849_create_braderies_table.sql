/*
# Create braderies table

1. Purpose
- Stores braderie, brocante, and vide-grenier events so visitors can search
  upcoming events by city, department, or postal code.

2. New Tables
- `braderies`
  - `id` (uuid, primary key)
  - `name` (text, not null) — event name
  - `event_date` (date, not null) — date of the event
  - `start_time` (time, nullable) — opening hour
  - `end_time` (time, nullable) — closing hour
  - `city` (text, not null) — city name
  - `postal_code` (text, nullable) — postal code
  - `department` (text, nullable) — department name or code
  - `address` (text, nullable) — full street address
  - `description` (text, nullable) — optional details
  - `created_at` (timestamptz, default now())

3. Indexes
- `braderies_event_date_idx` on `event_date` for fast upcoming-event queries.
- `braderies_city_idx` on `city` for search by city.
- `braderies_postal_code_idx` on `postal_code` for search by postal code.
- `braderies_department_idx` on `department` for search by department.

4. Security
- Enable RLS on `braderies`.
- Public read access (anon + authenticated) so all visitors can browse events.
- Authenticated insert/update/delete so event organizers can manage events.
*/

CREATE TABLE IF NOT EXISTS braderies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  event_date date NOT NULL,
  start_time time,
  end_time time,
  city text NOT NULL,
  postal_code text,
  department text,
  address text,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE braderies ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS braderies_event_date_idx ON braderies (event_date);
CREATE INDEX IF NOT EXISTS braderies_city_idx ON braderies (city);
CREATE INDEX IF NOT EXISTS braderies_postal_code_idx ON braderies (postal_code);
CREATE INDEX IF NOT EXISTS braderies_department_idx ON braderies (department);

DROP POLICY IF EXISTS "anon_read_braderies" ON braderies;
CREATE POLICY "anon_read_braderies"
ON braderies FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_braderies" ON braderies;
CREATE POLICY "auth_insert_braderies"
ON braderies FOR INSERT
TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_braderies" ON braderies;
CREATE POLICY "auth_update_braderies"
ON braderies FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_braderies" ON braderies;
CREATE POLICY "auth_delete_braderies"
ON braderies FOR DELETE
TO authenticated USING (true);
