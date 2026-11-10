ALTER TABLE clients ADD COLUMN quote_url TEXT NOT NULL DEFAULT '';

UPDATE clients
SET quote_url = '/quotes/Sushinaa-AM-Labs-Quotation.pdf'
WHERE name = 'Sushinaa' AND quote_url = '';
