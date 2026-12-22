(()=>{
 'use strict';
 const $=(q,el=document)=>el.querySelector(q);
 const all=(q,el=document)=>Array.from(el.querySelectorAll(q));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const gs=window.gsap;
 const move=()=>gs&&!reduce.matches;
 const menu=$('#menu'), nav=$('#nav'), header=$('header');
 const mobile=matchMedia('(max-width:940px)');
 // Keep the focus order aligned with the photo, then the treatment list.
 const servicePhoto=$('.service-pic'), compact=matchMedia('(max-width:760px)');
 function placePhoto(){
   if(compact.matches)$('.section-title').after(servicePhoto);
   else $('.offer').before(servicePhoto);
 }
 placePhoto();
 compact.addEventListener('change',placePhoto);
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
 const gallery=all('[data-photo]'),viewer=$('#viewer'),strip=$('.strip');
 const photoName=i=>gallery[i].nextElementSibling.textContent;
 const serviceFor=['Nail Art','Wimpernverlängerung','Maniküre','Nail Art','Haarverlängerung','Haarverlängerung'];
 const cover=[
   {photo:3,lines:['Schleifen in','Bordeaux'],text:$('.lead').textContent},
   {photo:1,lines:['Volle','Wimpern'],text:'Dicht am Ansatz, fein gefächert an den Spitzen. Der längere Aussenwinkel betont die Form des Auges.'},
   {photo:2,lines:['French','in Gold'],text:'Eine schmale Goldlinie folgt der Nagelspitze. Das transparente Rosé lässt die langen Nägel besonders fein wirken.'}
 ];
 const stage=$('.stage'),photos=all('.art img'),samples=all('[data-sample]'),play=$('.auto');
 let index=0,playing=false,onscreen=true,timer,transition;
 function schedule(){
   clearTimeout(timer);
   if(playing&&onscreen&&!document.hidden&&!reduce.matches&&!$('dialog[open]')&&!header.classList.contains('expanded')){
     timer=setTimeout(()=>show(index+1),3000);
   }
 }
 function autoplay(value){
   playing=value&&!reduce.matches;
   play.hidden=reduce.matches;
   play.setAttribute('aria-label',playing?'Bildwechsel pausieren':'Bildwechsel starten');
   $('use',play).setAttribute('href',playing?'#pause':'#play');
   $('.words').setAttribute('aria-live',playing?'off':'polite');
   schedule();
 }
 function resetCover(){
   transition?.kill();
   for(const p of photos)p.style.cssText='';
   $('.words').style.cssText='';
 }
 function show(number){
   const prev=photos[index];
   index=gs?gs.utils.wrap(0,cover.length,number):(number+cover.length)%cover.length;
   const next=photos[index],look=cover[index];
   resetCover();
   photos.forEach((p,i)=>{
     p.classList.toggle('shown',i===index);
     p.setAttribute('aria-hidden',String(i!==index));
     samples[i].setAttribute('aria-pressed',String(i===index));
   });
   $('#label').replaceChildren(look.lines[0]+' ',document.createElement('br'),look.lines[1]);
   $('.lead').textContent=look.text;
   $('#num').textContent='0'+(index+1);
   $('#zoom').setAttribute('aria-label',photoName(look.photo)+' vergrössern');
   if(move()&&next!==prev){
     prev.style.visibility='visible';
     next.style.zIndex='1';
     transition=gs.timeline({onComplete:()=>{next.style.cssText='';prev.style.cssText=''}});
     transition.fromTo(next,{opacity:0,scale:1.028},{opacity:1,scale:1,duration:.58,ease:'power2.out'})
       .fromTo('.words',{y:10,opacity:.45},{y:0,opacity:1,duration:.36,ease:'power3.out',clearProps:'opacity,transform'},0);
   }
   schedule();
 }
 function manual(number){autoplay(false);show(number)}
 samples.forEach((b,i)=>b.onclick=()=>manual(i));
 play.addEventListener('click',()=>autoplay(!playing));
 $('[data-prev]').onclick=()=>manual(index-1);
 $('[data-next]').onclick=()=>manual(index+1);
 $('#zoom').onclick=()=>display(cover[index].photo);
 swipe(stage,dir=>manual(index+dir));
 stage.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault();manual(index+(e.key==='ArrowLeft'?-1:1));
   }
 });
 stage.addEventListener('focusin',e=>{if(e.target!==play)autoplay(false)});
 for(const area of all('.art,.intro,.samples'))area.addEventListener('pointerenter',()=>autoplay(false));
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;schedule()},{threshold:.1}).observe($('.art'));
 }
 new MutationObserver(schedule).observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
 document.addEventListener('visibilitychange',schedule);
 reduce.addEventListener('change',()=>{resetCover();autoplay(false)});
 autoplay(false);

 // Natural scroll brings the lookbook up over the cover. Keep the photo in frame.
 if(gs&&window.ScrollTrigger){
   gs.registerPlugin(ScrollTrigger);
   ScrollTrigger.config({ignoreMobileResize:true});
   gs.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
     const measure=()=>stage.style.setProperty('--anchor',Math.min(0,innerHeight-stage.offsetHeight)+'px');
     measure();
     const observer=new ResizeObserver(measure);
     observer.observe(stage);
     gs.to('.art',{yPercent:()=>compact.matches?0:-3,ease:'none',scrollTrigger:{invalidateOnRefresh:true,
       trigger:'#galerie',start:'top bottom',end:'top top',scrub:true,onRefresh:measure
     }});
     return ()=>{observer.disconnect();stage.style.removeProperty('--anchor')};
   });
 }
 function open(box){
   autoplay(false);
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
 let viewed=0;
 function setPhoto(i){
   viewed=(i+gallery.length)%gallery.length;
   const photo=$('img',gallery[viewed]);
   const large=$('img',viewer);
   large.src=photo.src;large.alt=photo.alt;
   $('#viewer-title').textContent=photoName(viewed);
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
 // The six permanent fragments identify motifs, never visitors or appointment details.
 const fragments=['blueten','wimpern','gold','bordeaux','extensions','bondings'];
 const preview='https://farusi0801-oss.github.io/samahbeauty-vorschau/';
 function openLinkedPhoto(){
   const id=fragments.indexOf(location.hash.slice(1));
   if(id<0||$('dialog[open]:not(#viewer)'))return;
   if(viewer.open)setPhoto(id);
   else display(id);
 }
 window.addEventListener('hashchange',openLinkedPhoto);
 // On WebKit, the dialog's close event can run after the next navigation.
 new MutationObserver(()=>{
   if(!viewer.open&&fragments.includes(location.hash.slice(1))){
     history.replaceState(null,'',location.href.split('#')[0]);
   }
 }).observe(viewer,{attributes:true,attributeFilter:['open']});
 openLinkedPhoto();

 const tabs=all('[data-service]'),copyText=[
   $('#about').textContent,
   'Feine Blüten oder eine Schleife in Bordeaux? Öffne ein Motiv im Lookbook, um genau dieses Design anzufragen.',
   'Länge, Schwung und Fülle bestimmen, wie dicht die Wimpern wirken. Erwähne bei der Anfrage, ob du bereits Extensions trägst.',
   'Bei diesem Beispiel verbinden feine Bondings die hellen Strähnen mit dem Eigenhaar. Für die Beratung helfen Angaben zu Haarfarbe und Wunschlänge.'
 ];
 let treatment=0;
 const examples=[2,3,1,4];
 function choose(i){
   treatment=i;
   setLook(null);service.value=serviceFor[examples[i]];
   tabs.forEach((tab,j)=>{tab.tabIndex=i===j?0:-1;tab.setAttribute('aria-selected',String(i===j))});
   $('#info').setAttribute('aria-labelledby','s'+i);
   $('#about').textContent=copyText[i];$('#info [data-book] span').textContent=tabs[i].textContent.trim()+' anfragen';
   const src=$('img',gallery[examples[i]]),img=$('.service-pic img');
   img.src=src.src;img.alt=src.alt;
   $('#inspect').setAttribute('aria-label',photoName(examples[i])+' vergrössern');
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
 let copiedTimer,chosen=null;
 function setLook(i){
   chosen=i;
   $('#chosen').hidden=i===null;
   if(i!==null){
     service.value=serviceFor[i];
     $('#chosen img').src=$('img',gallery[i]).src;
     $('#chosen span').textContent=photoName(i);
   }
 }
 function update(){
   const topic=service.value==='Nail Art'?'für Nail Art':'für eine '+(service.value||'Beratung');
   const reference=chosen===null?'':'\nMein Wunschmotiv «'+photoName(chosen)+'»\n'+preview+'#'+fragments[chosen];
   const wish=[day.value?'am '+day.value:'',period.value].filter(Boolean).join(' ');
   const timing=wish?'hätten Sie '+wish+' einen Termin ':'wann hätten Sie einen Termin ';
   const note='Grüezi SamahBeauty, '+timing+topic+'? Was kostet die Behandlung und wie lange dauert sie? Vielen Dank!'+reference;
   draft.textContent=note;
   const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   sms.setAttribute('href','sms:+41782106167'+(apple?'&':'?')+'body='+encodeURIComponent(note));
   copyBtn.textContent='Text kopieren';
 }
 day.addEventListener('change',periods);
 $('#clear-look').onclick=()=>{setLook(null);update();service.focus()};
 service.addEventListener('change',()=>{setLook(null);update()});
 period.addEventListener('change',update);
 for(const btn of all('[data-book]')){
   btn.addEventListener('click',e=>{
     if(!form.showModal)return;
     e.preventDefault();
     switch(btn.dataset.book){
       case 'featured': setLook(cover[index].photo);break;
       case 'photo': setLook(viewed);viewer.close();break;
       case 'service': setLook(null);service.value=serviceFor[examples[treatment]];break;
     }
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
