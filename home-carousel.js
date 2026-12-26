const step={goal:'step',label:'',title:'تطمح للقبول؟',description:'استعد لدرجة <strong lang="en" dir="ltr">STEP</strong> المطلوبة.',action:'جرّب اختبار STEP تجريبي'};
const slides=[
 step,
 {goal:'english',label:'General English',title:'طوّر لغتك الإنجليزية',description:'اعرف مستواك وابدأ من النقطة اللي تناسبك.',action:'حدّد مستواك مجانًا'},
 {goal:'ielts',label:'IELTS',title:'ابدأ استعدادك للآيلتس',description:'جرّب أسئلة تمهيدية وتعرّف على أسلوب الاختبار.',action:'جرّب أسئلة الآيلتس'},
 {goal:'aptitude',label:'القدرات',title:'تدرّب على القدرات',description:'اختبر مهارتك في الأسئلة الكمية واللفظية.',action:'جرّب اختبار القدرات'},
 {goal:'career',label:'',title:'التطوير المهني',description:'طوّر مهاراتك في المراسلات والاجتماعات والمقابلات بالإنجليزية.',action:'جرّب اختبار التطوير المهني'},
];
const slideNumbers=new Intl.NumberFormat('ar-SA');
const duration=8500;
const desktopHeroImages={step:'assets/home-desktop-step-v50-4.webp',english:'assets/home-desktop-english-v50-4.webp',ielts:'assets/home-desktop-ielts-v50-4.webp',aptitude:'assets/home-desktop-aptitude-v50-4.webp',career:'assets/home-desktop-career-v50-4.webp'};

export function homeCarousel({visitor=false,customImage=null}={}){
 const Heading=visitor?'h1':'h2';
 const orderedSlides=customImage?[slides[1],step,...slides.slice(2)]:slides;
 return `<skyrocket-carousel class="home-carousel" role="region" aria-label="مسارات سكاي روكيت">
  ${orderedSlides.map(({goal,label,title,description,action},index)=>{
   const hasCustomImage=index===0&&Boolean(customImage);
   const source=hasCustomImage?customImage:`assets/home-${goal}.webp`;
   const desktopSource=hasCustomImage?null:desktopHeroImages[goal];
   return `<article class="home-slide home-slide-${goal}${index===0&&customImage?' home-slide-custom':''}" data-slide="${index}" aria-label="${slideNumbers.format(index+1)} من ${slideNumbers.format(slides.length)}"${index?' hidden':''}>
    <picture class="home-slide-picture">${desktopSource?`<source media="(min-width:1000px)" srcset="${desktopSource}" type="image/webp">`:''}<img class="home-slide-image" alt="" decoding="async" ${index===0?'fetchpriority="high"':''} src="${source}"></picture>
    <div class="home-slide-copy">
     ${label?`<p class="home-slide-label" dir="auto">${label}</p>`:''}
     <${Heading}>${title}</${Heading}>
     <p class="home-slide-description">${description}</p>
     <div class="home-slide-actions">
      <button type="button" class="home-slide-action" data-act="goal-details" data-goal="${goal}">تفاصيل الدورة</button>
      <button type="button" class="home-slide-action home-slide-trial" data-act="start-goal-test" data-goal="${goal}">تجربة اختبار تحديد المستوى</button>
     </div>
    </div>
   </article>`;
  }).join('')}
  <button class="home-slide-arrow home-slide-prev" type="button" data-step="-1" aria-label="الصورة السابقة"><span aria-hidden="true"></span></button>
  <button class="home-slide-arrow home-slide-next" type="button" data-step="1" aria-label="الصورة التالية"><span aria-hidden="true"></span></button>
  <div class="home-slide-controls">
   ${orderedSlides.map((slide,index)=>`<button class="home-slide-dot" type="button" data-select="${index}" aria-label="${slide.title}"${index===0?' aria-current="true"':''}></button>`).join('')}
   <button class="home-slide-toggle" type="button" data-toggle aria-label="إيقاف تبديل الصور"><span aria-hidden="true">Ⅱ</span></button>
   <span class="sr" data-slide-status aria-live="polite"></span>
  </div>
 </skyrocket-carousel>`;
}

class SkyrocketCarousel extends HTMLElement{
 connectedCallback(){
  this.controller=new AbortController();
  const {signal}=this.controller;
  const panels=[...this.querySelectorAll('[data-slide]')];
  const dots=[...this.querySelectorAll('[data-select]')];
  const status=this.querySelector('[data-slide-status]');
  const toggle=this.querySelector('[data-toggle]');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0,paused=motion.matches,visible=false,hovering=false,keyboardFocus=false;

  const updateToggle=()=>{
   toggle.setAttribute('aria-label',paused?'تشغيل تبديل الصور':'إيقاف تبديل الصور');
   toggle.firstElementChild.textContent=paused?'▶':'Ⅱ';
  };
  const schedule=()=>{
   clearTimeout(this.timer);
   if(paused||!visible||hovering||keyboardFocus||document.hidden||document.querySelector('dialog[open]'))return;
   this.timer=setTimeout(()=>show(index+1),duration);
  };
  const show=(requested,manual=false)=>{
   const next=(requested+panels.length)%panels.length;
   if(next!==index){
    panels[index].hidden=true;
    dots[index].removeAttribute('aria-current');
    index=next;
    panels[index].hidden=false;
    dots[index].setAttribute('aria-current','true');
   }
   if(manual)status.textContent=dots[index].getAttribute('aria-label');
   schedule();
  };

  this.addEventListener('click',event=>{
   const control=event.target.closest('button');
   if(!control)return;
   if(control.hasAttribute('data-toggle')){
    paused=!paused;
    if(!paused){hovering=false;keyboardFocus=false;}
    updateToggle();schedule();
   }else if(control.hasAttribute('data-step'))show(index+Number(control.dataset.step),true);
   else if(control.hasAttribute('data-select'))show(Number(control.dataset.select),true);
  },{signal});
  this.addEventListener('keydown',event=>{
   if(event.key!=='ArrowRight'&&event.key!=='ArrowLeft')return;
   event.preventDefault();
   show(index+(event.key==='ArrowLeft'?1:-1),true);
  },{signal});
  this.addEventListener('pointerenter',event=>{
   if(event.pointerType==='mouse'){hovering=true;schedule();}
  },{signal});
  this.addEventListener('pointerleave',()=>{hovering=false;schedule();},{signal});
  this.addEventListener('focusin',event=>{keyboardFocus=event.target.matches(':focus-visible');schedule();},{signal});
  this.addEventListener('focusout',event=>{
   if(!this.contains(event.relatedTarget)){keyboardFocus=false;schedule();}
  },{signal});
  document.addEventListener('visibilitychange',schedule,{signal});
  motion.addEventListener('change',event=>{paused=event.matches;updateToggle();schedule();},{signal});
  this.visibilityObserver=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   schedule();
  },{threshold:0.3});
  this.visibilityObserver.observe(this);

  const dialog=document.querySelector('#modal');
  if(dialog){
   this.dialogObserver=new MutationObserver(schedule);
   this.dialogObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
  }
  updateToggle();
 }
 disconnectedCallback(){
  clearTimeout(this.timer);
  this.controller?.abort();
  this.visibilityObserver?.disconnect();
  this.dialogObserver?.disconnect();
 }
}

customElements.define('skyrocket-carousel',SkyrocketCarousel);
