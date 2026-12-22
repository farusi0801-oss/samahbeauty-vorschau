(()=>{
 'use strict';
 const $=(q,el=document)=>el.querySelector(q);
 const all=(q,el=document)=>Array.from(el.querySelectorAll(q));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const gs=window.gsap;
 const move=()=>gs&&!reduce.matches;
 const menu=$('#menu'), nav=$('#nav'), header=$('header');
 const mobile=matchMedia('(max-width:940px)');
 function toggle(open){
   header.classList.toggle('expanded',open);
   menu.setAttribute('aria-expanded',String(open));
   menu.setAttribute('aria-label',open?'Menü schliessen':'Menü öffnen');
 }
 function placeNav(){toggle(false);if(mobile.matches)menu.after(nav);else $('.book').before(nav)}
 placeNav();
 mobile.addEventListener('change',placeNav);
 menu.addEventListener('click',()=>toggle(!header.classList.contains('expanded')));
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&header.classList.contains('expanded'))toggle(false)});
 document.addEventListener('focusin',e=>{if(!header.contains(e.target)&&header.classList.contains('expanded'))toggle(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){toggle(false);menu.focus()}});
 function swipe(el,handler){
   let origin=null;
   el.addEventListener('touchstart',e=>{origin=e.touches.length===1&&!e.target.closest('button,a')?e.touches[0]:null},{passive:true});
   el.addEventListener('touchend',e=>{
     if(!origin||!e.changedTouches[0])return;
     const x=e.changedTouches[0].clientX-origin.clientX,y=e.changedTouches[0].clientY-origin.clientY;
     if(Math.abs(x)>50&&Math.abs(x)>1.65*Math.abs(y))handler(x<0?1:-1);
     origin=null;
   },{passive:true});
 }
 const photos=all('.art img'), labels=['Nail Art','Wimpern','Blüten'], play=$('.auto');
 let index=0,paused=false,onscreen=true,timer;
 function schedule(){
   clearTimeout(timer);
   if(!paused&&onscreen&&!document.hidden&&!reduce.matches&&!$('dialog[open]')&&!header.classList.contains('expanded'))timer=setTimeout(()=>advance(1),3000);
 }
 function advance(dir){
   const prev=photos[index];
   index=(index+dir+photos.length)%photos.length;
   const next=photos[index];
   gs?.killTweensOf(photos);
   photos.forEach(p=>{
     p.classList.toggle('shown',p===next);
     p.setAttribute('aria-hidden',String(p!==next));
     p.style.cssText='';
   });
   if(move()){
     prev.style.opacity=1;next.style.zIndex=1;
     gs.fromTo(next,{opacity:0,scale:1.042},{opacity:1,scale:1,ease:'sine.inOut',duration:1.04,overwrite:true,onComplete:()=>{next.style.cssText='';prev.style.cssText=''}});
   }
   $('#num').textContent='0'+(index+1);
   $('.caption i').style.transform='translateX('+(index*100)+'%)';
   $('#label').textContent=labels[index];
   schedule();
 }
 play.addEventListener('click',()=>{
   paused=!paused;
   play.setAttribute('aria-label',paused?'Bildwechsel starten':'Bildwechsel pausieren');
   $('use',play).setAttribute('href',paused?'#play':'#pause');
   schedule();
 });
 $('[data-prev]').onclick=()=>advance(-1);
 $('[data-next]').onclick=()=>advance(1);
 swipe($('.stage'),advance);
 $('.stage').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')advance(-1);if(e.key==='ArrowRight')advance(1)});
 function syncVisibility(){
   const visible=$('#behandlungen').getBoundingClientRect().top>innerHeight*.38;
   if(visible!==onscreen){onscreen=visible;schedule()}
 }
 document.addEventListener('scroll',syncVisibility,{passive:true});
 window.addEventListener('resize',syncVisibility,{passive:true});
 syncVisibility();
 new MutationObserver(schedule).observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
 document.addEventListener('visibilitychange',schedule);
 reduce.addEventListener('change',()=>{if(reduce.matches){gs?.killTweensOf(photos);photos.forEach(p=>p.style.cssText='')}schedule()});
 schedule();
 if(gs&&window.ScrollTrigger){
   gs.registerPlugin(ScrollTrigger);
   ScrollTrigger.config({ignoreMobileResize:true});
   const mm=gs.matchMedia();
   mm.add('(prefers-reduced-motion: no-preference)',()=>{
     const hero=$('.hero');
     const measure=()=>hero.style.setProperty('--anchor',Math.min(0,innerHeight-hero.offsetHeight)+'px');
     measure();window.addEventListener('resize',measure);
     gs.fromTo('.words > *',{y:12,opacity:.15},{y:0,opacity:1,duration:.68,ease:'power2.out',stagger:.055,clearProps:'opacity,transform'});
     gs.to('.flourish',{rotation:-11,yPercent:-7,ease:'none',scrollTrigger:{trigger:'#behandlungen',start:'top bottom',end:'top top',scrub:true}});
     for(const item of all('.panel,footer')){
       const content=all('.section-title,.service-pic,.choices,.gallery-head,.strip,.where,.times,.closing',item);
       gs.fromTo(content,{y:34,opacity:.14},{y:0,opacity:1,duration:.85,ease:'power2.out',stagger:.08,clearProps:'transform,opacity',scrollTrigger:{trigger:item,start:'top 91%',once:true}});
     }
     document.fonts.ready.then(()=>{measure();ScrollTrigger.refresh()});
     return ()=>window.removeEventListener('resize',measure);
   });
 }
 function open(box){
   toggle(false);
   box.showModal();box.scrollTop=0;schedule();
   if(move())gs.fromTo(box,{opacity:.4,y:16},{opacity:1,y:0,duration:.28,ease:'power2.out',clearProps:'transform,opacity',overwrite:true});
 }
 for(const box of all('dialog')){
   $('[data-close]',box).onclick=()=>box.close();
   box.addEventListener('close',schedule);
   box.addEventListener('click',e=>{
     if(e.target!==box)return;
     const r=box.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
   });
 }
 for(const b of all('[data-open]'))b.onclick=()=>open(document.getElementById(b.dataset.open));
 const gallery=all('[data-photo]'),viewer=$('#viewer'),strip=$('.strip');
 let viewed=0;
 function setPhoto(i){
   viewed=(i+gallery.length)%gallery.length;
   const photo=$('img',gallery[viewed]);
   const large=$('img',viewer);
   large.src=photo.src;large.alt=photo.alt;
   $('#viewer-title').textContent=gallery[viewed].nextElementSibling.textContent;
 }
 function display(i){setPhoto(i);open(viewer)}
 gallery.forEach((btn,i)=>btn.addEventListener('click',()=>display(i)));
 $('#back').onclick=()=>setPhoto(viewed-1);$('#forward').onclick=()=>setPhoto(viewed+1);
 viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')setPhoto(viewed-1);if(e.key==='ArrowRight')setPhoto(viewed+1)});
 swipe(viewer,dir=>setPhoto(viewed+dir));
 for(const btn of all('[data-shift]')){
   btn.onclick=()=>{
     const dir=Number(btn.dataset.shift),step=gallery[1].parentElement.offsetLeft-gallery[0].parentElement.offsetLeft;
     const last=strip.scrollWidth-strip.clientWidth;
     const x=dir>0&&strip.scrollLeft>=last-3?0:dir<0&&strip.scrollLeft<=3?last:strip.scrollLeft+dir*step;
     strip.scrollTo({left:x,behavior:reduce.matches?'instant':'smooth'});
   };
 }
 const tabs=all('[data-service]'),copyText=[
   $('#about').textContent,
   'Kirschrote Schleifen, schimmernde Spitzen oder zarte Blüten? Bring ein Foto von deinem Wunschdesign mit. Die passende Länge und den Aufwand klären wir vor dem Termin.',
   'Von einem dezenten Schwung bis zum dichten Wimpernfächer. Sag uns, welche Länge und Fülle du dir wünschst und ob du bereits Extensions trägst.',
   'Du möchtest mehr Länge oder Fülle? Für die Beratung helfen ein Foto deiner aktuellen Haarfarbe und ein Beispiel deiner Wunschlänge.'
 ];
 let treatment=0;
 const examples=[2,3,1,4];
 function choose(i){
   treatment=i;
   tabs.forEach((tab,j)=>{tab.tabIndex=i===j?0:-1;tab.setAttribute('aria-selected',String(i===j))});
   $('#info').setAttribute('aria-labelledby','s'+i);
   $('#about').textContent=copyText[i];$('#info button span').textContent=tabs[i].textContent.trim()+' anfragen';
   const src=$('img',gallery[examples[i]]),img=$('.service-pic img');
   img.src=src.src;img.alt=src.alt;
   if(move()){
     gs.fromTo(img,{opacity:.55,scale:1.035},{opacity:1,scale:1,duration:.56,ease:'power2.out',overwrite:true});
     gs.fromTo('#info',{opacity:.15,y:8},{opacity:1,y:0,duration:.4,ease:'power2.out',overwrite:true});
   }
 }
 tabs.forEach((tab,i)=>{
   tab.addEventListener('click',()=>choose(i));
   tab.addEventListener('keydown',e=>{
     const target={ArrowDown:(i+1)%4,ArrowUp:(i+3)%4,Home:0,End:3}[e.key];
     if(target===undefined)return;
     e.preventDefault();choose(target);tabs[target].focus();
   });
 });
 $('#inspect').onclick=()=>display(examples[treatment]);
 const form=$('#appointment'),service=$('#treatment'),day=$('#date'),period=$('#period'),draft=$('#draft'),sms=$('#sms'),copyBtn=$('#copy');
 const formatDay=new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',day:'2-digit',month:'2-digit',year:'numeric'});
 const shortDay=new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',weekday:'short',day:'numeric',month:'short'});
 function dates(){
   const before=day.value;
   day.length=1;
   const now=new Date();
   const [d,m,y]=formatDay.format(now).split('.').map(Number);
   for(let i=1;i<=28;i++){
     const date=new Date(Date.UTC(y,m-1,d+i,12));
     if(!date.getUTCDay())continue;
     const option=new Option(shortDay.format(date),formatDay.format(date));
     option.dataset.weekday=String(date.getUTCDay());day.add(option);
   }
   if(Array.from(day.options).some(o=>o.value===before))day.value=before;
   periods();
 }
 function periods(){
   const before=period.value;
   period.length=1;
   for(let slot of ['am Vormittag','am Nachmittag'])period.add(new Option(slot,slot));
   if(day.selectedOptions[0].dataset.weekday==='5')period.add(new Option('am Abend','am Abend'));
   if(Array.from(period.options).some(o=>o.value===before))period.value=before;
   update();
 }
 let copiedTimer;
 function update(){
   const topic=service.value==='Nail Art'?'für Nail Art':'für eine '+(service.value||'Beratung');
   const wish=[day.value?'am '+day.value:'',period.value].filter(Boolean).join(' ');
   const note='Grüezi SamahBeauty, ich möchte einen Termin '+topic+' anfragen.'+(wish?' Mir würde es '+wish+' passen.':' Wann wäre etwas frei?')+' Wie lange dauert der Termin und was kostet er? Vielen Dank!';
   draft.textContent=note;
   sms.setAttribute('href','sms:+41782106167?body='+encodeURIComponent(note));
   copyBtn.textContent='Text kopieren';
 }
 day.addEventListener('change',periods);
 service.addEventListener('change',update);period.addEventListener('change',update);
 for(const btn of all('[data-book]')){
   btn.addEventListener('click',e=>{
     if(!form.showModal)return;
     e.preventDefault();
     if(btn.dataset.book==='service')service.selectedIndex=treatment+1;
     dates();open(form);
   });
 }
 copyBtn.addEventListener('click',async()=>{
   clearTimeout(copiedTimer);
   let ok=false;
   try{await navigator.clipboard.writeText(draft.textContent);ok=true}
   catch{
     const range=document.createRange();range.selectNodeContents(draft);
     const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
     try{ok=document.execCommand('copy')}catch{}
     if(ok)selection.removeAllRanges();
   }
   copyBtn.textContent=ok?'Kopiert':'Text markieren & kopieren';
   copiedTimer=setTimeout(()=>copyBtn.textContent='Text kopieren',2900);
 });
})();
