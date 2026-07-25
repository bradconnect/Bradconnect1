/*
# Create searches table (single-tenant, no auth)

1. New Tables
- `searches`
  - `id` (uuid, primary key)
  - `object_name` (text, not null) — nom de l'objet recherché
  - `category` (text, not null) — catégorie de l'objet
  - `description` (text, not null) — description détaillée
  - `budget` (numeric, nullable) — budget optionnel en euros
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `searches`.
- Allow anon + authenticated CRUD: the app has no sign-in screen yet, so the
  anon-key client must be able to read and write. Data is intentionally
  public/shared across all visitors.

3. Notes
- No user_id column: no auth flow exists yet.
- `budget` is nullable because it is optional in the form.
*/

CREATE TABLE IF NOT EXISTS searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  object_name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  budget numeric(10,2),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE searches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_searches" ON searches;
CREATE POLICY "anon_select_searches" ON searches FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_searches" ON searches;
CREATE POLICY "anon_insert_searches" ON searches FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_searches" ON searches;
CREATE POLICY "anon_update_searches" ON searches FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_searches" ON searches;
CREATE POLICY "anon_delete_searches" ON searches FOR DELETE
  TO anon, authenticated USING (true);
