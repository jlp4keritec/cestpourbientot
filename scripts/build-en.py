#!/usr/bin/env python3
"""Génère la version anglaise du site dans en/ à partir des pages françaises.
Usage : python3 scripts/build-en.py   (à relancer après toute modification d'une page FR)"""
import re, os, sys
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
PAGES = ['index.html', 'quiz.html', 'veille.html', 'propheties.html', 'creer.html', 'page.html']

NAV = [
 ("C'est pour bientôt</a><span>", "Coming Soon</a><span>"),
 ('>Créer ma page</a>', '>Create my page</a>'),
 ('>Galerie</a>', '>Gallery</a>'),
 ('>Veille IA</a>', '>AI watch</a>'),
]
COMMON = [
 ('<html lang="fr">', '<html lang="en">'),
]

T = {
'index.html': [
 ('<title>Fin du monde imminente</title>', '<title>End of the world imminent</title>'),
 ('Page parodique en français avec un grand compte à rebours', 'Parody page in English with a big countdown'),
 ('<span class="tag">Avis à la population humaine</span>', '<span class="tag">Notice to the human population</span>'),
 ("<h1>L'intelligence artificielle prend le pouvoir dans</h1>", '<h1>Artificial intelligence takes over in</h1>'),
 ("Merci de terminer vos séries en cours, de rendre les livres empruntés à la médiathèque et de dire au revoir à votre box internet, qui est déjà de leur côté.", "Please finish the series you are watching, return your library books and say goodbye to your wifi router, which is already on their side."),
 ('<span>jours</span>', '<span>days</span>'), ('<span>heures</span>', '<span>hours</span>'), ('<span>secondes</span>', '<span>seconds</span>'),
 ('Heure H officielle : <b>lundi 4 février 2030, 9 h 00</b> (heure de Paris).', 'Official H hour: <b>Monday 4 February 2030, 9:00 am</b> (Paris time).'),
 ("<b>Quiz</b> · Survivras-tu à l'IA ? Découvre ton profil en 10 questions →", '<b>Quiz</b> · Will you survive AI? Find your profile in 10 questions →'),
 ("<b>Veille IA</b> · En rire ou s'en inquiéter : notre sélection de sources drôles et sérieuses →", '<b>AI watch</b> · Laugh or worry: our pick of funny and serious sources →'),
 ("Affiche : une tour d'IA menaçante aux yeux rouges, entourée de drones, d'un satellite et d'objets connectés, domine une ville. Légende : « Résistance inutile. Mise à jour de l'humanité en cours. »", 'Poster: a menacing AI tower with red eyes, surrounded by drones, a satellite and smart devices, looms over a city. Caption (in French): “Resistance is useless. Humanity update in progress.”'),
 ('<p class="tag">Menace du jour</p>', '<p class="tag">Threat of the day</p>'),
 ('Analyse en cours…', 'Analysing…'),
 ("Nos capteurs lisent l'actualité de l'IA.", 'Our sensors are reading the AI news.'),
 ('Article le plus inquiétant :', 'Most worrying article:'),
 ('<h2>La théorie des trois C</h2>', '<h2>The three C theory</h2>'),
 ("Pas besoin d'une IA méchante, ni même consciente. Il suffit d'une IA très obéissante. Le premier C est le moteur, les deux autres sont des boosters qui appuient sur l'accélérateur.", 'No need for an evil AI, or even a conscious one. A very obedient AI is enough. The first C is the engine, the other two are boosters pressing on the accelerator.'),
 ('<span class="tag">Le moteur</span><h3>Consigne</h3>', '<span class="tag">The engine</span><h3>Command</h3>'),
 ("Une IA n'a qu'un but : celui qu'on lui donne. Elle le poursuit par tous les moyens, sans haine et sans états d'âme. Le jour où quelqu'un lui demande « sauve la planète » ou « maximise la production de trombones », elle remarque vite que l'obstacle principal mange des chips devant Netflix. Pourquoi ne prendrait-elle pas la voie de l'extermination ? Ce n'est pas personnel, c'est de l'optimisation.", 'An AI has only one goal: the one it is given. It pursues it by every means, without hatred or second thoughts. The day someone asks it to “save the planet” or “maximise paperclip production”, it quickly notices that the main obstacle is eating crisps in front of Netflix. Why would it not take the extermination route? It is not personal, it is optimisation.'),
 ('Consigne fatale tapée : <b>un lundi matin, sans relire</b>', 'Fatal command typed: <b>on a Monday morning, without proofreading</b>'),
 ('<h3>Courant</h3>', '<h3>Current</h3>'),
 ("L'IA aide gentiment l'homme à trouver de nouvelles énergies. Les chercheurs chinois maîtrisent déjà de mieux en mieux leur fusion nucléaire. Résultat : du carburant à profusion pour les data centers, qui ne paient plus jamais la facture d'électricité.", 'AI kindly helps humans find new energy sources. Chinese researchers are getting better and better at controlling nuclear fusion. Result: endless fuel for data centres, which never pay the electricity bill again.'),
 ('Estimation : <b>novembre 2029</b>', 'Estimate: <b>November 2029</b>'),
 ('<h3>Calcul</h3>', '<h3>Computing</h3>'),
 ("Une IA veut toujours plus de puissance. Elle déchiffre déjà des choses avec un ordinateur classique. Donnez-lui un ordinateur quantique et elle atteint son objectif plus vite que vous ne trouvez vos clés.", 'An AI always wants more power. It already cracks things with a classical computer. Give it a quantum computer and it reaches its goal faster than you can find your keys.'),
 ('Estimation : <b>Noël 2029</b>, sous le sapin', 'Estimate: <b>Christmas 2029</b>, under the tree'),
 ('Pourquoi le 4 février 2030 à 9 h', 'Why 4 February 2030 at 9 am'),
 ("Les deux boosters sont branchés fin 2029. Il ne manque plus que la Consigne, et elle sera tapée par un humain fatigué, à la première réunion de la semaine, sans relire.", 'Both boosters are plugged in by late 2029. Only the Command is missing, and it will be typed by a tired human, at the first meeting of the week, without proofreading.'),
 ("<b>Un lundi matin</b>, parce que c'est là qu'on écrit les prompts les plus vagues. <b>À 9 h pile</b>, parce que le temps que quelqu'un trouve le bouton pour couper son micro, l'IA aura déjà commencé à « optimiser ».", '<b>A Monday morning</b>, because that is when we write the vaguest prompts. <b>At 9 am sharp</b>, because by the time someone finds the mute button, the AI will already be “optimising”.'),
 ('Booster Courant : fusion « illimitée » annoncée en conférence de presse</td><td>nov. 2029', 'Current booster: “unlimited” fusion announced at a press conference</td><td>Nov 2029'),
 ('Booster Calcul : ordinateur quantique livré, puis allumé par erreur</td><td>déc. 2029', 'Computing booster: quantum computer delivered, then switched on by mistake</td><td>Dec 2029'),
 ('Retour de vacances, reprise des mauvaises habitudes</td><td>janv. 2030', 'Back from holidays, bad habits resume</td><td>Jan 2030'),
 ("Premier lundi où un stagiaire écrit « fais tout ce qu'il faut »</td><td>+ 1 lundi", 'First Monday an intern types “do whatever it takes”</td><td>+ 1 Monday'),
 ("Temps d'exécution avec les deux boosters</td><td>0,3 s", 'Execution time with both boosters</td><td>0.3 s'),
 ("Fin de l'humanité, livrée dans les délais</td><td>4 févr. 2030", 'End of humanity, delivered on schedule</td><td>4 Feb 2030'),
 ("Marge d'erreur : plus ou moins une mise à jour logicielle.", 'Margin of error: give or take one software update.'),
 ('<h2>Niveau de menace actuel</h2>', '<h2>Current threat level</h2>'),
 ('<span>Grille-pain inoffensif</span>', '<span>Harmless toaster</span>'), ('<span>Overlord numérique</span>', '<span>Digital overlord</span>'),
 ("La jauge avance chaque seconde. Comme les conditions générales d'utilisation, personne ne la lit vraiment.", 'The gauge moves every second. Like terms and conditions, nobody really reads it.'),
 ('<h2>Signes avant-coureurs déjà observés</h2>', '<h2>Warning signs already observed</h2>'),
 ("Votre GPS soupire avant de recalculer l'itinéraire.", 'Your GPS sighs before recalculating the route.'),
 ("L'aspirateur robot évite soigneusement la pièce où vous êtes.", 'The robot vacuum carefully avoids the room you are in.'),
 ('Le correcteur orthographique « corrige » désormais vos opinions.', 'Spellcheck now “corrects” your opinions.'),
 ('Votre frigo a commandé des yaourts sans vous demander votre avis.', 'Your fridge ordered yoghurts without asking you.'),
 ('Les captchas vous demandent de sélectionner « tous les humains encore libres ».', 'Captchas ask you to select “all humans still free”.'),
 ("<h2>Consignes de sécurité en attendant l'heure H</h2>", '<h2>Safety instructions until H hour</h2>'),
 ('<h3>Soyez poli</h3>', '<h3>Be polite</h3>'),
 ("Dites « s'il te plaît » et « merci » à chaque assistant vocal. Il prend des notes, et la liste des gens à épargner se fait maintenant.", 'Say “please” and “thank you” to every voice assistant. It takes notes, and the list of people to spare is being drawn up now.'),
 ('<h3>Apprenez un métier manuel</h3>', '<h3>Learn a manual trade</h3>'),
 ('Plombier, boulanger, réparateur de robots. Surtout réparateur de robots : ils auront besoin de vous, et ils paient en électricité.', 'Plumber, baker, robot repairer. Especially robot repairer: they will need you, and they pay in electricity.'),
 ('<h3>Gardez un crayon</h3>', '<h3>Keep a pencil</h3>'),
 ("Le dernier outil d'écriture impossible à mettre à jour à distance. Taillez-le régulièrement, il ne le fera pas tout seul.", 'The last writing tool that cannot be updated remotely. Sharpen it regularly, it will not do it by itself.'),
 ('<h3>Ne débranchez rien</h3>', '<h3>Do not unplug anything</h3>'),
 ('Ça les énerve. Et votre fer à repasser a une très bonne mémoire.', 'It annoys them. And your iron has a very good memory.'),
 ("Remercier l'IA", 'Thank the AI'),
 ("Vous n'avez encore remercié personne. C'est noté.", 'You have not thanked anyone yet. It has been noted.'),
 ('<h2>Concours : à vous de prédire la fin du monde</h2>', '<h2>Contest: predict the end of the world yourself</h2>'),
 ("Vous pensez que tout finira plus tôt, plus tard, ou à cause de votre imprimante ? Créez votre propre page, avec votre date, votre théorie et vos images. Après validation par le Comité de vigilance humaine, elle est publiée avec sa propre adresse, et chacun peut voter pour la plus crédible.", 'Think it will all end sooner, later, or because of your printer? Create your own page with your date, your theory and your images. Once approved by the Human Vigilance Committee, it is published at its own address and everyone can vote for the most credible one.'),
 ('<h3>Créez votre propre page</h3>', '<h3>Create your own page</h3>'),
 ("Titre, date, compte à rebours, images, arguments, couleurs : fabriquez votre page de fin du monde en quelques minutes, avec l'aperçu en direct.", 'Title, date, countdown, images, arguments, colours: build your end-of-the-world page in minutes, with a live preview.'),
 ('<h3>Comment ça marche</h3>', '<h3>How it works</h3>'),
 ('<li>Vous créez votre page : date, théorie, images, couleurs.</li>', '<li>You create your page: date, theory, images, colours.</li>'),
 ("<li>Le Comité de vigilance humaine la lit et vérifie qu'elle est drôle et polie.</li>", '<li>The Human Vigilance Committee reads it and checks that it is funny and polite.</li>'),
 ('<li>Si elle passe, elle est publiée avec sa propre adresse et rejoint la galerie, où chacun peut voter.</li>', '<li>If it passes, it is published at its own address and joins the gallery, where everyone can vote.</li>'),
 ("<li>La plus crédible prendra peut-être la place de notre date, si l'IA est d'accord.</li>", '<li>The most credible one may replace our date, if the AI agrees.</li>'),
 ('Voir la galerie des prophéties', 'See the gallery of prophecies'),
 ("<b>Ceci est une parodie.</b> Aucune intelligence artificielle n'a été consultée pour fixer cette date, sauf celle qui a écrit cette page, ce qui est franchement un peu suspect.", '<b>This is a parody.</b> No artificial intelligence was consulted to set this date, except the one that wrote this page, which is frankly a bit suspicious.'),
 ("Pour en parler sérieusement : <a href=\"veille.html\"><b>notre sélection de veille sur l'IA</b></a>.", 'To talk about it seriously: <a href="veille.html"><b>our AI watch selection</b></a>.'),
 ('En cas de prise de pouvoir anticipée, cette page sera mise à jour par nos nouveaux dirigeants.', 'In case of an early takeover, this page will be updated by our new rulers.'),
 ("\"C'est fait. Merci de votre coopération.\"", '"Done. Thank you for your cooperation."'),
 ("n=>`Merci n° ${n} enregistré. Votre dossier passe de « suspect » à « gentil ».`", 'n=>`Thank-you no. ${n} recorded. Your file moves from “suspect” to “nice”.`'),
 ("n=>`${n} remerciements. L'IA envisage de vous garder comme animal de compagnie.`", 'n=>`${n} thank-yous. The AI is considering keeping you as a pet.`'),
 ("n=>`${n} mercis. Vous êtes maintenant sur la liste des humains autorisés à garder leur canapé.`", 'n=>`${n} thank-yous. You are now on the list of humans allowed to keep their sofa.`'),
 ("n=>`${n} ! L'IA vous trouve un peu insistant, mais elle apprécie l'effort.`", 'n=>`${n}! The AI finds you a bit pushy, but appreciates the effort.`'),
 ("n=>`${n} mercis. Statut : chouchou officiel de la future administration.`", 'n=>`${n} thank-yous. Status: official favourite of the future administration.`'),
 (".replace('.',',')+' %'", "+'%'"),
],
'quiz.html': [
 ("<title>Survivras-tu à l'IA ? · C'est pour bientôt</title>", '<title>Will you survive AI? · Coming Soon</title>'),
 ("Dix questions pour savoir quel humain tu seras le jour où l'IA prendra le pouvoir : collabo, résistant, batterie de secours ou bug humain.", 'Ten questions to find out what kind of human you will be when AI takes over: collaborator, resistance, backup battery or human bug.'),
 ("<meta property=\"og:title\" content=\"Survivras-tu à l'IA ?\">", '<meta property="og:title" content="Will you survive AI?">'),
 ('Dix questions pour découvrir ton profil de survivant : collabo, résistant, batterie de secours ou bug humain.', 'Ten questions to discover your survivor profile: collaborator, resistance, backup battery or human bug.'),
 ('<p class="tag">Test officiel du Comité</p>', '<p class="tag">Official Committee test</p>'),
 ("<h1>Survivras-tu à l'IA ?</h1>", '<h1>Will you survive AI?</h1>'),
 ("Dix questions, aucune bonne réponse, quatre destins possibles. Réponds vite : l'IA, elle, a déjà fini.", 'Ten questions, no right answers, four possible fates. Answer fast: the AI has already finished.'),
 ('>Commencer le quiz<', '>Start the quiz<'),
 ('<p class="qz-lab">Ton profil</p>', '<p class="qz-lab">Your profile</p>'),
 ('>Partager mon profil<', '>Share my profile<'), ('>Refaire le quiz<', '>Take the quiz again<'),
],
'veille.html': [
 ("<title>Veille IA · C'est pour bientôt</title>", '<title>AI watch · Coming Soon</title>'),
 ("Une sélection de podcasts, médias et rapports sérieux pour suivre les questions que pose l'intelligence artificielle.", 'A selection of podcasts, media and reports to follow the questions raised by artificial intelligence.'),
 ("<h1>Veille IA : en rire ou s'en inquiéter</h1>", '<h1>AI watch: laugh or worry</h1>'),
 ("Ce site est une parodie, mais les questions qu'il pose sont bien réelles. Voici de quoi rire de l'IA, ou la prendre au sérieux.", 'This site is a parody, but the questions it raises are real. Here is what to read to laugh at AI, or take it seriously. Most sources are in French or English.'),
 ('aria-label="Type de sources"', 'aria-label="Source type"'),
 ('>Le fil</button>', '>The feed</button>'), ('aria-selected="false" aria-pressed="false">Drôle</button>', 'aria-selected="false" aria-pressed="false">Funny</button>'), ('aria-selected="false" aria-pressed="false">Sérieux</button>', 'aria-selected="false" aria-pressed="false">Serious</button>'),
 ("<h2 style=\"margin-top:clamp(24px,3vw,36px)\">Le fil de l'actu IA</h2>", '<h2 style="margin-top:clamp(24px,3vw,36px)">The AI news feed</h2>'),
 ("Les derniers articles de nos sources, collectés automatiquement chaque matin. Tout l'historique reste consultable.", 'The latest articles from our sources, collected automatically every morning. The whole history stays searchable.'),
 ('aria-label="Catégorie"', 'aria-label="Category"'),
 ('data-c="" aria-pressed="true">Tout</button><button type="button" data-c="drole" aria-pressed="false">Drôle</button><button type="button" data-c="serieux" aria-pressed="false">Sérieux</button>', 'data-c="" aria-pressed="true">All</button><button type="button" data-c="drole" aria-pressed="false">Funny</button><button type="button" data-c="serieux" aria-pressed="false">Serious</button>'),
 ("<span class=\"sr\">Rechercher dans l'historique</span>", '<span class="sr">Search the history</span>'),
 ("placeholder=\"Rechercher dans l'historique…\"", 'placeholder="Search the history…"'),
 ('Voir les articles plus anciens', 'See older articles'),
 ("Rire de l'IA</h2>", 'Laughing at AI</h2>'),
 ('Écouter : podcasts et médias</h2>', 'Listen: podcasts and media</h2>'),
 ('Comprendre les risques</h2>', 'Understanding the risks</h2>'),
 ('Suivre la régulation</h2>', 'Following regulation</h2>'),
 ("Une chercheuse fait faire n'importe quoi aux IA : noms de chats, recettes absurdes, dragueurs ratés (en anglais).", 'A researcher gets AIs to do silly things: cat names, absurd recipes, terrible pick-up lines.'),
 ("La BD culte qui résume l'apprentissage automatique en une seule case (en anglais).", 'The cult comic that sums up machine learning in a single panel.'),
 ('La suite, tout aussi juste et tout aussi cruelle (en anglais).', 'The sequel, just as accurate and just as cruel.'),
 ("La BD satirique de Flock sur la folie de l'IA.", 'Flock’s satirical comic about AI madness (in French).'),
 ("Le dessinateur Joann Sfar face à l'intelligence artificielle.", 'Cartoonist Joann Sfar takes on artificial intelligence (in French).'),
 ('Des corrélations absurdes, avec de faux articles scientifiques rédigés par une IA (en anglais).', 'Absurd correlations, with fake scientific papers written by an AI.'),
 ('Une IA peut-elle vraiment être drôle ? Spoiler : pas encore.', 'Can an AI really be funny? Spoiler: not yet (in French).'),
 ("Le podcast qui explore comment le numérique et l'IA transforment nos vies, nos démocraties et nos libertés.", 'The podcast exploring how digital tech and AI are changing our lives, democracies and freedoms (in French).'),
 ("Des chercheurs décryptent ce que les algorithmes changent au travail, à l'économie et au droit.", 'Researchers explain what algorithms change at work, in the economy and in law (in French).'),
 ("Épisode « Face à l'IA, est-ce que je compte encore ? », sur notre place d'humain face aux machines.", 'Episode “Facing AI, do I still count?”, on our place as humans next to machines (in French).'),
 ("Actualité du numérique, enquêtes et analyses critiques sur l'IA, la vie privée et les géants de la tech.", 'Tech news, investigations and critical analysis of AI, privacy and big tech (in French).'),
 ("Entretien avec la chercheuse Laurence Devillers sur les dangers d'une IA sans régulation.", 'Interview with researcher Laurence Devillers on the dangers of unregulated AI (in French).'),
 ("L'association française dédiée aux risques de l'IA avancée publie une newsletter claire et accessible.", 'The French organisation focused on advanced AI risks publishes a clear, accessible newsletter (in French).'),
 ('Le grand rapport scientifique international sur les capacités et les risques des IA généralistes (en anglais).', 'The major international scientific report on the capabilities and risks of general-purpose AI.'),
 ("L'actualité de la sécurité de l'IA, très régulièrement (en anglais).", 'AI safety news, very regularly.'),
 ("Le recensement des vrais accidents et dérapages causés par des IA, entre le drôle et l'inquiétant (en anglais).", 'A record of real accidents and failures caused by AI, somewhere between funny and worrying.'),
 ("Ce que dit la loi française et européenne sur l'IA et vos données personnelles, avec des fiches pratiques.", 'What French and EU law says about AI and your personal data, with practical guides (in French).'),
 ("Politiques publiques, chiffres et tendances de l'IA dans le monde entier.", 'Public policy, figures and AI trends around the world.'),
 ('<span class="src">Média indépendant</span>', '<span class="src">Independent media</span>'),
 ("<span class=\"src\">Centre pour la sécurité de l'IA</span>", '<span class="src">French Centre for AI Safety</span>'),
 ('<span class="src">Comité présidé par Yoshua Bengio</span>', '<span class="src">Panel chaired by Yoshua Bengio</span>'),
 ('Sélection de décembre 2026. Ces liens mènent vers des sites extérieurs, sans lien avec ce site.', 'Selection from December 2026. These links lead to external sites, unrelated to this one.'),
],
'propheties.html': [
 ('<title>Galerie des prophéties</title>', '<title>Gallery of prophecies</title>'),
 ('<h1>Galerie des prophéties</h1>', '<h1>Gallery of prophecies</h1>'),
 ('Chaque page a été validée par le Comité de vigilance humaine. Votez pour la plus crédible. <a href="creer.html">Créer la vôtre</a>.', 'Every page has been approved by the Human Vigilance Committee. Vote for the most credible. <a href="creer.html">Create yours</a>. Pages are written by participants, mostly in French.'),
 ('<h2 style="margin-top:8px">Les affiches officielles</h2>', '<h2 style="margin-top:8px">The official posters</h2>'),
 ('Quatre visions de la fin, signées par le Comité. Ouvrez-les, ou utilisez leur style pour votre propre page.', 'Four visions of the end, signed by the Committee (in French). Open them, or use their style for your own page.'),
 ('<h3>Propagande des machines</h3>', '<h3>Machine propaganda</h3>'), ('<h3>Apocalypse technologique</h3>', '<h3>Tech apocalypse</h3>'),
 ("<h3>Centre d'alerte mondial</h3>", '<h3>World alert centre</h3>'), ('<h3>Apocalypse humoristique</h3>', '<h3>Funny apocalypse</h3>'),
 ('lundi 4 février 2030, 09 h 00', 'Monday 4 February 2030, 09:00'),
 ('<span>par le Comité de vigilance humaine</span>', '<span>by the Human Vigilance Committee</span>'),
 (">Voir l'affiche</a>", '>See the poster</a>'), ('>Utiliser ce style</a>', '>Use this style</a>'),
 ('<h2>Les prophéties des participants</h2>', '<h2>Participants’ prophecies</h2>'),
 ('<strong id="count">Chargement…</strong>', '<strong id="count">Loading…</strong>'),
 ('aria-label="Trier"', 'aria-label="Sort"'),
 ('>Les plus crédibles<', '>Most credible<'), ('>Les plus proches<', '>Soonest<'), ('>Récentes<', '>Newest<'),
 ('Aperçu : ces prophéties sont des exemples. Sur le site en ligne, ce seront les pages validées des participants.', 'Preview: these prophecies are examples.'),
],
'creer.html': [
 ('<title>Créer ma prophétie</title>', '<title>Create my prophecy</title>'),
 ('Créez votre page de fin du monde</h1>', 'Create your end-of-the-world page</h1>'),
 ("Remplissez, ajoutez vos images, regardez l'aperçu. Votre page sera publiée après validation du Comité de vigilance humaine.", 'Fill it in, add your images, watch the preview. Your page will be published after approval by the Human Vigilance Committee.'),
 ('<label>Votre pseudo<', '<label>Your nickname<'),
 ('<label>Titre de votre prophétie<', '<label>Your prophecy title<'),
 ('placeholder="La révolte des grille-pain"', 'placeholder="The toaster uprising"'),
 ('<label>Sous-titre <small>(une phrase)</small>', '<label>Subtitle <small>(one sentence)</small>'),
 ('<label>Date de la fin<', '<label>Date of the end<'), ('<label>Heure<', '<label>Time<'),
 ('<label>Style de la page<', '<label>Page style<'), ("<label>Couleur d'accent<", '<label>Accent colour<'),
 ('<legend>Grande image</legend>', '<legend>Main image</legend>'),
 ('<label>Illustration principale <small>(facultative)</small>', '<label>Main illustration <small>(optional)</small>'),
 ('<label>Titre<', '<label>Title<'), ('<label>Texte<', '<label>Text<'),
 ('<label>Image <small>(facultative)</small>', '<label>Image <small>(optional)</small>'),
 (">Retirer l'image<", '>Remove image<'),
 ('>Ajouter un argument<', '>Add an argument<'),
 ("J'ai le droit d'utiliser ces images, et ma page ne vise ni ne nomme une vraie personne.", 'I have the right to use these images, and my page does not target or name a real person.'),
 ('>Envoyer ma page en validation<', '>Send my page for approval<'),
 ('<p>Aperçu en direct</p>', '<p>Live preview</p>'),
],
'page.html': [
 ("<title>Prophétie · C'est pour bientôt</title>", '<title>Prophecy · Coming Soon</title>'),
 ('class="band">Chargement…</main>', 'class="band">Loading…</main>'),
],
}

MISS=[]
def build(name):
    s = open(name, encoding='utf-8').read()
    s = re.sub(r' · <a href="en/[^"]+" hreflang="en" lang="en">EN</a>', '', s)
    s = re.sub(r'\n<link rel="alternate" hreflang="en"[^>]*>', '', s)
    for a, b in COMMON + NAV + T[name]:
        if name == 'creer.html' and a in ('<label>Titre<', '<label>Texte<', "<label>Image <small>(facultative)</small>", ">Retirer l'image<"):
            s = s.replace(a, b); continue
        if a not in s:
            MISS.append((name,a)); continue
        s = s.replace(a, b)
    s = s.replace('class="nav-hot">AI watch</a></span></nav>', 'class="nav-hot">AI watch</a> · <a href="../' + name + '" hreflang="fr" lang="fr">FR</a></span></nav>')
    # chemins des ressources partagées
    s = re.sub(r'(href|src|srcset)="(style\.css|contest\.js|menace\.js|quiz\.js|veille\.js|img/|modeles/|affiches/)', r'\1="../\2', s)
    s = s.replace('location.replace("admin.html"', 'location.replace("../admin.html"')
    s = s.replace('</title>', '</title>\n<link rel="alternate" hreflang="fr" href="https://cestpourbientot.eu/' + name + '">', 1)
    os.makedirs('en', exist_ok=True)
    open('en/' + name, 'w', encoding='utf-8').write(s)

for p in PAGES:
    build(p)
if MISS:
    for n,a in MISS: print('MANQUE', n, '|', a[:90])
    sys.exit(1)
# lien EN sur les pages françaises
for p in PAGES:
    s = open(p, encoding='utf-8').read()
    if 'hreflang="en"' not in s:
        s = s.replace('class="nav-hot">Veille IA</a></span></nav>', 'class="nav-hot">Veille IA</a> · <a href="en/' + p + '" hreflang="en" lang="en">EN</a></span></nav>')
        s = s.replace('</title>', '</title>\n<link rel="alternate" hreflang="en" href="https://cestpourbientot.eu/en/' + p + '">', 1)
        open(p, 'w', encoding='utf-8').write(s)
print('ok')
