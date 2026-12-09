-- Concours « C'est pour bientôt » : à coller dans Supabase > SQL Editor > Run

-- 1. Les pages des participants
create table public.pages (
  id bigint generated always as identity primary key,
  pseudo text not null check (char_length(pseudo) between 1 and 40),
  titre text not null check (char_length(titre) between 1 and 80),
  sous_titre text check (char_length(sous_titre) <= 160),
  fin timestamptz not null check (fin < '3000-01-01'),
  theme text not null default 'alerte' check (theme in ('alerte','secret','cosmos','sang','labo','propagande','apocalypse','vigilance','humour')),
  accent text not null default '#d8221a' check (accent ~ '^#[0-9a-fA-F]{6}$'),
  hero text,
  blocs jsonb not null default '[]' check (jsonb_typeof(blocs) = 'array' and jsonb_array_length(blocs) <= 4 and pg_column_size(blocs) < 8000),
  votes integer not null default 0,
  publie boolean not null default false,   -- MODÉRATION : cocher pour publier
  created_at timestamptz not null default now()
);
alter table public.pages enable row level security;
grant select, insert on public.pages to anon, authenticated;

-- Le public ne voit que les pages validées, et peut en proposer de nouvelles (jamais déjà publiées)
create policy "lecture des pages publiees" on public.pages for select using (publie);
create policy "proposition" on public.pages for insert with check (publie = false and votes = 0 and fin > now());

-- Vote : +1 seulement, et seulement sur une page publiée
create or replace function public.voter(pid bigint) returns void
language sql security definer set search_path = public as $$
  update pages set votes = votes + 1 where id = pid and publie;
$$;
grant execute on function public.voter(bigint) to anon;

-- 2. Les images (dossier public en lecture, ajout seulement, 3 Mo max, JPEG)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images', 'images', true, 3145728, array['image/jpeg']);
create policy "ajout d'images" on storage.objects for insert to anon with check (bucket_id = 'images');
