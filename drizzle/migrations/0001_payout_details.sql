CREATE TABLE public.payout_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  account_holder text NOT NULL,
  bank_name text NOT NULL,
  account_number text NOT NULL,
  routing_code text NOT NULL,
  id_document_path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.payout_details TO authenticated;
GRANT ALL ON public.payout_details TO service_role;

ALTER TABLE public.payout_details ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_approved_applicant(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.applications WHERE user_id = _user_id AND status = 'approved');
$$;
REVOKE ALL ON FUNCTION public.is_approved_applicant(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_approved_applicant(uuid) TO authenticated, service_role;

CREATE POLICY "Approved applicants read own payout details" ON public.payout_details
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Approved applicants add own payout details" ON public.payout_details
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id AND public.is_approved_applicant((select auth.uid())));
CREATE POLICY "Approved applicants edit own payout details" ON public.payout_details
  FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id AND public.is_approved_applicant((select auth.uid())))
  WITH CHECK ((select auth.uid()) = user_id AND public.is_approved_applicant((select auth.uid())));

CREATE POLICY "Approved applicants add own ID document" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'id-documents'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND public.is_approved_applicant((select auth.uid()))
  );
CREATE POLICY "Applicants read own ID document" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'id-documents'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );
CREATE POLICY "Approved applicants replace own ID document" ON storage.objects
  FOR UPDATE TO authenticated USING (
    bucket_id = 'id-documents'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND public.is_approved_applicant((select auth.uid()))
  );