-- Run this in Supabase SQL Editor
CREATE TABLE IF NOT EXISTS delete_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id uuid NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used boolean DEFAULT false
);

-- Index for fast token lookups
CREATE INDEX IF NOT EXISTS delete_requests_token_idx ON delete_requests(token);
