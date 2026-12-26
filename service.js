import {demoCenter,guestKey} from './center-data.js';
import {normalizePhone,validatePlacementContact} from './placement-contact.js';
import {gradeAverage} from './summary.js';
import {bookExams,finalBookExams,finalListeningId,previousListeningExams,retiredBookExams} from './book-exams.js';
import {bookAccess,bookCourse,curriculumStage,curriculumVisible,isBookAdministrator,workspaceStorage} from './book-access.js';
import {placementSamples} from './placement-samples.js?v=programs-16';
import {readCoursePack} from './course-import.js';
import {goalKeys,validateGoalExam} from './placement-goals.js?v=programs-16';
export const roles={manager:'المدير',supervisor:'المشرف',teacher:'المعلم',student:'الطالب',reception:'موظف التسجيل'};
export const menus={
 manager:['home','register','courses','teachers','students','attendance','lessons','lab','exams','grades','certificates','reports','finance','control'],
 supervisor:['home','courses','teachers','students','attendance','lessons','lab','exams','grades','certificates','messages','control'],
 teacher:['home','courses','attendance','received','homework','lab','exams','grades','messages','control'],
 student:['home','profile','courses','received','homework','lab','exams','grades','certificates','control'],
 reception:['home','register','courses','students','control']
};
export const titles={home:'الصفحة الرئيسية',register:'القبول والتسجيل',courses:'الدورات',teachers:'المعلمين',students:'الطلاب',attendance:'الحضور والانصراف',lessons:'المناهج والدروس',received:'الدروس المستلمة',homework:'الواجبات',lab:'المعمل',exams:'الاختبارات',grades:'كشف الدرجات',certificates:'الشهادات',reports:'التقارير',finance:'المالية',messages:'الرسائل والإعلانات',control:'لوحة التحكم',profile:'ملف المتدرب',registered:'إجمالي المسجلين',about:'من نحن'};
export const perms={register:'registration',students:'registration',attendance:'attendance',grades:'grades',certificates:'grades',lessons:'curriculum',received:'curriculum',teachers:'curriculum',lab:'curriculum',exams:'curriculum',messages:'messages'};
export const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const storage=workspaceStorage;
const samplePromise=()=>fetch('assets/listening-sample.skyexam').then(r=>{if(!r.ok)throw Error('تعذّر تحميل نموذج الاستماع');return r.json();});
let sample;
export function listeningSample(){return sample??=samplePromise();}
const demoUsers=[
 {id:1,name:'مدير المعهد',username:'manager',role:'manager',active:1},
 {id:2,name:'مشرف التدريب',username:'supervisor',role:'supervisor',active:1},
 {id:3,name:'المعلم التجريبي',username:'teacher',role:'teacher',active:1},
 {id:4,name:'ريم أحمد',username:'student-demo',role:'student',active:1},
 {id:5,name:'موظف التسجيل',username:'reception',role:'reception',active:1},
 {id:6,name:'خالد عبدالله',username:'student-khalid',role:'student',active:1}
];
// This is the example date on the built-in certificate, which predates date storage.
const sampleCertificateDate=Date.UTC(2026,11,11,4)/1000;
const defaultCourseRegistrationPermissions={manager:{open:true,close:true},supervisor:{open:true,close:true},reception:{open:true,close:false},teacher:{open:false,close:false},student:{open:false,close:false}};
function seed(){return {
	seq:20,users:structuredClone(demoUsers).map(account=>({...account,registrationPermissions:structuredClone(defaultCourseRegistrationPermissions[account.role]??{open:false,close:false})})),
 courses:[{id:1,name:'اللغة الإنجليزية · المستوى الأول',branch:'الفرع الرئيسي',teacher:3,lesson_start:'17:00',required_students:2,start_date:today(),end_date:'',fee:480},{id:2,name:'المحادثة باللغة الإنجليزية',branch:'الفرع الرئيسي',teacher:null,lesson_start:'19:00',required_students:1,start_date:today(),end_date:'',fee:350}],
 students:[{id:4,name:'ريم أحمد',identity:'DEMO-1001',phone:'0500000000',guardian:'0500000001',email:'reem@example.test',branch:'الفرع الرئيسي',course:1,status:'current'},{id:6,name:'خالد عبدالله',identity:'DEMO-1002',phone:'0500000002',guardian:'',email:'khalid@example.test',branch:'الفرع الرئيسي',course:1,status:'current'}],
	 attendance:[{id:10,student:4,course:1,day:today(),state:'حاضر',arrived:'17:00',departed:'18:00',stage:'teacher',note:''},{id:11,student:6,course:1,day:today(),state:'متأخر',arrived:'17:12',departed:'18:00',stage:'teacher',note:''}],
	 grades:[{student:4,course:1,week1:88,week2:91,week3:null,week4:null},{student:6,course:1,week1:77,week2:82,week3:87,week4:91}],
	 reviews:{1:'teacher'},
	 lessons:[],homework:[],labs:[],exams:[],curriculumStages:{},curriculumEdition:1,finalGradingVersion:1,
	 certificates:[{id:'demo-15',public_number:'SR000001',student:6,course:1,score:84.25,created:sampleCertificateDate}],
	 announcements:[{id:16,ar:'حصّة محادثة مفتوحة هذا الأسبوع',en:'Open conversation session this week',audience:'all'}],
 notifications:[{id:17,title:'حصّة محادثة مفتوحة',body:'اطّلع على التفاصيل في المعمل.',seen:0}],
 payments:[{id:18,student:4,course:1,amount:480,method:'شبكة',created:current()},{id:19,student:6,course:1,amount:480,method:'كاش',created:current()}],
 expenses:[{id:20,title:'مواد تدريبية',amount:120,created:current()}],files:[],attempts:{},recovery:{},banner:null,
};}
function replaceLegacyCurriculum(snapshot){
 if(snapshot.curriculumEdition===1)return snapshot;
 const files=snapshot.files.filter(file=>file.lesson!=null);
 const exams=snapshot.exams.filter(exam=>exam.sample);
 return {...snapshot,curriculumEdition:1,curriculumStages:{},lessons:[],homework:[],labs:[],
  exams:snapshot.exams.filter(exam=>!exam.sample),files:snapshot.files.filter(file=>file.lesson==null),
  previousCurriculum:{lessons:snapshot.lessons,homework:snapshot.homework,labs:snapshot.labs,exams,files}};
}
function upgradeRegistrationPermissions(snapshot){
 const legacy=snapshot.courseRegistrationPermissions??{};
 let changed=Object.hasOwn(snapshot,'courseRegistrationPermissions');
 const users=(snapshot.users??[]).map(account=>{
  const previous=legacy[account.role]??{},saved=account.registrationPermissions??{},defaults=defaultCourseRegistrationPermissions[account.role]??{open:false,close:false};
  const permissions={open:typeof saved.open==='boolean'?saved.open:typeof previous.open==='boolean'?previous.open:defaults.open,close:typeof saved.close==='boolean'?saved.close:typeof previous.close==='boolean'?previous.close:defaults.close};
  if(saved.open!==permissions.open||saved.close!==permissions.close)changed=true;
  return changed?{...account,registrationPermissions:permissions}:account;
 });
 if(!changed)return snapshot;
 const upgraded={...snapshot,users};
 delete upgraded.courseRegistrationPermissions;
 return upgraded;
}
function load(){
 try{
  const value=JSON.parse(localStorage.getItem(storage)??'null');
  if(!(value?.seq>=20))return seed();
	  const upgraded=integrateFinalGrades(upgradeRegistrationPermissions(replaceLegacyCurriculum(value)));
  if(upgraded!==value)save(upgraded);
  return upgraded;
 }catch{return seed();}
}
const setting=name=>document.querySelector(`meta[name="skyrocket-${name}"]`)?.content.trim();
const address=setting('service');
export const localMode=!address&&setting('access')==='local';
let db=localMode?load():null;
let role='manager',live=null;
const liveSessionKey='skyrocket-live-session';
function readSavedSession(){
 try{
  const raw=globalThis.localStorage?.getItem(liveSessionKey);
  const parsed=raw?JSON.parse(raw):null;
  if(parsed&&typeof parsed.token==='string'&&typeof parsed.endpoint==='string'&&parsed.user&&roles[parsed.user.role])return parsed;
 }catch{}
 return null;
}
function writeSavedSession(session){
 try{
  if(session)globalThis.localStorage?.setItem(liveSessionKey,JSON.stringify(session));
  else globalThis.localStorage?.removeItem(liveSessionKey);
 }catch{}
}
if(localMode)window.addEventListener('storage',event=>{if(event.key===storage)db=load();});
export function user(){
 if(live)return live.user;
 if(!localMode)return null;
 return demoRoleDeleted(role)?null:db.users.find(x=>x.role===role&&x.active)||(demoUsers.find(x=>x.role===role));
}
export function demoRoleDeleted(role){
 return !!(localMode&&db.users.some(account=>account.role===role&&account.deleted)&&!db.users.some(account=>account.role===role&&account.active));
}
export function publicCenter(action,fields={}){
 return localMode?Promise.resolve().then(()=>structuredClone(demoCenter(db,null,action,fields,save,current()))):
  remote(endpointFor(),'',action,{...fields,visitor:guestKey(fields.channel??(fields.kind==='feedback'?'feedback':'support'))});
}
export function isLive(){return !!live;}
export function selectRole(next){if(!live&&roles[next])role=next;}
function instituteAddress(address){
 let url;
 try{url=new URL(address.trim());}catch{throw Error('أدخل رابط HTTPS صالحًا لخدمة المعهد.');}
 const localWeb=!globalThis.Capacitor?.isNativePlatform?.()&&url.protocol==='http:'&&(url.hostname==='localhost'||url.hostname==='127.0.0.1');
 if((url.protocol!=='https:'&&!localWeb)||url.username||url.password||url.search||url.hash)throw Error('أدخل رابط HTTPS صالحًا لخدمة المعهد.');
 url.pathname=url.pathname.replace(/\/api\/?$/,'').replace(/\/+$|^$/,'/');
 return url.href.replace(/\/$/,'');
}
function endpointFor(){
 const destination=address||(!globalThis.Capacitor?.isNativePlatform?.()&&!location.hostname.endsWith('.chatgpt.site')?location.origin:'');
 if(!destination)throw Error('خدمة المعهد لم تُربط بهذه الصفحة بعد. تواصل مع إدارة المعهد.');
 return instituteAddress(destination)+'/api';
}
export async function connect(username,password){
 if(localMode)throw Error('تسجيل الدخول يتاح بعد ربط خدمة المعهد.');
 const endpoint=endpointFor();
 const account=await remote(endpoint,'','login',{username,password});
 if(!roles[account.role]||!account.token)throw Error('ردّ الدخول غير صالح.');
 live={endpoint,token:account.token,user:{id:account.user,role:account.role,name:account.display_name,username:account.username,permissions:account.permissions,temporary:account.temporary}};
 writeSavedSession(live);
}
export async function restoreSession(){
 if(localMode)return false;
 const saved=readSavedSession();
 if(!saved)return false;
 let endpoint;
 try{endpoint=endpointFor();}catch{return false;}
 if(saved.endpoint!==endpoint){writeSavedSession(null);return false;}
 try{
  const account=await remote(endpoint,saved.token,'session.check',{},{silentExpire:true});
  if(!roles[account.role]){writeSavedSession(null);return false;}
  live={endpoint,token:saved.token,user:{id:account.user,role:account.role,name:account.display_name,username:account.username,permissions:account.permissions,temporary:account.temporary}};
  writeSavedSession(live);
  return true;
 }catch{
  live=null;
  writeSavedSession(null);
  return false;
 }
}
export async function disconnect(){
 if(live){try{await remote(live.endpoint,live.token,'logout',{});}finally{live=null;writeSavedSession(null);}}
 else writeSavedSession(null);
}
async function remote(endpoint,token,action,fields,opts={}){
 const headers={'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})};
 let response, body, status;
 try{
  if(globalThis.Capacitor?.isNativePlatform?.()){
   const http=globalThis.Capacitor.Plugins.CapacitorHttp;
   response=await http.post({url:endpoint,headers,data:{action,...fields},connectTimeout:22000,
    readTimeout:22000,disableRedirects:true});
   status=response.status;
   body=response.data;
  }else{
   response=await fetch(endpoint,{method:'POST',redirect:'error',credentials:'omit',headers,
    body:JSON.stringify({action,...fields}),signal:AbortSignal.timeout(22000)});
   status=response.status;
  }
 }catch{throw Error('تعذّر الاتصال بخدمة المعهد. حاول مرة أخرى أو تواصل مع الإدارة.');}
 try{if(body===undefined)body=await response.json();else if(typeof body==='string')body=JSON.parse(body);}
 catch{throw Error('خدمة المعهد غير متاحة حاليًا. تواصل مع إدارة المعهد.');}
 if(status<200||status>=300||body?.ok!==true){
  if(status===401&&token&&live?.token===token){
   live=null;
   writeSavedSession(null);
   if(!opts.silentExpire)window.dispatchEvent(new Event('skyrocket:expired'));
  }
  throw Error(body?.error||'تعذّر تنفيذ العملية.');
 }
 return body;
}
export async function publicAnnouncements(){
 if(!localMode)return remote(endpointFor(),'','announcements.public',{});
 const rows=db.announcements.filter(row=>row.audience==='public').slice().reverse();
 return {rows:rows.length?rows:[{ar:'مرحبًا بك في سكاي روكيت. استكشف المسارات التدريبية.'}]};
}
const goalAttemptStorage='skyrocket-goal-attempts';
const goalAttempts=new Map(JSON.parse(sessionStorage.getItem(goalAttemptStorage)??'[]'));
const saveGoalAttempts=()=>sessionStorage.setItem(goalAttemptStorage,JSON.stringify([...goalAttempts]));
export const publicGoalTest=(action,fields)=>localMode?goalTestDemo(action,fields):remote(endpointFor(),'',action,fields);
function goalTestDemo(action,fields){
 const {goal,revision,answers}=fields;
 if(!goalKeys.includes(goal))throw Error('اختر مسارًا صحيحًا.');
 const record=db.goalTests?.[goal]??placementSamples[goal];
 if(action==='goal-test.start'||action==='goal-test.resume'){
  if(!record?.published)return {available:false};
  const ticket=action==='goal-test.resume'?fields.ticket:crypto.randomUUID();
  const prior=goalAttempts.get(ticket);
  if(action==='goal-test.resume'&&(!prior||prior.goal!==goal||prior.revision!==record.revision))return {available:false};
  const contact=prior?.contact??validatePlacementContact(fields);
  const expires=prior?.expires??current()+Math.max(300,record.questions.length*60);
  for(const [key,attempt] of goalAttempts)if(attempt.expires+3600<=current())goalAttempts.delete(key);
  goalAttempts.set(ticket,{contact,goal,revision:record.revision,expires});
  saveGoalAttempts();
  return {available:true,title:record.title,revision:record.revision,ticket,deadline:expires,now:current(),
   questions:record.questions.map(({text,options})=>({text,options:[...options]}))};
 }
 if(action==='goal-test.submit'){
  const attempt=goalAttempts.get(fields.ticket);
  if(!attempt||attempt.goal!==goal||attempt.expires+3600<=current())throw Error('ابدأ الاختبار من جديد لتسجيل النتيجة.');
  if(!record?.published||record.revision!==revision||attempt.revision!==revision)throw Error('تغيّر الاختبار. افتحه من جديد.');
  const expired=attempt.expires<=current();
  if(!Array.isArray(answers)||answers.length!==record.questions.length||
   answers.some((value,index)=>!(expired&&value===null)&&(!Number.isInteger(value)||value<0||value>=record.questions[index].options.length)))throw Error('أجب عن جميع الأسئلة.');
  const correct=record.questions.filter((question,index)=>question.correct===answers[index]).length;
  const score=Math.round(100*correct/answers.length);
  const result={...attempt.contact,goal,title:record.title,score,level:score>=85?'متقدم':score>=60?'متوسط':'مبتدئ',created:current()};
  const snapshot={...db,placements:[...(db.placements??[]).filter(row=>row.phone!==result.phone||row.goal!==goal),result]};
  save(snapshot);
  db=snapshot;
  goalAttempts.delete(fields.ticket);saveGoalAttempts();
  return {correct,total:answers.length,score};
 }
 if(!['manager','supervisor'].includes(user()?.role))throw Error('إدارة الاختبارات متاحة للمدير والمشرف.');
 if(action==='goal-test.read')return structuredClone(record??{});
 if(action==='goal-test.save'){
  const exam=validateGoalExam(fields);
  const previous=db.goalTests;
  db.goalTests={...previous,[goal]:{...exam,revision:crypto.randomUUID()}};
  try{save();}catch(error){db.goalTests=previous;throw error;}
  return {};
 }
 throw Error('العملية غير متاحة.');
}
export async function api(action,q={}){
 if(live){
  const result=await remote(live.endpoint,live.token,action,q);
  if(action==='password'||action==='account.update'){
   live.user.temporary=false;if(result.username)live.user.username=result.username;
  }
  return result;
 }
 if(!localMode)throw Error('سجّل الدخول للمتابعة.');
 if(action.startsWith('center.')||['notifications','notifications.read'].includes(action))return structuredClone(demoCenter(db,user(),action,q,save,current()));
 if(action==='goal-test.read'||action==='goal-test.save')return goalTestDemo(action,q);
 return structuredClone(await demo(action,q));
}
export function restoreDemo(value){
 if(live)throw Error('استعادة نسخة الاستضافة تُدار من الخادم.');
 const required=['users','courses','students','attendance','grades','lessons','homework','labs','exams','certificates','announcements','payments','expenses','files','notifications'];
 if(value?.type!=='skyrocket-demo'||!Number.isInteger(value.data?.seq)||required.some(k=>!Array.isArray(value.data[k])))throw Error('اختر نسخة تجريبية صدرت من هذه الصفحة.');
	 const restored=integrateFinalGrades(upgradeRegistrationPermissions(replaceLegacyCurriculum(value.data)));save(restored);db=restored;
}
function save(snapshot=db){try{localStorage.setItem(storage,JSON.stringify(snapshot));}catch{throw Error('مساحة حفظ التجربة ممتلئة. صدّر نسخة ثم أزل بعض المرفقات.');}}
const rows=value=>({rows:value});
const same=(a,b)=>String(a)===String(b);
const cname=id=>db.courses.find(c=>same(c.id,id))?.name||'—';
const person=id=>db.users.find(p=>same(p.id,id));
function courseScope(){
 const me=user();
 if(role==='teacher')return db.courses.filter(c=>same(c.teacher,me.id));
 if(role==='student')return db.courses.filter(c=>db.students.some(s=>same(s.id,me.id)&&same(s.course,c.id)));
 return db.courses;
}
const roster=id=>db.students.filter(s=>same(s.course,id));
const decorate=s=>({...s,course_name:cname(s.course),username:person(s.id)?.username||'—',recovery_until:db.recovery[s.id]?.expires,average:average(db.grades.find(g=>same(g.student,s.id)&&same(g.course,s.course)))});
const average=g=>g?gradeAverage([1,2,3,4].map(week=>g['week'+week])):null;
function put(list,item,key='id'){const values=db[list],curr=item[key]===undefined?null:values.find(r=>same(r[key],item[key]));if(curr)Object.assign(curr,item);else values.push({...item,[key]:item[key]??++db.seq});save();return curr??values.at(-1);}
function drop(list,id){db[list]=db[list].filter(r=>!same(r.id,id));save();return {};}
function labelExam(x){
 const {questions,audio,...metadata}=x;
 return {...metadata,course_name:cname(x.course),question_count:questions?.length??(x.sample?4:1)};
}
function examCatalog(){
 const states=db.bookExamStatus??{};
 const previousOpened=previousListeningExams.every(exam=>states[exam.id]==='published');
 return [...db.exams,...bookExams.map(exam=>({...exam,
  status:states[exam.id]??(exam.id===finalListeningId&&previousOpened?'published':'draft')}))];
}
function roundGrade(value){return Math.round(value*100)/100;}
function combinedListeningAttempt(attempts,student){
 const current=attempts[student+':'+finalListeningId];
 if(current)return current;
 const previous=previousListeningExams.map(exam=>attempts[student+':'+exam.id]);
 if(!previous.every(attempt=>attempt?.score!=null))return undefined;
 const score=previous.reduce((sum,attempt)=>sum+attempt.score,0)/previous.length;
 return {score};
}
function getExamAttempt(attempts,student,exam){
 return exam.id===finalListeningId?combinedListeningAttempt(attempts,student):attempts[student+':'+exam.id];
}
function writeFinalGrade(grade,attempts){
 const [theory,listening]=finalBookExams.map(exam=>getExamAttempt(attempts,grade.student,exam)?.score);
 const mc4=theory==null?null:roundGrade(theory/2);
 const listening4=listening==null?null:roundGrade(listening/2);
 const total=mc4!=null&&listening4!=null?roundGrade(mc4+listening4):null;
 return {...grade,mc4,listening4,week4:grade.manualWeek4?grade.week4:total};
}
function integrateFinalGrades(snapshot){
 if(snapshot.finalGradingVersion===1)return snapshot;
 const grades=[...snapshot.grades];
 for(const student of snapshot.students){
  if(Number(student.course)!==bookCourse||!finalBookExams.some(exam=>getExamAttempt(snapshot.attempts??{},student.id,exam)?.score!=null))continue;
  const index=grades.findIndex(grade=>Number(grade.course)===bookCourse&&Number(grade.student)===Number(student.id));
  grades[index<0?grades.length:index]=writeFinalGrade(index<0?{student:student.id,course:bookCourse}:grades[index],snapshot.attempts);
 }
 return {...snapshot,grades,finalGradingVersion:1};
}
function certRow(x){
 const sample=x.id==='demo-15'&&x.public_number==='SR000001';
 return {...x,created:x.created??(sample?sampleCertificateDate:null),name:person(x.student)?.name||'—',course_name:cname(x.course)};
}
function current(){return Math.floor(Date.now()/1000);}
function storedRegistrationPermissions(accountRole,requested,fallback){
	 if(accountRole==='manager')return {open:true,close:true};
	 const defaults=defaultCourseRegistrationPermissions[accountRole]??{open:false,close:false};
	 const source=requested??fallback??{};
	 return {open:typeof source.open==='boolean'?source.open:defaults.open,close:typeof source.close==='boolean'?source.close:defaults.close};
}
function registrationAccess(account=user()){
	 const permissions=storedRegistrationPermissions(account?.role,account?.registrationPermissions);
	 return {canOpen:permissions.open===true,canClose:permissions.close===true};
}
function requireRegistrationAccess(action){
 if(!registrationAccess()[action])throw Error(`لا تملك صلاحية ${action==='canOpen'?'فتح':'إغلاق'} التسجيل.`);
}
function gradeLine(cid,sid){
 let g=db.grades.find(row=>same(row.course,cid)&&same(row.student,sid));
 if(!g){g={student:sid,course:cid};db.grades.push(g);}
 return g;
}
function placementFor(phone){
 const normalized=normalizePhone(phone);
 if(!normalized)return null;
 const saved=(db.placements??[]).findLast(placement=>placement.phone===normalized);
 if(saved)return saved;
 const student=db.students.findLast(row=>row.status==='placement'&&row.score!=null&&normalizePhone(row.phone)===normalized);
 return student?{title:'تحديد المستوى',score:student.score,level:student.level}:null;
}
function enroll(q){
 const phone=normalizePhone(q.phone);
	 if(!phone)throw Error('أدخل رقم جوال صحيحًا.');
	 let student=db.students.find(x=>normalizePhone(x.phone)===phone);
	 const placement=placementFor(phone);
	 const fresh=!student;
	 const course=Number(q.course);
	 const selectedCourse=db.courses.find(row=>same(row.id,course));
	 if(!selectedCourse)throw Error('الدورة غير موجودة.');
	 if(selectedCourse.registrationOpen===false)throw Error('التسجيل مغلق لهذه الدورة.');
	 if(!student){student={id:++db.seq};db.users.push({id:student.id,name:q.name,username:'student-'+student.id,role:'student',active:1});}
	 const next={...db.students.find(row=>same(row.id,student.id)&&same(row.course,course)),
  ...q,id:student.id,phone,course,status:'current',placement:placement?{title:placement.title,score:placement.score,level:placement.level}:student.placement??null};
 if(!fresh)person(student.id).name=q.name;
 const previous=db.students.find(s=>same(s.id,next.id)&&same(s.course,next.course));
 if(previous)Object.assign(previous,next);else db.students.push(next);
 if(Number(q.amount)>0)db.payments.push({id:++db.seq,student:next.id,course:next.course,amount:Number(q.amount),method:q.method,created:current()});
 save();return fresh?{id:next.id,username:person(next.id).username,password:'DEMO-'+next.id}:{id:next.id};
}
async function importCoursePack(data){
 const {title,weeks,key}=await readCoursePack(data);
 const existing=db.courses.find(course=>course.packKey===key);
 if(existing)return {course:existing.id,existing:true};
 const courses=[...db.courses],lessons=[...db.lessons],exams=[...db.exams],files=[...db.files];
 let seq=db.seq;
 const course=++seq;
 courses.push({id:course,name:title,packKey:key,branch:'المعهد',teacher:null,required_students:0});
 for(const entry of weeks){
  const unit=entry.week;
  lessons.push(
   {id:++seq,course,level:1,unit,part:'A',kind:'theory',title:entry.ar,body:entry.grammar},
   {id:++seq,course,level:1,unit,part:'B',kind:'practice',title:'نشاط تطبيقي · '+entry.ar,body:entry.activity},
   {id:++seq,course,level:1,unit,part:'C',kind:'listening',title:'استماع · '+entry.ar,body:entry.practice}
  );
  files.push({id:++seq,lesson:lessons.at(-1).id,name:'Listening-Unit-'+unit+'.mp3',mime:'audio/mpeg',data:entry.audio.practice});
  const exam={course,week:unit,duration:900,status:'draft'};
  exams.push(
   {...exam,id:++seq,kind:'mc',title:'الوحدة '+unit+' · اختبار نظري',questions:entry.mc},
   {...exam,id:++seq,kind:'listening',title:'الوحدة '+unit+' · اختبار استماع',questions:entry.listening,audio:entry.audio.exam,media_type:'audio/mpeg'}
  );
 }
 const snapshot={...db,seq,courses,lessons,exams,files};
 save(snapshot);
 db=snapshot;
 return {course,existing:false};
}
async function demo(a,q){
 const me=user();
 const scoped=courseScope();
 const includes=id=>scoped.some(c=>same(c.id,id));
	 const activeCourses=scoped.map(c=>{const courseRoster=roster(c.id).map(decorate);return {...c,registrationOpen:c.registrationOpen!==false,teacher_name:person(c.teacher)?.name,enrolled:courseRoster.length,passed:courseRoster.filter(student=>student.average!==null&&student.average>=60).length,certificates:db.certificates.filter(certificate=>same(certificate.course,c.id)).length};});
 const courseRows=collection=>db[collection].filter(r=>includes(r.course)&&(!q.course||same(q.course,r.course)));
 const canReadCurriculum=course=>includes(course)&&curriculumVisible(db,role,course);
 const curriculumLesson=id=>db.lessons.find(l=>same(l.id,id));
 const checkLesson=id=>{
  const lesson=curriculumLesson(id);
  if(!lesson||!canReadCurriculum(lesson.course))throw Error('محتوى المنهج غير متاح.');
  return lesson;
 };
 const checkCurriculumEditor=course=>{
  if(role!=='manager'||!includes(course))throw Error('تعديل محتوى المنهج متاح للمدير فقط.');
 };
 const hasCurriculum=course=>Number(course)===bookCourse||db.lessons.some(lesson=>same(lesson.course,course));
	 switch(a){
	  case 'dashboard.banner':return db.banner??{};
	  case 'dashboard.banner.save':db.banner={data:q.data,mime:q.mime};save();return {};
	  case 'course.registration.access':return registrationAccess();
	  case 'courses':return rows(activeCourses);
	  case 'course.roster':return rows(roster(q.course).map(decorate));
	  case 'teachers':return rows(db.users.filter(x=>x.role==='teacher'&&x.active));
	  case 'course.open':
	   if(!['manager','supervisor'].includes(role))throw Error('إنشاء الدورات متاح للمدير والمشرف.');
	   requireRegistrationAccess('canOpen');
	   return put('courses',{...q,registrationOpen:true,id:q.course});
	  case 'course.update':{
	   const existing=db.courses.find(course=>same(course.id,q.course));
		   if(!existing||!includes(q.course))throw Error('الدورة غير موجودة أو غير متاحة لهذا الحساب.');
	   if(Object.hasOwn(q,'registrationOpen')){
	    if(typeof q.registrationOpen!=='boolean')throw Error('حالة التسجيل غير صالحة.');
	    requireRegistrationAccess(q.registrationOpen?'canOpen':'canClose');
	    if(!['manager','supervisor'].includes(role)&&Object.keys(q).some(key=>!['course','registrationOpen'].includes(key)))throw Error('يمكنك تغيير حالة التسجيل فقط.');
	   }else if(!['manager','supervisor'].includes(role))throw Error('تعديل الدورة متاح للمدير والمشرف.');
	   return put('courses',{...q,id:q.course});
	  }
  case 'course.assign':{
   const c=db.courses.find(x=>same(x.id,q.course));
   if(roster(c.id).length<Number(c.required_students))throw Error('لم يكتمل العدد المطلوب للدورة بعد.');
   c.teacher=Number(q.teacher);save();return {};
  }
  case 'course.delete':
   if(roster(q.course).length||db.lessons.some(x=>same(x.course,q.course)))throw Error('الدورة مرتبطة بمتدربين أو دروس.');
   return drop('courses',q.course);
  case 'course.pack.import':
   if(role!=='manager')throw Error('استيراد حزمة المنهج متاح للمدير.');
   return importCoursePack(q.data);
  case 'course.pack.install':{
   if(role!=='manager')throw Error('تثبيت حزمة المنهج متاح للمدير.');
   const course=put('courses',{name:'حزمة اللغة الإنجليزية · شهر',teacher:q.teacher??null,required_students:0,branch:'الفرع الرئيسي'});
   put('lessons',{course:course.id,title:'التحيات والتعارف',kind:'theory',unit:1,part:'A',level:1,body:'Practice greeting a classmate in English.'});
   return {course:course.id};
  }
  case 'home':case 'dashboard.summary':{
   const list=courseRows('students').filter((s,i,all)=>all.findIndex(x=>same(x.id,s.id))===i).map(decorate);
   const passed=list.filter(s=>s.average!==null&&s.average>=60);
   const training=list.filter(s=>s.average===null);
   const failed=list.filter(s=>s.average!==null&&s.average<60);
   const cert=courseRows('certificates').map(certRow);
   if(q.cohort)return rows(({passed,training,failed,certified:cert})[q.cohort]??list);
   const chart=['يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'].map((label,i)=>({label,registered:i+1,training:Math.max(1,i-1)})).slice(-Number(q.months||6));
   chart.at(-1).registered=list.length;chart.at(-1).training=training.length;
   return {students:list.length,passed:passed.length,training:training.length,failed:failed.length,certified:cert.length,rows:list,chart};
  }
  case 'students':case 'registered.directory':case 'export':return rows(db.students.filter(s=>(includes(s.course)||((role==='manager'||role==='reception'||role==='supervisor')&&s.status==='placement'))&&(!q.course||same(s.course,q.course))&&(role!=='student'||s.id===me.id)).map(decorate));
  case 'register':case 'register.import':
   if(!['manager','reception'].includes(role))throw Error('التسجيل متاح للمدير وموظف القبول والتسجيل.');
   return a==='register'?enroll(q):rows(q.rows.map(enroll));
  case 'student.update':{
   if(!['manager','reception'].includes(role))throw Error('تعديل التسجيل متاح للمدير وموظف القبول والتسجيل.');
   const s=db.students.find(item=>same(item.id,q.student)&&(!q.course||same(item.course,q.course)));
   if(!s)throw Error('الطالب غير موجود.');
   const phone=normalizePhone(q.phone??s.phone);
   if(!phone)throw Error('أدخل رقم جوال صحيحًا.');
   if(db.students.some(row=>!same(row.id,s.id)&&normalizePhone(row.phone)===phone))throw Error('رقم الجوال مرتبط بطالب آخر.');
   const {student,...changes}=q;
   const result=placementFor(phone)??(normalizePhone(s.phone)===phone?s.placement:null);
   const placement=result?{title:result.title,score:result.score,level:result.level}:null;
   Object.assign(s,changes);
   for(const row of db.students)if(same(row.id,s.id))Object.assign(row,{phone,placement});
   Object.assign(person(s.id),{name:s.name});save();return {};
  }
  case 'student.delete':
   db.students=db.students.filter(s=>!same(s.id,q.student));drop('users',q.student);return {};
  case 'profile':{
   const sid=q.student??me.id, list=courseRows('students').filter(s=>same(s.id,sid)).map(decorate);
   const grades=courseRows('grades').filter(g=>same(g.student,sid)).flatMap(g=>
    Object.entries(g).filter(([key,score])=>/^week\d+$/.test(key)&&score!=null)
     .map(([key,score])=>({course:g.course,week:Number(key.slice(4)),score})));
   const courses=new Set(list.map(row=>Number(row.course)));
   const exams=db.exams.filter(exam=>courses.has(Number(exam.course))&&(exam.status!=='draft'||db.attempts[sid+':'+exam.id]))
    .map(exam=>{
     const attempt=db.attempts[sid+':'+exam.id];
     return {id:exam.id,title:exam.title,course:exam.course,week:exam.week,kind:exam.kind,status:exam.status,started:!!attempt,score:attempt?.score??null};
    }).sort((a,b)=>a.course-b.course||a.week-b.week||a.id-b.id);
   const placement=list.length?(placementFor(list[0].phone)??list[0].placement):null;
   return {rows:list,placement:placement?{title:placement.title,score:placement.score,level:placement.level}:null,forms:list.filter(r=>r.form).map(r=>({course:r.course,data:JSON.stringify(r.form)})),grades,exams,certificates:courseRows('certificates').filter(x=>same(x.student,sid)).map(certRow),files:db.files.filter(f=>same(f.student,sid))};
  }
  case 'enrollment.status':{const s=roster(q.course).find(x=>same(x.id,q.student));s.status=q.status;save();return {};}
  case 'student.reset':case 'student.recovery':{
   let record=db.recovery[q.student];
   if(a==='student.reset'){record={password:'DEMO-'+Math.random().toString(36).slice(2,10),expires:current()+86400};db.recovery[q.student]=record;save();}
   if(!record||record.expires<current())throw Error('أصدر كلمة مرور مؤقتة أولًا.');
   return {...record,username:person(q.student).username};
  }
  case 'placement.lookup':{
   if(!['manager','reception','supervisor'].includes(role))throw Error('نتائج تحديد المستوى متاحة للإدارة والتسجيل.');
   const result=placementFor(q.phone);
   return result?{score:result.score,level:result.level,title:result.title}:{score:null};
  }
  case 'placement.directory':
   if(!['manager','reception','supervisor'].includes(role))throw Error('نتائج تحديد المستوى متاحة للإدارة والتسجيل.');
   return rows([...(db.placements??[])].reverse());
  case 'attendance.roster':return {starts:db.courses.find(c=>same(c.id,q.course))?.lesson_start,rows:roster(q.course).map(s=>({...db.attendance.find(x=>same(x.student,s.id)&&same(x.course,q.course)&&x.day===q.day),student:s.id,name:s.name}))};
  case 'attendance.batch':{
   const course=db.courses.find(c=>same(c.id,q.course));
   for(const r of q.rows){
    if(!r.state&&!r.arrived)continue;
    const old=db.attendance.find(x=>same(x.student,r.student)&&same(x.course,q.course)&&x.day===q.day);
    const state=r.state==='غائب'?'غائب':r.arrived&&course.lesson_start?(r.arrived>course.lesson_start?'متأخر':'حاضر'):r.state;
    if(old&&['state','arrived','departed','note'].every(k=>String(old[k]??'')===String((k==='state'?state:r[k])??'')))continue;
    put('attendance',{...r,id:old?.id,course:q.course,day:q.day,state,stage:'draft'});
   }return {};
  }
  case 'attendance.submit':case 'attendance.approve':{
   const full=db.attendance.filter(x=>same(x.course,q.course)&&x.day===q.day);
   const stage=a==='attendance.submit'?'draft':'teacher';
   if(!full.some(x=>x.stage===stage))throw Error('لا يوجد كشف في مرحلة الإجراء المطلوبة.');
   full.filter(x=>x.stage===stage).forEach(x=>x.stage=stage==='draft'?'teacher':'approved');save();return {};
  }
  case 'attendance.delete':{
   const entry=db.attendance.find(x=>same(x.student,q.student)&&same(x.course,q.course)&&x.day===q.day);
   return drop('attendance',entry?.id);
  }
  case 'attendance.summary':return rows(roster(q.course).map(s=>{const all=db.attendance.filter(x=>same(x.student,s.id)&&same(x.course,q.course));return {id:s.id,student:s.id,name:s.name,present:all.filter(x=>x.state==='حاضر').length,late:all.filter(x=>x.state==='متأخر').length,absent:all.filter(x=>x.state==='غائب').length,total:all.length};}));
  case 'roster.contact':return decorate(roster(q.course).find(x=>same(x.id,q.student)));
  case 'grade.review':return {stage:db.reviews[q.course]??'draft',
   split_weeks:examCatalog().filter(e=>same(e.course,q.course)&&e.status!=='draft'&&e.kind!=='legacy').map(e=>Number(e.week)),
   rows:roster(q.course).map(s=>{const g=db.grades.find(g=>same(g.course,q.course)&&same(g.student,s.id));return {...g,id:s.id,name:s.name,average:average(g)};})};
  case 'grade.batch':{
   if(!includes(q.course)||!['manager','supervisor','teacher'].includes(role)||!Array.isArray(q.rows))throw Error('لا تملك صلاحية تعديل الكشف.');
   const grades=[...db.grades];
   const enrolled=roster(q.course);
   let changed=false;
   for(const values of q.rows){
    if(!enrolled.some(student=>same(student.id,values.student)))throw Error('المتدرب غير مسجّل في الدورة.');
    const index=grades.findIndex(grade=>same(grade.course,q.course)&&same(grade.student,values.student));
    const original=grades[index]??{course:q.course,student:values.student};
    const grade={...original};
    for(const week of [1,2,3,4]){
     for(const [prefix,max] of [['week',100],['mc',50],['listening',50]]){
      const key=prefix+week;
      if(!Object.hasOwn(values,key))continue;
      const raw=values[key];
      const score=raw===''||raw==null?null:Number(raw);
      if(score!=null&&(!Number.isFinite(score)||score<0||score>max))throw Error('راجع حدود الدرجات في الكشف.');
      if((grade[key]??null)===score)continue;
      grade[key]=score;
      if(prefix==='week'&&isBookAdministrator(role))grade['manualWeek'+week]=score!=null;
     }
     if(!Object.hasOwn(values,'week'+week)&&!grade['manualWeek'+week]&&
      ['mc','listening'].some(prefix=>Object.hasOwn(values,prefix+week))){
      const theory=grade['mc'+week],listening=grade['listening'+week];
      grade['week'+week]=theory==null||listening==null?null:roundGrade(theory+listening);
     }
    }
    if(Object.keys(grade).some(key=>grade[key]!==original[key])){
     changed=true;
     grades[index<0?grades.length:index]=grade;
    }
   }
   if(changed){
    const stage={teacher:'draft',supervisor:'teacher',manager:'supervisor'}[role];
    const snapshot={...db,grades,reviews:{...db.reviews,[q.course]:stage}};
    save(snapshot);db=snapshot;
   }
   return {};
  }
  case 'grade.forward':{
   const from={teacher:'draft',supervisor:'teacher',manager:'supervisor'},to={teacher:'teacher',supervisor:'supervisor',manager:'approved'};
   if((db.reviews[q.course]??'draft')!==from[role])throw Error('الكشف ليس في مرحلة الإجراء المطلوبة.');
   db.reviews[q.course]=to[role];save();return {};
  }
  case 'grade.parts':return rows(courseRows('grades').filter(g=>role!=='student'||same(g.student,me.id)).flatMap(g=>[1,2,3,4].filter(w=>g['mc'+w]!=null||g['listening'+w]!=null).map(w=>({student:g.student,course:g.course,week:w,mc:g['mc'+w],listening:g['listening'+w],total:g['week'+w]}))));
  case 'grades':return rows(courseRows('grades').filter(g=>role!=='student'||same(g.student,me.id)).flatMap(g=>[1,2,3,4].filter(week=>g['week'+week]!=null).map(week=>({course:g.course,course_name:cname(g.course),week,score:g['week'+week],name:person(g.student)?.name}))));
  case 'dashboard.actions':case 'dashboard.approvals':case 'dashboard.grade_approvals':{
   const attendance=[...new Map(db.attendance.filter(x=>x.stage===(role==='manager'?'approved':'teacher')).map(x=>[x.course+'|'+x.day,x])).values()].map(x=>({...x,name:cname(x.course),kind:'attendance'}));
   const grades=Object.entries(db.reviews).filter(([,stage])=>stage===(role==='manager'?'supervisor':'teacher')).map(([course,stage])=>({course:Number(course),name:cname(course),stage,kind:'grade_review'}));
   return rows(a==='dashboard.approvals'?attendance:a==='dashboard.grade_approvals'?grades:[...attendance,...grades]);
  }
  case 'book.status':{
   const course=scoped.find(c=>Number(c.id)===bookCourse&&same(c.id,q.course));
   return {visible:bookAccess(db,role,course)};
  }
  case 'curriculum.status':
   return {visible:canReadCurriculum(q.course),stage:includes(q.course)?curriculumStage(db,q.course):'draft',
    hasMaterials:includes(q.course)&&hasCurriculum(q.course)};
  case 'curriculum.transition':{
   const stage=curriculumStage(db,q.course);
   const transition={
    approve:{role:'manager',from:['draft'],to:'supervisor'},
    withdraw:{role:'manager',from:['supervisor','learners'],to:'draft'},
    send:{role:'supervisor',from:['supervisor'],to:'learners'},
    recall:{role:'supervisor',from:['learners'],to:'supervisor'}
   }[q.transition];
   if(!includes(q.course)||transition?.role!==role||!transition.from.includes(stage))
    throw Error('الإجراء غير متاح في مرحلة المنهج الحالية.');
   if(q.transition==='approve'&&!hasCurriculum(q.course))throw Error('أضف محتوى المنهج قبل اعتماده.');
   const snapshot={...db,curriculumStages:{...db.curriculumStages,[q.course]:transition.to}};
   save(snapshot);
   db=snapshot;
   return {};
  }
  case 'lessons':return rows(courseRows('lessons').filter(x=>x.kind!=='listening'&&canReadCurriculum(x.course)));
  case 'materials':return rows([]);
  case 'lesson.save':case 'lesson.update':{
   checkCurriculumEditor(q.course);
   if(a==='lesson.update'&&!same(checkLesson(q.lesson).course,q.course))throw Error('الدرس تابع لدورة أخرى.');
   return put('lessons',{...q,id:q.lesson});
  }
  case 'lesson.delete':{
   checkCurriculumEditor(checkLesson(q.lesson).course);
   return drop('lessons',q.lesson);
  }
  case 'material.import':{
   checkCurriculumEditor(q.course);
   const lesson=put('lessons',{course:q.course,kind:q.category==='office'?'theory':'listening',title:q.title||q.name,part:q.part,unit:q.unit,body:''});
   put('files',{lesson:lesson.id,name:q.name,mime:q.mime??'application/octet-stream',data:q.data});return {lesson:lesson.id};
  }
  case 'homework.list':return rows(courseRows('homework').filter(x=>role!=='student'||x.student==null||same(x.student,me.id)));
  case 'homework.save':return put('homework',{...q,student:q.student||null});
  case 'homework.delete':return drop('homework',q.id);
  case 'lab.practice':return rows(courseRows('lessons').filter(x=>x.kind==='listening'&&canReadCurriculum(x.course)));
  case 'lab.audio':return rows(canReadCurriculum(q.course)?db.files.filter(f=>db.lessons.some(l=>same(l.id,f.lesson)&&same(l.course,q.course)&&l.kind==='listening')):[]);
  case 'lab':return rows(courseRows('labs').filter(lab=>!lab.lesson||canReadCurriculum(lab.course)));
  case 'lab.open':
   if(q.lesson&&!same(checkLesson(q.lesson).course,q.course))throw Error('مادة المعمل تابعة لدورة أخرى.');
   return put('labs',{...q,closes:current()+10800});
  case 'lab.start':{
   const lab=db.labs.find(l=>same(l.id,q.lab)&&includes(l.course));
   if(!lab)throw Error('الجلسة غير متاحة.');
   if(lab.lesson)checkLesson(lab.lesson);
   return {lesson:lab.lesson,deadline:current()+Number(lab.duration),now:current(),answers:lab.answers??{}};
  }
  case 'lab.answer':case 'lab.finish':{
   const lab=db.labs.find(l=>same(l.id,q.lab)&&includes(l.course));
   if(!lab)throw Error('الجلسة غير متاحة.');
   if(lab.lesson)checkLesson(lab.lesson);
   lab.answers=q.answers;save();return {};
  }
  case 'lab.conversation.status':return {configured:false};
  case 'lab.conversation':return {reply:'Nice practice! Try a full sentence: “I would like to improve my English.” What would you like to practise next?'};
  case 'exams':return rows(examCatalog().filter(exam=>{
   if(!includes(exam.course)||q.course&&!same(q.course,exam.course))return false;
   if(isBookAdministrator(role))return true;
   if(role==='student'&&getExamAttempt(db.attempts,me.id,exam))return true;
   return exam.status==='published';
  }).map(exam=>({...labelExam(exam),completed:getExamAttempt(db.attempts,me.id,exam)?.score!=null})));
  case 'exam.active':{
   if(role!=='student')return {};
   const exam=[...examCatalog(),...retiredBookExams].find(exam=>includes(exam.course)&&db.attempts[me.id+':'+exam.id]&&db.attempts[me.id+':'+exam.id].score==null);
   return exam?{exam:labelExam(exam)}:{};
  }
  case 'exam.details':{
   const exam=examCatalog().find(x=>same(x.id,q.exam)&&includes(x.course));
   const admin=isBookAdministrator(role);
   if(!exam||(!admin&&(role!=='teacher'||exam.status!=='published')))throw Error('الاختبار غير متاح.');
   const questions=exam.sample?(await listeningSample()).questions:exam.questions;
   return {...exam,questions:admin?questions:questions.map(({text,options})=>({text,options}))};
  }
  case 'exam.create':{
   const existing=db.exams.find(exam=>same(exam.id,q.exam));
   if(!includes(q.course)||!isBookAdministrator(role)&&role!=='teacher'||existing&&!includes(existing.course))throw Error('لا تملك صلاحية إعداد الاختبار.');
   if(q.exam!=null&&!existing)throw Error('الاختبار غير قابل للتعديل.');
   return put('exams',{...q,id:q.exam,duration:Number(q.minutes)*60,status:existing?.status??'draft'});
  }
  case 'exam.practical.import':{
   if(!includes(q.course)||!isBookAdministrator(role)&&role!=='teacher')throw Error('لا تملك صلاحية إعداد الاختبار.');
   const data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(q.data),c=>c.charCodeAt(0))));
   return put('exams',{course:q.course,week:Number(q.week),title:data.title,kind:'listening',status:'draft',timed:true,questions:data.questions});
  }
  case 'exam.status':{
   if(!isBookAdministrator(role)||!['published','closed'].includes(q.status))throw Error('فتح الاختبارات وإغلاقها متاحان للمدير والمشرف.');
   const exam=examCatalog().find(entry=>same(entry.id,q.exam)&&includes(entry.course));
   if(!exam)throw Error('الاختبار غير موجود.');
   const snapshot=exam.book?{...db,bookExamStatus:{...db.bookExamStatus,[exam.id]:q.status}}:
    {...db,exams:db.exams.map(entry=>same(entry.id,exam.id)?{...entry,status:q.status}:entry)};
   save(snapshot);db=snapshot;return {};
  }
  case 'exam.delete':{
   if(!isBookAdministrator(role))throw Error('حذف الاختبار متاح للإدارة.');
   if(Object.keys(db.attempts).some(key=>key.endsWith(':'+q.exam)))throw Error('الاختبار مرتبط بمحاولات طلاب. يمكنك إغلاقه.');
   return drop('exams',q.exam);
  }
  case 'exam.start':case 'exam.answer':case 'exam.submit':
   if(role!=='student')throw Error('تسليم الاختبار متاح للطالب.');
   return takeExam(a,q,me,includes);
  case 'certificates.list':return rows(courseRows('certificates').filter(x=>role!=='student'||same(x.student,me.id)).map(certRow));
  case 'certificate.roster':return rows(roster(q.course).map(s=>{const g=db.grades.find(g=>same(g.student,s.id)&&same(g.course,q.course));return {...decorate(s),eligible:average(g)!=null&&average(g)>=60&&!db.certificates.some(c=>same(c.student,s.id)&&same(c.course,q.course))};}));
  case 'certificate.batch':{
   const issuedAt=current();
   for(const student of q.students){
    const g=db.grades.find(g=>same(g.student,student)&&same(g.course,q.course));if(average(g)<60)throw Error('الدرجة النهائية غير مؤهلة.');
    put('certificates',{student,course:q.course,score:average(g),created:issuedAt,public_number:'SR'+String(db.seq+1).padStart(6,'0')});
   }return {count:q.students.length};
  }
  case 'certificate.delete':return drop('certificates',q.id);
  case 'announcements':return rows(db.announcements);
  case 'announcement.save':return put('announcements',q);
  case 'notifications':return {...rows(db.notifications),unread:db.notifications.filter(n=>!n.seen).length};
  case 'notifications.read':db.notifications.forEach(n=>{if(n.id<=q.through)n.seen=1;});save();return {};
  case 'finance':
   if(role!=='manager')throw Error('المالية متاحة للمدير فقط.');
   return {rows:db.payments,expenses:db.expenses.reduce((n,r)=>n+Number(r.amount),0)};
  case 'finance.records':
   if(role!=='manager')throw Error('المالية متاحة للمدير فقط.');
   return {expenses:db.expenses,payments:db.payments.map(x=>({...x,name:person(x.student)?.name,course_name:cname(x.course)}))};
  case 'payment.save':return put('payments',{...q,created:current()});
  case 'payment.update':return put('payments',q);
  case 'payment.delete':return drop('payments',q.id);
  case 'expense.save':return put('expenses',{...q,created:current()});
  case 'expense.update':return put('expenses',q);
  case 'expense.delete':return drop('expenses',q.id);
		  case 'staff':
		   if(role!=='manager')throw Error('إدارة حسابات الموظفين متاحة للمدير فقط.');
		   return rows(db.users.filter(u=>u.role!=='student'));
		  case 'staff.save':{
		   if(role!=='manager')throw Error('إدارة حسابات الموظفين متاحة للمدير فقط.');
		   const accountRole=roles[q.role]&&q.role!=='student'?q.role:'teacher';
		   const record=put('users',{name:q.name||q.staff,username:q.staff,role:accountRole,registrationPermissions:storedRegistrationPermissions(accountRole,q.registrationPermissions),active:1});return {...record,password:'DEMO-'+record.id};
		  }
		  case 'staff.update':{
		   if(role!=='manager')throw Error('إدارة حسابات الموظفين متاحة للمدير فقط.');
		   const existing=db.users.find(account=>same(account.id,q.id));
		   if(!existing||existing.role==='student')throw Error('حساب الموظف غير موجود.');
		   const accountRole=roles[q.role]&&q.role!=='student'?q.role:existing.role;
		   const registrationPermissions=storedRegistrationPermissions(accountRole,q.registrationPermissions,existing.registrationPermissions);
		   return put('users',{...q,role:accountRole,registrationPermissions});
		  }
		  case 'staff.status':case 'staff.delete':
		   if(role!=='manager')throw Error('إدارة حسابات الموظفين متاحة للمدير فقط.');
		   return a==='staff.status'?put('users',{id:q.id,active:q.active}):drop('users',q.id);
  case 'account.update':if(q.username)put('users',{id:me.id,username:q.username});return {};
  case 'password':return {};
  case 'files':
   if(q.lesson)checkLesson(q.lesson);
   return rows(db.files.filter(f=>q.lesson?same(f.lesson,q.lesson):same(f.student,q.student)));
  case 'file.put':
   if(q.lesson)checkCurriculumEditor(checkLesson(q.lesson).course);
   return put('files',q);
  case 'file.rename':case 'file.delete':case 'file.get':{
   const file=db.files.find(x=>same(x.id,q.id));
   if(!file)throw Error('المرفق غير موجود.');
   const lesson=file.lesson?checkLesson(file.lesson):null;
   if(a==='file.get')return lesson?{...file,curriculumCourse:lesson.course}:file;
   if(lesson)checkCurriculumEditor(lesson.course);
   return a==='file.delete'?drop('files',q.id):put('files',{id:file.id,name:q.name});
  }
  case 'backup':return {json:{type:'skyrocket-demo',data:db},name:'Skyrocket-demo-backup.json'};
  case 'data.reset':
   if(q.confirm!=='مسح البيانات')throw Error('اكتب مسح البيانات للتأكيد.');
   db=seed();save();return {};
  default:throw Error('الخيار متاح بعد ربط خدمة المعهد.');
 }
}
async function takeExam(action,q,me,includes){
 const retired=retiredBookExams.find(entry=>same(entry.id,q.exam)&&includes(entry.course)&&db.attempts[me.id+':'+entry.id]);
 const exam=retired??examCatalog().find(entry=>same(entry.id,q.exam)&&includes(entry.course));
 if(!exam)throw Error('الاختبار غير موجود.');
 const questions=exam.sample?(await listeningSample()).questions:exam.questions;
 if(!questions?.length)throw Error('لا توجد أسئلة في الاختبار.');
 const key=me.id+':'+exam.id;
 const now=Date.now()/1000;
 let attempt=structuredClone(getExamAttempt(db.attempts,me.id,exam));
 function storeAttempt(extra={}){
  const snapshot={...db,...extra,attempts:{...db.attempts,[key]:attempt}};
  save(snapshot);db=snapshot;
 }
 if(!attempt){
  if(action!=='exam.start'||exam.status!=='published')
   throw Error('يفتح المدير أو المشرف الاختبار قبل البدء.');
  if([...examCatalog(),...retiredBookExams].some(other=>includes(other.course)&&db.attempts[me.id+':'+other.id]&&db.attempts[me.id+':'+other.id].score==null))
   throw Error('أكمل الاختبار الجاري أولًا.');
  attempt={start:now,answers:{}};
  storeAttempt();
 }
 const max=exam.book?questions.length:exam.kind==='legacy'?100:50;
 function finish(){
  if(attempt.score===undefined){
   const correct=questions.filter((question,index)=>attempt.answers[index]===question.correct).length;
   attempt.score=100*correct/questions.length;
   attempt.points=correct;
   const previousListening=previousListeningExams.some(entry=>entry.id===exam.id);
   if(retired&&!previousListening)storeAttempt();
   else{
    const grades=[...db.grades];
    const index=grades.findIndex(row=>same(row.course,exam.course)&&same(row.student,me.id));
    let grade=index<0?{course:exam.course,student:me.id}:{...grades[index]};
    const week=exam.week;
    if(exam.final||previousListening)grade=writeFinalGrade(grade,{...db.attempts,[key]:attempt});
    else if(exam.kind==='legacy'&&!grade['manualWeek'+week])grade['week'+week]=attempt.score;
    else if(exam.kind!=='legacy'){
     grade[exam.kind+week]=Math.round(attempt.score*50)/100;
     if(!grade['manualWeek'+week]&&grade['mc'+week]!=null&&grade['listening'+week]!=null)grade['week'+week]=Math.round((grade['mc'+week]+grade['listening'+week])*100)/100;
    }
    grades[index<0?grades.length:index]=grade;
    storeAttempt({grades,reviews:{...db.reviews,[exam.course]:'draft'}});
   }
  }
  return {completed:true,score:attempt.score,max_score:max};
 }
 if(attempt.score!==undefined)return finish();
 if(exam.timed){
  let opens=attempt.start;
  for(const [index,item] of questions.entries()){
   const answer_opens=opens+(item.audio_ms??5000)/1000,ends=answer_opens+10;
   if(now<ends){
    if(action==='exam.answer'){
     if(index!==Number(q.index)||now<answer_opens)throw Error('انتظر حتى ينتهي التسجيل.');
     const choice=q.choice;
     if(!Number.isInteger(choice)||choice<0||choice>=item.options.length)throw Error('اختر إجابة صحيحة.');
     attempt.answers[index]=choice;
     if(Object.keys(attempt.answers).length===questions.length)return finish();
     storeAttempt();
    }
    return {timed:true,index,count:questions.length,now,ends,answer_opens,choice:attempt.answers[index],question:{text:item.text,options:item.options,audio:item.audio}};
   }
   opens=ends;
  }
  return finish();
 }
 const deadline=attempt.start+Number(exam.duration||1200);
 if(now>=deadline)return finish();
 if(action==='exam.answer'||action==='exam.submit'){
  const entries=Object.entries(q.answers??{});
  for(const [index,choice] of entries){
   if(!/^(0|[1-9][0-9]*)$/.test(index)||!questions[index]||!Number.isInteger(choice)||choice<0||choice>=questions[index].options.length)
    throw Error('راجع الخيارات المحددة.');
  }
  Object.assign(attempt.answers,Object.fromEntries(entries));
  if(action==='exam.submit'){
   if(Object.keys(attempt.answers).length!==questions.length)throw Error('أجب عن جميع الأسئلة قبل التسليم.');
   return finish();
  }
  storeAttempt();
 }
 return {now,deadline,answers:attempt.answers,audio:exam.audio,audio_url:exam.audio_url,media_type:exam.media_type,
  questions:questions.map(({text,options})=>({text,options}))};
}
