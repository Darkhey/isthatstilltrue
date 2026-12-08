CREATE TABLE public.cached_facts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country text NOT NULL,
  graduation_year integer NOT NULL,
  facts_data jsonb NOT NULL,
  education_system_problems jsonb NOT NULL DEFAULT '[]'::jsonb,
  avg_quality numeric NOT NULL DEFAULT 0,
  hit_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (country, graduation_year)
);
GRANT SELECT ON public.cached_facts TO anon, authenticated;
GRANT ALL ON public.cached_facts TO service_role;
ALTER TABLE public.cached_facts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read cached facts" ON public.cached_facts FOR SELECT USING (true);

CREATE OR REPLACE FUNCTION public.invalidate_cached_facts_on_report()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.cached_facts WHERE country = NEW.country AND graduation_year = NEW.graduation_year;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.invalidate_cached_facts_on_report() FROM public, anon, authenticated;
CREATE TRIGGER fact_report_invalidates_cache AFTER INSERT ON public.fact_reports
FOR EACH ROW EXECUTE FUNCTION public.invalidate_cached_facts_on_report();