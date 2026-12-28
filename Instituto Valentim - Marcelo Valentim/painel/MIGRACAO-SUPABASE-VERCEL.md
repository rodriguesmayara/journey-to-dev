# Guia de Migração: Novo Supabase + Painel de Alunos + Vercel

Este guia reúne o passo a passo para colocar a nova versão no ar quando você estiver com o professor Marcelo.

---

## 1. Criar o novo projeto no Supabase (conta do Instituto / Marcelo)

1. Acesse [supabase.com](https://supabase.com) e crie uma conta gratuita (ex.: com o e-mail do Instituto ou do Marcelo).
2. Clique em **New project**:
   - **Name:** `institutovalentim-painel`
   - **Region:** **South America (São Paulo) — `sa-east-1`**
3. No menu lateral do Supabase, abra **SQL Editor** e execute, na ordem, os arquivos da pasta `drizzle/migrations/`:
   1. `0000_migration.sql`
   2. `0001_student_plans_and_finance.sql`
   3. `0002_delete_student_completely.sql`
   4. `0003_prevent_lesson_schedule_conflicts.sql`
   5. `0004_student_photos.sql`
   6. `0005_allow_group_lessons_same_slot.sql`
   7. `0006_restrict_access_and_developer.sql`
   8. `0007_student_portal_and_materials.sql` _(nova migração do Painel de Alunos, Materiais e Lições de Casa)_
4. Em **Authentication → URL Configuration**:
   - **Site URL:** `https://<seu-dominio-no-vercel>.vercel.app`
   - **Redirect URLs:** adicione `https://<seu-dominio-no-vercel>.vercel.app/auth?definir-senha=1`
5. Em **Project Settings → API**, copie:
   - `Project URL` (`VITE_SUPABASE_URL` e `SUPABASE_URL`)
   - `anon / public` key (`VITE_SUPABASE_ANON_KEY` e `SUPABASE_ANON_KEY`)
   - `service_role` key (`SUPABASE_SERVICE_ROLE_KEY`) _(somente para variáveis de servidor no Vercel — nunca coloque no código!)_

---

## 2. Importar os dados atuais (se houver alunos/aulas no Lovable)

1. No projeto antigo, exporte as tabelas `students`, `lessons`, `availability` e `payments` em CSV ou SQL (`INSERT`).
2. Importe no novo Supabase respeitando a ordem:
   1. `students`
   2. `availability`
   3. `lessons`
   4. `payments`
3. Depois, no Painel do Professor (`/painel` → aba **Alunos**), preencha o **e-mail** de cada aluno ativo e clique em **Convidar aluno** para ele receber o link e criar a senha.

---

## 3. Publicar no Vercel

1. Suba este repositório para o GitHub (ou importe o projeto no painel do Vercel).
2. Nas configurações do projeto no Vercel:
   - **Build Command:** `NITRO_PRESET=vercel npm run build`
   - **Environment Variables:**
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `OPENAI_API_KEY` _(opcional, apenas se usar a aba Buscar com IA)_
3. Faça o **Deploy**.
