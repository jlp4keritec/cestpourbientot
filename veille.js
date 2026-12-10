/* Fil de veille IA : lit l'historique des articles dans Supabase (lecture seule) */
{
const SB='https://mcxrzsodtvrazynfyohd.supabase.co',KEY='sb_publishable_MslPXIHJ8uMMG4RkSojC1Q_3pn5i6IZ';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EN=document.documentElement.lang==='en',LOC=EN?'en-GB':'fr-FR';
const PAGE=30;let cat='',q='',off=0,lastMonth='',busy=false,t=null;
const day=d=>d.toLocaleDateString(LOC,{day:'numeric',month:'short',timeZone:'Europe/Paris'});
const month=d=>d.toLocaleDateString(LOC,{month:'long',year:'numeric',timeZone:'Europe/Paris'});
const load=async(reset)=>{
  if(busy)return;busy=true;
  if(reset){off=0;lastMonth='';$('fil').innerHTML='';}
  $('more').hidden=true;$('fstat').textContent=(EN?'Loading…':'Chargement…');
  let p=`articles?select=titre,url,source,categorie,publie_le&order=publie_le.desc&limit=${PAGE}&offset=${off}`;
  if(cat)p+='&categorie=eq.'+cat;
  if(q)p+='&titre=ilike.'+encodeURIComponent('*'+q.replace(/[*,()]/g,' ')+'*');
  try{
    const r=await fetch(SB+'/rest/v1/'+p,{headers:{apikey:KEY}});if(!r.ok)throw new Error(r.status);
    const rows=await r.json();
    let h='';
    for(const a of rows){
      if(!/^https?:\/\//i.test(a.url))continue;
      const d=new Date(a.publie_le),m=month(d);
      if(m!==lastMonth){h+=`<li class="fmonth">${esc(m)}</li>`;lastMonth=m}
      h+=`<li class="fitem"><time>${esc(day(d))}</time><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.titre)}</a><span class="fsrc ${a.categorie==='drole'?'fun':''}">${esc(a.source)}</span></li>`;
    }
    $('fil').insertAdjacentHTML('beforeend',h);off+=rows.length;
    $('more').hidden=rows.length<PAGE;
    $('fstat').textContent=off?'':(q?(EN?'No article matches this search.':'Aucun article ne correspond à cette recherche.'):(EN?'The feed will fill up after the first daily collection.':'Le fil se remplira dès la première collecte quotidienne.'));
  }catch(e){$('fstat').textContent=(EN?'Cannot load the feed right now.':'Impossible de charger le fil pour le moment.')}
  busy=false;
};
document.querySelector('.fcats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;for(const x of document.querySelectorAll('.fcats button'))x.setAttribute('aria-pressed',x===b);load(true)});
$('fq').addEventListener('input',e=>{clearTimeout(t);t=setTimeout(()=>{q=e.target.value.trim();load(true)},300)});
$('more').addEventListener('click',()=>load(false));
load(true);
}
