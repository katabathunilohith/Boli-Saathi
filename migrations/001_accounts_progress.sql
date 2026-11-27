CREATE TABLE accounts (
  id uuid PRIMARY KEY,
  username text NOT NULL,
  username_key text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  language text NOT NULL CHECK (language IN ('en', 'hi', 'te')),
  terms_version text NOT NULL,
  accepted_terms_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE account_sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX account_sessions_user_id ON account_sessions(user_id);
CREATE INDEX account_sessions_expiry ON account_sessions(expires_at);

CREATE TABLE auth_attempts (
  bucket text PRIMARY KEY,
  requests integer NOT NULL CHECK (requests > 0),
  reset_at timestamptz NOT NULL
);

CREATE TABLE progress_events (
  user_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  event_id uuid NOT NULL,
  mode text NOT NULL CHECK (mode IN ('notice','homework','question','book','reading','practical')),
  correct smallint NOT NULL CHECK (correct >= 0),
  total smallint NOT NULL CHECK (total BETWEEN 0 AND 100 AND correct <= total),
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id, event_id)
);
CREATE INDEX progress_user_time ON progress_events(user_id, completed_at);
