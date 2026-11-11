ALTER TABLE clients ADD COLUMN idea TEXT NOT NULL DEFAULT '';
ALTER TABLE clients ADD COLUMN example TEXT NOT NULL DEFAULT '';
ALTER TABLE clients ADD COLUMN budget TEXT NOT NULL DEFAULT ''
  CHECK (budget IN ('', 'under-5', '5-15', '15-40', 'unsure'));
ALTER TABLE clients ADD COLUMN locale TEXT NOT NULL DEFAULT 'en'
  CHECK (locale IN ('en', 'ar'));
