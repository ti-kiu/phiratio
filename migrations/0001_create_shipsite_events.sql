-- shipsite_events: the site's event record (owner-accounts.md, "Events").
-- Add-only schema migration; the 90-day cleanup stays a separate,
-- owner-consented operation and no deletion trigger is installed here.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT,
  path TEXT,
  props TEXT,
  occurred_at TEXT,
  sid TEXT
);

CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at
  ON shipsite_events (occurred_at);
