ALTER TABLE accounts DROP CONSTRAINT accounts_language_check,
  ADD CONSTRAINT accounts_language_check CHECK (language IN ('en', 'hi', 'te', 'ta', 'kn'));
