# C'est pour bientôt

Compte à rebours parodique vers la fin du monde, avec un concours où chacun crée sa propre page.

- `index.html` : la page principale
- `creer.html` : l'éditeur de page des participants
- `propheties.html` : la galerie des pages validées, avec les votes
- `page.html#p-ID` : la page d'un participant
- `contest.js` : la logique du concours. Renseigner `CFG.url` et `CFG.key` (Supabase) pour passer du mode aperçu au mode en ligne
- `schema.sql` : à exécuter une fois dans Supabase, dans SQL Editor

Modération : dans Supabase, Table Editor, table `pages`, cocher `publie` pour publier une page.
