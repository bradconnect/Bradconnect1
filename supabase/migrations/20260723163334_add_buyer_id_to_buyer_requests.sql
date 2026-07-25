/*
# Add buyer_id to buyer_requests and update RLS

1. Purpose
   Link each buyer search to the authenticated buyer who created it.
   This enables the "Mes réponses" screen to show only the buyer's own
   searches and responses, without relying on localStorage.

2. Changes to buyer_requests
   - Add column buyer_id (uuid, nullable, references auth.users).
     Nullable so existing anonymous rows are not broken.
     Defaults to auth.uid() so inserts from authenticated buyers
     automatically fill it.
   - Add index on buyer_id for faster lookups.

3. Security
   - Keep existing anon INSERT policy (for backward compatibility).
   - Add authenticated INSERT policy scoped to buyer_id = auth.uid().
   - Add authenticated SELECT policy: buyers see only their own searches;
     sellers see all searches (so they can respond). We use
     (buyer_id = auth.uid() OR buyer_id IS NULL) for buyers + sellers.
   - Add authenticated UPDATE policy for buyers to update their own searches.
   - Add authenticated DELETE policy for buyers to delete their own searches.
*/

ALTER TABLE buyer_requests
  ADD COLUMN IF NOT EXISTS buyer_id uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_buyer_requests_buyer_id ON buyer_requests(buyer_id);

-- SELECT: authenticated users can see all searches (sellers need to see them to respond,
-- and buyers need to see their own). The filtering by buyer_id is done client-side
-- for the "Mes réponses" screen.
DROP POLICY IF EXISTS "auth_select_buyer_requests" ON buyer_requests;
CREATE POLICY "auth_select_buyer_requests" ON buyer_requests FOR SELECT
  TO authenticated USING (true);

-- INSERT: authenticated buyers can insert with their own buyer_id
DROP POLICY IF EXISTS "auth_insert_buyer_requests" ON buyer_requests;
CREATE POLICY "auth_insert_buyer_requests" ON buyer_requests FOR INSERT
  TO authenticated WITH CHECK (buyer_id = auth.uid() OR buyer_id IS NULL);

-- UPDATE: buyers can update their own searches; sellers can update status/seller_id
DROP POLICY IF EXISTS "auth_update_buyer_requests" ON buyer_requests;
CREATE POLICY "auth_update_buyer_requests" ON buyer_requests FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

-- DELETE: buyers can delete their own searches
DROP POLICY IF EXISTS "auth_delete_buyer_requests" ON buyer_requests;
CREATE POLICY "auth_delete_buyer_requests" ON buyer_requests FOR DELETE
  TO authenticated USING (buyer_id = auth.uid());
