-- PostgreSQL, after 001. SQLite runs this once inside its own write transaction.
-- NULL guest_nonce preserves the original gift derivation. Empty means revoked.
ALTER TABLE momentitos_cards ADD COLUMN IF NOT EXISTS guest_nonce text;
ALTER TABLE momentitos_cards ADD COLUMN IF NOT EXISTS recovery_hash text;
ALTER TABLE momentitos_cards ADD COLUMN IF NOT EXISTS creation_hash text;

CREATE UNIQUE INDEX IF NOT EXISTS momentitos_recovery ON momentitos_cards (recovery_hash);
CREATE UNIQUE INDEX IF NOT EXISTS momentitos_creation ON momentitos_cards (creation_hash);
CREATE INDEX IF NOT EXISTS momentitos_retention ON momentitos_cards (created_at);

-- A reservation survives deletion for the retry window, without the card or its credentials.
CREATE TABLE IF NOT EXISTS momentitos_creations (
  key_hash text PRIMARY KEY,
  nonce text NOT NULL,
  expires_at text NOT NULL
);
CREATE INDEX IF NOT EXISTS momentitos_creation_expiry ON momentitos_creations (expires_at);

CREATE TABLE IF NOT EXISTS momentitos_rate_limits (
  bucket_hash text PRIMARY KEY,
  hits integer NOT NULL,
  expires_at text NOT NULL
);
CREATE INDEX IF NOT EXISTS momentitos_rate_expiry ON momentitos_rate_limits (expires_at);
