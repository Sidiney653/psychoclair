(()=> {
  const gallery=document.getElementById('gallery');
  // Auto-advance the gallery by one real map and loop after the last.
  // Keep manual swipe, image zoom and keyboard navigation available.
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let galleryVisible=!('IntersectionObserver' in window), galleryHovered=false, galleryPauseUntil=0;
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{galleryVisible=entry.isIntersecting}, {threshold:.15}).observe(gallery);
  gallery.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')galleryHovered=true});
  gallery.addEventListener('pointerleave',()=>{galleryHovered=false});
  const pauseGallery=()=>{galleryPauseUntil=Date.now()+6000};
  gallery.addEventListener('pointerdown',pauseGallery,{passive:true});
  gallery.addEventListener('touchend',pauseGallery,{passive:true});
  gallery.addEventListener('wheel',pauseGallery,{passive:true});
  gallery.addEventListener('keydown',pauseGallery);
  setInterval(()=>{
    if(!galleryVisible||galleryHovered||document.hidden||reduceMotion.matches||Date.now()<galleryPauseUntil||
      gallery.contains(document.activeElement)||document.querySelector('dialog[open]'))return;
    const cards=gallery.querySelectorAll('.gallery-card');
    if(cards.length<2)return;
    const end=gallery.scrollWidth-gallery.clientWidth;
    if(end<=2)return;
    const step=cards[1].offsetLeft-cards[0].offsetLeft;
    if(gallery.scrollLeft>=end-3)gallery.scrollTo({left:0,behavior:'instant'});
    else gallery.scrollBy({left:Math.min(step,end-gallery.scrollLeft),behavior:'smooth'});
  },3000);

  const tTrack=document.getElementById('testimonials-track');
  if(tTrack){
    let tx=0,tPaused=false,tResume=0,tDrag=null;
    const half=()=>tTrack.scrollWidth/2;
    const step=()=>{
      if(!tPaused&&Date.now()>=tResume&&!document.hidden){tx-=1.1;if(-tx>=half())tx+=half();tTrack.style.transform=`translateX(${tx}px)`;}
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    const vp=tTrack.parentElement;
    vp.addEventListener('pointerdown',e=>{tPaused=true;tDrag={x:e.clientX,tx};vp.setPointerCapture(e.pointerId);});
    vp.addEventListener('pointermove',e=>{if(!tDrag)return;tx=tDrag.tx+(e.clientX-tDrag.x);const h=half();while(tx<=-h)tx+=h;while(tx>0)tx-=h;tTrack.style.transform=`translateX(${tx}px)`;});
    const end=()=>{tDrag=null;tPaused=false;tResume=Date.now()+2500;};
    vp.addEventListener('pointerup',end);vp.addEventListener('pointercancel',end);
  }
  const preview=document.getElementById('preview-dialog'),image=document.getElementById('preview-image'),title=document.getElementById('preview-title');
  for(const button of document.querySelectorAll('.zoom-image')) button.addEventListener('click',()=>{image.src=button.dataset.image;image.alt=button.dataset.title;title.textContent=button.dataset.title;preview.showModal()});
  document.getElementById('preview-close').addEventListener('click',()=>preview.close());
  preview.addEventListener('click',e=>{if(e.target===preview)preview.close()});
  // All offer CTAs land on the actual plan card, not its surrounding section.
  const offerCard=document.getElementById('offer-card');
  if(offerCard){
    for(const cta of document.querySelectorAll('a.button[href="#offer-card"]')){
      cta.addEventListener('click',event=>{
        if(event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
        event.preventDefault();
        const top=offerCard.getBoundingClientRect().top+window.scrollY-8;
        if(location.hash!=='#offer-card')history.pushState(null,'','#offer-card');
        window.scrollTo({top:Math.max(0,top),behavior:reduceMotion.matches?'instant':'smooth'});
      });
    }
  }
  const sticky=document.getElementById('mobile-bar'),buyButtons=[...document.querySelectorAll('.buy')];
  if(sticky&&buyButtons.length&&'IntersectionObserver' in window){const visible=new Set();const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)visible.add(entry.target);else visible.delete(entry.target);}sticky.classList.toggle('is-hidden',visible.size>0)}, {threshold:.1});buyButtons.forEach(button=>observer.observe(button));}
  const url=new URL(location.href), keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','sck','src','xcod'];
  for(const link of document.querySelectorAll('[data-checkout]')){let target=new URL(link.href);for(const key of keys)if(url.searchParams.has(key))target.searchParams.set(key,url.searchParams.get(key).slice(0,600));link.href=target.toString();}
})();

