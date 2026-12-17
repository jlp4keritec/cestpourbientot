/* Modération : connexion par lien e-mail (Supabase Auth), puis publier / modifier / supprimer */
{
const {CFG,esc,fmt,THEMES,renderPage}=window.FDM;
const $=id=>document.getElementById(id);
const K='fdm-admin';
let ses=null,rows=[],filt='attente',openId=null;
try{ses=JSON.parse(localStorage.getItem(K))}catch(e){}

/* retour du lien magique : #access_token=…&refresh_token=…&expires_in=… */
if(location.hash.includes('error_description=')){const h=new URLSearchParams(location.hash.slice(1));setTimeout(()=>{$('lmsg').textContent='Lien refusé : '+h.get('error_description')},0);history.replaceState(null,'',location.pathname)}
if(location.hash.includes('access_token=')){
  const h=new URLSearchParams(location.hash.slice(1));
  ses={at:h.get('access_token'),rt:h.get('refresh_token'),exp:Date.now()+(+h.get('expires_in')||3600)*1000};
  try{localStorage.setItem(K,JSON.stringify(ses))}catch(e){}
  history.replaceState(null,'',location.pathname);
}
const auth=(path,body)=>fetch(CFG.url+'/auth/v1/'+path,{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify(body)});
const refresh=async()=>{
  if(!ses?.rt)return false;
  const r=await auth('token?grant_type=refresh_token',{refresh_token:ses.rt});if(!r.ok)return false;
  const j=await r.json();ses={at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000};
  try{localStorage.setItem(K,JSON.stringify(ses))}catch(e){}return true;
};
const api=async(path,opt={})=>{
  if(ses&&ses.exp-Date.now()<60e3)await refresh();
  const r=await fetch(CFG.url+'/rest/v1/'+path,{...opt,headers:{apikey:CFG.key,Authorization:'Bearer '+ses.at,'Content-Type':'application/json',Prefer:'return=representation',...(opt.headers||{})}});
  if(r.status===401){logout();throw new Error('session')}
  if(!r.ok)throw new Error(r.status);
  return r.status===204?null:r.json();
};
const logout=()=>{ses=null;try{localStorage.removeItem(K)}catch(e){}show()};
const say=t=>{$('msg').textContent=t};

const show=()=>{$('login').hidden=!!ses;$('board').hidden=!ses;if(ses)load()};
$('login').addEventListener('submit',async ev=>{
  ev.preventDefault();const email=$('email').value.trim(),pw=$('pw').value;if(!email)return;
  $('lmsg').textContent='Connexion…';
  try{
    if(pw){
      const r=await auth('token?grant_type=password',{email,password:pw});const j=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(j.error_description||j.msg||j.message||('erreur '+r.status));
      ses={at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000};try{localStorage.setItem(K,JSON.stringify(ses))}catch(e){}
      $('lmsg').textContent='';$('pw').value='';show();
    }else{
      const r=await auth('otp',{email,create_user:false,options:{email_redirect_to:location.origin+location.pathname}});const j=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(j.error_description||j.msg||j.message||('erreur '+r.status));
      $('lmsg').textContent='Lien envoyé. Ouvrez votre boîte mail et cliquez dessus depuis cet appareil.';
    }
  }catch(e){$('lmsg').textContent='Échec : '+e.message}
});
$('out').addEventListener('click',logout);

const load=async()=>{
  say('Chargement…');
  try{rows=await api('pages?select=*&order=created_at.desc&limit=500')}catch(e){say(e.message==='session'?'':'Lecture refusée. Ce compte est-il bien déclaré comme modérateur ?');return}
  if(!rows.length&&!(await api('rpc/est_admin',{method:'POST',body:'{}'}).catch(()=>false)))say('Connecté, mais ce compte n\'est pas modérateur.');else say('');
  render();
};
const render=()=>{
  const n=rows.filter(r=>!r.publie).length;
  $('cnt-a').textContent=n;$('cnt-p').textContent=rows.length-n;
  for(const b of document.querySelectorAll('#filt button'))b.setAttribute('aria-pressed',b.dataset.f===filt);
  const r=rows.filter(x=>filt==='tout'||(filt==='attente')!==!!x.publie);
  $('list').innerHTML=r.length?r.map(x=>`<li class="mrow${x.id===openId?' open':''}" data-id="${esc(x.id)}">
   <div class="mhead"><span class="st ${x.publie?'on':''}">${x.publie?'Publiée':'En attente'}</span><strong>${esc(x.titre)}</strong><span>par ${esc(x.pseudo)} · fin le ${esc(fmt(x.fin))}</span><span class="muted">reçue le ${esc(new Date(x.created_at).toLocaleString('fr-FR'))}</span></div>
   <div class="mact"><button type="button" data-a="voir">${x.id===openId?'Fermer':'Voir et modifier'}</button><button type="button" data-a="pub">${x.publie?'Dépublier':'Publier'}</button><button type="button" data-a="del" class="ghost">Supprimer</button></div>
   ${x.id===openId?editor(x):''}</li>`).join(''):'<li class="mrow">Rien ici pour le moment.</li>';
  if(openId){const x=rows.find(y=>y.id===openId),el=document.querySelector('.mrow.open .mprev>div');if(x&&el)renderPage(x,el)}
};
const editor=x=>`<div class="medit"><form class="f" data-id="${esc(x.id)}">
  <label>Pseudo<input name="pseudo" maxlength="40" value="${esc(x.pseudo)}"></label>
  <label>Titre<input name="titre" maxlength="80" value="${esc(x.titre)}"></label>
  <label>Sous-titre<input name="sous_titre" maxlength="160" value="${esc(x.sous_titre||'')}"></label>
  <label>Style<select name="theme">${Object.entries(THEMES).map(([k,v])=>`<option value="${k}"${k===x.theme?' selected':''}>${esc(v)}</option>`).join('')}</select></label>
  ${(x.blocs||[]).map((b,i)=>`<fieldset><legend>Argument ${i+1}</legend><label>Titre<input name="bt${i}" maxlength="80" value="${esc(b.titre||'')}"></label><label>Texte<textarea name="bx${i}" maxlength="800">${esc(b.texte||'')}</textarea></label>${b.img?`<label style="flex-direction:row;display:flex;gap:8px;font-weight:400"><input type="checkbox" name="bi${i}" style="width:20px;min-height:20px">Retirer l'image</label>`:''}</fieldset>`).join('')}
  ${x.hero?`<label style="display:flex;gap:8px;font-weight:400"><input type="checkbox" name="nohero" style="width:20px;min-height:20px">Retirer la grande image</label>`:''}
  <button type="submit">Enregistrer les modifications</button></form><div class="mprev"><div></div></div></div>`;

$('filt').addEventListener('click',ev=>{const b=ev.target.closest('button');if(b){filt=b.dataset.f;render()}});
$('list').addEventListener('click',async ev=>{
  const b=ev.target.closest('button[data-a]');if(!b)return;
  const id=+b.closest('.mrow').dataset.id,x=rows.find(y=>y.id===id);if(!x)return;
  if(b.dataset.a==='voir'){openId=openId===id?null:id;render();return}
  b.disabled=true;
  try{
    if(b.dataset.a==='pub'){const [n]=await api('pages?id=eq.'+id,{method:'PATCH',body:JSON.stringify({publie:!x.publie})});Object.assign(x,n);say(n.publie?'Page publiée.':'Page retirée de la galerie.')}
    if(b.dataset.a==='del'){
      if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer la suppression';b.disabled=false;return}
      await api('pages?id=eq.'+id,{method:'DELETE'});rows=rows.filter(y=>y.id!==id);say('Page supprimée.')}
  }catch(e){say('Action refusée ('+e.message+').')}
  render();
});
$('list').addEventListener('submit',async ev=>{
  ev.preventDefault();const f=ev.target,id=+f.dataset.id,x=rows.find(y=>y.id===id);if(!x)return;
  const v=k=>(f.elements[k]?.value??'').trim();
  const patch={pseudo:v('pseudo'),titre:v('titre'),sous_titre:v('sous_titre')||null,theme:v('theme'),
    blocs:(x.blocs||[]).map((b,i)=>({titre:v('bt'+i),texte:v('bx'+i),img:f.elements['bi'+i]?.checked?'':(b.img||'')}))};
  if(f.elements.nohero?.checked)patch.hero=null;
  try{const [n]=await api('pages?id=eq.'+id,{method:'PATCH',body:JSON.stringify(patch)});Object.assign(x,n);say('Modifications enregistrées.')}catch(e){say('Enregistrement refusé ('+e.message+').')}
  render();
});
$('list').addEventListener('input',ev=>{const f=ev.target.closest('form');if(!f)return;const x=rows.find(y=>y.id===+f.dataset.id);if(!x)return;
  const v=k=>(f.elements[k]?.value??'').trim();
  renderPage({...x,pseudo:v('pseudo'),titre:v('titre'),sous_titre:v('sous_titre'),theme:v('theme'),blocs:(x.blocs||[]).map((b,i)=>({...b,titre:v('bt'+i),texte:v('bx'+i)}))},document.querySelector('.mrow.open .mprev>div'))});
/* ---------- statistiques de visites ---------- */
let per=30;
const NOMS={'index.html':'Accueil','quiz.html':'Quiz','veille.html':'Veille IA','propheties.html':'Galerie','creer.html':'Créer ma page','page.html':'Pages des participants','oeuvres.html':'Films & livres','singularite.html':'Singularité','frise.html':'Incidents IA'};
const nb=n=>Number(n||0).toLocaleString('fr-FR');
const stats=async()=>{
  $('smsg').textContent='Chargement…';
  let d;
  try{d=await api('rpc/stats_visites',{method:'POST',body:JSON.stringify({nb_jours:per})})}
  catch(e){$('smsg').textContent=e.message==='session'?'':(e.message==='404'?'Statistiques pas encore installées : exécutez maj-visites.sql dans Supabase.':'Lecture refusée ('+e.message+').');$('sbody').innerHTML='';return}
  $('smsg').textContent='';
  const max=Math.max(1,...d.jours.map(x=>x.n)),pc=(a,b)=>b?Math.round(100*a/b)+' %':'—';
  $('sbody').innerHTML=`<div class="kpis">
    <div><b>${nb(d.auj)}</b>aujourd'hui</div><div><b>${nb(d.sem)}</b>7 derniers jours</div>
    <div><b>${nb(d.periode)}</b>sur ${per} jours</div><div><b>${pc(d.mobile,d.periode)}</b>sur mobile</div><div><b>${pc(d.en,d.periode)}</b>en anglais</div></div>
   <h2 class="sh">Pages vues par jour</h2>
   <div class="sbars" role="img" aria-label="Pages vues par jour">${d.jours.map(x=>`<span style="--h:${(100*x.n/max).toFixed(1)}%" title="${esc(new Date(x.j).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'}))} : ${nb(x.n)}"></span>`).join('')}</div>
   <div class="sax"><span>${esc(new Date(d.jours[0]?.j).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}))}</span><span>max ${nb(max)} / jour</span><span>aujourd'hui</span></div>
   <h2 class="sh">Pages</h2>
   <table class="stab"><thead><tr><th>Page</th><th>${per} jours</th><th>7 jours</th><th>dont EN</th></tr></thead><tbody>
    ${d.pages.length?d.pages.map(x=>`<tr><td>${esc(NOMS[x.page]||x.page)}</td><td>${nb(x.n)}</td><td>${nb(x.sem)}</td><td>${nb(x.en)}</td></tr>`).join(''):'<tr><td colspan="4">Aucune visite pour le moment.</td></tr>'}</tbody></table>
   <h2 class="sh">D'où viennent les visiteurs</h2>
   <table class="stab"><thead><tr><th>Site d'origine</th><th>${per} jours</th></tr></thead><tbody>
    ${d.sources.length?d.sources.map(x=>`<tr><td>${esc(x.source)}</td><td>${nb(x.n)}</td></tr>`).join(''):'<tr><td colspan="2">Que des visites directes pour l\'instant.</td></tr>'}</tbody></table>`;
};
$('vue').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
  for(const x of $('vue').children)x.setAttribute('aria-pressed',x===b);
  $('v-mod').hidden=b.dataset.v!=='mod';$('v-stats').hidden=b.dataset.v!=='stats';if(b.dataset.v==='stats')stats()});
$('per').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;per=+b.dataset.n;
  for(const x of $('per').children)x.setAttribute('aria-pressed',x===b);stats()});
show();
}
