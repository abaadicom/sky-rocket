import {html,show} from './ui.js';

const icons={
 kids:'<path d="M3 5h7a2 2 0 0 1 2 2v14a4 4 0 0 0-4-3H3zm18 0h-7a2 2 0 0 0-2 2v14a4 4 0 0 1 4-3h5z"/>',
 step:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/>',
 ielts:'<circle cx="12" cy="8.5" r="5"/><path d="m8.5 12-2 8 5.5-3 5.5 3-2-8"/>',
 aptitude:'<path d="M9 16c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7M9 19h6m-5 3h4"/>',
 achievement:'<path d="M12 6c-2-3-6-3-10-2v14c4-1 8-1 10 2 2-3 6-3 10-2V4c-4-1-8-1-10 2Zm0 0v14"/>',
 english:'<path d="M3 11a9 9 0 0 1 18 0v3m-18-3v3m0 0a2 2 0 0 1 2-2h2v7H5a2 2 0 0 1-2-2Zm18 0a2 2 0 0 0-2-2h-2v7h2a2 2 0 0 0 2-2Z"/>',
 career:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M8 7v13m8-13v13"/>'
};
const icon=(key)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[key]}</svg>`;

const goals=[
 {
  key:'kids',title:'تأسيس الإنجليزية للأطفال',summary:'من أول كلمة إلى أول محادثة.',
  intro:'يبدأ الطفل بكلمات وعبارات مألوفة من البيت والمدرسة، ويتدرّب على استخدامها في محادثات قصيرة من خلال الصور والأنشطة.',
  points:['التعرّف على الحروف وأصواتها والكلمات الشائعة.','استخدام التحيات والألوان والأعداد في جمل قصيرة.','التدرّب على الاستماع والتحدث في مواقف يومية.']
 },

 {
  key:'step',title:'التحضير لاختبار ستيب',summary:'تدريب على القراءة والاستماع والقواعد.',
  intro:'تعرّف على مستواك قبل الاستعداد لاختبار ستيب. يركّز المسار على فهم النصوص والمقاطع المسموعة، والتدرّب على القواعد وتنظيم وقت الإجابة.',
  points:['فهم النصوص واستخراج الفكرة الرئيسية والتفاصيل.','التدرّب على الاستماع وأسئلة التراكيب اللغوية.','مراجعة الأخطاء والتدرّب على توزيع وقت الإجابة.']
 },
 {
  key:'ielts',title:'التحضير للآيلتس',summary:'تدريب على المهارات الأربع.',
  intro:'تعرّف على شكل اختبار IELTS وحدّد المهارات التي تحتاج إلى مزيد من التدريب.',
  points:['التدرّب على فهم المقاطع المسموعة والنصوص.','تنظيم الأفكار في مهام الكتابة.','التدرّب على الحديث بوضوح والإجابة بأمثلة.']
 },
 {
  key:'aptitude',title:'التحضير لاختبار القدرات',summary:'تدريب كمي ولفظي.',
  intro:'ابدأ بفهم طريقة الأسئلة في القسمين الكمي واللفظي، ودرّب نفسك على اختيار طريقة الحل المناسبة تحت ضغط الوقت.',
  points:['مراجعة أساسيات الحساب والنسب والاستدلال.','التدرّب على فهم النصوص والعلاقات اللفظية.','حل أسئلة تدريبية ومراجعة أسباب الأخطاء.']
 },
 {
  key:'achievement',title:'التحضير للاختبار التحصيلي',summary:'مراجعة مفاهيم وأسئلة تطبيقية.',
  intro:'نظّم استعدادك للتحصيلي وفق تخصصك والمواد التي تحتاج إلى مراجعتها، ثم تدرّب على تطبيق ما تعلمته.',
  points:['ترتيب الموضوعات بحسب الأولوية.','مراجعة المفاهيم الأساسية بأسئلة تطبيقية.','متابعة تقدمك وتخصيص وقت للموضوعات الأصعب.']
 },
 {
  key:'english',title:'اللغة الإنجليزية العامة',summary:'محادثة واستماع من مستواك.',
  intro:'ابدأ بتحديد مستواك، ثم اختر دورة تساعدك على استخدام الإنجليزية في الدراسة والحياة اليومية.',
  points:['تأسيس المفردات والقواعد بما يناسب مستواك.','تطبيق عملي في المحادثة والاستماع.','مراجعة مستواك لتحديد الخطوة التالية.']
 },
 {
  key:'career',title:'التطوير المهني',summary:'تواصل أفضل في بيئة العمل.',
  intro:'حدّد المهارات اللغوية التي تحتاجها في عملك واستفسر عن التدريب المناسب لهدفك المهني.',
  points:['التعريف بنفسك وخبراتك المهنية.','استخدام الإنجليزية في المراسلات والمواقف اليومية.','التدرّب على التحدث في الاجتماعات والمقابلات.']
 }
];

const programCards=['kids','english','step','ielts','aptitude','achievement','career'].map(key=>goals.find(goal=>goal.key===key));
const programImage={
 kids:'',english:'',step:'home-step.webp',ielts:'home-ielts.webp',aptitude:'home-aptitude.webp',
 achievement:'home-aptitude.webp',career:'institute-banner.jpg'
};
const contactButton=(label='اسأل الاستقبال')=>`<button type="button" class="action" data-act="contact" data-channel="whatsapp">${html(label)}</button>`;

export function goalCards(){
 return `<section class="goal-section" aria-labelledby="goal-heading">
  <header class="goal-heading"><h2 id="goal-heading">اختر برنامجك</h2></header>
  <div class="goal-track" aria-label="المسارات التدريبية">
   ${programCards.map(({key,title,summary})=>`<button type="button" class="goal-card goal-${key}" data-act="goal-details" data-goal="${key}">
    <span class="goal-photo" aria-hidden="true">${programImage[key]?`<img alt="" loading="lazy" src="assets/${programImage[key]}">`:''}</span>
    <span class="goal-copy"><strong>${html(title)}</strong><span>${html(summary)}</span></span>
   </button>`).join('')}
  </div>
  <div class="goal-controls">
   <button class="goal-nav" type="button" data-goal-step="-1" aria-label="المسار السابق" disabled>›</button>
   <div class="goal-dots" aria-label="اختيار المسار">${programCards.map(({title},i)=>`<button type="button" data-goal-index="${i}" aria-label="${html(title)}"${i===0?' aria-current="true"':''}></button>`).join('')}</div>
   <button class="goal-nav" type="button" data-goal-step="1" aria-label="المسار التالي">‹</button>
  </div>
  <button type="button" class="course-request-link" data-act="course-request">إذا لم تجد دورتك، اضغط هنا</button>
 </section>`;
}
export const goalLabels=goals.map(({key,title})=>[key,title]);

export function showGoal(key){
 const goal=goals.find(item=>item.key===key);
 if(!goal)return;
 const isEnglish=key==='english';
 show(goal.title,`<article class="goal-detail goal-${key}">
  <header class="goal-detail-cover">
   <span class="goal-icon">${icon(key)}</span>
   <h3>${html(goal.title)}</h3>
   <p>${html(goal.intro)}</p>
  </header>
  <div class="goal-detail-body">
   <h3>ماذا تشمل الدورة؟</h3>
   <ul>${goal.points.map(text=>`<li>${html(text)}</li>`).join('')}</ul>
   <div class="actionbar">
    <button type="button" class="action primary" data-act="start-goal-test" data-goal="${key}">جرّب اختبار تحديد المستوى</button>
    ${contactButton(isEnglish?'واتساب الاستقبال':'استفسر عن التوفّر')}
   </div>
  </div>
 </article>`);
}

export function bindGoalCards(view){
 const getCards=track=>[...track.querySelectorAll('.goal-card')];
 const position=(track,card)=>{
  const edge=track.matches(':dir(rtl)')?'right':'left';
  return card.getBoundingClientRect()[edge]-track.getBoundingClientRect()[edge]+track.scrollLeft;
 };
 const current=(track,cards)=>cards.reduce((nearest,card,i)=>
  Math.abs(position(track,card)-track.scrollLeft)<Math.abs(position(track,cards[nearest])-track.scrollLeft)?i:nearest,0);
 view.addEventListener('scroll',event=>{
  const track=event.target;
  if(!track.matches('.goal-track'))return;
  const cards=getCards(track), active=current(track,cards), section=track.closest('.goal-section');
  section.querySelectorAll('[data-goal-index]').forEach((dot,index)=>{
   if(index===active)dot.setAttribute('aria-current','true');
   else dot.removeAttribute('aria-current');
  });
  section.querySelector('[data-goal-step="-1"]').disabled=active===0;
  section.querySelector('[data-goal-step="1"]').disabled=active===cards.length-1;
 },true);
 view.addEventListener('click',event=>{
  const button=event.target.closest('[data-goal-index],[data-goal-step]');
  if(!button)return;
  const track=button.closest('.goal-section').querySelector('.goal-track');
  const cards=getCards(track);
  const index=button.hasAttribute('data-goal-index')?Number(button.dataset.goalIndex):current(track,cards)+Number(button.dataset.goalStep);
  if(cards[index])track.scrollTo({left:position(track,cards[index]),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 });
}
