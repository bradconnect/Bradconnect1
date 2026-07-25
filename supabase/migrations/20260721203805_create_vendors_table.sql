/*
# Create vendors profile table (multi-user, owner-scoped)

1. New Tables
- `vendors`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to auth.uid(), FK to auth.users ON DELETE CASCADE)
  - `first_name` (text, not null) — prénom du vendeur
  - `last_name` (text, not null) — nom du vendeur
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `vendors`.
- Owner-scoped CRUD: each authenticated vendor can only access their own row.
- INSERT policy uses WITH CHECK (auth.uid() = user_id) so the signed-in user
  can create their own profile row during sign-up.

3. Notes
- Email and password are stored in Supabase auth.users (built-in). This table
  only stores the extra profile fields (prénom, nom).
- `user_id` defaults to auth.uid() so inserts from the client succeed even
  when the frontend omits the column.
*/

CREATE TABLE IF NOT EXISTS vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_vendor" ON vendors;
CREATE POLICY "select_own_vendor" ON vendors FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_vendor" ON vendors;
CREATE POLICY "insert_own_vendor" ON vendors FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_vendor" ON vendors;
CREATE POLICY "update_own_vendor" ON vendors FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_vendor" ON vendors;
CREATE POLICY "delete_own_vendor" ON vendors FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
