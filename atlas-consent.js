(()=> {
  'use strict';
  const key='atlas_tracking_preference_v1';
  const valid = v => v==='accepted'||v==='rejected';
  const read=()=>{try{const value=localStorage.getItem(key);return valid(value)?value:null}catch{return null}};
  const save=value=>{try{localStorage.setItem(key,value);return true}catch{return false}};
  let preference=read(), loaded=false;
  const banner=document.getElementById('tracking-consent'), settings=document.getElementById('consent-preferences');
  const show=()=>{banner.hidden=false;document.body.classList.add('consent-open')};
  const hide=()=>{banner.hidden=true;document.body.classList.remove('consent-open')};
  function propagateConsentUTMs(){
  const url=new URL(location.href), keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','sck','src','xcod'];
  for(const link of document.querySelectorAll('[data-checkout]')){let target=new URL(link.href);for(const key of keys)if(url.searchParams.has(key))target.searchParams.set(key,url.searchParams.get(key).slice(0,600));link.href=target.toString();}
  }
  function optIn(){
    if(loaded||preference!=='accepted')return;
    loaded=true;document.documentElement.dataset.trackingConsent='accepted';
    propagateConsentUTMs();
    const template=document.getElementById('optional-tracking-scripts');
    for(const original of template.content.querySelectorAll('script')){
      const active=document.createElement('script');
      for(const attribute of original.attributes)active.setAttribute(attribute.name,attribute.value);
      active.textContent=original.textContent;
      document.head.appendChild(active);
    }
  }
  function removeOwnedTrackingCookies(){
    const names=document.cookie.split(';').map(p=>p.split('=')[0].trim()).filter(n=>/^(_fbp|_fbc|_clck|_clsk|utmify_.*)$/i.test(n));
    for(const name of names){document.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax';document.cookie=name+'=; Max-Age=0; path=/; domain='+location.hostname+'; SameSite=Lax'}
  }
  function select(value){
    if(!valid(value))return;
    const wasTracking=loaded||preference==='accepted';
    preference=value;save(value);hide();
    document.documentElement.dataset.trackingConsent=value;
    if(value==='accepted')optIn();
    else{
      removeOwnedTrackingCookies();
      if(wasTracking)location.reload();
    }
    settings.focus({preventScroll:true});
  }
  for(const b of banner.querySelectorAll('[data-choice]'))b.addEventListener('click',()=>select(b.dataset.choice));
  settings.addEventListener('click',()=>{show();banner.querySelector('[data-choice="rejected"]').focus({preventScroll:true})});
  document.documentElement.dataset.trackingConsent=preference||'pending';
  if(preference==='accepted'){hide();optIn()}
  else if(preference==='rejected'){hide()}
  else show();
})();
