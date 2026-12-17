/* Compteur de visites sans cookie : jour, page, langue, site d'origine, mobile/ordi. Rien d'autre. */
(()=>{
  const U='https://mcxrzsodtvrazynfyohd.supabase.co',K='sb_publishable_MslPXIHJ8uMMG4RkSojC1Q_3pn5i6IZ';
  if(navigator.webdriver||!/cestpourbientot\.eu$/.test(location.hostname))return;
  try{if(localStorage.getItem('fdm-admin'))return}catch(e){} // le modérateur connecté n'est pas compté
  let src=null;try{const h=new URL(document.referrer).hostname.replace(/^www\./,'');if(h&&!/cestpourbientot\.eu$/.test(h))src=h}catch(e){}
  const p=location.pathname.split('/').pop()||'index.html';
  fetch(U+'/rest/v1/rpc/compter',{method:'POST',keepalive:true,headers:{apikey:K,'Content-Type':'application/json'},
    body:JSON.stringify({p:/\.html$/.test(p)?p:p+'.html',l:document.documentElement.lang==='en'?'en':'fr',s:src,e:matchMedia('(max-width:760px)').matches?'mobile':'ordi'})}).catch(()=>{});
})();
