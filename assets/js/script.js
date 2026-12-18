'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const header=$('#site-header'), menu=$('.uta-burger'), nav=$('#nav');
const mobileNav=matchMedia('(max-width:1020px)');
function setMenu(open,returnFocus=false){if(!nav||!menu)return;const was=nav.classList.contains('is-open');nav.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');document.body.classList.toggle('menu-open',open&&mobileNav.matches);if(!open&&was&&returnFocus)menu.focus();}
menu?.addEventListener('click',()=>setMenu(!nav.classList.contains('is-open')));
nav?.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false,true)});
document.addEventListener('pointerdown',e=>{if(nav?.classList.contains('is-open')&&!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false)});
mobileNav.addEventListener('change',()=>setMenu(false));
let navTick=false;function navScroll(){if(navTick)return;navTick=true;requestAnimationFrame(()=>{header?.classList.toggle('is-scrolled',scrollY>24);navTick=false})}
addEventListener('scroll',navScroll,{passive:true});navScroll();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced&&'IntersectionObserver'in window){document.documentElement.classList.add('js-reveal');const reveal=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');reveal.unobserve(e.target)}})},{threshold:.06});$$('.reveal').forEach(x=>reveal.observe(x));}
const back=$('.back-top');window.addEventListener('scroll',()=>back?.classList.toggle('visible',scrollY>650),{passive:true});back?.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced?'instant':'smooth'}));
const track=$('#services-track'), progress=$('#service-progress'), prev=$('#service-prev'), next=$('#service-next');
if(track){function syncTrack(){const max=track.scrollWidth-track.clientWidth, fraction=track.clientWidth/track.scrollWidth;progress.style.width=`${Math.min(1,fraction)*100}%`;progress.style.left=`${max>0?(track.scrollLeft/max)*(1-fraction)*100:0}%`;prev.disabled=track.scrollLeft<3;next.disabled=track.scrollLeft>=max-3;}function slide(dir){const card=$('.service',track);track.scrollBy({left:dir*(card.offsetWidth+parseFloat(getComputedStyle(track).gap||'0')),behavior:reduced?'instant':'smooth'});}prev.addEventListener('click',()=>slide(-1));next.addEventListener('click',()=>slide(1));$('[data-scroll-services]')?.addEventListener('click',e=>{e.preventDefault();track.focus();slide(1)});track.addEventListener('scroll',syncTrack,{passive:true});window.addEventListener('resize',syncTrack);syncTrack();}
const jobs=$$('[data-job]'),more=$('#more-jobs'),search=$('#job-search'),category=$('#job-category');let expanded=false;
function updateJobs(){if(!jobs.length)return;const q=(search?.value||'').trim().toLowerCase(),cat=category?.value||'';const match=jobs.filter(j=>j.dataset.title.toLowerCase().includes(q)&&(!cat||j.dataset.category===cat));const visible=expanded||q||cat?match:match.slice(0,2);jobs.forEach(j=>j.hidden=!visible.includes(j));$('#job-empty').hidden=match.length>0;$('#job-count').textContent=`Showing ${visible.length} of ${match.length} opportunities`;more.hidden=match.length<=2||Boolean(q||cat);more.setAttribute('aria-expanded',String(expanded));more.firstChild.textContent=expanded?'Show Less ':'See More Jobs ';}if(more){more.addEventListener('click',()=>{expanded=!expanded;updateJobs()});search.addEventListener('input',updateJobs);category.addEventListener('change',updateJobs);updateJobs();}
let data={};try{data=JSON.parse($('#site-data')?.textContent||'{}')}catch(e){console.error('Invalid site data',e)}
const editorial=$('.editorial-credentials');
if(editorial&&!reduced&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){editorial.classList.add('entered');observer.disconnect()}},{threshold:.08});observer.observe(editorial)}
const viewer=$('#viewer');let collection=[],index=0,zoom=1,rotation=0,panX=0,panY=0,previousFocus=null,previousOverflow='';const vi=$('#viewer-image'),stage=$('.viewer-stage');
function paintViewer(){if(!viewer?.open||!vi.naturalWidth||!vi.naturalHeight)return;const sw=stage.clientWidth,sh=stage.clientHeight;if(!sw||!sh)return;const rotated=rotation%180!==0;const nw=vi.naturalWidth,nh=vi.naturalHeight;const base=Math.min((sw-20)/(rotated?nh:nw),(sh-20)/(rotated?nw:nh));const w=nw*base,h=nh*base;const bw=(rotated?h:w)*zoom,bh=(rotated?w:h)*zoom;const mx=Math.max(0,(bw-sw)/2),my=Math.max(0,(bh-sh)/2);panX=Math.max(-mx,Math.min(mx,panX));panY=Math.max(-my,Math.min(my,panY));vi.style.width=`${w}px`;vi.style.height=`${h}px`;vi.style.transform=`translate(-50%,-50%) translate(${panX}px,${panY}px) rotate(${rotation}deg) scale(${zoom})`;}
function resetViewer(){zoom=1;rotation=0;panX=panY=0;paintViewer()}
function renderViewer(){const item=collection[index];if(!item||!viewer)return;resetViewer();vi.alt=item.name;vi.src=item.image;$('#viewer-title').textContent=item.name;$('#viewer-caption').textContent=item.desc||'';$('#viewer-count').textContent=`${index+1} / ${collection.length}`;$('[data-prev]',viewer).disabled=collection.length<=1;$('[data-next]',viewer).disabled=collection.length<=1;paintViewer()}
function openViewer(items,i){if(!viewer||!items?.length)return;collection=items;index=Math.max(0,Math.min(i,items.length-1));previousFocus=document.activeElement;previousOverflow=document.body.style.overflow;viewer.showModal();document.body.style.overflow='hidden';renderViewer();$('[data-close-viewer]',viewer).focus()}
function step(dir){if(!collection.length)return;index=(index+dir+collection.length)%collection.length;renderViewer()}
function changeZoom(v){zoom=Math.max(1,Math.min(5,v));if(zoom===1)panX=panY=0;paintViewer()}
$$('[data-award]').forEach((b,i)=>b.addEventListener('click',()=>openViewer(data.awards,i)));
if(viewer){
vi.addEventListener('load',paintViewer);if('ResizeObserver'in window)new ResizeObserver(paintViewer).observe(stage);else window.addEventListener('resize',paintViewer);
$('[data-prev]',viewer).addEventListener('click',()=>step(-1));$('[data-next]',viewer).addEventListener('click',()=>step(1));$('[data-close-viewer]',viewer).addEventListener('click',()=>viewer.close());
$$('[data-zoom]',viewer).forEach(b=>b.addEventListener('click',()=>changeZoom(zoom+(b.dataset.zoom==='in'?.35:-.35))));$('[data-reset]',viewer)?.addEventListener('click',resetViewer);$('[data-rotate]',viewer)?.addEventListener('click',()=>{rotation=(rotation+90)%360;panX=panY=0;paintViewer()});
$('[data-fullscreen]',viewer).addEventListener('click',()=>{const on=viewer.classList.toggle('viewport-fill');$('[data-fullscreen]',viewer).setAttribute('aria-pressed',String(on));paintViewer()});
viewer.addEventListener('close',()=>{viewer.classList.remove('viewport-fill');$('[data-fullscreen]',viewer).setAttribute('aria-pressed','false');document.body.style.overflow=previousOverflow;vi.removeAttribute('src');pointers.clear();previousFocus?.focus({preventScroll:true})});viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
const pointers=new Map();let start=null,pinch=null,hadPinch=false;const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){start={x:e.clientX,y:e.clientY,panX,panY};hadPinch=false;}else if(pointers.size===2){pinch={distance:Math.max(1,distance()),zoom};hadPinch=true;}});
stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2&&pinch)changeZoom(pinch.zoom*distance()/pinch.distance);else if(pointers.size===1&&start&&!hadPinch&&zoom>1){panX=start.panX+e.clientX-start.x;panY=start.panY+e.clientY-start.y;paintViewer()}});
function endPointer(e,cancel=false){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(!pointers.size){if(!cancel&&!hadPinch&&start&&zoom===1&&e.pointerType!=='mouse'){const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx<0?1:-1)}start=null;pinch=null;hadPinch=false;}}
stage.addEventListener('pointerup',e=>endPointer(e));stage.addEventListener('pointercancel',e=>endPointer(e,true));stage.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();changeZoom(zoom-e.deltaY*.008)}},{passive:false});
}
const form=$('#contactForm');
if(form){
const ok=$('#formSuccess'),alertBox=$('#formError'),alertText=$('#formErrorText'),btn=$('button[type=submit]',form),label=$('.label',btn);
function normPhone(v){let d=String(v).replace(/[\s\-().]/g,'');if(!/^\+?\d+$/.test(d))return null;if(d.startsWith('+'))d=d.slice(1);else if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d='94'+d.slice(1);else if(!d.startsWith('94'))return null;return /^94[1-9]\d{8}$/.test(d)?`+94 ${d.slice(2,4)} ${d.slice(4,7)} ${d.slice(7)}`:null}
const rules={
role:()=>form.querySelector('input[name=role]:checked')?'':'Please tell us whether you are a job seeker, an employer or other.',
fullName:v=>v.trim().length<2?'Please enter your full name.':(/[<>]/.test(v)?'Please remove special characters from your name.':''),
phone:v=>normPhone(v)?'':'Enter a valid Sri Lankan number, for example +94 77 123 4567.',
email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())?'':'Please enter a valid email address.',
enquiryType:v=>v?'':'Please choose an enquiry type.',
message:v=>v.trim().length<10?'Please write at least 10 characters so we can help you properly.':''};
const fields=n=>n==='role'?$$('input[name=role]',form):[form.elements[n]];
function check(n){const msg=rules[n](n==='role'?'':form.elements[n].value);$('#err-'+n).textContent=msg;fields(n).forEach(f=>msg?f.setAttribute('aria-invalid','true'):f.removeAttribute('aria-invalid'));return !msg}
Object.keys(rules).forEach(n=>fields(n).forEach(f=>{f.addEventListener(n==='role'||n==='enquiryType'?'change':'blur',()=>check(n));f.addEventListener('input',()=>{if(f.getAttribute('aria-invalid'))check(n)})}));
form.elements.phone.addEventListener('blur',e=>{const v=normPhone(e.target.value);if(v)e.target.value=v});
function setBusy(b){btn.disabled=b;btn.classList.toggle('is-loading',b);label.textContent=b?'Sending…':'Send enquiry';form.setAttribute('aria-busy',String(b))}
function showError(){alertText.innerHTML='We couldn’t send your enquiry right now. Please try again, or contact us on <a href="tel:+94672220210">067 222 0210</a> or at <a href="mailto:utams1988@gmail.com">utams1988@gmail.com</a>.';alertBox.hidden=false;alertBox.scrollIntoView({block:'nearest',behavior:reduced?'auto':'smooth'})}
form.addEventListener('submit',async e=>{e.preventDefault();alertBox.hidden=true;let first=null;for(const n of Object.keys(rules)){if(!check(n)&&!first)first=n}
if(first){const f=fields(first)[0];f.focus({preventScroll:false});return}
const fd=new FormData(form);fd.set('phone',normPhone(form.elements.phone.value));fd.set('_replyto',form.elements.email.value.trim());
const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),20000);setBusy(true);
try{const res=await fetch(form.action,{method:'POST',body:fd,headers:{Accept:'application/json'},signal:ctl.signal});if(!res.ok)throw new Error('HTTP '+res.status);
form.hidden=true;form.reset();ok.hidden=false;ok.focus();ok.scrollIntoView({block:'nearest',behavior:reduced?'auto':'smooth'})}
catch(err){console.warn('Enquiry submission failed:',err);showError()}
finally{clearTimeout(timer);setBusy(false)}});
$('#sendAnother')?.addEventListener('click',()=>{ok.hidden=true;form.hidden=false;form.elements.fullName.focus()});
}

// Match the active header item to the current section, including Contact.
if (document.getElementById('contact')) {
  const entries = $$('.uta-links a, .uta-cta').map(link=>[link,document.querySelector(link.hash)]).filter(pair=>pair[1]);
  function syncCurrentLink(){
    const marker = Math.max(90,innerHeight * .36);
    const current = entries.filter(([,section])=>section.getBoundingClientRect().top<=marker).pop();
    for (const [link,section] of entries){
      const on = link===current?.[0] && (section.id!=='contact'||section.getBoundingClientRect().bottom>marker);
      link.classList.toggle('active',on);
      if(on) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll',syncCurrentLink,{passive:true});
  addEventListener('resize',syncCurrentLink);
  addEventListener('load',syncCurrentLink);
  syncCurrentLink();
}
$('.end-up')?.addEventListener('click',e=>{
  e.preventDefault();
  window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});
});

const endPanel = $('.uta-end');
if(endPanel && 'IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>endPanel.classList.toggle('at-end',entry.isIntersecting)).observe($('.end-up'));
}
