CREATE TABLE ai_daily_usage (
  user_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  usage_day date NOT NULL,
  requests integer NOT NULL CHECK (requests > 0),
  PRIMARY KEY (user_id, usage_day)
);
