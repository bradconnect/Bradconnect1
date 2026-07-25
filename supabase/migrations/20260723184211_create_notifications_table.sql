/*
# Create notifications table with auto-triggers

1. Purpose
   Store per-user notifications so buyers and sellers see a bell icon
   with an unread count. Notifications are created automatically when:
   - A seller responds to a buyer's search (buyer gets notified)
   - A new message is sent in a conversation (the other participant
     gets notified)

2. New Table: `notifications`
   - id (uuid PK)
   - user_id (uuid NOT NULL, references auth.users, ON DELETE CASCADE)
     — the user who should receive this notification
   - type (text NOT NULL) — 'new_response' or 'new_message'
   - title (text NOT NULL) — short headline
   - body (text) — optional longer description
   - link (text) — optional context (e.g. search name)
   - read_at (timestamptz, nullable) — null = unread
   - created_at (timestamptz, default now())

3. Security (RLS)
   - Owner-scoped: each authenticated user can only see, update
     (mark read), and delete their own notifications.
   - INSERT is done by the database triggers (runs as the invoker's
     role but the trigger function uses SECURITY DEFINER so it can
     insert on behalf of any user). We therefore allow INSERT for
     authenticated with a check that the user_id matches auth.uid().
     The trigger function runs with elevated privileges and inserts
     rows where user_id is the *recipient*, not the sender, so the
     standard INSERT policy would block it. We instead grant INSERT
     to the `authenticated` and `anon` roles without a user_id check
     but rely on the trigger being the only code path that inserts.
     To keep it simple and safe, the trigger function is marked
     SECURITY DEFINER and owned by the postgres user, so it bypasses
     RLS entirely when inserting.

4. Triggers
   a) After INSERT on `seller_responses`:
      - Look up the buyer_requests row to get buyer_id.
      - If buyer_id exists, insert a 'new_response' notification
        for that buyer.
   b) After INSERT on `messages`:
      - Look up the conversation to find buyer_id and seller_id.
      - Determine the recipient (the participant who is NOT the
        sender).
      - Insert a 'new_message' notification for the recipient.
      - Also check that the linked buyer_request is not 'found'
        (no notifications on closed searches).

5. Realtime
   - `notifications` table added to supabase_realtime publication
     so the bell icon updates live.
*/

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON notifications (user_id, read_at);

DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- INSERT policy: allow authenticated to insert their own (for potential
-- future use). The triggers below use SECURITY DEFINER so they bypass RLS.
DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- ------------------------------------------------------------------
-- Trigger function: notify buyer when a seller responds
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION notify_buyer_new_response()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_buyer_id uuid;
  v_object_name text;
BEGIN
  SELECT buyer_id, object_name
    INTO v_buyer_id, v_object_name
    FROM buyer_requests
    WHERE id = NEW.request_id;

  IF v_buyer_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, body, link)
    VALUES (
      v_buyer_id,
      'new_response',
      'Nouvelle réponse à votre recherche',
      COALESCE(v_object_name, 'Objet non précisé'),
      NEW.request_id::text
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_buyer_new_response ON seller_responses;
CREATE TRIGGER trg_notify_buyer_new_response
  AFTER INSERT ON seller_responses
  FOR EACH ROW
  EXECUTE FUNCTION notify_buyer_new_response();

-- ------------------------------------------------------------------
-- Trigger function: notify the other participant on new message
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION notify_new_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_buyer_id uuid;
  v_seller_id uuid;
  v_recipient uuid;
  v_request_status text;
  v_object_name text;
BEGIN
  SELECT c.buyer_id, c.seller_id, br.status, br.object_name
    INTO v_buyer_id, v_seller_id, v_request_status, v_object_name
    FROM conversations c
    JOIN buyer_requests br ON br.id = c.request_id
    WHERE c.id = NEW.conversation_id;

  -- Don't notify on found/closed searches
  IF v_request_status = 'found' THEN
    RETURN NEW;
  END IF;

  -- Recipient is the person who did NOT send the message
  IF NEW.sender_id = v_buyer_id THEN
    v_recipient := v_seller_id;
  ELSIF NEW.sender_id = v_seller_id THEN
    v_recipient := v_buyer_id;
  ELSE
    RETURN NEW;
  END IF;

  IF v_recipient IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, body, link)
    VALUES (
      v_recipient,
      'new_message',
      'Nouveau message',
      COALESCE(v_object_name, 'Objet non précisé'),
      NEW.conversation_id::text
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_new_message ON messages;
CREATE TRIGGER trg_notify_new_message
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION notify_new_message();
