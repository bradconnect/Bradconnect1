-- Make buyer_name and buyer_email nullable with empty defaults
-- The BradConnect buyer search form doesn't collect these (buyers are anonymous)
ALTER TABLE buyer_requests
  ALTER COLUMN buyer_name DROP NOT NULL,
  ALTER COLUMN buyer_name SET DEFAULT '',
  ALTER COLUMN buyer_email DROP NOT NULL,
  ALTER COLUMN buyer_email SET DEFAULT '';
