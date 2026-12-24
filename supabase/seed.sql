-- =============================================================================
-- VEYRA Development Seed Data
-- Seeds the curated skills taxonomy.
-- NOTE: Sample profiles & opportunities live in lib/demo/data.ts so they remain
-- clearly separated from real authenticated database records unless you choose
-- to create real Supabase auth users for them.
-- =============================================================================

insert into public.skills (name, slug, category) values
  ('Distributed Systems', 'distributed-systems', 'Engineering & AI'),
  ('Cloud Architecture', 'cloud-architecture', 'Engineering & AI'),
  ('AI Strategy', 'ai-strategy', 'Engineering & AI'),
  ('Machine Learning', 'machine-learning', 'Engineering & AI'),
  ('Technical Due Diligence', 'technical-due-diligence', 'Engineering & AI'),
  ('Platform Engineering', 'platform-engineering', 'Engineering & AI'),
  ('Cybersecurity', 'cybersecurity', 'Engineering & AI'),
  ('Fractional CFO', 'fractional-cfo', 'Finance & M&A'),
  ('M&A Advisory', 'ma-advisory', 'Finance & M&A'),
  ('Fundraising', 'fundraising', 'Finance & M&A'),
  ('Financial Modeling', 'financial-modeling', 'Finance & M&A'),
  ('Board Governance', 'board-governance', 'Business Connections'),
  ('Go-To-Market', 'go-to-market', 'Product Strategy'),
  ('Product Strategy', 'product-strategy', 'Product Strategy'),
  ('B2B SaaS', 'b2b-saas', 'Product Strategy'),
  ('Executive Coaching', 'executive-coaching', 'Mentorship'),
  ('Career Transition', 'career-transition', 'Mentorship'),
  ('Supply Chain', 'supply-chain', 'Operations'),
  ('Global Operations', 'global-operations', 'Operations'),
  ('Manufacturing Scale', 'manufacturing-scale', 'Operations'),
  ('Regulatory Affairs', 'regulatory-affairs', 'Healthcare & Biotech'),
  ('Clinical Trials', 'clinical-trials', 'Healthcare & Biotech'),
  ('Biotech Strategy', 'biotech-strategy', 'Healthcare & Biotech'),
  ('CleanTech', 'cleantech', 'CleanTech'),
  ('Industrial Robotics', 'industrial-robotics', 'CleanTech'),
  ('Energy Storage', 'energy-storage', 'CleanTech'),
  ('Leadership', 'leadership', 'Mentorship'),
  ('Negotiation', 'negotiation', 'Business Connections'),
  ('International Expansion', 'international-expansion', 'Business Connections'),
  ('Enterprise Sales', 'enterprise-sales', 'Business Connections')
on conflict (slug) do nothing;
