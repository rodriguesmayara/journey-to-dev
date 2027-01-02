-- Permite ao aluno atualizar sua própria foto de perfil com segurança,
-- e permite que o professor leia/exclua fotos enviadas pelo aluno no bucket avatars.

CREATE OR REPLACE FUNCTION public.set_my_photo_url(new_photo_url text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF new_photo_url IS NOT NULL AND new_photo_url NOT LIKE (auth.uid()::text || '/%') THEN
    RAISE EXCEPTION 'Caminho de foto inválido';
  END IF;

  UPDATE public.students
  SET photo_url = new_photo_url
  WHERE user_id = auth.uid();
END;
$$;

GRANT EXECUTE ON FUNCTION public.set_my_photo_url(text) TO authenticated;

CREATE POLICY "teacher read student avatar files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'avatars'
    AND EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.user_id::text = (storage.foldername(name))[1]
        AND s.owner_id = auth.uid()
    )
  );

CREATE POLICY "teacher delete student avatar files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'avatars'
    AND EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.user_id::text = (storage.foldername(name))[1]
        AND s.owner_id = auth.uid()
    )
  );

CREATE POLICY "student read assigned avatar file"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'avatars'
    AND EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.photo_url = name
        AND s.user_id = auth.uid()
    )
  );
