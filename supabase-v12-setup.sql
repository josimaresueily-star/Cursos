-- =====================================================================
-- FalaFácil v12.1 — SQL para Ranking Semanal + Notificações Diárias
-- Cole no SQL Editor do seu projeto Supabase e clique em RUN
-- =====================================================================

create table if not exists public.weekly_leaderboard (
  user_id uuid references auth.users(id) on delete cascade,
  week_key text not null,
  display_name text not null,
  weekly_stars integer not null default 0,
  streak integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, week_key)
);

alter table public.weekly_leaderboard enable row level security;

drop policy if exists "Todos podem ler o ranking semanal" on public.weekly_leaderboard;
create policy "Todos podem ler o ranking semanal"
on public.weekly_leaderboard for select using (true);

drop policy if exists "Usuario gerencia apenas sua linha no ranking" on public.weekly_leaderboard;
create policy "Usuario gerencia apenas sua linha no ranking"
on public.weekly_leaderboard for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create table if not exists public.push_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true,
  times text[] not null default array['08:00', '20:00'],
  timezone text not null default 'Africa/Maputo',
  subscription_json jsonb,
  updated_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;

drop policy if exists "Usuario gerencia apenas sua notificacao" on public.push_subscriptions;
create policy "Usuario gerencia apenas sua notificacao"
on public.push_subscriptions for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
