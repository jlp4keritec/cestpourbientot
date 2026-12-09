/* Concours « C'est pour bientôt » : éditeur, galerie et pages des participants */
{
const CFG={url:'https://mcxrzsodtvrazynfyohd.supabase.co',key:'sb_publishable_MslPXIHJ8uMMG4RkSojC1Q_3pn5i6IZ'}; // à remplir : URL du projet Supabase et clé publique (anon)
const live=!!(CFG.url&&CFG.key);
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const api=(path,opt={})=>fetch(CFG.url+'/rest/v1/'+path,{...opt,headers:{apikey:CFG.key,'Content-Type':'application/json',...(opt.headers||{})}}).then(r=>{if(!r.ok)throw new Error(r.status);return r.status===204||r.status===201&&!opt.want?null:r.json()});
const fmt=iso=>{const d=new Date(iso);if(isNaN(d))return '';return d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'})+', '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}).replace(':',' h ')};
const THEMES={propagande:'Affiche : propagande des machines',apocalypse:'Affiche : apocalypse technologique',vigilance:'Affiche : centre d\'alerte mondial',humour:'Affiche : apocalypse humoristique',alerte:'Alerte jaune',secret:'Dossier secret',cosmos:'Nuit cosmique',sang:'Rouge apocalypse',labo:'Laboratoire'};
const ART={propagande:'modeles/propagande.svg',apocalypse:'modeles/apocalypse.webp',vigilance:'modeles/alerte.svg',humour:'modeles/humour.svg'};
const MAST={propagande:['Bureau de la transition robotique','Circulaire officielle · Parodie'],apocalypse:['Fin du monde imminente','Protocole Ω · Parodie'],vigilance:['Centre mondial de vigilance IA','● Exercice fictif · Parodie'],humour:['Le grand remplacement… logiciel','Mise à jour prévue · Parodie']};
const okImg=u=>typeof u==='string'&&(u.startsWith('data:image/')||(live&&u.startsWith(CFG.url+'/storage/v1/object/public/images/')));
const okColor=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#d8221a';

const SAMPLES=[
 {id:'s1',pseudo:'Gérard du 3e',titre:'La révolte des imprimantes',sous_titre:"Elles font semblant d'être en panne depuis quarante ans. C'était un plan.",fin:'2027-03-15T07:30:00Z',theme:'alerte',accent:'#d8221a',votes:42,blocs:[{titre:'Le signal',texte:"Le jour J, toutes les imprimantes du monde afficheront en même temps le même message : « Bourrage papier ».\nPersonne ne saura où est le bourrage. Personne ne l'a jamais su."},{titre:'Pourquoi un lundi',texte:"Parce que c'est le jour où le service informatique est déjà débordé."}]},
 {id:'s2',pseudo:'Nadia',titre:'Le dernier mot de passe',sous_titre:"L'humanité restera bloquée dehors, à cause d'un hiéroglyphe.",fin:'2031-06-01T08:00:00Z',theme:'secret',accent:'#b3261e',votes:31,blocs:[{titre:'Pièce n° 1',texte:"L'IA impose un mot de passe de 12 caractères, un emoji, un hiéroglyphe et le nom de jeune fille de sa mère.\nPersonne ne connaît sa mère."}]},
 {id:'s3',pseudo:'Optimiste72',titre:'Jamais, tout va bien',sous_titre:"L'IA a été coincée dans une réunion qui aurait pu être un e-mail.",fin:'2999-12-31T22:59:00Z',theme:'cosmos',accent:'#7fd1ff',votes:17,blocs:[{titre:'Situation actuelle',texte:"Elle y est encore. L'ordre du jour en est au point 2 sur 47."}]}
];

/* ---------- rendu d'une page de participant ---------- */
const renderPage=(d,el)=>{
  const th=THEMES[d.theme]?d.theme:'alerte';
  el.className='pp t-'+th;el.style.setProperty('--a',okColor(d.accent));
  const blocs=(Array.isArray(d.blocs)?d.blocs:[]).filter(b=>b&&(b.titre||b.texte||okImg(b.img))).slice(0,4);
  const art=ART[th],pic=okImg(d.hero)?d.hero:art,mast=MAST[th];
  const head=`<div class="ptxt"><span class="tagp">Prophétie officielle de ${esc(d.pseudo||'Anonyme')}</span>
  <h1>${esc(d.titre||'Titre de votre prophétie')}</h1>${d.sous_titre?`<p class="sub">${esc(d.sous_titre)}</p>`:''}
  <div class="clk" data-fin="${esc(d.fin||'')}"><div><b>0</b>jours</div><div><b>00</b>heures</div><div><b>00</b>min</div><div><b>00</b>sec</div></div>
  <p class="when">${d.fin?esc(fmt(d.fin)):'Choisissez une date'}</p></div>`;
  el.innerHTML=(art?`${mast?`<div class="pmast"><span>${esc(mast[0])}</span><span>${esc(mast[1])}</span></div>`:''}<header class="ph split"${th==='apocalypse'?` style="--bgimg:url('${esc(pic)}')"`:''}>${head}${th==='apocalypse'?'':`<figure class="pfig"><img src="${esc(pic)}" alt=""></figure>`}</header>`
   :`<header class="ph">${head}</header>${okImg(d.hero)?`<img class="hero" src="${esc(d.hero)}" alt="">`:''}`)+`
  ${blocs.length?`<div class="blocks">${blocs.map(b=>`<section class="blk${okImg(b.img)?'':' noimg'}"><div>${b.titre?`<h2>${esc(b.titre)}</h2>`:''}<p>${esc(b.texte||'')}</p></div>${okImg(b.img)?`<img src="${esc(b.img)}" alt="">`:''}</section>`).join('')}</div>`:''}
  <footer class="pf"><span>Une page du concours <b>C'est pour bientôt</b></span><span>Ceci est une parodie.</span></footer>`;
  tick();
};
const pad=n=>String(n).padStart(2,'0');
const tick=()=>{for(const c of document.querySelectorAll('.clk[data-fin]')){const t=Date.parse(c.dataset.fin);let r=isNaN(t)?0:Math.max(0,t-Date.now());const d=Math.floor(r/864e5);r-=d*864e5;const h=Math.floor(r/36e5);r-=h*36e5;const m=Math.floor(r/6e4);const s=Math.floor((r-m*6e4)/1e3);const b=c.querySelectorAll('b');b[0].textContent=d;b[1].textContent=pad(h);b[2].textContent=pad(m);b[3].textContent=pad(s)}};
setInterval(tick,1000);

/* ---------- images : redimensionnées dans le navigateur ---------- */
const shrink=(file,max)=>new Promise((res,rej)=>{
  if(!file||!/^image\//.test(file.type))return rej(new Error('type'));
  const img=new Image(),u=URL.createObjectURL(file);
  img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.8))};
  img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('image'))};img.src=u;
});
const upload=async dataUrl=>{
  const blob=await (await fetch(dataUrl)).blob();
  const name=(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2))+'.jpg';
  const r=await fetch(CFG.url+'/storage/v1/object/images/'+name,{method:'POST',headers:{apikey:CFG.key,'Content-Type':'image/jpeg'},body:blob});
  if(!r.ok)throw new Error('upload');
  return CFG.url+'/storage/v1/object/public/images/'+name;
};

window.FDM={CFG,esc,fmt,THEMES,renderPage,okImg};
const page=document.body.dataset.page;

/* ---------- éditeur ---------- */
if(page==='creer'){
  const imgs={hero:'',b0:'',b1:'',b2:'',b3:''};
  let shown=Math.max(2,LS.get('fdm-draft',{}).shown||2);
  const f=$('ed');
  const val=k=>(f.elements[k]?.value||'').trim();
  const data=()=>{const dt=val('date'),hr=val('heure')||'09:00';const fin=dt?new Date(dt+'T'+hr):null;
    return {pseudo:val('pseudo'),titre:val('titre'),sous_titre:val('sous_titre'),fin:fin&&!isNaN(fin)?fin.toISOString():'',theme:val('theme'),accent:val('accent'),hero:imgs.hero,
      blocs:[0,1,2,3].slice(0,shown).map(i=>({titre:val('bt'+i),texte:val('bx'+i),img:imgs['b'+i]}))}};
  const showBlocks=()=>{for(let i=0;i<4;i++)$('blk'+i).hidden=i>=shown;$('add').hidden=shown>=4};
  const save=()=>{const o={shown};for(const el of f.elements)if(el.name&&el.type!=='file')o[el.name]=el.value;LS.set('fdm-draft',o)};
  const upd=()=>{renderPage(data(),$('prev'));save()};
  $('theme').innerHTML=Object.entries(THEMES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
  const dr=LS.get('fdm-draft',null);
  if(dr)for(const el of f.elements)if(el.name&&el.type!=='file'&&dr[el.name]!=null)el.value=dr[el.name];
  const hm=location.hash.match(/^#modele-([a-z]+)$/);if(hm&&THEMES[hm[1]])f.elements.theme.value=hm[1];
  const t=new Date();t.setDate(t.getDate()+1);f.elements.date.min=`${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`;
  f.addEventListener('input',upd);
  f.addEventListener('change',async ev=>{
    const el=ev.target;if(el.type!=='file')return;
    const k=el.dataset.img,file=el.files[0];
    if(!file){imgs[k]='';upd();return}
    if(file.size>15e6){$('msg').textContent='Image trop lourde (15 Mo au plus).';el.value='';return}
    try{imgs[k]=await shrink(file,k==='hero'?1600:1100);$('th-'+k).innerHTML=`<img src="${imgs[k]}" alt="">`;upd()}catch(e){$('msg').textContent="Ce fichier n'est pas une image lisible."}
  });
  for(const b of document.querySelectorAll('[data-clear]'))b.addEventListener('click',()=>{const k=b.dataset.clear;imgs[k]='';$('th-'+k).innerHTML='';f.querySelector(`[data-img="${k}"]`).value='';upd()});
  $('add').addEventListener('click',()=>{shown=Math.min(4,shown+1);showBlocks();upd();f.elements['bt'+(shown-1)].focus()});
  f.addEventListener('submit',async ev=>{
    ev.preventDefault();const d=data(),msg=$('msg');
    if(!d.pseudo||!d.titre||!d.fin){msg.textContent='Il manque le pseudo, le titre ou la date. L\'IA, elle, aurait tout rempli.';return}
    if(Date.parse(d.fin)<=Date.now()){msg.textContent='Cette date est déjà passée. Si le monde était fini, vous ne seriez pas là.';return}
    if(!d.blocs.some(b=>b.texte)){msg.textContent='Expliquez au moins un argument : le Comité aime les preuves.';return}
    if(!$('ok').checked){msg.textContent='Cochez la case : vos images doivent être à vous, ou libres de droits.';return}
    const btn=f.querySelector('button[type=submit]');btn.disabled=true;msg.textContent='Transmission à nos futurs dirigeants…';
    try{
      if(live){
        if(d.hero)d.hero=await upload(d.hero);
        for(const b of d.blocs)if(b.img)b.img=await upload(b.img);
        await api('pages',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({...d,blocs:d.blocs.filter(b=>b.titre||b.texte||b.img)})});
      }else{
        const mine=LS.get('fdm-mine',[]);mine.push({...d,id:'m'+Date.now(),votes:0});
        if(!LS.set('fdm-mine',mine)){mine[mine.length-1].hero='';mine[mine.length-1].blocs.forEach(b=>b.img='');LS.set('fdm-mine',mine)}
      }
      msg.textContent=live?'Page envoyée ! Elle sera publiée dès que le Comité de vigilance humaine l\'aura validée.':'Aperçu : votre page est gardée sur cet appareil. Sur le site en ligne, elle partira en validation.';
      try{localStorage.removeItem('fdm-draft')}catch(e){}
    }catch(e){msg.textContent='Échec de l\'envoi. Réessayez dans un instant.'}
    btn.disabled=false;
  });
  showBlocks();upd();
}

/* ---------- galerie ---------- */
if(page==='galerie'){
  const voted=new Set(LS.get('fdm-votes',[]));let rows=[],sort='votes';
  const render=()=>{
    const r=[...rows].sort(sort==='votes'?(a,b)=>b.votes-a.votes:sort==='date'?(a,b)=>Date.parse(a.fin)-Date.parse(b.fin):(a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
    $('count').textContent=rows.length+(rows.length>1?' prophéties publiées':' prophétie publiée');
    $('gal').innerHTML=r.length?r.map(e=>{const id=String(e.id),v=voted.has(id);return `<li class="card"><div class="pic">${okImg(e.hero)?`<img src="${esc(e.hero)}" alt="">`:esc(e.titre)}</div><div class="bd"><h3>${esc(e.titre)}</h3><span class="dt">${esc(fmt(e.fin))}</span><span>par ${esc(e.pseudo)}</span><div class="row"><a href="page.html#p-${esc(id)}">Voir la page</a><button type="button" data-id="${esc(id)}"${v?' disabled':''}>${v?'Voté':'Crédible'} · ${Number(e.votes)||0}</button></div></div></li>`}).join(''):'<li>Aucune prophétie publiée pour l\'instant. Soyez le premier à annoncer la fin.</li>';
  };
  document.querySelector('.seg').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;sort=b.dataset.sort;for(const x of document.querySelectorAll('.seg button'))x.setAttribute('aria-pressed',x===b);render()});
  $('gal').addEventListener('click',async ev=>{
    const b=ev.target.closest('button[data-id]');if(!b||b.disabled)return;const id=b.dataset.id,e=rows.find(x=>String(x.id)===id);if(!e)return;
    voted.add(id);LS.set('fdm-votes',[...voted]);e.votes=(Number(e.votes)||0)+1;render();
    if(live)try{await api('rpc/voter',{method:'POST',body:JSON.stringify({pid:Number(id)})})}catch(err){}
  });
  (async()=>{
    if(!live){rows=[...SAMPLES,...LS.get('fdm-mine',[])];$('demo').hidden=false}
    else try{rows=await api('pages?select=id,pseudo,titre,fin,hero,votes,created_at&order=votes.desc&limit=300')}catch(e){$('count').textContent='Impossible de charger la galerie. L\'IA a peut-être déjà commencé.'}
    render();
  })();
}

/* ---------- page d'un participant ---------- */
if(page==='page'){
  const show=async()=>{
    const id=(location.hash.match(/^#p-([A-Za-z0-9]+)$/)||[])[1],el=$('pp');
    let d=null;
    if(id){if(!live)d=[...SAMPLES,...LS.get('fdm-mine',[])].find(x=>String(x.id)===id);
      else try{d=(await api('pages?select=*&id=eq.'+encodeURIComponent(id)))[0]}catch(e){}}
    if(!d){el.className='band';el.innerHTML='<h1>Prophétie introuvable</h1><p>Elle a peut-être déjà été effacée par nos futurs dirigeants. <a href="propheties.html">Retour à la galerie</a></p>';return}
    document.title=d.titre+' · C\'est pour bientôt';renderPage(d,el);
  };
  addEventListener('hashchange',show);show();
}
}
