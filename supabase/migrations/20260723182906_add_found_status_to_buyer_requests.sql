/*
# Add "Objet trouvé" (found) status to buyer_requests

1. Purpose
   When a buyer marks their search as "Objet trouvé" (found), the search
   must disappear from the list available to all sellers, stay visible
   in the buyer's own history with a green badge, and block all new
   seller responses and chat messages linked to that search.

2. Schema changes
   - The `buyer_requests.status` column already has a CHECK constraint
     allowing 'pending', 'responded', 'closed'. We add 'found' to that
     list so the new status is valid at the database level.

3. Security (RLS)
   - SELECT policies on buyer_requests currently allow everyone to read
     all rows. We tighten them so that rows with status = 'found' are
     only visible to the buyer who owns them (buyer_id = auth.uid()).
     Sellers (and anon) can still see all 'pending' and 'responded'
     searches. This makes found searches disappear from the seller
     dashboard automatically.
   - The INSERT policy for seller_responses is tightened: a seller can
     only insert a response if the linked buyer_request has a status
     different from 'found'. This blocks new responses on found
     searches at the database level.
   - The INSERT policy for messages is tightened: a message can only be
     inserted if the linked conversation's buyer_request has a status
     different from 'found'. This blocks new messages on found
     searches at the database level.

4. Notes
   - No columns are dropped or renamed.
   - No data is lost — existing rows keep their current status.
   - The 'closed' status remains in the CHECK constraint for backwards
     compatibility but is not used by the frontend.
*/

-- 1. Extend the CHECK constraint to include 'found'
ALTER TABLE buyer_requests
  DROP CONSTRAINT IF EXISTS buyer_requests_status_check;

ALTER TABLE buyer_requests
  ADD CONSTRAINT buyer_requests_status_check
  CHECK (status = ANY (ARRAY['pending'::text, 'responded'::text, 'closed'::text, 'found'::text]));

-- 2. Update SELECT policies to hide 'found' requests from non-owners
--    We recreate all SELECT policies so that 'found' rows are only
--    visible to the buyer who owns them.

-- anon: can see everything EXCEPT found
DROP POLICY IF EXISTS "anon_select_buyer_requests" ON buyer_requests;
CREATE POLICY "anon_select_buyer_requests" ON buyer_requests FOR SELECT
  TO anon USING (status <> 'found');

-- authenticated: can see everything EXCEPT found, unless they own it
DROP POLICY IF EXISTS "auth_select_buyer_requests" ON buyer_requests;
CREATE POLICY "auth_select_buyer_requests" ON buyer_requests FOR SELECT
  TO authenticated USING (
    status <> 'found' OR buyer_id = auth.uid()
  );

-- Keep the older per-owner select policy (no harm, same table)
-- (already exists, not modified)

-- 3. Block new seller_responses on found searches
DROP POLICY IF EXISTS "insert_own_responses" ON seller_responses;
CREATE POLICY "insert_own_responses" ON seller_responses FOR INSERT
  TO authenticated WITH CHECK (
    auth.uid() = seller_id
    AND EXISTS (
      SELECT 1 FROM buyer_requests br
      WHERE br.id = seller_responses.request_id
        AND br.status <> 'found'
    )
  );

-- 4. Block new messages on conversations linked to found searches
DROP POLICY IF EXISTS "insert_own_messages" ON messages;
CREATE POLICY "insert_own_messages" ON messages FOR INSERT
  TO authenticated WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM conversations c
      WHERE c.id = messages.conversation_id
        AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
    AND EXISTS (
      SELECT 1 FROM conversations c
      JOIN buyer_requests br ON br.id = c.request_id
      WHERE c.id = messages.conversation_id
        AND br.status <> 'found'
    )
  );
