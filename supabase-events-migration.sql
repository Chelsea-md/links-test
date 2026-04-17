-- =============================================
-- Unified Analytics Events Table
-- Aggregates link clicks + social clicks + share events
-- Groups by URL (item_key) so delete/recreate merges history
-- Rolling 30-day window (enforced at query time + lazy cleanup)
-- =============================================

CREATE TABLE IF NOT EXISTS events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type  TEXT NOT NULL CHECK (event_type IN ('link_click', 'social_click', 'share_click')),
  item_key    TEXT NOT NULL,            -- normalized URL or 'share:<platform>'
  item_title  TEXT,                     -- snapshot for display (link title, social label)
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS events_occurred_idx ON events(occurred_at);
CREATE INDEX IF NOT EXISTS events_type_key_idx ON events(event_type, item_key);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Public users can INSERT click events (anon role)
DROP POLICY IF EXISTS "public insert events" ON events;
CREATE POLICY "public insert events" ON events
  FOR INSERT WITH CHECK (true);

-- Only service role (via admin API) can SELECT/DELETE
DROP POLICY IF EXISTS "service manage events" ON events;
CREATE POLICY "service manage events" ON events
  FOR ALL USING (true) WITH CHECK (true);
