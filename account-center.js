import {noticeAudiences,noticeCategories} from './center-data.js';
import {storeReviewLink,preferredStore} from './store-reviews.js';
import {privacySections} from './legal-center.js';
import {html, show, setCleanup, formDialog, input, opt, fileValues, notice} from './ui.js';
import {socialControls, linkFor, setContactConfig} from './contact.js';
import {language} from './i18n.js?v=dashboard-25';

const paths = {
 home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',
 chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-3.5a8.5 8.5 0 1 1 15.5-5zM8 12h1m3 0h1m3 0h1"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-6 4-8 8-8s8 2 8 8"/>',
 settings:'<path d="M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4"/>',
 bell:'<path d="M7 9a5 5 0 0 1 10 0c0 5 3 7 3 7H4s3-2 3-7m7 11a2 2 0 0 1-4 0"/>',
 phone:'<path d="m8 3 3 4-3 3c1.5 3 3 4.5 6 6l3-3 4 3-1 4C10 22 2 14 4 4z"/>',
 email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
 language:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 shield:'<path d="m12 3 8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6zM8 12l3 3 5-6"/>',
 star:'<path d="m12 3 3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1z"/>',
 file:'<path d="M5 3h10l4 4v14H5zM8 11h8m-8 4h8"/>',
 exit:'<path d="M11 4H4v16h7m-2-8h12m-5-5 5 5-5 5"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7"/>'
};
export const glyph = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[key] ?? paths.settings}</svg>`;
const group = (title, body) => `<section class="center-group"><h2>${title}</h2>${body}</section>`;
const row = (title, icon, act, extra='', danger=false) => `<button class="center-row${danger?' is-danger':''}" type="button" data-act="${act}" ${extra}><span class="center-icon">${glyph(icon)}</span><span>${title}</span><span class="center-chevron" aria-hidden="true"></span></button>`;
export const bottomNavigation = () => [
 ['الرئيسية','home','bottom-home'],['التنبيهات','bell','notices'],['محادثة','chat','support'],
 ['ملفي','profile','my-profile'],['لوحة التحكم','settings','center']
].map(([label,icon,act])=>`<button type="button" data-act="${act}" class="bottom-${icon}"><span>${glyph(icon)}</span><small>${label}</small>${act==='notices'?'<i data-unread hidden aria-hidden="true"></i>':''}</button>`).join('');
export function accountCenter(user, administration='') {
 return `<div class="account-center">${group('الإعدادات',
  row('تغيير اللغة','language','center-language')+row('الملف الشخصي','profile','my-profile')+
  row('تواصل معنا','phone','center-contact')+row('الشكاوى والاقتراحات','chat','center-feedback')+
  row('قيّم التطبيق','star','center-rating')+row('سياسة الخصوصية','shield','center-privacy')+
  row('الشروط والأحكام','file','center-terms'))}
  ${group('شبكاتنا',`<div class="center-social">${socialControls()}</div>`)}
  ${administration || ''}
  ${group('الحساب',user?row('تسجيل الخروج','exit','logout','',true)+row('حذف الحساب','trash','center-delete','',true):row('تسجيل الدخول','profile','signin-view'))}</div>`;
}
export function languageDialog() {
 show('تغيير اللغة',`<div class="center-languages"><label for="center-language">لغة البرنامج</label>
 <select id="center-language" data-language><option value="ar"${language==='ar'?' selected':''}>العربية</option><option value="en"${language==='en'?' selected':''}>English</option></select></div>`);
}
export function contactDialog() {
 const channels=[['phone','اتصال','phone'],['whatsapp','واتساب','chat'],['email','البريد الإلكتروني','email']];
 show('تواصل معنا',`<div class="center-contacts">${channels.map(([key,label,icon])=>{
  const href=linkFor(key);
  return href?`<a class="center-channel" href="${html(href)}" ${key==='whatsapp'?'target="_blank" rel="noopener noreferrer"':''}>${glyph(icon)}${label}<small dir="ltr">${key==='email'?html(href.slice(7)):key==='phone'?html(href.slice(4)):''}</small></a>`:
  `<div class="center-channel is-unconfigured">${glyph(icon)}${label}<small>غير مضاف</small></div>`;
 }).join('')}</div>${row('محادثة مباشرة','chat','support')}`);
}
export async function profileDialog(api,user) {
 if(!user){show('الملف الشخصي','<p>سجّل الدخول لعرض بيانات حسابك.</p><button class="action primary" data-act="signin-view">تسجيل الدخول</button>',{bottomTab:'my-profile'});return;}
 const {profile,courses=[]}=await api('center.profile');
 const labels={name:'الاسم',username:'اسم المستخدم',role:'نوع الحساب',phone:'الجوال',email:'البريد الإلكتروني',address:'العنوان',branch:'الفرع',guardian:'جوال ولي الأمر',identity:'رقم الهوية'};
 const body=Object.entries(labels).filter(([key])=>key!=='identity'||profile.identity).map(([key,label])=>`<div><dt>${label}</dt><dd><bdi>${html(key==='role'?user.roleLabel:profile[key]||'—')}</bdi></dd></div>`).join('');
 show('الملف الشخصي',`<div class="profile-cover">${glyph('profile')}<strong>${html(profile.name)}</strong><small>${html(user.roleLabel)}</small></div><dl class="profile-details">${body}</dl>${courses.length?`<h3>الدورات</h3><ul>${courses.map(course=>`<li>${html(course.name)}</li>`).join('')}</ul>`:''}${row('تحديث بيانات التواصل','phone','center-profile-edit')}`,{bottomTab:'my-profile'});
}
export async function profileEdit(api,done) {
 const {profile}=await api('center.profile');
 const fields=[input('phone','الجوال','tel',null,{required:false}),input('email','البريد الإلكتروني','email',null,{required:false}),input('address','العنوان','text',null,{required:false})];
 formDialog('تحديث بيانات التواصل',fields,profile,data=>api('center.profile.save',data),{after:done});
}
export async function contactSettings(api,done) {
 const {contacts}=await api('center.config');
 const names={phone:'رقم الاتصال',whatsapp:'رقم الواتساب',email:'البريد الإلكتروني',snapchat:'سناب شات',telegram:'تيليجرام',instagram:'إنستغرام',tiktok:'تيك توك',x:'منصة X'};
 const specs=Object.entries(names).map(([key,label])=>input(key,label,key==='email'?'email':key==='phone'||key==='whatsapp'?'tel':'url',null,{required:false}));
 const stores=[input('appStore','رابط App Store','url',null,{required:false}),input('googlePlay','رابط Google Play','url',null,{required:false})];
 const form=formDialog('إعداد قنوات التواصل',[...specs,...stores],contacts??{},data=>api('center.contacts.save',data),{after:async()=>{setContactConfig((await api('center.config')).contacts);await done();}});
 form.classList.add('center-contact-form');
 for(const [title,keys] of [['الاتصال والبريد',['phone','whatsapp','email']],['الشبكات الاجتماعية',['snapchat','telegram','instagram','tiktok','x']],['روابط تقييم التطبيق',['appStore','googlePlay']]]){
  const section=document.createElement('fieldset');
  section.className='contact-fieldset';
  const legend=document.createElement('legend');legend.textContent=title;section.append(legend);
  form.insertBefore(section,form.elements[keys[0]].closest('label'));
  for(const key of keys)section.append(form.elements[key].closest('label'));
 }
}
export async function reviewDialog(api){
 const host=show('قيّم التطبيق','<p>جارٍ تحميل روابط المتاجر…</p>');
 const loading=host.firstElementChild;
 let contacts;
 try{({contacts}=await api('center.config'));}
 catch(error){if(loading.isConnected)loading.textContent=error.message;return;}
 if(!loading.isConnected)return;
 const stores={appStore:storeReviewLink('appStore',contacts?.appStore),googlePlay:storeReviewLink('googlePlay',contacts?.googlePlay)};
 const preferred=preferredStore(navigator);
 if(stores[preferred]){
  const label=preferred==='appStore'?'App Store':'Google Play';
  window.open(stores[preferred],'_blank','noopener,noreferrer');
  host.innerHTML=`<p>يمكنك تقييم تطبيق سكاي روكيت مباشرة على المتجر.</p><div class="center-contacts"><a class="center-channel" target="_blank" rel="noopener noreferrer" href="${html(stores[preferred])}">فتح ${label}</a></div>`;
  return;
 }
 const entries=Object.entries(stores).filter(([,url])=>url);
 host.innerHTML=entries.length?`<div class="center-contacts">${entries.map(([key,url])=>`<a class="center-channel" target="_blank" rel="noopener noreferrer" href="${html(url)}">${key==='appStore'?'App Store':'Google Play'}</a>`).join('')}</div>`:
  '<p>سيتاح تقييم التطبيق بعد نشره وربط صفحته على المتجر.</p>';
}
export function exclusiveSettings(api,done) {
 formDialog('نشر إعلان حصري',[input('image','صورة الإعلان','file',null,{accept:'image/png,image/jpeg,image/webp'})],{},
  async data=>api('center.exclusive.save',await fileValues(data.image,3)),{submit:'نشر',after:done,above:`<p>تظهر الصورة للزوار وأصحاب الحسابات عند الدخول.</p>${row('إيقاف الإعلان الحالي','file','center-exclusive-stop')}`});
}
export function noticeComposer(api,role,done) {
 const audiences=noticeAudiences(role);
 if(!audiences.length)throw Error('ليست لديك صلاحية إرسال التنبيهات.');
 const form=formDialog('إرسال تنبيه',[
  input('audience','المستلمون','select',audiences.map(([key,label])=>opt(key,label))),
  input('category','تصنيف التنبيه','select',Object.entries(noticeCategories).map(([key,label])=>opt(key,label))),
  input('title','عنوان التنبيه'),
  input('body','التفاصيل','textarea')
 ],{audience:audiences[0][0],category:'general'},data=>api('center.notice.send',data),{submit:'إرسال',after:done});
 form.elements.title.maxLength=100;
 form.elements.body.maxLength=800;
 const hint=document.createElement('p');
 hint.className='urgent-composer-hint';
 hint.textContent='يظهر التنبيه العاجل للمستلمين في نافذة عند فتح التطبيق.';
 form.elements.category.closest('label').after(hint);
 const updateHint=()=>{hint.hidden=form.elements.category.value!=='urgent';};
 form.elements.category.addEventListener('change',updateHint);
 updateHint();
}
export function exclusiveNotice(config) {
 if(document.querySelector('#modal').open||!config?.id)return;
 const key='skyrocket-exclusive:'+config.id;
 if(sessionStorage.getItem(key))return;
 const source=config.data&&['image/png','image/jpeg','image/webp'].includes(config.mime)?`data:${config.mime};base64,${config.data}`:config.demo?'assets/home-english.webp':'';
 if(!source)return;
 const modal=document.querySelector('#modal');
 modal.classList.add('exclusive-dialog');
 show('إعلان حصري',`<figure class="exclusive-image"><img alt="إعلان معهد سكاي روكيت" src="${html(source)}">${config.demo?'<figcaption>حدّد مستواك في اللغة الإنجليزية</figcaption>':''}</figure>`);
 sessionStorage.setItem(key,'1');
 setCleanup(()=>modal.classList.remove('exclusive-dialog'));
}
export function supportDialog(request,{role,kind='message',feedbackInbox=false,quickChat=false,demo=false}={}) {
 const feedback=kind==='feedback';
 const conversation=kind!=='rating';
 const inbox=feedback?feedbackInbox&&role==='manager':['manager','reception'].includes(role)&&conversation;
 const readOnly=inbox&&role==='manager'&&!feedback;
 const channel=feedback?'feedback':'support';
 const title=quickChat&&!inbox?'تحدث معنا':feedback?(inbox?'صندوق الشكاوى والاقتراحات':'الشكاوى والاقتراحات'):kind==='rating'?'قيّم التطبيق':inbox?'صندوق محادثات الاستقبال':'محادثة';
 const quickIntro=quickChat&&!inbox?`<section class="quick-chat-intro"><p>أرسل سؤالًا لبدء محادثة مع موظف الاستقبال.</p><button class="quick-chat-suggestion" type="button" data-quick-prompt><span>كيف يمكنني التسجيل في دورة؟</span><span class="quick-chat-send-icon" aria-hidden="true">↗</span></button>${demo?'<small class="quick-chat-demo">معاينة محلية: الرسائل لا تصل إلى موظف الاستقبال.</small>':''}</section>`:'';
 const host=show(title,
  `${inbox?'<label class="filter">المحادثات<select data-threads></select></label>':''}${feedback&&!inbox?'<p class="privacy-tag">يرى هذه المحادثة المدير وصاحبها فقط.</p>':''}${quickIntro}${conversation?'<div class="support-messages" aria-live="polite"></div>':''}
  ${readOnly?'':`<form class="fields support-composer">
   ${!inbox&&kind==='rating'?'<label>التقييم<select name="rating" required><option value="">اختر التقييم</option><option value="5">٥</option><option value="4">٤</option><option value="3">٣</option><option value="2">٢</option><option value="1">١</option></select></label>':''}
   <label>${kind==='feedback'?'اقتراحك أو المشكلة':kind==='rating'?'تعليقك':'رسالتك'}<textarea name="text" maxlength="1500" rows="2" placeholder="${quickChat?'اكتب رسالتك لموظف الاستقبال…':''}" required></textarea></label>
   <button class="action primary">إرسال</button></form>`}<p class="support-status" role="status"></p>`,{bottomTab:kind==='message'?'support':undefined});
 const messages=host.querySelector('.support-messages'), picker=host.querySelector('[data-threads]');
 const status=host.querySelector('.support-status'), form=host.querySelector('form');
 const suggestion=host.querySelector('[data-quick-prompt]');
 let closed=false,busy=false,thread='',signature='';
 const showStatus=text=>{if(!closed)status.textContent=text;};
 if(suggestion)suggestion.onclick=()=>{const field=form?.querySelector('[name="text"]');if(field){field.value='أرغب بالاستفسار عن التسجيل في الدورات.';field.focus();}};
 async function refresh(){
  if(closed||busy)return;
  busy=true;
  try{
   if(inbox){
    const {threads}=await request('center.chat.inbox',{channel});
    if(closed)return;
    const listSignature=JSON.stringify(threads.map(({id,name})=>[id,name]));
    if(picker.dataset.signature!==listSignature){
     picker.innerHTML=threads.map(item=>`<option value="${html(item.id)}">${html(item.name)}</option>`).join('');
     picker.dataset.signature=listSignature;
    }
    if(!threads.some(item=>String(item.id)===thread))thread=String(threads[0]?.id??'');
    picker.value=thread;
    if(form)form.hidden=!thread;
   }
   if(!conversation)return;
   const selected=thread;
   const data=inbox&&!selected?{messages:[]}:await request('center.chat.read',{channel,...(inbox?{thread:selected}:{})});
   if(closed||thread!==selected)return;
   const next=JSON.stringify(data.messages);
   if(signature!==next){
    signature=next;
    messages.innerHTML=data.messages.length?data.messages.map(m=>`<article class="support-bubble ${m.side!=='visitor'?'from-reception':''}"><b>${html(m.side==='manager'?'المدير':m.side==='reception'?'الاستقبال':m.name||'أنت')}</b><p dir="auto">${html(m.text)}</p></article>`).join(''):'<p class="muted">لا توجد رسائل بعد.</p>';
    messages.scrollTop=messages.scrollHeight;
   }
  }catch(error){showStatus(error.message);}
  finally{busy=false;}
 }
 if(picker)picker.onchange=()=>{thread=picker.value;signature='';messages.replaceChildren();void refresh();};
 if(form)form.onsubmit=async event=>{
  event.preventDefault();
  const submit=form.querySelector('button');submit.disabled=true;
  const data=Object.fromEntries(new FormData(form));
  try{
   await request('center.chat.send',{text:data.text,kind,channel,rating:data.rating,...(inbox?{thread}:{})});
   if(closed)return;
   form.reset();showStatus(demo?(quickChat?'حُفظ السؤال في المعاينة المحلية فقط؛ لم يصل إلى الاستقبال.':'حُفظت الرسالة في المعاينة المحلية فقط.'):kind==='message'?'تم إرسال الرسالة إلى صندوق محادثات الاستقبال.':'تم الإرسال.');void refresh();
  }catch(error){showStatus(error.message);}
  finally{submit.disabled=false;}
 };
 void refresh();
 const timer=conversation?setInterval(refresh,3000):null;
 setCleanup(()=>{closed=true;clearInterval(timer);});
}
export async function legalDialog(kind){
 if(kind==='center-privacy'){
  const en=language==='en';
  show('سياسة الخصوصية',`<article class="legal-document"><header><strong>${en?'Skyrocket Training Institute':'معهد سكاي روكيت للتدريب'}</strong><p>${en?'How we handle personal data when you use the platform.':'كيف نتعامل مع بياناتك الشخصية عند استخدام المنصة.'}</p></header><ol>${privacySections.map(([ar,enTitle,body,enBody])=>`<li><h3>${html(en?enTitle:ar)}</h3><p>${html(en?enBody:body)}</p></li>`).join('')}</ol><p><a href="https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPLCP" target="_blank" rel="noopener noreferrer">${en?'Saudi Personal Data Protection Law':'نظام حماية البيانات الشخصية في السعودية'}</a></p></article>`);
  return;
 }
 const host=show('الشروط والأحكام','<p>جارٍ تحميل الشروط…</p>');
 const placeholder=host.firstElementChild;
 try{
  const response=await fetch('assets/course-terms-ar.txt?v=37');
  if(!response.ok)throw Error();
  const lines=(await response.text()).trim().split(/\r?\n/).filter(Boolean);
  if(!placeholder.isConnected)return;
  const blocks=[];
  for(const line of lines.slice(2)){
   if(line.startsWith('•'))blocks.at(-1)?.items.push(line.slice(1).trim());
   else blocks.push({title:line,items:[]});
  }
  host.innerHTML=`<article class="legal-document" lang="ar" dir="rtl" translate="no"><header><strong>${html(lines[0])}</strong><p>${html(lines[1]||'')}</p></header>${blocks.map(({title,items})=>`<section><h3>${html(title)}</h3><ul>${items.map(item=>`<li>${html(item)}</li>`).join('')}</ul></section>`).join('')}</article>`;
 }catch{
  if(placeholder.isConnected)placeholder.textContent='تعذّر تحميل الشروط. حاول مرة أخرى.';
 }
}
export function success(){notice('تم الحفظ.');}
