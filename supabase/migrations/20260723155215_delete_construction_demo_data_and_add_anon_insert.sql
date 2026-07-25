-- Delete renovation/construction demo rows from buyer_requests
DELETE FROM buyer_requests
WHERE object_name IN (
  'Rénovation cuisine',
  'Extension maison',
  'Aménagement combles',
  'Terrasse bois',
  'Salle de bain'
);

-- Allow unauthenticated buyers to submit search requests (buyers don't have accounts)
CREATE POLICY "anon_insert_buyer_requests"
  ON buyer_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow unauthenticated buyers to read (needed for the public search form)
CREATE POLICY "anon_select_buyer_requests"
  ON buyer_requests FOR SELECT
  TO anon, authenticated
  USING (true);
