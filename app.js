import {openNotificationCenter,showUrgentNotification} from './notification-center.js';
import * as center from './account-center.js?v=quickchat-1';
import {examLocked,releaseExam} from './exam-shell.js';
import {initializeLanguage,language} from './i18n.js?v=dashboard-25';
import {homeCarousel} from './home-carousel.js?v=skyrocket-v50-4-option2-review';
import {demoRoleStorage,workspaceStorage} from './book-access.js';
import {announcementDetails,announcementStrip} from './announcements.js?v=bilingual-18';
import {editGoalExam,takeGoalExam,resumeGoalExam} from './placement-goals.js?v=polish-19';
import * as service from './service.js?v=skyrocket-v50-2-review';
import * as ui from './ui.js';
import * as excel from './excel.js';
import {createPages} from './pages.js?v=skyrocket-v50-5-review-r6';
import {createActions} from './actions.js?v=skyrocket-v50-2-review';
import {bindGoalCards,goalCards,goalLabels,showGoal} from './goals.js?v=bilingual-18';
import {channelLabel,courseRequest,linkFor,receptionControl,setContactConfig,socialControls} from './contact.js';
const {api,isLive,user,connect,disconnect,selectRole,roles,menus,perms,titles,today,localMode,publicGoalTest,publicAnnouncements}=service;
const {$,html,list,id,opt,courseOpts,card,error,message,button,input,options,formDialog}=ui;
const visitor=$('#visitor'),visitorContent=$('#visitor-content');
const isNativeApp=()=>!!globalThis.Capacitor?.isNativePlatform?.();
const isStandalonePwa=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let deferredInstallPrompt=null;
function syncInstallButton(){
 const btn=$('.install-help');
 if(btn)btn.hidden=isNativeApp()||isStandalonePwa();
}
syncInstallButton();
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 deferredInstallPrompt=event;
 syncInstallButton();
});
window.addEventListener('appinstalled',()=>{deferredInstallPrompt=null;syncInstallButton();});
if(!isNativeApp()&&'serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
 navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
const signin=$('#signin'),layout=$('.layout'),accountView=$('#top'),loginForm=$('#login-form'),feedback=$('#login-feedback');
const view=$('#view'),rail=$('#rail'),menu=$('#menu'),picker=$('#role'),nav=$('#nav');
const menuShade=$('#menu-shade'),menuClose=$('#menu-close'),visitorMenu=$('#visitor-menu');
const compactMenu=matchMedia('(max-width:650px)');
const bottom=$('#bottom-navigation');
bottom.innerHTML=center.bottomNavigation();
const receptionContact=$('#reception-contact');
function updateReceptionContact(){
 const account=visitor.hidden?user():null;
 const quickChat=['manager','reception'].includes(account?.role)?'':`<button class="quick-chat-float" type="button" data-act="quick-chat" aria-label="محادثة سريعة مع موظف الاستقبال" title="تحدث معنا"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8 8.7 8.7 0 0 1-3.6-.8L4 20l1.2-3.6A8 8 0 1 1 20 11.5Z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01"/></svg><span>تحدث معنا</span></button>`;
 receptionContact.innerHTML=`${quickChat}${receptionControl()}`;
}
updateReceptionContact();
const leaders=['manager','supervisor'],writers=['manager','reception'];
const icons={home:'house',register:'clipboard-check',courses:'book-open',teachers:'users',students:'users',attendance:'clipboard-check',lessons:'book-open',received:'book-open',homework:'clipboard-check',lab:'headphones',exams:'graduation-cap',grades:'clipboard-check',certificates:'graduation-cap',reports:'clipboard-check',finance:'clipboard-check',messages:'bell',control:'house',profile:'users',about:'house'};
const state={page:'home',course:0,day:today(),months:6,financeMonth:'',tab:'account',filter:'',serial:0};
let nextOp=0,dynamic=new Map(),courseCache=[];
const previousPages=[];
const getCourses=async()=>courseCache=list(await api('courses'));
const courseName=()=>courseCache.find(c=>id(c)===state.course)?.name??'الدورة';
const staff=()=>leaders.includes(user().role);
const hasRole=(...roles)=>roles.includes(user()?.role);
const canManageGoalTests=()=>{
 const account=user();
 return account?.role==='manager'||(account?.role==='supervisor'&&(!Array.isArray(account.permissions)||account.permissions.includes('curriculum')));
};
const menuList=()=>{
 const me=user(),allowed=[...(menus[me.role]||menus.student),'about'];
 return !Array.isArray(me.permissions)||['manager','student'].includes(me.role)?allowed:allowed.filter(page=>!perms[page]||me.permissions.includes(perms[page]));
};
function op(name,callback,cls=''){
 const key=String(++nextOp);dynamic.set(key,callback);return button(name,{act:'op',key,cls});
}
function filterBar(){return '<label class="filter">بحث<input id="search" type="search" placeholder="ابحث في القائمة"></label>';}
function courseBar(courses,label='الدورة',all=false){return `<label class="filter">${label}<select id="course">${options([opt(0,all?'جميع الدورات':'اختر دورة'),...courseOpts(courses)],state.course)}</select></label>`;}
function selected(courses){if(!courses.some(c=>id(c)===state.course))state.course=id(courses[0]);return state.course;}
function go(page,params={}){
 if(examLocked())return;
 if(!menuList().includes(page)&&!(page==='registered'&&staff())&&!(page==='messages'&&hasRole('manager')))return;
 if(state.page!==page){
  const {serial,...saved}=state;
  previousPages.push({saved,scroll:window.scrollY});
 }
 state.page=page;Object.assign(state,params);setMenu(false,rail.classList.contains('open'));window.scrollTo(0,0);return render();
}
function setMenu(open,restoreFocus=false){
	const overlayMenu=compactMenu.matches||layout.classList.contains('visitor-mode');
	const expanded=overlayMenu&&open;
	rail.classList.toggle('open',expanded);
	for(const trigger of [menu,visitorMenu])trigger.setAttribute('aria-expanded',String(expanded));
	rail.inert=overlayMenu&&!expanded;
	menuShade.hidden=!expanded;
	document.body.classList.toggle('menu-open',expanded);
 if(expanded)menuClose.focus();
 else if(restoreFocus&&compactMenu.matches)(visitor.hidden?menu:visitorMenu).focus();
 if(!expanded&&restoreFocus)queueMicrotask(showEntryNotice);
}
for(const trigger of [menu,visitorMenu])trigger.addEventListener('click',()=>setMenu(!rail.classList.contains('open'),true));
for(const closer of [menuShade,menuClose])closer.addEventListener('click',()=>setMenu(false,true));
compactMenu.addEventListener('change',()=>setMenu(false));
setMenu(false);
initializeLanguage();
document.addEventListener('keydown',e=>{
 if(!rail.classList.contains('open'))return;
 if(e.key==='Escape'){e.preventDefault();setMenu(false,true);return;}
 if(e.key!=='Tab')return;
 const controls=[...rail.querySelectorAll('a,button,select')].filter(el=>!el.disabled&&el.getClientRects().length);
 const end=e.shiftKey?controls[0]:controls.at(-1);
 if(document.activeElement!==end&&rail.contains(document.activeElement))return;
 e.preventDefault();(e.shiftKey?controls.at(-1):controls[0])?.focus();
});
picker.innerHTML=Object.entries({visitor:'زائر',...roles}).map(([key,label])=>`<option value="${key}">${label}</option>`).join('');
picker.addEventListener('change',()=>{
 if(!localMode||examLocked())return;
 const wasOpen=rail.classList.contains('open');
 if(picker.value==='visitor'){showVisitor(wasOpen);return;}
 openDemo(picker.value,wasOpen);
});
function availableRoles(role){return !service.demoRoleDeleted(role);}
function railAccount(isVisitor){
 for(const option of picker.options)option.disabled=option.value!=='visitor'&&!availableRoles(option.value);
 const account=isVisitor?null:user();
 picker.value=account?.role??'visitor';
 bottom.classList.toggle('is-visitor',isVisitor);
 $('[data-act=notices]',bottom).hidden=isVisitor;
 picker.hidden=!localMode;
 $('.rail-profile label').hidden=!localMode;
 const profile=$('#signed-profile');
 profile.hidden=localMode||!account;
 profile.textContent=account?(account.name||account.username)+' · '+roles[account.role]:'';
 $('.logo',rail).href=isVisitor?'#visitor':'#top';
 $('.clock-wrap',rail).hidden=false;
}
function navBar(){
 nav.innerHTML=menuList().map(page=>`<button data-nav="${page}"${state.page===page?' class="active" aria-current="page"':''}><img src="assets/${icons[page]}.png" alt=""><span>${html(page==='home'?'الرئيسية':titles[page])}</span></button>`).join('');
	 railAccount(false);
	 $('#page-title').textContent=titles[state.page];
	 $('.notice-group').hidden=state.page!=='home';
	 $('.top').classList.toggle('page-photo',state.page!=='home');
	 $('.top').classList.toggle('home-page',state.page==='home');
	 $('.back').disabled=previousPages.length===0;
	}
async function render(){
 const token=++state.serial;dynamic=new Map();nextOp=0;navBar();
 updateReceptionContact();
 $('.bell').disabled=!!user().temporary;
 $('.home-period').hidden=!(state.page==='home'&&user().role==='manager');
 $('.bell-hint').hidden=state.page!=='home'||$('.bell span').hidden;
 receptionContact.hidden=!!user().temporary;
 if(!user().temporary)void refreshNotices();view.setAttribute('aria-busy','true');
 try{
  if(user().temporary){view.innerHTML=card('تغيير كلمة المرور المؤقتة',button('تغيير كلمة المرور',{act:'new-password',cls:'primary'}));return;}
  const output=await pages[state.page]();if(token===state.serial){view.innerHTML=output;updateLedger();updateBottom();}
 }catch(e){if(token===state.serial)view.innerHTML=card('تعذّر عرض الصفحة',`<p>${html(message(e))}</p>${button('إعادة المحاولة',{act:'retry'})}`);}
 finally{if(token===state.serial)view.removeAttribute('aria-busy');}
}
const ctx={...ui,...service,...excel,state,go,render,op,courseBar,filterBar,getCourses,selected,courseName,staff,hasRole,menuList,canManageGoalTests,leaders,writers};
ctx.actions=createActions(ctx);
const pages=createPages(ctx);
bindGoalCards(view);
bindGoalCards(visitorContent);
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-nav],[data-act]');if(!b||b.disabled)return;
 if(examLocked())return;
 if(b.closest('#modal')?.querySelector('.account-center'))ui.setDialogReturn(()=>ui.show('لوحة التحكم',center.accountCenter(null)));
 if(b.dataset.nav){if(b.closest('#modal'))ui.close();await go(b.dataset.nav);return;}
 const a=b.dataset.act;
 if(a==='op'){
  const fn=dynamic.get(b.dataset.key);if(!fn)return;
  b.disabled=true;try{await fn();}catch(e){error(e);}finally{b.disabled=false;}return;
 }
 try{
  switch(a){
   case 'back':{
    const previous=previousPages.pop();
    if(previous){Object.assign(state,previous.saved);setMenu(false);await render();window.scrollTo(0,previous.scroll);}
    break;
   }
   case 'retry':await render();break;
   case 'notices':await openNotices();break;
   case 'bottom-home': if(visitor.hidden)await go('home');else window.scrollTo(0,0);break;
   case 'center':
    setMenu(false);
    if(visitor.hidden)await go('control',{tab:'account'});
    else ui.show('لوحة التحكم',center.accountCenter(null));
    break;
   case 'my-profile':{
    const account=visitor.hidden?user():null;
    await center.profileDialog(api,account?{...account,roleLabel:roles[account.role]}:null);
    break;
   }
   case 'center-profile-edit':await center.profileEdit(api,()=>center.profileDialog(api,{...user(),roleLabel:roles[user().role]}));break;
   case 'center-language':center.languageDialog();break;
   case 'center-contact':setMenu(false);center.contactDialog();break;
   case 'center-rating':await center.reviewDialog(visitor.hidden?api:service.publicCenter);break;
   case 'center-feedback-inbox':case 'center-feedback':case 'support':case 'quick-chat':{
    const guest=!visitor.hidden;
    center.supportDialog(guest?service.publicCenter:api,{role:guest?'visitor':user().role,kind:['support','quick-chat'].includes(a)?'message':'feedback',feedbackInbox:a==='center-feedback-inbox',quickChat:a==='quick-chat',demo:localMode});
    break;
   }
   case 'center-privacy':case 'center-terms':await center.legalDialog(a);break;
   case 'center-channels':await center.contactSettings(api,async()=>{await render();center.success();});break;
   case 'center-exclusive':center.exclusiveSettings(api,async()=>{await render();center.success();});break;
   case 'center-exclusive-stop':await api('center.exclusive.stop');ui.close();center.success();break;
   case 'center-send-notice':center.noticeComposer(api,user()?.role,async()=>{center.success();await refreshNotices();});break;
   case 'center-delete':{
    if(!visitor.hidden||!user())break;
    const fields=isLive()?[input('current','كلمة المرور الحالية','password')]:[];
    formDialog('حذف الحساب',fields,{},data=>api('center.account.delete',data),
     {above:'<p>سيُحذف وصول هذا الحساب وتُنهى جلساته. أكّد الحذف للمتابعة.</p>',submit:'تأكيد حذف الحساب',after:async()=>{try{await disconnect();}catch{}showVisitor();}});
    break;
   }
   case 'announcements':{
    const rows=list(await (visitor.hidden?api('announcements'):publicAnnouncements()));
    ui.show('آخر الإعلانات',announcementDetails(rows));
    break;
   }
   case 'ticker-pause':{
    const strip=b.closest('.announcement-strip');
    const paused=strip.classList.toggle('paused');
    b.setAttribute('aria-pressed',String(paused));
    b.setAttribute('aria-label',paused?'تشغيل حركة الإعلانات':'إيقاف حركة الإعلانات');
    b.textContent=paused?'▶':'Ⅱ';
    break;
   }
   case 'course-request':courseRequest();break;
   case 'goal-details':showGoal(b.dataset.goal);break;
   case 'start-goal-test':await takeGoalExam(publicGoalTest,b.dataset.goal,{demo:localMode});break;
   case 'edit-goal-test':{
    if(accountView.hidden||!canManageGoalTests())break;
    const goal=b.dataset.goal,label=goalLabels.find(([key])=>key===goal)?.[1];
    if(label)await editGoalExam(api,goal,label,async published=>{ui.close();ui.notice(published?'تم نشر اختبار المسار.':'تم حفظ الاختبار كمسودة.');await render();});
    break;
   }
   case 'install-help':{
    if(deferredInstallPrompt){
     deferredInstallPrompt.prompt();
     try{const outcome=await deferredInstallPrompt.userChoice;if(outcome?.outcome==='accepted'){deferredInstallPrompt=null;syncInstallButton();}}catch{}
     break;
    }
    const ua=navigator.userAgent||'';
    const ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    const android=/Android/i.test(ua);
    const steps=ios
     ?'<li>افتح الرابط في سفاري على الآيفون أو الآيباد.</li><li>من قائمة المشاركة اختر «إضافة إلى الشاشة الرئيسية».</li><li>اضغط «إضافة» ليظهر سكاي روكيت كتطبيق مستقل.</li>'
     :android
      ?'<li>افتح قائمة المتصفح (⋮) في أعلى الشاشة.</li><li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li><li>أكّد التثبيت لفتح سكاي روكيت كتطبيق.</li>'
      :'<li>في متصفح Chrome أو Edge على الكمبيوتر اضغط أيقونة التثبيت في شريط العنوان.</li><li>أو افتح قائمة المتصفح واختر «تثبيت معهد سكاي روكيت».</li><li>سيظهر التطبيق كبرنامج مستقل على سطح المكتب.</li>';
    ui.show('تثبيت معهد سكاي روكيت',`<ol class="install-steps">${steps}</ol>`);
    break;
   }
   case 'signin-view':openSignIn();break;
   case 'visitor':showVisitor();break;
   case 'demo-accounts':if(localMode&&availableRoles('manager'))await openDemo('manager');break;
   case 'visitor-home':case 'visitor-goals':case 'visitor-contact':case 'visitor-about':{
    const target={ 'visitor-home':'#visitor','visitor-goals':'#goal-heading','visitor-contact':'.social-panel','visitor-about':'.visitor-guide' }[a];
    for(const item of nav.querySelectorAll('button[data-act]')){
     const selected=item.dataset.act===a;
     item.classList.toggle('active',selected);
     if(selected)item.setAttribute('aria-current','location');else item.removeAttribute('aria-current');
    }
    setMenu(false,rail.classList.contains('open'));
    (a==='visitor-home'?visitor:$(target,visitor)).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    break;
   }
   case 'contact':{
    const key=b.dataset.channel,link=linkFor(key);
    if(link){window.open(link,'_blank','noopener,noreferrer');break;}
    ui.show(key==='whatsapp'?'واتساب الاستقبال':channelLabel(key),key==='whatsapp'?
     '<p>سيظهر رابط محادثة الاستقبال هنا عند ربط رقم واتساب المعهد.</p>':'<p>سيُضاف رابط الحساب الرسمي للمعهد هنا بعد ربطه.</p>');
    break;
   }
   case 'backup':await ctx.actions.backup();break;
   case 'logout':
    try{await disconnect();}finally{showVisitor();}
    break;
   case 'new-password':formDialog('تغيير كلمة المرور المؤقتة',[input('new','كلمة المرور الجديدة','password')],{},d=>api('password',d),{after:async()=>{await render();void syncCenter(false);}});break;
  }
 }catch(e){error(e);}
});
document.addEventListener('change',async event=>{
 const control=event.target;
 if(control.id==='course'){state.gradeEditCourse=null;state.course=Number(control.value);await render();}
 if(control.id==='finance-year'){state.financeYear=control.value;await render();}
 if(control.id==='finance-month'){state.financeMonth=control.value;await render();}
 if(control.id==='months'){state.months=Number(control.value);await render();}
 if(control.id==='day'){state.day=control.value||today();await render();}
 if(control.id==='sheet-filter'){state.filter=control.value;for(const row of view.querySelectorAll('[data-attendance]'))row.hidden=!!state.filter&&($('.attendance-state',row)?.value||row.dataset.attendance)!==state.filter;}
});
document.addEventListener('input',e=>{
 if(e.target.id==='search'){const key=e.target.value.trim().toLowerCase();for(const row of view.querySelectorAll('[data-search]'))row.hidden=!!key&&!row.dataset.search.includes(key);}
 if(e.target.closest('[data-grade-sheet]'))ctx.actions.updateGradeTotals();
});
function updateLedger(step=0){
 const root=$('#finance-ledger');
 if(!root)return;
 const {search='',kind='payment',month='',page=0}=state.ledger??{};
 $('#ledger-search').value=search;
 $('#ledger-kind').value=kind;
 $('#ledger-month').value=month;
 const rows=[...root.querySelectorAll('[data-ledger-row]')];
 const query=ui.arabicDigits(search).trim().toLowerCase();
 const matches=rows.filter(row=>(!kind||row.dataset.kind===kind)&&(!month||row.dataset.month===month)&&ui.arabicDigits(row.dataset.text).includes(query));
 const size=12,last=Math.max(0,Math.ceil(matches.length/size)-1);
 const index=Math.min(last,Math.max(0,page+step));
 state.ledger={search,kind,month,page:index};
 const visible=new Set(matches.slice(index*size,(index+1)*size));
 for(const row of rows)row.hidden=!visible.has(row);
 $('#ledger-empty').hidden=matches.length>0;
 $('[data-ledger-step="-1"]').disabled=index===0;
 $('[data-ledger-step="1"]').disabled=index>=last;
 $('#ledger-status').textContent=matches.length?`${ui.number(index*size+1)}–${ui.number(index*size+visible.size)} من ${ui.number(matches.length)}`:'٠ حركة';
}
view.addEventListener('input',event=>{
 if(event.target.id!=='ledger-search')return;
 state.ledger={...state.ledger,search:event.target.value,page:0};
 updateLedger();
});
view.addEventListener('change',event=>{
 const key={ 'ledger-month':'month','ledger-kind':'kind' }[event.target.id];
 if(!key)return;
 state.ledger={...state.ledger,[key]:event.target.value,page:0};
 updateLedger();
});
view.addEventListener('click',event=>{
 const step=event.target.closest('[data-ledger-step]');
 if(step)updateLedger(Number(step.dataset.ledgerStep));
});
const bottomDialog=$('#modal');
const EXCLUSIVE_ENTRY_DELAY=3000;
let noticeGeneration=0,noticeRequest=0,entryNoticeReady=false,pendingUrgent=[],pendingExclusive=null;
let entryNoticeTimer=null,entryNoticeNotBefore=0,waitingForSplash=false;
function scheduleEntryNotice(){
 waitingForSplash=false;
 if(layout.hidden)return;
 entryNoticeNotBefore=Date.now()+EXCLUSIVE_ENTRY_DELAY;
 entryNoticeTimer=setTimeout(()=>{entryNoticeTimer=null;showEntryNotice();},EXCLUSIVE_ENTRY_DELAY);
}
function beginEntryNoticeDelay(){
 clearTimeout(entryNoticeTimer);entryNoticeTimer=null;
 entryNoticeNotBefore=Number.POSITIVE_INFINITY;
 if(window.skyrocketStartupFinished){scheduleEntryNotice();return;}
 if(!waitingForSplash){
  waitingForSplash=true;
  window.addEventListener('skyrocket:splash-finished',scheduleEntryNotice,{once:true});
 }
}
function clearEntryNoticeDelay(){
 clearTimeout(entryNoticeTimer);entryNoticeTimer=null;entryNoticeNotBefore=0;
 if(waitingForSplash)window.removeEventListener('skyrocket:splash-finished',scheduleEntryNotice);
 waitingForSplash=false;
}
async function syncCenter(guest) {
 const generation=noticeGeneration;
 const request=guest?service.publicCenter:api;
 await Promise.allSettled([
  request('center.config').then(data=>{
   if(generation!==noticeGeneration||layout.hidden)return;
   setContactConfig(data.contacts);
   updateReceptionContact();
   if(guest){
    const social=$('.social-panel > div',visitorContent);
    if(social)social.innerHTML=socialControls();
   }
   pendingExclusive=data.exclusive;
  }),
  guest?Promise.resolve():refreshNotices()
 ]);
 if(generation===noticeGeneration){entryNoticeReady=true;showEntryNotice();}
}
function showEntryNotice(){
 if(!entryNoticeReady||layout.hidden||bottomDialog.open||examLocked()||
    rail.classList.contains('open')||sessionStorage.getItem('skyrocket-active-placement'))return;
 const account=visitor.hidden?user():null;
 const identity=account?(isLive()?'live:':'local:')+account.id:'';
 for(const row of account?pendingUrgent:[]){
  const key='skyrocket-urgent:'+identity+':'+row.id+':'+row.created;
  if(sessionStorage.getItem(key))continue;
  sessionStorage.setItem(key,'1');
  showUrgentNotification(row,openNotices);
  return;
 }
 if(pendingExclusive){
  if(waitingForSplash)return;
  const remaining=entryNoticeNotBefore-Date.now();
  if(remaining>0){
   if(!entryNoticeTimer)entryNoticeTimer=setTimeout(()=>{entryNoticeTimer=null;showEntryNotice();},remaining);
   return;
  }
  center.exclusiveNotice(pendingExclusive);pendingExclusive=null;
 }
}
bottomDialog.addEventListener('skyrocket:dialog-tab',updateBottom);
bottomDialog.addEventListener('close',()=>{
 updateBottom();
 queueMicrotask(showEntryNotice);
});
function updateBottom(){
 const activeDialog=bottomDialog.open&&(bottomDialog.dataset.bottomTab||($('.account-center',bottomDialog)?'center':''));
 const act=activeDialog||(visitor.hidden&&state.page==='control'?'center':'bottom-home');
 for(const button of bottom.querySelectorAll('button'))button.setAttribute('aria-current',button.dataset.act===act?'page':'false');
}
async function refreshNotices(){
 if(layout.hidden||!visitor.hidden||!user()||user().temporary)return;
 const generation=noticeGeneration, sequence=++noticeRequest;
 try{
  const data=await api('notifications',{count_only:true});
  if(generation!==noticeGeneration||sequence!==noticeRequest||!visitor.hidden)return;
  $('.bell span').hidden=!data.unread;
  $('.bell-hint').hidden=!data.unread||state.page!=='home';
  $('[data-unread]',bottom).hidden=!data.unread;
  pendingUrgent=data.urgent??[];
  showEntryNotice();
 }catch{}
}
function openNotices(){
 if(!visitor.hidden||!user()||user().temporary)return;
 setMenu(false);ui.setDialogReturn(null);
 openNotificationCenter(api,'notifications',refreshNotices);
}
setInterval(refreshNotices,10000);
window.addEventListener('focus',refreshNotices);
window.addEventListener('storage',event=>{if(event.key===workspaceStorage)void refreshNotices();});
const date=$('#date');
const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
const civil=Object.fromEntries(['ar','en'].map(locale=>[locale,new Intl.DateTimeFormat(
 locale==='ar'?'ar-SA-u-ca-gregory':'en-GB',{timeZone:'Asia/Riyadh',month:'short',day:'numeric',weekday:'short'}
)]));
const visitorTime=$('[data-visitor-time]'),visitorDate=$('[data-visitor-date]');
function tick(){
 const now=new Date(),time=Object.fromEntries(parts.formatToParts(now).map(({type,value})=>[type,Number(value)]));
 const angles={hour:(time.hour%12+time.minute/60)*30,minute:(time.minute+time.second/60)*6,second:time.second*6};
 for(const [key,angle] of Object.entries(angles)){
  document.getElementById(key).style.transform=`rotate(${angle}deg)`;
  const hand=$(`[data-visitor-hand="${key}"]`);
  if(hand)hand.style.transform=`rotate(${angle}deg)`;
 }
 const dateLabel=civil[language].format(now);
 if(date.textContent!==dateLabel)date.textContent=dateLabel;
 if(visitorTime)visitorTime.textContent=parts.format(now);
 if(visitorDate&&visitorDate.textContent!==dateLabel)visitorDate.textContent=dateLabel;
}
tick();setInterval(tick,1000);
document.addEventListener('skyrocket:language',tick);
const loginButton=$('[type=submit]',loginForm);
function resetAccountView(){
 ++noticeGeneration;entryNoticeReady=false;pendingUrgent=[];pendingExclusive=null;
 clearEntryNoticeDelay();
 $('.bell span').hidden=true;
 $('.bell-hint').hidden=true;
 $('[data-unread]',bottom).hidden=true;
 ++state.serial;previousPages.length=0;
 layout.classList.remove('visitor-mode');
 state.page='home';state.course=0;state.tab='account';state.filter='';state.gradeEditCourse=null;
 ui.setDialogReturn(null);if($('#modal').open)ui.close();
 view.replaceChildren();nav.replaceChildren();
 loginForm.reset();
 accountView.hidden=true;setMenu(false);
}
function hideOutside(){
 layout.classList.remove('visitor-mode');visitor.hidden=true;visitorContent.replaceChildren();signin.hidden=true;layout.hidden=false;accountView.hidden=false;window.scrollTo(0,0);
 beginEntryNoticeDelay();
}
function openSignIn(expired=false){
 resetAccountView();
 visitor.hidden=true;visitorContent.replaceChildren();layout.hidden=true;signin.hidden=false;
 feedback.textContent=expired?'انتهت الجلسة. سجّل الدخول مرة أخرى.':'';
 window.scrollTo(0,0);
 (localMode?$('[data-act=demo-accounts]',signin):loginForm.elements.username).focus();
}
async function openDemo(role,keepMenu=false){
 resetAccountView();hideOutside();selectRole(role);
 sessionStorage.setItem(demoRoleStorage,role);
 const work=render();
 if(keepMenu){setMenu(true);picker.focus();}
 await work;
 if(role==='student'){
  const active=await api('exam.active');
  if(active.exam){
   await go('exams',{course:Number(active.exam.course)});
   await ctx.actions.takeExam(active.exam);
   void syncCenter(false);
   return true;
  }
 }
 void syncCenter(false);
 return false;
}
function showVisitor(keepMenu=false){
 sessionStorage.removeItem(demoRoleStorage);
 resetAccountView();signin.hidden=true;visitor.hidden=false;layout.hidden=false;layout.classList.add('visitor-mode');
 railAccount(true);
 nav.innerHTML=[
  ['الرئيسية','visitor-home','house'],['المسارات والاختبارات','visitor-goals','book-open'],
  ['من نحن','visitor-about','users'],['تواصل معنا','center-contact','headphones'],['لوحة التحكم','center','users']
 ].map(([label,act,icon])=>`<button type="button" data-act="${act}"${act==='visitor-home'?' class="active" aria-current="location"':''}><img src="assets/${icon}.png" alt=""><span>${label}</span></button>`).join('');
 visitorContent.innerHTML=`
 ${homeCarousel({visitor:true})}
 ${localMode?'':`<div class="actionbar">${button('تسجيل الدخول',{act:'signin-view'})}</div>`}
 <div class="visitor-announcements"></div>
 <button class="visitor-browse" type="button" data-act="visitor-goals">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 10h18m-14 4h1m3 0h1m3 0h1m-9 3h1m3 0h1m3 0h1"/></svg>
  استعراض الدورات
 </button>
 ${goalCards()}
 <section class="visitor-guide"><h2>معهد سكاي روكيت للتدريب</h2><p>نساعد المتدربين على تطوير الإنجليزية من خلال دروس في المحادثة والاستماع والتطبيق العملي.</p><h3>كيف تبدأ؟</h3><ol><li>اختر المسار الذي يناسب هدفك.</li><li>ابدأ اختبار تحديد المستوى عند توفره.</li><li>تواصل مع الاستقبال للاستفسار عن الدورة والتسجيل.</li></ol></section>
 <section class="social-panel" aria-label="وسائل التواصل"><h2>تواصل معنا</h2><div>${socialControls()}</div></section>
`;
 const strip=$('.visitor-announcements',visitorContent);
 publicAnnouncements().then(data=>{if(strip.isConnected)strip.innerHTML=announcementStrip(list(data));})
  .catch(()=>{if(strip.isConnected)strip.innerHTML=announcementStrip([]);});
 window.scrollTo(0,0);
 updateBottom();beginEntryNoticeDelay();void syncCenter(true);
 if(keepMenu){setMenu(true);picker.focus();}
}
loginForm.addEventListener('submit',async e=>{
 e.preventDefault();
 if(loginButton.disabled)return;
 feedback.textContent='';loginButton.disabled=true;
 try{
  await connect(loginForm.elements.username.value.trim(),loginForm.elements.password.value);
  loginForm.reset();hideOutside();
  await go('home',{course:0,tab:'account'});
  if(user().role==='student'&&!user().temporary){const active=await api('exam.active');if(active.exam){await go('exams',{course:Number(active.exam.course)});await ctx.actions.takeExam(active.exam);}}
  if(!user()?.temporary)void syncCenter(false);
 }catch(err){feedback.textContent=message(err);}
 finally{loginButton.disabled=false;}
});
window.addEventListener('skyrocket:expired',()=>{releaseExam();openSignIn(true);});
if(localMode){
 $('#local-notice').hidden=false;
 loginForm.hidden=true;
 loginForm.insertAdjacentHTML('afterend',`<p>الحسابات التالية للمعاينة ببيانات تجريبية.</p>${button('معاينة حسابات البرنامج',{act:'demo-accounts',cls:'primary'})}`);
}else loginButton.disabled=false;
const entry=new URLSearchParams(location.search);
window.__skyrocketHandleBack=()=>{
 if(examLocked())return true;
 if($('#modal').open){ui.close();return true;}
 if(rail.classList.contains('open')){setMenu(false,true);return true;}
 if(visitor.hidden&&previousPages.length){
  const previous=previousPages.pop();
  Object.assign(state,previous.saved);setMenu(false);void render().then(()=>window.scrollTo(0,previous.scroll));
  return true;
 }
 if(!signin.hidden){showVisitor();return true;}
 return false;
};
const restoreBookRole=(entry.has('from-book')||entry.has('exam'))&&localMode?sessionStorage.getItem(demoRoleStorage):null;
if(roles[restoreBookRole]&&availableRoles(restoreBookRole)){
 const destination=entry.get('from-book');
 const resumed=await openDemo(restoreBookRole);
 if(!resumed)go(['lab','exams','grades'].includes(destination)?destination:
  entry.has('exam')?'exams':['manager','supervisor'].includes(restoreBookRole)?'lessons':'received');
 if(!resumed&&entry.has('exam')){
  const id=entry.get('exam');
  const exam=list(await api('exams')).find(row=>String(row.id)===id&&row.completed);
  if(exam&&restoreBookRole==='student')await ctx.actions.takeExam(exam);
 }
}else if(!localMode&&await service.restoreSession()){
 hideOutside();
 await go('home',{course:0,tab:'account'});
 if(user()?.role==='student'&&!user().temporary){
  const active=await api('exam.active').catch(()=>({}));
  if(active.exam){await go('exams',{course:Number(active.exam.course)});await ctx.actions.takeExam(active.exam);}
 }
 if(!user()?.temporary)void syncCenter(false);
}else{showVisitor();try{await resumeGoalExam(publicGoalTest);}catch(error){ui.error(error);}}
if(entry.get('course')==='a1')location.replace('./english-a1.html');
window.addEventListener('storage',async event=>{
 if(event.key!==workspaceStorage||!visitor.hidden)return;
 const opened=$('#modal-body');
 const course=opened.dataset.curriculumCourse;
 if($('#modal').open&&course&&!(await api('curriculum.status',{course})).visible&&opened.dataset.curriculumCourse===course)ui.close();
 if(!(state.page==='grades'&&state.gradeEditCourse)&&['lessons','received','lab','exams','grades'].includes(state.page))render();
});
