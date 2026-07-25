/*
# Drop permissive select_all_requests policy on buyer_requests

1. Purpose
   The old `select_all_requests` policy had `USING (true)` with no role
   restriction, which makes every row visible to every role. This
   overrides the new `anon_select_buyer_requests` and
   `auth_select_buyer_requests` policies that hide `status = 'found'`
   rows from non-owners. In PostgreSQL RLS, multiple SELECT policies
   are OR'd together, so the permissive one wins.

2. Changes
   - DROP the `select_all_requests` policy.
   - The `anon_select_buyer_requests` (TO anon, status <> 'found')
     and `auth_select_buyer_requests` (TO authenticated,
     status <> 'found' OR buyer_id = auth.uid()) policies remain
     and now take effect.

3. Notes
   - No data is modified.
   - No other policies are affected.
*/

DROP POLICY IF EXISTS "select_all_requests" ON buyer_requests;
