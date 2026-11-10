ALTER TABLE clients ADD COLUMN stage TEXT NOT NULL DEFAULT 'lead'
  CHECK (stage IN ('lead', 'quoted', 'contracted', 'building', 'live', 'closed'));

ALTER TABLE clients ADD COLUMN contract_status TEXT NOT NULL DEFAULT 'none'
  CHECK (contract_status IN ('none', 'sent', 'signed'));

CREATE INDEX IF NOT EXISTS clients_stage_name_idx ON clients (stage, name, id);
CREATE INDEX IF NOT EXISTS clients_contract_status_name_idx ON clients (contract_status, name, id);

UPDATE clients
SET stage = 'live', contract_status = 'signed'
WHERE id IN (SELECT DISTINCT client_id FROM projects WHERE url != '');
