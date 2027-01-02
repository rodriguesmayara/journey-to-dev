-- Adiciona suporte a link de pagamento (ex.: InfinitePay) por aluno e por tipo de plano.

ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS payment_link text;

CREATE TABLE IF NOT EXISTS public.plan_payment_links (
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_type text NOT NULL,
  payment_link text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, plan_type)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.plan_payment_links TO authenticated;
GRANT ALL ON public.plan_payment_links TO service_role;

ALTER TABLE public.plan_payment_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "teacher manage plan payment links"
  ON public.plan_payment_links
  FOR ALL TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "student view own plan payment link"
  ON public.plan_payment_links
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.user_id = auth.uid()
        AND s.owner_id = plan_payment_links.owner_id
        AND s.plan_type = plan_payment_links.plan_type
    )
  );
