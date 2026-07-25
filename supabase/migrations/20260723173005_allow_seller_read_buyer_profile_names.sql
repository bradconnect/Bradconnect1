/*
# Allow sellers to read buyer profiles for messaging

The SellerMessagesPage fetches buyer profiles (first_name, last_name) to
display the buyer's name in the conversation list. The existing
`select_own_profile` policy only allows users to read their own profile,
so the seller's query for buyer profiles returns empty.

This migration adds a SELECT policy allowing any authenticated user to
read profiles — needed so sellers can see buyer names in conversations.
*/

DROP POLICY IF EXISTS "select_profile_names" ON profiles;
CREATE POLICY "select_profile_names" ON profiles FOR SELECT
  TO authenticated USING (true);
