/* Jauge de menace du jour : calculée à partir des articles du fil de veille (lecture seule) */
{
const SB='https://mcxrzsodtvrazynfyohd.supabase.co',KEY='sb_publishable_MslPXIHJ8uMMG4RkSojC1Q_3pn5i6IZ';
const EN=document.documentElement.lang==='en';
const $=id=>document.getElementById(id);
const LV=EN?[
 ['Well-behaved AI','It sorts your photos and says nothing.'],
 ['Mischievous AI','It changed your playlist. Just to see.'],
 ['Watchful AI','It takes notes while you talk.'],
 ['Ambitious AI','It asked for admin access. Politely.'],
 ['AI pre-heating','Make sure your toaster is unplugged.']
]:[
 ['IA sage','Elle range vos photos et ne dit rien.'],
 ['IA espiègle','Elle a modifié votre playlist. Juste pour voir.'],
 ['IA vigilante','Elle prend des notes pendant que vous parlez.'],
 ['IA ambitieuse','Elle a demandé l\'accès administrateur. Poliment.'],
 ['IA en préchauffe','Vérifiez que votre grille-pain est bien débranché.']
];
const ALARM=/risque|danger|menace|arme|militaire|guerre|surveillance|deepfake|piratage|cyberattaque|faille|autonome|superintelligence|\bAGI\b|extinction|licenci|emploi|chômage|manipul|désinformation|\brisk|threat|weapon|military|\bwar\b|hack|attack|autonomous|layoff|\bjobs?\b|misinformation|decepti|scheming|escape|bioweapon/i;
const today=new Date();const seed=[...today.toLocaleDateString('fr-CA',{timeZone:'Europe/Paris'})].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const jitter=(seed%11)-5;
const draw=(score,info)=>{
  const i=Math.min(4,Math.floor(score/20)),[name,txt]=LV[i];
  $('mj-name').textContent=name;$('mj-txt').textContent=txt;$('mj-score').textContent=score+' / 100';
  $('mj-needle').style.transform=`rotate(${-90+score*1.8}deg)`;
  $('mj').dataset.level=i;
  if(info)$('mj-why').textContent=info;
};
const fallback=()=>draw(Math.max(5,Math.min(95,48+jitter*4)),EN?'Today the feed is silent. Suspicious.':'Aujourd\'hui, le fil est silencieux. C\'est suspect.');
(async()=>{
  try{
    const since=new Date(Date.now()-3*864e5).toISOString();
    let r=await fetch(`${SB}/rest/v1/articles?select=titre,source,categorie&publie_le=gte.${since}&order=publie_le.desc&limit=200`,{headers:{apikey:KEY}});
    if(!r.ok)throw 0;let rows=await r.json();
    if(rows.length<5){r=await fetch(`${SB}/rest/v1/articles?select=titre,source,categorie&order=publie_le.desc&limit=40`,{headers:{apikey:KEY}});rows=r.ok?await r.json():rows}
    if(!rows.length)return fallback();
    const scary=rows.filter(a=>a.categorie==='serieux'&&ALARM.test(a.titre));
    const fun=rows.filter(a=>a.categorie==='drole').length;
    const score=Math.max(3,Math.min(97,Math.round(20+Math.min(30,rows.length*1.5)+Math.min(45,scary.length*7)-fun*2+jitter)));
    const top=scary[0];
    const why=EN?`Calculated this morning from ${rows.length} articles: ${scary.length} worrying, ${fun} funny.`:`Calculé ce matin à partir de ${rows.length} articles : ${scary.length} inquiétant${scary.length>1?'s':''}, ${fun} drôle${fun>1?'s':''}.`;
    draw(score,why);
    if(top){$('mj-top').hidden=false;$('mj-top-t').textContent='« '+top.titre+' »';$('mj-top-s').textContent=top.source}
  }catch(e){fallback()}
})();
}
