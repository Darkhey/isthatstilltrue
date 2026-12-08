CREATE TABLE public.domain_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  email TEXT NOT NULL CHECK (char_length(email) <= 255 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 10 AND 2000),
  domain TEXT NOT NULL DEFAULT 'isthatstilltrue.com' CHECK (domain = 'isthatstilltrue.com'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.domain_inquiries TO service_role;

ALTER TABLE public.domain_inquiries ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_domain_inquiries_created_at ON public.domain_inquiries (created_at DESC);