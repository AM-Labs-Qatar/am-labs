-- Optional free-text note from the intake “anything else?” step.
ALTER TABLE clients ADD COLUMN extra TEXT NOT NULL DEFAULT '';
