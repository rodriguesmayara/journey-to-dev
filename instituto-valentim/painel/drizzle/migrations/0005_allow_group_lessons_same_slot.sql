CREATE OR REPLACE FUNCTION public.prevent_lesson_schedule_conflicts()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE new_group boolean;
BEGIN
  IF NEW.duration_min < 1 THEN
    RAISE EXCEPTION 'A duração da aula deve ser positiva.' USING ERRCODE = '23514';
  END IF;
  IF NEW.status = 'cancelada' THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' THEN
    IF NEW.owner_id = OLD.owner_id AND NEW.student_id = OLD.student_id AND NEW.starts_at = OLD.starts_at AND NEW.duration_min = OLD.duration_min AND OLD.status <> 'cancelada' THEN RETURN NEW; END IF;
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.owner_id::text, 0));
  SELECT s.plan_type LIKE 'grupo%' INTO new_group FROM public.students s WHERE s.id = NEW.student_id;
  IF EXISTS (
    SELECT 1 FROM public.lessons l JOIN public.students s ON s.id = l.student_id
    WHERE l.owner_id = NEW.owner_id AND l.id <> NEW.id AND l.status <> 'cancelada'
      AND l.starts_at < NEW.starts_at + make_interval(mins => NEW.duration_min)
      AND NEW.starts_at < l.starts_at + make_interval(mins => l.duration_min)
      AND NOT (coalesce(new_group, false) AND s.plan_type LIKE 'grupo%'
               AND l.starts_at = NEW.starts_at AND l.duration_min = NEW.duration_min)
  ) THEN
    RAISE EXCEPTION 'Já existe uma aula nesse horário. Escolha outro horário.' USING ERRCODE = '23P01';
  END IF;
  RETURN NEW;
END;
$$;