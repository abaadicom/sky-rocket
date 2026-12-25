import {storeReviewLink} from './store-reviews.js';
export const noticeCategories = {general:'عام',academic:'أكاديمي',administrative:'إداري',urgent:'عاجل'};
const audienceLabels = {all:'جميع الحسابات المسجّلة',teacher:'المعلمون',student:'الطلاب',manager:'المديرون',supervisor:'المشرفون',reception:'الاستقبال'};
export function noticeAudiences(role){
 const allowed=role==='manager'||role==='supervisor'?Object.keys(audienceLabels):role==='teacher'?['student','supervisor']:[];
 return allowed.map(key=>[key,audienceLabels[key]]);
}
const socialHosts={snapchat:['snapchat.com'],telegram:['t.me','telegram.me'],instagram:['instagram.com'],tiktok:['tiktok.com'],x:['x.com','twitter.com']};

export function validatedContacts(fields) {
 const contacts={};
 for(const key of ['phone','whatsapp','email',...Object.keys(socialHosts)]){
  const value=String(fields[key]??'').trim();
  if(!value){contacts[key]='';continue;}
  if(key==='phone'||key==='whatsapp'){
   const digits=value.replace(/[\s+()-]/g,'');
   if(!/^[1-9]\d{7,14}$/.test(digits))throw Error('أدخل الرقم بالصيغة الدولية.');
   contacts[key]=digits;continue;
  }
  if(key==='email'){
   if(value.length>254||!/^[-\w.!#$%&'*+/=?^_`{|}~]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value))throw Error('أدخل بريدًا إلكترونيًا صحيحًا.');
   contacts[key]=value;continue;
  }
  const url=new URL(value);
  if(value.length>300||url.protocol!=='https:'||url.username||url.password||url.port||
   !socialHosts[key].includes(url.hostname.replace(/^www\./,''))||url.pathname==='/')throw Error('استخدم رابط الحساب الرسمي على الشبكة المحددة.');
  contacts[key]=url.href;
 }
 return contacts;
}
export function guestKey(channel='support'){
 const key=channel==='feedback'?'skyrocket-visitor-feedback':'skyrocket-visitor-thread';
 let value=localStorage.getItem(key);
 if(!value){value=crypto.randomUUID();localStorage.setItem(key,value);}
 return value;
}
export function demoCenter(db,me,action,q,save,now){
 const center=db.accountCenter??={contacts:{},exclusive:{id:'skyrocket-intro',demo:true},threads:[],profiles:{},read:{}};
 const guest=!me;
 const manager=me?.role==='manager';
 const own=guest?'guest:'+guestKey():'user:'+me.id;
 const staffOnly=()=>{if(!manager)throw Error('هذه الصلاحية للمدير.');};
 if(action==='center.config')return {contacts:center.contacts,exclusive:center.exclusive};
 if(['notifications','notifications.read'].includes(action)){
  if(guest)throw Error('التنبيهات متاحة للحسابات المسجّلة.');
  const seen=center.read[own]??0;
  const items=db.notifications.filter(n=>
   Array.isArray(n.recipients)?n.recipients.includes(me.id):!n.audience||n.audience==='all'||n.audience===me.role);
  const individual=(center.noticeReads??={})[own]??=[];
  if(action.endsWith('.read')){
   if(q.id!=null){
    const target=items.find(n=>n.id===Number(q.id));
    if(target&&target.id>seen&&!individual.includes(target.id))individual.push(target.id);
   }else{
    const latest=Math.max(0,...items.map(n=>n.id));
    center.read[own]=Math.max(seen,Math.min(latest,Number(q.through)||0));
    center.noticeReads[own]=individual.filter(id=>id>center.read[own]);
   }
   save();return {};
  }
  const ordered=items.map(n=>({...n,seen:Number(n.id<=seen||individual.includes(n.id))})).reverse();
  const unread=ordered.filter(n=>!n.seen);
  return {rows:q.count_only?[]:(q.unread_only?unread:ordered).slice(0,50),unread:unread.length,
   urgent:q.count_only?unread.filter(n=>n.category==='urgent').slice(0,50):[]};
 }
 if(action==='center.profile'&&!guest){
  const student=db.students.find(s=>s.id===me.id)||{};
  const profile={...student,...me,...center.profiles[me.id]};
  delete profile.password;
  return {profile,courses:db.courses.filter(c=>c.teacher===me.id||c.id===student.course).map(({name})=>({name}))};
 }
 if(action==='center.profile.save'&&!guest){
  const {phone,email}=validatedContacts(q);
  center.profiles[me.id]={phone,email,address:String(q.address??'').trim().slice(0,250)};save();return {};
 }
 if(action==='center.account.delete'&&!guest){
  me.active=0;me.deleted=1;
  delete center.profiles[me.id];
  center.threads=center.threads.filter(t=>t.id!==own&&t.id!=='feedback:'+own);
  save();return {};
 }
 if(action==='center.contacts.save'){staffOnly();const contacts=validatedContacts(q);
 for(const key of ['appStore','googlePlay']){
  contacts[key]=storeReviewLink(key,q[key]);
  if(q[key]?.trim()&&!contacts[key])throw Error('أدخل رابط صفحة التطبيق الرسمية على المتجر.');
 }
 center.contacts=contacts;save();return {};}
 if(action==='center.exclusive.save'){staffOnly();center.exclusive={id:crypto.randomUUID(),mime:q.mime,data:q.data};save();return {};}
 if(action==='center.exclusive.stop'){staffOnly();center.exclusive=null;save();return {};}
 if(action==='center.notice.send'){
  const audience=q.audience,category=q.category??'general';
  if(!noticeAudiences(me?.role).some(([key])=>key===audience))throw Error('ليست لديك صلاحية الإرسال لهؤلاء المستلمين.');
  const title=String(q.title??'').trim(),body=String(q.body??'').trim();
  if(!Object.hasOwn(noticeCategories,category)||!title||title.length>100||!body||body.length>800)throw Error('راجع تصنيف التنبيه وعنوانه وتفاصيله.');
  const recipients=db.users.filter(u=>u.active&&(audience==='all'||u.role===audience)).map(u=>u.id);
  if(!recipients.length&&audience!=='all')throw Error('لا يوجد مستلمون لهذا التنبيه.');
  db.notifications.push({id:++db.seq,title,body,audience,category,recipients,created:now});save();return {};
 }
 const feedback=q.channel==='feedback'||q.kind==='feedback';
 const inbox=manager||!feedback&&me?.role==='reception';
 const belongs=id=>id.startsWith('feedback:')===feedback;
 const prefix='اقتراح أو مشكلة · ';
 for(const thread of [...center.threads]){
  if(thread.id.startsWith('feedback:'))continue;
  const legacy=thread.messages.filter(entry=>entry.side==='visitor'&&entry.text.startsWith(prefix));
  if(!legacy.length)continue;
  const id='feedback:'+thread.id;
  const recovered=center.threads.find(entry=>entry.id===id);
  if(recovered)recovered.messages.unshift(...legacy);
  else center.threads.push({id,name:thread.name,messages:legacy});
  thread.messages=thread.messages.filter(entry=>!legacy.includes(entry));
  if(!thread.messages.length)center.threads=center.threads.filter(entry=>entry!==thread);
  save();
 }
 if(q.thread&&(!inbox||typeof q.thread!=='string'||!belongs(q.thread)))throw Error('ليست لديك صلاحية.');
 const id=q.thread||(feedback?'feedback:':'')+own;
 if(action==='center.chat.inbox'){
  if(!inbox)throw Error('ليست لديك صلاحية.');
  return {threads:[...center.threads].reverse().filter(thread=>belongs(thread.id)).map(({id,name})=>({id,name}))};
 }
 if(action==='center.chat.read'){
  const thread=center.threads.find(t=>t.id===id);
  return {messages:thread?.messages.slice(-100)??[]};
 }
 if(action==='center.chat.send'){
  const text=String(q.text??'').trim(),kind=q.kind??'message';
  if(!text||text.length>1500||!['message','feedback','rating'].includes(kind))throw Error('اكتب رسالة من حرف واحد إلى ١٥٠٠ حرف.');
  if(kind==='rating'&&!/^[1-5]$/.test(q.rating))throw Error('اختر التقييم.');
  if(q.thread&&me?.role!==(feedback?'manager':'reception'))throw Error('ليست لديك صلاحية الرد.');
  let thread=center.threads.find(t=>t.id===id);
  if(!thread&&q.thread)throw Error('المحادثة غير متاحة.');
  if(!thread){thread={id,name:guest?'زائر':me.name,messages:[]};center.threads.push(thread);}
  thread.messages.push({side:q.thread?(feedback?'manager':'reception'):'visitor',name:guest?'':me.name,text:kind==='rating'?'التقييم '+q.rating+' / 5 · '+text:text,created:now});
  thread.messages=thread.messages.slice(-100);
  save();return {};
 }
 throw Error('العملية غير متاحة.');
}
