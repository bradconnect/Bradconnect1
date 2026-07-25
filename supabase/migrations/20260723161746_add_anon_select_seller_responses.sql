/*
# Allow anon to read seller_responses

1. Purpose
   Buyers are anonymous (no account). They need to read responses
   to their own searches. Since buyer_requests are already publicly
   readable (anon SELECT), seller_responses linked to them must also
   be readable by anon so the buyer can see vendor replies.

2. Security
   - Adds an anon SELECT policy on seller_responses.
   - INSERT/UPDATE/DELETE remain authenticated-only (sellers write responses).
*/

DROP POLICY IF EXISTS "anon_select_seller_responses" ON seller_responses;
CREATE POLICY "anon_select_seller_responses" ON seller_responses FOR SELECT
  TO anon, authenticated USING (true);
