-- ============================================================================
-- FalaFácil Academy — Schema SQL Completo (Banco Isolado: mrncuwphauwpwxbxxqga)
-- Execute no SQL Editor do Supabase caso ainda não tenha rodado.
-- ============================================================================

-- 1. Tabela de progresso dos alunos
CREATE TABLE IF NOT EXISTS public.user_progress (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  xp INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 1,
  completed_lessons JSONB DEFAULT '[]'::jsonb,
  state_json JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.user_progress
  ADD COLUMN IF NOT EXISTS state_json JSONB DEFAULT '{}'::jsonb;

-- 2. Tabela de perfis e controle de aprovação (Admin vs Aluno)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'student' CHECK (role IN ('admin', 'student')),
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Ativar Row Level Security (RLS)
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 4. Função auxiliar para verificar se o utilizador autenticado é Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- 5. Políticas de segurança para public.profiles
DROP POLICY IF EXISTS "Utilizador ve proprio perfil" ON public.profiles;
CREATE POLICY "Utilizador ve proprio perfil" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admin ve todos os perfis" ON public.profiles;
CREATE POLICY "Admin ve todos os perfis" ON public.profiles
  FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "Admin atualiza qualquer perfil" ON public.profiles;
CREATE POLICY "Admin atualiza qualquer perfil" ON public.profiles
  FOR UPDATE USING (public.is_admin());

-- 6. Políticas de segurança para public.user_progress (apenas aprovados ou admin)
DROP POLICY IF EXISTS "Aluno aprovado acede ao proprio progresso" ON public.user_progress;
CREATE POLICY "Aluno aprovado acede ao proprio progresso" ON public.user_progress
  FOR ALL USING (
    auth.uid() = user_id AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND (approved = TRUE OR role = 'admin')
    )
  );

-- 7. Gatilho automático ao criar conta via Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, approved)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'student',
    FALSE
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_progress (user_id, xp, streak, completed_lessons, state_json)
  VALUES (NEW.id, 0, 1, '[]'::jsonb, '{}'::jsonb)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 8. Permissões para roles do Supabase
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_progress TO authenticated;
