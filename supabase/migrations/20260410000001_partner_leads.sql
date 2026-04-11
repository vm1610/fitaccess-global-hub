-- Partner interest / lead capture table
CREATE TABLE IF NOT EXISTS partner_leads (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_name    TEXT NOT NULL,
  city        TEXT NOT NULL,
  country     TEXT NOT NULL DEFAULT 'US',
  category    TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  monthly_capacity INTEGER,
  notes       TEXT,
  status      TEXT NOT NULL DEFAULT 'new', -- new | contacted | signed | declined
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Only admins/service role can read leads; anyone can insert
ALTER TABLE partner_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit a partner lead" ON partner_leads
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role reads leads" ON partner_leads
  FOR SELECT USING (false); -- only accessible via service_role key / dashboard
