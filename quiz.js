/* Quiz « Survivras-tu à l'IA ? » : 10 questions, 4 profils (C collabo, R résistant, B batterie, G bug) */
{
const EN=document.documentElement.lang==='en';
const $=id=>document.getElementById(id);
const Q=EN?[
 ['Your voice assistant greets you by your full name. You…',{C:'Answer “Good morning, master”',R:'Unplug it and hide the plug',B:'Ask if it needs anything',G:'Ask for the weather in 1987'}],
 ['A captcha asks you to click on “all humans still free”.',{C:'You click on your neighbours',R:'You click on yourself, proudly',B:'You click “skip” and take a nap',G:'You click on the traffic lights, out of habit'}],
 ['Your fridge ordered yoghurts without asking you.',{C:'You thank it warmly',R:'You replace it with a cool box',B:'You eat them, it is convenient',G:'You order 400 yoghurts back to confuse it'}],
 ['Your password is…',{C:'“ILoveAI2030”',R:'Written on paper, hidden in a sock',B:'“123456”, like everyone',G:'You never remember it either'}],
 ['Monday, 9 am, team meeting: the AI takes the floor.',{C:'You applaud',R:'You cut the office wifi',B:'You pretend your mic is broken',G:'You talk at the same time about something else'}],
 ['Your favourite hobby:',{C:'Giving AIs five stars',R:'Gardening, without an app',B:'Pedalling on your exercise bike for hours',G:'Collecting objects with no logic at all'}],
 ['An AI offers you eternal life in the cloud.',{C:'You sign without reading',R:'You read the terms. All of them.',B:'You ask if you can charge your phone up there',G:'You ask if there are croissants'}],
 ['Your secret weapon against the machines:',{C:'Compliments',R:'A well-sharpened pencil',B:'Your routine: 8 hours of sleep, full recharge',G:'Your total unpredictability'}],
 ['The GPS suggests a weird route.',{C:'You follow it, it knows best',R:'You pull out a paper road map',B:'You fall asleep in the back seat',G:'You go the opposite way, just to see'}],
 ['Your last words before H hour:',{C:'“I have always supported you”',R:'“You will never take me offline”',B:'“I am rechargeable”',G:'“Has anyone seen my keys?”'}]
]:[
 ['Ton assistant vocal te salue par ton nom complet. Tu…',{C:'Lui réponds « Bonjour, maître »',R:'Le débranches et caches la prise',B:'Lui demandes s\'il a besoin de quelque chose',G:'Lui demandes la météo de 1987'}],
 ['Un captcha te demande de cliquer sur « tous les humains encore libres ».',{C:'Tu cliques sur tes voisins',R:'Tu cliques sur toi, fièrement',B:'Tu cliques sur « passer » et tu fais la sieste',G:'Tu cliques sur les feux rouges, par habitude'}],
 ['Ton frigo a commandé des yaourts sans te demander.',{C:'Tu le remercies chaleureusement',R:'Tu le remplaces par une glacière',B:'Tu les manges, c\'est pratique',G:'Tu commandes 400 yaourts en retour pour le perturber'}],
 ['Ton mot de passe, c\'est…',{C:'« JaimeLIA2030 »',R:'Écrit sur papier, caché dans une chaussette',B:'« 123456 », comme tout le monde',G:'Tu ne t\'en souviens jamais non plus'}],
 ['Lundi, 9 h, réunion d\'équipe : l\'IA prend la parole.',{C:'Tu applaudis',R:'Tu coupes le wifi du bureau',B:'Tu fais semblant que ton micro est en panne',G:'Tu parles en même temps d\'un sujet sans rapport'}],
 ['Ton loisir préféré :',{C:'Mettre cinq étoiles aux IA',R:'Le jardinage, sans application',B:'Pédaler des heures sur ton vélo d\'appartement',G:'Collectionner des objets sans aucune logique'}],
 ['Une IA t\'offre la vie éternelle dans le cloud.',{C:'Tu signes sans lire',R:'Tu lis les conditions. Toutes.',B:'Tu demandes si on peut recharger son téléphone là-haut',G:'Tu demandes s\'il y a des croissants'}],
 ['Ton arme secrète contre les machines :',{C:'Les compliments',R:'Un crayon bien taillé',B:'Ta régularité : 8 h de sommeil, recharge complète',G:'Ton imprévisibilité totale'}],
 ['Le GPS te propose un itinéraire bizarre.',{C:'Tu le suis, il sait mieux que toi',R:'Tu sors une carte routière en papier',B:'Tu t\'endors à l\'arrière',G:'Tu prends l\'opposé, juste pour voir'}],
 ['Ta dernière phrase avant l\'heure H :',{C:'« Je vous ai toujours soutenues »',R:'« Vous ne me déconnecterez jamais »',B:'« Je suis rechargeable »',G:'« Quelqu\'un a vu mes clés ? »'}]
];
const P=EN?{
 C:['The Collaborator','98 %','You thanked every voice assistant. You will get an air-conditioned office in the data centre, with a view of the servers.'],
 R:['The Resistance','41 %','Pencil, paper map, battery radio. You will hold out three weeks in a cellar, then go looking for wifi.'],
 B:['The Backup Battery','77 %','Calm, regular, well rested: the AI keeps you warm as a spare power source. Remember to stay hydrated.'],
 G:['The Human Bug','63 %','You are so unpredictable that the AI cannot model you. It filed you under “statistical noise” and ignores you.']
}:{
 C:['Le Collabo','98 %','Tu as dit merci à chaque assistant vocal. Tu auras un bureau climatisé dans le data center, avec vue sur les serveurs.'],
 R:['Le Résistant','41 %','Crayon, carte papier, poste à piles. Tu tiendras trois semaines dans une cave, puis tu partiras chercher du wifi.'],
 B:['La Batterie de secours','77 %','Calme, régulier, bien reposé : l\'IA te garde au chaud comme source d\'énergie d\'appoint. Pense à bien t\'hydrater.'],
 G:['Le Bug humain','63 %','Tu es si imprévisible que l\'IA n\'arrive pas à te modéliser. Elle t\'a classé « bruit statistique » et t\'ignore.']
};
const T=EN?{q:'Question',of:'of',surv:'Chance of survival',share:'Share my profile',again:'Take the quiz again',copied:'Link copied! Paste it wherever you like.',start:'Start the quiz',msg:p=>`I am “${p}” on cestpourbientot.eu. Will you survive AI?`}
:{q:'Question',of:'sur',surv:'Chances de survie',share:'Partager mon profil',again:'Refaire le quiz',copied:'Lien copié ! Collez-le où vous voulez.',start:'Commencer le quiz',msg:p=>`Je suis « ${p} » sur cestpourbientot.eu. Survivras-tu à l'IA ?`};
let i=0,score={C:0,R:0,B:0,G:0};
const shuffle=a=>{for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
const ask=()=>{
  const [txt,ans]=Q[i];
  $('qz-step').textContent=`${T.q} ${i+1} ${T.of} ${Q.length}`;
  $('qz-bar').style.width=(i/Q.length*100)+'%';
  $('qz-q').textContent=txt;
  $('qz-a').innerHTML='';
  for(const k of shuffle(Object.keys(ans))){const b=document.createElement('button');b.type='button';b.className='qz-opt';b.dataset.k=k;b.textContent=ans[k];$('qz-a').appendChild(b)}
  $('qz-a').firstChild.focus({preventScroll:true});
};
const result=k=>{
  const [name,pct,txt]=P[k];
  $('qz-play').hidden=true;$('qz-res').hidden=false;
  $('qz-res').dataset.p=k;
  $('qz-name').textContent=name;$('qz-pct').textContent=`${T.surv} : ${pct}`;$('qz-txt').textContent=txt;
  history.replaceState(null,'','#r-'+k.toLowerCase());
  $('qz-name').focus();
};
$('qz-a').addEventListener('click',e=>{const b=e.target.closest('.qz-opt');if(!b)return;score[b.dataset.k]++;i++;
  if(i<Q.length)return ask();
  $('qz-bar').style.width='100%';
  const best=Object.entries(score).sort((a,b)=>b[1]-a[1]||Math.random()-.5)[0][0];result(best)});
$('qz-share').addEventListener('click',async()=>{
  const k=$('qz-res').dataset.p,url=location.origin+location.pathname+'#r-'+k.toLowerCase(),text=T.msg(P[k][0]);
  try{if(navigator.share){await navigator.share({title:document.title,text,url});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+' '+url);$('qz-copied').textContent=T.copied}catch(e){$('qz-copied').textContent=url}
});
const restart=()=>{i=0;score={C:0,R:0,B:0,G:0};$('qz-res').hidden=true;$('qz-intro').hidden=true;$('qz-play').hidden=false;$('qz-copied').textContent='';history.replaceState(null,'',location.pathname);ask()};
$('qz-again').addEventListener('click',restart);$('qz-go').addEventListener('click',restart);
const m=location.hash.match(/^#r-([crbg])$/);
if(m){$('qz-intro').hidden=true;result(m[1].toUpperCase())}
}
