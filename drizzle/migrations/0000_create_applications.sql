CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  age_range text NOT NULL,
  country text NOT NULL,
  address_line1 text NOT NULL,
  address_line2 text NOT NULL DEFAULT '',
  city text NOT NULL,
  region text NOT NULL DEFAULT '',
  postal_code text NOT NULL,
  situation text NOT NULL,
  status text NOT NULL DEFAULT 'submitted',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.applications TO authenticated;
GRANT INSERT (user_id, full_name, email, phone, age_range, country, address_line1, address_line2, city, region, postal_code, situation) ON public.applications TO authenticated;
GRANT UPDATE (full_name, email, phone, age_range, country, address_line1, address_line2, city, region, postal_code, situation, updated_at) ON public.applications TO authenticated;
GRANT ALL ON public.applications TO service_role;

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Applicants read own application" ON public.applications
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Applicants create own application" ON public.applications
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Applicants edit own application" ON public.applications
  FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);