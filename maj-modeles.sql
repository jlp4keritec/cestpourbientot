-- Mise à jour : ajoute les 4 affiches comme styles de page. À lancer une fois dans SQL Editor.
alter table public.pages drop constraint if exists pages_theme_check;
alter table public.pages add constraint pages_theme_check
  check (theme in ('alerte','secret','cosmos','sang','labo','propagande','apocalypse','vigilance','humour'));
