(()=> {
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const offer=document.getElementById('offer-card');
  for(const cta of document.querySelectorAll('a[href="#offer-card"]'))cta.addEventListener('click',e=>{
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();if(location.hash!=='#offer-card')history.pushState(null,'','#offer-card');
    window.scrollTo({top:Math.max(0,offer.getBoundingClientRect().top+scrollY-55),behavior:reduced.matches?'instant':'smooth'});
  });
  const dialog=document.getElementById('map-dialog'), map=document.getElementById('map-img'), title=document.getElementById('map-title'), mapScroll=dialog.querySelector('.map-scroll'), zoom=document.getElementById('zoom-toggle');
  let openedBy=null;
  const resetZoom=()=>{mapScroll.classList.remove('zoomed');zoom.setAttribute('aria-pressed','false');zoom.textContent='Voir en grand';mapScroll.scrollTop=mapScroll.scrollLeft=0};
  for(const b of document.querySelectorAll('.map-button'))b.addEventListener('click',()=>{
    openedBy=b;title.textContent=b.dataset.title;map.src='assets/'+b.dataset.view;map.alt=b.dataset.title;resetZoom();dialog.showModal();
  });
  zoom.addEventListener('click',()=>{const state=mapScroll.classList.toggle('zoomed');zoom.setAttribute('aria-pressed',String(state));zoom.textContent=state?'Ajuster à l’écran':'Voir en grand';if(!state)mapScroll.scrollLeft=0});
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{if(openedBy)openedBy.focus({preventScroll:true});});
  const gallery=document.getElementById('map-gallery');
  let pauseUntil=0,hover=false,visible=true;
  const slide=dir=>{const cards=gallery.querySelectorAll('.map-tile');const step=cards[1].offsetLeft-cards[0].offsetLeft;const end=gallery.scrollWidth-gallery.clientWidth;
    if(dir>0&&gallery.scrollLeft>=end-3)gallery.scrollTo({left:0,behavior:reduced.matches?'instant':'smooth'});
    else if(dir<0&&gallery.scrollLeft<=3)gallery.scrollTo({left:end,behavior:reduced.matches?'instant':'smooth'});
    else gallery.scrollBy({left:dir*step,behavior:reduced.matches?'instant':'smooth'});
  };
  for(const [id,d] of [['gallery-prev',-1],['gallery-next',1]])document.getElementById(id).addEventListener('click',()=>{pauseUntil=Date.now()+9000;slide(d)});
  gallery.addEventListener('pointerenter',()=>hover=true);gallery.addEventListener('pointerleave',()=>hover=false);
  for(const e of ['pointerdown','touchstart','wheel','keydown'])gallery.addEventListener(e,()=>pauseUntil=Date.now()+8000,{passive:true});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>visible=entry.isIntersecting,{threshold:.15}).observe(gallery);
  setInterval(()=>{if(visible&&!hover&&!document.hidden&&!reduced.matches&&Date.now()>pauseUntil&&!gallery.contains(document.activeElement)&&!document.querySelector('dialog[open]'))slide(1)},3600);
  const sticky=document.getElementById('sticky'),buttons=[...document.querySelectorAll('.buy')];
  if('IntersectionObserver' in window){const inView=new Set();const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)inView.add(e.target);else inView.delete(e.target)}sticky.classList.toggle('hidden',inView.size>0)},{threshold:.12});buttons.forEach(b=>io.observe(b))}
  const url=new URL(location.href), keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','sck','src','xcod'];
  for(const link of document.querySelectorAll('[data-checkout]')){let target=new URL(link.href);for(const key of keys)if(url.searchParams.has(key))target.searchParams.set(key,url.searchParams.get(key).slice(0,600));link.href=target.toString();}
})();
