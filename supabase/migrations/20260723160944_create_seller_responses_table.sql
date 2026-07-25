/*
# Create seller_responses table

1. Purpose
   Stores a seller's response to a buyer's search request. Each response
   is linked to a row in buyer_requests and belongs to the authenticated
   seller who created it.

2. New Table: seller_responses
   - id (uuid, primary key)
   - request_id (uuid, foreign key → buyer_requests.id ON DELETE CASCADE)
   - seller_id (uuid, not null, defaults to auth.uid(), foreign key → auth.users.id)
   - price (numeric, nullable — seller may choose not to set a price)
   - message (text, not null — the seller's reply text)
   - photo_urls (text[], not null, default '{}' — array of storage public URLs)
   - created_at (timestptz, default now())

3. Security
   - RLS enabled.
   - SELECT: authenticated sellers can read responses they own and
     responses linked to any buyer_request they can see (all buyer_requests
     are visible to authenticated sellers). We scope to seller_id = auth.uid().
   - INSERT: authenticated sellers can insert their own responses
     (WITH CHECK auth.uid() = seller_id).
   - UPDATE: authenticated sellers can update their own responses.
   - DELETE: authenticated sellers can delete their own responses.

4. Notes
   - The buyer_requests.status is updated to 'responded' by the frontend
     after a successful insert into seller_responses.
*/

CREATE TABLE IF NOT EXISTS seller_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES buyer_requests(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  price numeric(10, 2),
  message text NOT NULL,
  photo_urls text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE seller_responses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_responses" ON seller_responses;
CREATE POLICY "select_own_responses" ON seller_responses FOR SELECT
  TO authenticated USING (auth.uid() = seller_id);

DROP POLICY IF EXISTS "insert_own_responses" ON seller_responses;
CREATE POLICY "insert_own_responses" ON seller_responses FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "update_own_responses" ON seller_responses;
CREATE POLICY "update_own_responses" ON seller_responses FOR UPDATE
  TO authenticated USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "delete_own_responses" ON seller_responses;
CREATE POLICY "delete_own_responses" ON seller_responses FOR DELETE
  TO authenticated USING (auth.uid() = seller_id);

-- Index for looking up responses by request
CREATE INDEX IF NOT EXISTS idx_seller_responses_request_id ON seller_responses(request_id);
CREATE INDEX IF NOT EXISTS idx_seller_responses_seller_id ON seller_responses(seller_id);
