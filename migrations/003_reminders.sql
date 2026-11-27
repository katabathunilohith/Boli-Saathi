CREATE TABLE notice_reminders (
  user_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  id uuid NOT NULL,
  label text NOT NULL CHECK (length(label) BETWEEN 1 AND 160),
  due_at timestamptz NOT NULL,
  PRIMARY KEY(user_id,id)
);
CREATE INDEX notice_reminders_due ON notice_reminders(user_id,due_at);
