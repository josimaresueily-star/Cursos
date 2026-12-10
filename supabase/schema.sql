-- Execute este SQL no SQL Editor do seu painel Supabase
-- Cria a tabela de progresso sincronizado e protege os dados por aluno (RLS)

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  xp integer not null default 0,
  streak integer not null default 1,
  completed_lessons jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

create policy "Aluno ve seu proprio progresso"
  on public.user_progress for select
  using (auth.uid() = user_id);

create policy "Aluno insere seu proprio progresso"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

create policy "Aluno atualiza seu proprio progresso"
  on public.user_progress for update
  using (auth.uid() = user_id);
