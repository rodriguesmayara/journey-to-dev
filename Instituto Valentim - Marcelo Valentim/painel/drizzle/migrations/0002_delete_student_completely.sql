CREATE OR REPLACE FUNCTION public.delete_student_completely(student_uuid uuid)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  PERFORM id FROM public.students WHERE id = student_uuid AND owner_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Student not found'; END IF;
  DELETE FROM public.lessons WHERE student_id = student_uuid AND owner_id = auth.uid();
  DELETE FROM public.payments WHERE student_id = student_uuid AND owner_id = auth.uid();
  DELETE FROM public.students WHERE id = student_uuid AND owner_id = auth.uid();
END;
$$;
REVOKE ALL ON FUNCTION public.delete_student_completely(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_student_completely(uuid) TO authenticated;