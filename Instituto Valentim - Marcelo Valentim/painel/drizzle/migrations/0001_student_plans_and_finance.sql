ALTER TABLE public.students
  ADD COLUMN instruments text[] NOT NULL DEFAULT '{}',
  ADD COLUMN plan_type text NOT NULL DEFAULT 'nenhum',
  ADD COLUMN plan_start date,
  ADD COLUMN plan_expires date,
  ADD COLUMN plan_value numeric(10,2) NOT NULL DEFAULT 0,
  ADD COLUMN mentoring text NOT NULL DEFAULT 'nao',
  ADD COLUMN payment_day integer;
UPDATE public.students SET instruments = ARRAY[instrument] WHERE instrument <> '';
COMMENT ON COLUMN public.students.instrument IS 'DEPRECATED: replaced by instruments';

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  student_id uuid REFERENCES public.students(id) ON DELETE SET NULL,
  kind text NOT NULL DEFAULT 'plano',
  description text NOT NULL DEFAULT '',
  amount numeric(10,2) NOT NULL DEFAULT 0,
  due_date date NOT NULL DEFAULT current_date,
  paid_at date,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own payments" ON public.payments FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());