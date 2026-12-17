/* Films et livres : filtre par type d'œuvre ou choix du Comité */
{
const bar=document.querySelector('.ov-f');
const apply=f=>{
  for(const li of document.querySelectorAll('.ov li'))li.hidden=!!f&&(f==='c'?!li.hasAttribute('data-c'):li.dataset.k!==f);
  for(const s of document.querySelectorAll('.ov-sec'))s.hidden=!s.querySelector('li:not([hidden])');
  for(const h of document.querySelectorAll('h2.ov-big[id=films],h2.ov-big[id=livres]')){
    const k=h.id==='films'?'film':'livre';
    h.hidden=!document.querySelector(`.ov li[data-k="${k}"]:not([hidden])`);
  }
};
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const x of bar.querySelectorAll('button'))x.setAttribute('aria-pressed',x===b);apply(b.dataset.f)});
}
