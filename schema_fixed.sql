-- =====================================================================
-- BradConnect — Complete Schema (consolidated, idempotent migration)
-- Compatible PostgreSQL / Supabase. Safe to run multiple times.
-- =====================================================================

-- ── Stripe enums ──────────────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE stripe_subscription_status AS ENUM (
    'not_started', 'incomplete', 'incomplete_expired', 'trialing',
    'active', 'past_due', 'canceled', 'unpaid', 'paused'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE stripe_order_status AS ENUM (
    'pending', 'completed', 'canceled'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── Stripe tables ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stripe_customers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  deleted_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS stripe_customers_customer_id_key ON stripe_customers (customer_id);
CREATE UNIQUE INDEX IF NOT EXISTS stripe_customers_user_id_key ON stripe_customers (user_id);

CREATE TABLE IF NOT EXISTS stripe_subscriptions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id text NOT NULL,
  subscription_id text,
  price_id text,
  current_period_start bigint,
  current_period_end bigint,
  cancel_at_period_end boolean DEFAULT false,
  payment_method_brand text,
  payment_method_last4 text,
  status stripe_subscription_status NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  deleted_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS stripe_subscriptions_customer_id_key ON stripe_subscriptions (customer_id);

CREATE TABLE IF NOT EXISTS stripe_orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  checkout_session_id text NOT NULL,
  payment_intent_id text NOT NULL,
  customer_id text NOT NULL,
  amount_subtotal bigint NOT NULL,
  amount_total bigint NOT NULL,
  currency text NOT NULL,
  payment_status text NOT NULL,
  status stripe_order_status NOT NULL DEFAULT 'pending'::stripe_order_status,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  deleted_at timestamptz
);

ALTER TABLE stripe_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own customer data" ON stripe_customers;
CREATE POLICY "Users can view their own customer data" ON stripe_customers
  FOR SELECT TO authenticated USING (user_id = auth.uid() AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Users can view their own subscription data" ON stripe_subscriptions;
CREATE POLICY "Users can view their own subscription data" ON stripe_subscriptions
  FOR SELECT TO authenticated USING (
    customer_id IN (SELECT customer_id FROM stripe_customers WHERE user_id = auth.uid() AND deleted_at IS NULL) AND deleted_at IS NULL
  );

DROP POLICY IF EXISTS "Users can view their own order data" ON stripe_orders;
CREATE POLICY "Users can view their own order data" ON stripe_orders
  FOR SELECT TO authenticated USING (
    customer_id IN (SELECT customer_id FROM stripe_customers WHERE user_id = auth.uid() AND deleted_at IS NULL) AND deleted_at IS NULL
  );

-- ── searches table ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  object_name text NOT NULL, category text NOT NULL, description text NOT NULL,
  budget numeric(10,2), created_at timestamptz DEFAULT now()
);
ALTER TABLE searches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_searches" ON searches;
CREATE POLICY "anon_select_searches" ON searches FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_searches" ON searches;
CREATE POLICY "anon_insert_searches" ON searches FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_searches" ON searches;
CREATE POLICY "anon_update_searches" ON searches FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_searches" ON searches;
CREATE POLICY "anon_delete_searches" ON searches FOR DELETE TO anon, authenticated USING (true);

-- ── vendors table ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name text NOT NULL, last_name text NOT NULL, created_at timestamptz DEFAULT now()
);
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_vendor" ON vendors;
CREATE POLICY "select_own_vendor" ON vendors FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_vendor" ON vendors;
CREATE POLICY "insert_own_vendor" ON vendors FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_vendor" ON vendors;
CREATE POLICY "update_own_vendor" ON vendors FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_vendor" ON vendors;
CREATE POLICY "delete_own_vendor" ON vendors FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ── profiles table ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name text DEFAULT '', last_name text DEFAULT '', company text DEFAULT '',
  phone text DEFAULT '', bio text DEFAULT '', avatar_url text DEFAULT '',
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "select_profile_names" ON profiles;
CREATE POLICY "select_profile_names" ON profiles FOR SELECT TO authenticated USING (true);

-- ── buyer_requests table ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS buyer_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_name text DEFAULT '', buyer_email text DEFAULT '', buyer_phone text DEFAULT '',
  project_type text NOT NULL, budget text DEFAULT '', message text DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'responded', 'closed', 'found')),
  seller_id uuid DEFAULT NULL REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  object_name text DEFAULT '', photo_url text DEFAULT '', city text DEFAULT '', event_date date,
  buyer_id uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL
);
ALTER TABLE buyer_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_buyer_requests_status ON buyer_requests(status);
CREATE INDEX IF NOT EXISTS idx_buyer_requests_seller_id ON buyer_requests(seller_id);
CREATE INDEX IF NOT EXISTS idx_buyer_requests_buyer_id ON buyer_requests(buyer_id);

DROP POLICY IF EXISTS "anon_select_buyer_requests" ON buyer_requests;
CREATE POLICY "anon_select_buyer_requests" ON buyer_requests FOR SELECT TO anon USING (status <> 'found');
DROP POLICY IF EXISTS "auth_select_buyer_requests" ON buyer_requests;
CREATE POLICY "auth_select_buyer_requests" ON buyer_requests FOR SELECT TO authenticated USING (status <> 'found' OR buyer_id = auth.uid());
DROP POLICY IF EXISTS "anon_insert_buyer_requests" ON buyer_requests;
CREATE POLICY "anon_insert_buyer_requests" ON buyer_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_select_buyer_requests_2" ON buyer_requests;
CREATE POLICY "anon_select_buyer_requests_2" ON buyer_requests FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_insert_buyer_requests" ON buyer_requests;
CREATE POLICY "auth_insert_buyer_requests" ON buyer_requests FOR INSERT TO authenticated WITH CHECK (buyer_id = auth.uid() OR buyer_id IS NULL);
DROP POLICY IF EXISTS "auth_update_buyer_requests" ON buyer_requests;
CREATE POLICY "auth_update_buyer_requests" ON buyer_requests FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_buyer_requests" ON buyer_requests;
CREATE POLICY "auth_delete_buyer_requests" ON buyer_requests FOR DELETE TO authenticated USING (buyer_id = auth.uid());

-- ── appointments table ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  buyer_name text NOT NULL, buyer_email text DEFAULT '', title text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  notes text DEFAULT '', created_at timestamptz DEFAULT now()
);
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_appointments" ON appointments;
CREATE POLICY "select_own_appointments" ON appointments FOR SELECT TO authenticated USING (auth.uid() = seller_id);
DROP POLICY IF EXISTS "insert_own_appointments" ON appointments;
CREATE POLICY "insert_own_appointments" ON appointments FOR INSERT TO authenticated WITH CHECK (auth.uid() = seller_id);
DROP POLICY IF EXISTS "update_own_appointments" ON appointments;
CREATE POLICY "update_own_appointments" ON appointments FOR UPDATE TO authenticated USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);
DROP POLICY IF EXISTS "delete_own_appointments" ON appointments;
CREATE POLICY "delete_own_appointments" ON appointments FOR DELETE TO authenticated USING (auth.uid() = seller_id);

-- ── subscriptions table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'past_due')),
  current_period_end timestamptz, created_at timestamptz DEFAULT now()
);
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_subscription" ON subscriptions;
CREATE POLICY "select_own_subscription" ON subscriptions FOR SELECT TO authenticated USING (auth.uid() = seller_id);
DROP POLICY IF EXISTS "insert_own_subscription" ON subscriptions;
CREATE POLICY "insert_own_subscription" ON subscriptions FOR INSERT TO authenticated WITH CHECK (auth.uid() = seller_id);
DROP POLICY IF EXISTS "update_own_subscription" ON subscriptions;
CREATE POLICY "update_own_subscription" ON subscriptions FOR UPDATE TO authenticated USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);

-- ── seller_responses table ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS seller_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES buyer_requests(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  price numeric(10, 2), message text NOT NULL, photo_urls text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE seller_responses ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_seller_responses_request_id ON seller_responses(request_id);
CREATE INDEX IF NOT EXISTS idx_seller_responses_seller_id ON seller_responses(seller_id);

DROP POLICY IF EXISTS "select_own_responses" ON seller_responses;
CREATE POLICY "select_own_responses" ON seller_responses FOR SELECT TO authenticated USING (auth.uid() = seller_id);
DROP POLICY IF EXISTS "anon_select_seller_responses" ON seller_responses;
CREATE POLICY "anon_select_seller_responses" ON seller_responses FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "insert_own_responses" ON seller_responses;
CREATE POLICY "insert_own_responses" ON seller_responses FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = seller_id AND EXISTS (SELECT 1 FROM buyer_requests br WHERE br.id = seller_responses.request_id AND br.status <> 'found')
);
DROP POLICY IF EXISTS "update_own_responses" ON seller_responses;
CREATE POLICY "update_own_responses" ON seller_responses FOR UPDATE TO authenticated USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);
DROP POLICY IF EXISTS "delete_own_responses" ON seller_responses;
CREATE POLICY "delete_own_responses" ON seller_responses FOR DELETE TO authenticated USING (auth.uid() = seller_id);

-- ── conversations table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  request_id uuid NOT NULL REFERENCES buyer_requests(id) ON DELETE CASCADE,
  response_id uuid REFERENCES seller_responses(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX IF NOT EXISTS idx_conversations_buyer_seller_request ON conversations (buyer_id, seller_id, request_id);
CREATE INDEX IF NOT EXISTS idx_conversations_buyer_id ON conversations (buyer_id);
CREATE INDEX IF NOT EXISTS idx_conversations_seller_id ON conversations (seller_id);

DROP POLICY IF EXISTS "select_own_conversations" ON conversations;
CREATE POLICY "select_own_conversations" ON conversations FOR SELECT TO authenticated USING (buyer_id = auth.uid() OR seller_id = auth.uid());
DROP POLICY IF EXISTS "anon_select_own_conversations" ON conversations;
CREATE POLICY "anon_select_own_conversations" ON conversations FOR SELECT TO anon, authenticated USING (buyer_id = auth.uid() OR seller_id = auth.uid());
DROP POLICY IF EXISTS "insert_own_conversations" ON conversations;
CREATE POLICY "insert_own_conversations" ON conversations FOR INSERT TO authenticated WITH CHECK (buyer_id = auth.uid() OR seller_id = auth.uid());
DROP POLICY IF EXISTS "update_own_conversations" ON conversations;
CREATE POLICY "update_own_conversations" ON conversations FOR UPDATE TO authenticated USING (buyer_id = auth.uid() OR seller_id = auth.uid()) WITH CHECK (buyer_id = auth.uid() OR seller_id = auth.uid());
DROP POLICY IF EXISTS "delete_own_conversations" ON conversations;
CREATE POLICY "delete_own_conversations" ON conversations FOR DELETE TO authenticated USING (buyer_id = auth.uid() OR seller_id = auth.uid());

-- ── messages table ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  body text NOT NULL, read_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON messages (conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages (sender_id);

DROP POLICY IF EXISTS "select_own_messages" ON messages;
CREATE POLICY "select_own_messages" ON messages FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM conversations c WHERE c.id = messages.conversation_id AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid()))
);
DROP POLICY IF EXISTS "anon_select_own_messages" ON messages;
CREATE POLICY "anon_select_own_messages" ON messages FOR SELECT TO anon, authenticated USING (
  EXISTS (SELECT 1 FROM conversations c WHERE c.id = messages.conversation_id AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid()))
);
DROP POLICY IF EXISTS "insert_own_messages" ON messages;
CREATE POLICY "insert_own_messages" ON messages FOR INSERT TO authenticated WITH CHECK (
  sender_id = auth.uid()
  AND EXISTS (SELECT 1 FROM conversations c WHERE c.id = messages.conversation_id AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid()))
  AND EXISTS (SELECT 1 FROM conversations c JOIN buyer_requests br ON br.id = c.request_id WHERE c.id = messages.conversation_id AND br.status <> 'found')
);
DROP POLICY IF EXISTS "update_own_messages" ON messages;
CREATE POLICY "update_own_messages" ON messages FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM conversations c WHERE c.id = messages.conversation_id AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid()))
) WITH CHECK (
  EXISTS (SELECT 1 FROM conversations c WHERE c.id = messages.conversation_id AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid()))
);
DROP POLICY IF EXISTS "delete_own_messages" ON messages;
CREATE POLICY "delete_own_messages" ON messages FOR DELETE TO authenticated USING (sender_id = auth.uid());

-- ── notifications table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL, title text NOT NULL, body text, link text,
  read_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications (user_id, read_at);

DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- ── braderies table ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS braderies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, event_date date NOT NULL, start_time time, end_time time,
  city text NOT NULL, postal_code text, department text, address text,
  description text, created_at timestamptz DEFAULT now()
);
ALTER TABLE braderies ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS braderies_event_date_idx ON braderies (event_date);
CREATE INDEX IF NOT EXISTS braderies_city_idx ON braderies (city);
CREATE INDEX IF NOT EXISTS braderies_postal_code_idx ON braderies (postal_code);
CREATE INDEX IF NOT EXISTS braderies_department_idx ON braderies (department);

DROP POLICY IF EXISTS "anon_read_braderies" ON braderies;
CREATE POLICY "anon_read_braderies" ON braderies FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_insert_braderies" ON braderies;
CREATE POLICY "auth_insert_braderies" ON braderies FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_braderies" ON braderies;
CREATE POLICY "auth_update_braderies" ON braderies FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_braderies" ON braderies;
CREATE POLICY "auth_delete_braderies" ON braderies FOR DELETE TO authenticated USING (true);

-- ── Triggers ────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name) VALUES (
    NEW.id, COALESCE(NEW.raw_user_meta_data->>'first_name', ''), COALESCE(NEW.raw_user_meta_data->>'last_name', '')
  );
  INSERT INTO public.subscriptions (seller_id, plan, status) VALUES (NEW.id, 'free', 'active');
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION bump_conversation_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN UPDATE conversations SET updated_at = now() WHERE id = NEW.conversation_id; RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS trg_bump_conversation_updated_at ON messages;
CREATE TRIGGER trg_bump_conversation_updated_at AFTER INSERT ON messages FOR EACH ROW EXECUTE FUNCTION bump_conversation_updated_at();

CREATE OR REPLACE FUNCTION notify_buyer_new_response() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_buyer_id uuid; v_object_name text;
BEGIN
  SELECT buyer_id, object_name INTO v_buyer_id, v_object_name FROM buyer_requests WHERE id = NEW.request_id;
  IF v_buyer_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, body, link) VALUES (
      v_buyer_id, 'new_response', 'Nouvelle réponse à votre recherche',
      COALESCE(v_object_name, 'Objet non précisé'), NEW.request_id::text
    );
  END IF; RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_notify_buyer_new_response ON seller_responses;
CREATE TRIGGER trg_notify_buyer_new_response AFTER INSERT ON seller_responses FOR EACH ROW EXECUTE FUNCTION notify_buyer_new_response();

CREATE OR REPLACE FUNCTION notify_new_message() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_buyer_id uuid; v_seller_id uuid; v_recipient uuid; v_request_status text; v_object_name text;
BEGIN
  SELECT c.buyer_id, c.seller_id, br.status, br.object_name INTO v_buyer_id, v_seller_id, v_request_status, v_object_name
  FROM conversations c JOIN buyer_requests br ON br.id = c.request_id WHERE c.id = NEW.conversation_id;
  IF v_request_status = 'found' THEN RETURN NEW; END IF;
  IF NEW.sender_id = v_buyer_id THEN v_recipient := v_seller_id;
  ELSIF NEW.sender_id = v_seller_id THEN v_recipient := v_buyer_id; ELSE RETURN NEW; END IF;
  IF v_recipient IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, body, link) VALUES (
      v_recipient, 'new_message', 'Nouveau message', COALESCE(v_object_name, 'Objet non précisé'), NEW.conversation_id::text
    );
  END IF; RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_notify_new_message ON messages;
CREATE TRIGGER trg_notify_new_message AFTER INSERT ON messages FOR EACH ROW EXECUTE FUNCTION notify_new_message();

-- ── Realtime ────────────────────────────────────────────────────────
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE conversations;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE messages;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── Storage bucket ──────────────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public) VALUES ('response-photos', 'response-photos', true) ON CONFLICT (id) DO NOTHING;
DROP POLICY IF EXISTS "read_response_photos" ON storage.objects;
CREATE POLICY "read_response_photos" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'response-photos');
DROP POLICY IF EXISTS "upload_response_photos" ON storage.objects;
CREATE POLICY "upload_response_photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'response-photos');
DROP POLICY IF EXISTS "update_response_photos" ON storage.objects;
CREATE POLICY "update_response_photos" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'response-photos') WITH CHECK (bucket_id = 'response-photos');
DROP POLICY IF EXISTS "delete_response_photos" ON storage.objects;
CREATE POLICY "delete_response_photos" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'response-photos');
