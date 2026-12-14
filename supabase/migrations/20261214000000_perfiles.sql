-- Aplicada en el proyecto Supabase "revende" (oqomqvtbtbxnidmzuvyf)
create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null default '',
  barrio text not null default '',
  avatar_url text,
  plan text not null default 'gratis' check (plan in ('gratis','pro')),
  creado timestamptz not null default now()
);
alter table public.perfiles enable row level security;
create policy "Perfiles visibles para todos" on public.perfiles for select using (true);
create policy "Cada uno edita su perfil" on public.perfiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create or replace function public.crear_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre, barrio)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre',''), coalesce(new.raw_user_meta_data->>'barrio',''));
  return new;
end; $$;
revoke execute on function public.crear_perfil() from public, anon, authenticated;
create trigger al_registrarse after insert on auth.users for each row execute function public.crear_perfil();
