-- Fil de veille IA : historique des articles. À coller dans Supabase > SQL Editor > Run.
create table if not exists public.articles (
  id bigint generated always as identity primary key,
  url text not null unique,
  titre text not null,
  resume text,
  source text not null,
  categorie text not null check (categorie in ('drole','serieux')),
  publie_le timestamptz not null,
  ajoute_le timestamptz not null default now(),
  masque boolean not null default false   -- cocher pour retirer un article du fil
);
create index if not exists articles_publie_le on public.articles (publie_le desc);
alter table public.articles enable row level security;

-- Le public lit les articles non masqués ; personne ne peut écrire depuis le site.
grant select on public.articles to anon, authenticated;
grant select, insert on public.articles to service_role;
create policy "lecture du fil" on public.articles for select using (not masque);
-- Le modérateur peut masquer un article.
grant update on public.articles to authenticated;
create policy "admin masque" on public.articles for update to authenticated using (public.est_admin()) with check (public.est_admin());
