'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import routes from '../.generated/routes.json';
export function LegacyEnhancements(){
 const path=usePathname();
 useEffect(()=>{
  const redirect=()=>{
   if(!location.hash.startsWith('#/'))return;
   const [raw,query='']=location.hash.slice(1).split('?');
   let url=routes[raw]||routes[raw.replace(/\/$/,'')];
   if(!url){const old=raw.replace(/^\/resources\/(paid|free)\//,'/resources/fivem/scripts/$1/').replace(/^\/resources\/(?:redesigns|redesings)\//,'/resources/fivem/redesigns/');url=routes[old];}
   if(url){const id=new URLSearchParams(query).get('id');location.replace(url+(id?'#'+encodeURIComponent(id):''));}
  };
  redirect();window.addEventListener('hashchange',redirect);
  let zoom=null;
  const click=async e=>{
   if(!(e.target instanceof Element))return;
   const copy=e.target.closest('[data-copy-code]');
   if(copy){const code=copy.closest('.smdz-code')?.querySelector('code');if(code){try{await navigator.clipboard.writeText(code.textContent||'');copy.textContent='Copied';setTimeout(()=>{copy.textContent='Copy';},1500);}catch{copy.textContent='Select code to copy';}}return;}
   const filter=e.target.closest('.portal-filter-btn');
   const option=e.target.closest('.portal-platform-option');
   const trigger=e.target.closest('#portal-platform-trigger');
   const bar=document.querySelector('.portal-filter-bar');
   if(trigger){const menu=document.querySelector('#portal-platform-menu');if(menu){menu.hidden=!menu.hidden;trigger.setAttribute('aria-expanded',String(!menu.hidden));}return;}
   if(bar&&(filter||option)){
    if(filter){bar.querySelectorAll('.portal-filter-btn').forEach(x=>x.classList.toggle('is-active',x===filter));}
    if(option){const dropdown=bar.querySelector('.portal-platform-dropdown');dropdown.dataset.selected=option.dataset.value;bar.querySelectorAll('.portal-platform-option').forEach(x=>x.setAttribute('aria-selected',String(x===option)));bar.querySelector('.portal-platform-current-label').textContent=option.dataset.label;bar.querySelector('#portal-platform-menu').hidden=true;bar.querySelector('#portal-platform-trigger').setAttribute('aria-expanded','false');}
    const active=bar.querySelector('.portal-filter-btn.is-active')?.dataset.filter||'all', platform=bar.querySelector('.portal-platform-dropdown')?.dataset.selected||'fivem';
    let count=0;
    document.querySelectorAll('.home-showcase-card').forEach(card=>{const tags=(card.querySelector('.home-showcase-tags')?.textContent||'').toLowerCase().replace(/\s+/g,' ');const matchesPlatform=card.querySelector('.tag-'+platform)||tags.includes(platform);const matchesFilter=active==='all'||tags.includes(active.replace(/-/g,' '))||tags.includes(active);card.hidden=!(matchesPlatform&&matchesFilter);if(!card.hidden)count++;});
    const empty=document.querySelector('.portal-filter-empty');if(empty)empty.hidden=count>0;return;
   }
   const image=e.target.closest('.legacy-content img');
   if(!image||image.closest('a,button')||image.naturalWidth<160)return;
   zoom=document.createElement('dialog');zoom.className='smdz-zoom';const enlarged=new Image();enlarged.src=image.currentSrc||image.src;enlarged.alt=image.alt;const button=document.createElement('button');button.type='button';button.textContent='Close';button.addEventListener('click',()=>zoom?.close());zoom.append(button,enlarged);zoom.addEventListener('click',event=>{if(event.target===zoom)zoom.close();});zoom.addEventListener('close',()=>{zoom?.remove();zoom=null;});document.body.append(zoom);zoom.showModal();
  };
  document.addEventListener('click',click);
  const initial=document.querySelector('.portal-filter-btn.is-active');if(initial)initial.click();
  return ()=>{document.removeEventListener('click',click);window.removeEventListener('hashchange',redirect);zoom?.close();};
 },[path]);
 return null;
}
