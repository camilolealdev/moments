CREATE TABLE IF NOT EXISTS momentitos_cards (
  owner_hash text PRIMARY KEY,
  guest_hash text UNIQUE NOT NULL,
  module text NOT NULL,
  sender text NOT NULL,
  recipient text NOT NULL,
  message text NOT NULL,
  plan text NOT NULL,
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent','requested','approved','redeemed','declined','cancelled')),
  created_at text NOT NULL,
  requested_at text,
  approved_at text,
  closed_at text,
  proposal text
);
