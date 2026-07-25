/*
# Add anon read policy on messages for realtime delivery

Supabase Realtime respects RLS policies. The frontend connects with the
anon key, so realtime INSERT events on the `messages` table are only
delivered to clients whose role can SELECT the row. Without an anon
SELECT policy, the realtime subscription silently receives nothing.

This migration adds a SELECT policy for `anon, authenticated` on
`messages` that checks conversation participation (same as the existing
authenticated policy). This allows the realtime channel — which runs as
anon — to deliver INSERT events to both buyer and seller.

Note: the existing `select_own_messages` policy is kept for authenticated
direct queries. The new policy is additive and does not weaken security:
it uses the same conversation-participation check.
*/

DROP POLICY IF EXISTS "anon_select_own_messages" ON messages;
CREATE POLICY "anon_select_own_messages" ON messages FOR SELECT
  TO anon, authenticated USING (
    EXISTS (
      SELECT 1 FROM conversations c
      WHERE c.id = messages.conversation_id
      AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "anon_select_own_conversations" ON conversations;
CREATE POLICY "anon_select_own_conversations" ON conversations FOR SELECT
  TO anon, authenticated USING (buyer_id = auth.uid() OR seller_id = auth.uid());
