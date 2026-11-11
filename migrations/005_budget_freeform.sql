-- Budget becomes free text (quick-reply label or a typed amount).
-- SQLite cannot alter CHECK constraints in place, so rebuild clients.

PRAGMA foreign_keys = OFF;

CREATE TABLE clients_budget_freeform (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  contact_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  paid_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (paid_status IN ('paid', 'unpaid', 'overdue')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'lead'
    CHECK (stage IN ('lead', 'quoted', 'contracted', 'building', 'live', 'closed')),
  contract_status TEXT NOT NULL DEFAULT 'none'
    CHECK (contract_status IN ('none', 'sent', 'signed')),
  quote_url TEXT NOT NULL DEFAULT '',
  idea TEXT NOT NULL DEFAULT '',
  example TEXT NOT NULL DEFAULT '',
  budget TEXT NOT NULL DEFAULT '',
  locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar'))
);

INSERT INTO clients_budget_freeform (
  id, name, contact_name, email, phone, paid_status, created_at, updated_at,
  stage, contract_status, quote_url, idea, example, budget, locale
)
SELECT
  id, name, contact_name, email, phone, paid_status, created_at, updated_at,
  stage, contract_status, quote_url, idea, example,
  CASE budget
    WHEN 'under-5' THEN 'Under 5,000 QAR'
    WHEN '5-15' THEN '5,000 – 15,000 QAR'
    WHEN '15-40' THEN '15,000 – 40,000 QAR'
    WHEN 'unsure' THEN 'Not sure yet'
    ELSE budget
  END,
  locale
FROM clients;

DROP TABLE clients;
ALTER TABLE clients_budget_freeform RENAME TO clients;

CREATE INDEX IF NOT EXISTS clients_name_idx ON clients (name, id);
CREATE INDEX IF NOT EXISTS clients_paid_status_name_idx ON clients (paid_status, name, id);
CREATE INDEX IF NOT EXISTS clients_email_idx ON clients (email);
CREATE INDEX IF NOT EXISTS clients_contact_name_idx ON clients (contact_name);
CREATE INDEX IF NOT EXISTS clients_stage_name_idx ON clients (stage, name, id);
CREATE INDEX IF NOT EXISTS clients_contract_status_name_idx ON clients (contract_status, name, id);

PRAGMA foreign_keys = ON;
