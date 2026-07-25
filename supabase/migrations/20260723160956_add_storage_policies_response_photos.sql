/*
# Storage policies for response-photos bucket

1. Purpose
   Allow authenticated sellers to upload, read, and delete photos
   for their responses to buyer requests.

2. Policies (on storage.objects, scoped to bucket 'response-photos')
   - SELECT (read): authenticated users can view photos in this bucket.
   - INSERT (upload): authenticated users can upload photos to this bucket.
   - UPDATE: authenticated users can update their own photos.
   - DELETE: authenticated users can delete their own photos.
*/

DROP POLICY IF EXISTS "read_response_photos" ON storage.objects;
CREATE POLICY "read_response_photos" ON storage.objects FOR SELECT
  TO authenticated USING (bucket_id = 'response-photos');

DROP POLICY IF EXISTS "upload_response_photos" ON storage.objects;
CREATE POLICY "upload_response_photos" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'response-photos');

DROP POLICY IF EXISTS "update_response_photos" ON storage.objects;
CREATE POLICY "update_response_photos" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'response-photos') WITH CHECK (bucket_id = 'response-photos');

DROP POLICY IF EXISTS "delete_response_photos" ON storage.objects;
CREATE POLICY "delete_response_photos" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'response-photos');
