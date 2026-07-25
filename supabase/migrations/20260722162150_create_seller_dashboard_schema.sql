/*
# Seller Dashboard Schema

1. Purpose
   A seller dashboard where authenticated sellers log in, see buyer requests,
   respond to them, manage appointments, view/edit their profile, and manage subscription.

2. New Tables
   - `profiles` — extends auth.users with seller-specific fields (first_name, last_name, company, phone, bio, avatar_url).
   - `buyer_requests` — requests submitted by buyers, visible to all authenticated sellers.
   - `appointments` — meetings between a seller and a buyer, owned by the seller.
   - `subscriptions` — subscription plan info for each seller.

3. Columns
   profiles:
     id (uuid, PK, references auth.users), first_name, last_name, company, phone, bio, avatar_url, created_at, updated_at
   buyer_requests:
     id, buyer_name, buyer_email, buyer_phone, project_type, budget, message, status (enum: pending/responded/closed), seller_id (nullable, links to seller who responded), created_at
   appointments:
     id, seller_id (references profiles), buyer_name, buyer_email, title, scheduled_at, status (enum: pending/confirmed/cancelled), notes, created_at
   subscriptions:
     id, seller_id (references profiles), plan (enum: free/pro/enterprise), status (enum: active/cancelled/past_due), current_period_end, created_at

4. Security
   - RLS enabled on all tables.
   - profiles: authenticated users can read/update only their own profile row.
   - buyer_requests: authenticated sellers can read all requests (shared), update only ones they've claimed.
   - appointments: authenticated sellers can CRUD only their own appointments.
   - subscriptions: authenticated sellers can read/update only their own subscription.

5. Notes
   - All owner columns default to auth.uid() so client inserts omitting user_id still succeed.
   - buyer_requests.seller_id is nullable and set when a seller responds.
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name text DEFAULT '',
  last_name text DEFAULT '',
  company text DEFAULT '',
  phone text DEFAULT '',
  bio text DEFAULT '',
  avatar_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Buyer requests table
CREATE TABLE IF NOT EXISTS buyer_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_name text NOT NULL,
  buyer_email text NOT NULL,
  buyer_phone text DEFAULT '',
  project_type text NOT NULL,
  budget text DEFAULT '',
  message text DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'responded', 'closed')),
  seller_id uuid DEFAULT NULL REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE buyer_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_all_requests" ON buyer_requests;
CREATE POLICY "select_all_requests" ON buyer_requests FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "update_own_responded_requests" ON buyer_requests;
CREATE POLICY "update_own_responded_requests" ON buyer_requests FOR UPDATE
  TO authenticated USING (seller_id IS NULL OR seller_id = auth.uid()) WITH CHECK (seller_id IS NULL OR seller_id = auth.uid());

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  buyer_name text NOT NULL,
  buyer_email text DEFAULT '',
  title text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_appointments" ON appointments;
CREATE POLICY "select_own_appointments" ON appointments FOR SELECT
  TO authenticated USING (auth.uid() = seller_id);

DROP POLICY IF EXISTS "insert_own_appointments" ON appointments;
CREATE POLICY "insert_own_appointments" ON appointments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "update_own_appointments" ON appointments;
CREATE POLICY "update_own_appointments" ON appointments FOR UPDATE
  TO authenticated USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "delete_own_appointments" ON appointments;
CREATE POLICY "delete_own_appointments" ON appointments FOR DELETE
  TO authenticated USING (auth.uid() = seller_id);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'past_due')),
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_subscription" ON subscriptions;
CREATE POLICY "select_own_subscription" ON subscriptions FOR SELECT
  TO authenticated USING (auth.uid() = seller_id);

DROP POLICY IF EXISTS "insert_own_subscription" ON subscriptions;
CREATE POLICY "insert_own_subscription" ON subscriptions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "update_own_subscription" ON subscriptions;
CREATE POLICY "update_own_subscription" ON subscriptions FOR UPDATE
  TO authenticated USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_buyer_requests_status ON buyer_requests(status);
CREATE INDEX IF NOT EXISTS idx_buyer_requests_seller_id ON buyer_requests(seller_id);
CREATE INDEX IF NOT EXISTS idx_appointments_seller_id ON appointments(seller_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_seller_id ON subscriptions(seller_id);

-- Auto-create profile on signup via trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', '')
  );
  INSERT INTO public.subscriptions (seller_id, plan, status)
  VALUES (NEW.id, 'free', 'active');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
