-- Statistiques de visites, sans cookie ni donnée personnelle. À coller dans Supabase > SQL Editor > Run.
-- On garde seulement : le jour, la page, la langue, le site d'où l'on vient et mobile/ordinateur.
-- Ni adresse IP, ni identifiant de visiteur : aucun bandeau cookies n'est nécessaire.

create table if not exists public.visites (
  id bigint generated always as identity primary key,
  jour date not null default (now() at time zone 'Europe/Paris')::date,
  page text not null check (page ~ '^[a-z0-9-]{1,40}\.html$'),
  langue text not null check (langue in ('fr','en')),
  source text check (source ~ '^[a-z0-9.-]{1,80}$'),
  ecran text not null check (ecran in ('mobile','ordi'))
);
create index if not exists visites_jour on public.visites (jour);
alter table public.visites enable row level security;  -- aucune lecture directe, ni pour le public ni pour l'admin

-- Le site appelle cette fonction à chaque page vue
create or replace function public.compter(p text, l text, s text, e text) returns void
language sql security definer set search_path = public as $$
  insert into visites (page, langue, source, ecran)
  values (lower(p), l, nullif(lower(left(s, 80)), ''), e);
$$;
grant execute on function public.compter(text, text, text, text) to anon, authenticated;

-- Tableau de bord du modérateur (admin.html, onglet « Visites »)
create or replace function public.stats_visites(nb_jours int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare auj date := (now() at time zone 'Europe/Paris')::date; debut date := auj - greatest(1, least(nb_jours, 366)) + 1;
begin
  if not est_admin() then raise exception 'reserve au moderateur' using errcode = '42501'; end if;
  return jsonb_build_object(
    'auj', (select count(*) from visites where jour = auj),
    'sem', (select count(*) from visites where jour > auj - 7),
    'periode', (select count(*) from visites where jour >= debut),
    'mobile', (select count(*) from visites where jour >= debut and ecran = 'mobile'),
    'en', (select count(*) from visites where jour >= debut and langue = 'en'),
    'jours', (select coalesce(jsonb_agg(jsonb_build_object('j', d::date, 'n', (select count(*) from visites v where v.jour = d::date)) order by d), '[]')
              from generate_series(debut, auj, interval '1 day') d),
    'pages', (select coalesce(jsonb_agg(x order by x.n desc), '[]') from (
              select page, count(*) n, count(*) filter (where langue = 'en') en, count(*) filter (where jour > auj - 7) sem
              from visites where jour >= debut group by page) x),
    'sources', (select coalesce(jsonb_agg(x order by x.n desc), '[]') from (
              select source, count(*) n from visites where jour >= debut and source is not null
              group by source order by n desc limit 15) x)
  );
end;
$$;
grant execute on function public.stats_visites(int) to authenticated;
