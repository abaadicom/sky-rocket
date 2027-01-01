import {openReport} from './report-print.js?v=skyrocket-v50-13-mobile';
import {normalizePhone} from './placement-contact.js';
import {takeGoalExam} from './placement-goals.js?v=polish-19';
import {gradeAverage,gradeRating,gradeHeadline,financeDate} from './summary.js?v=skyrocket-v50-9-mobile';
import {certificateMarkup,fitCertificateName,certificatePdf} from './certificate.js?v=skyrocket-v50-12-mobile';
import {createTrainingActions} from './training.js?v=polish-19';
const studentHeads=['name','phone','email','guardian','branch','course','amount','method'];
const names=['الاسم','الجوال','البريد','جوال ولي الأمر','الفرع','رقم الدورة','المدفوع','طريقة الدفع'];
export function createActions(d){
 const {api,list,html,value,card,table,toolbar,button,id,opt,input,formDialog,show,setCleanup,confirmAction,notice,render,go,courseOpts,getCourses,selected,state,roles,user,hasRole,isLive,workbook,readWorkbook,saveFile,decode,encode,fileValues,arabicDigits,restoreDemo}=d;
 const select=(name,label,options)=>input(name,label,'select',options);
 const n=(key,label,conf={})=>input(key,label,'number',null,conf);
 const optional=(key,label,type='text')=>input(key,label,type,null,{required:false});
 const paymentTypes=['كاش','تحويل بنكي','شبكة'];
 const op=(...args)=>d.op(...args);
 const saved=async()=>{notice('تم الحفظ');await render();};
 const change=async(a,p)=>{await api(a,p);await saved();};
 const remove=(name,action,payload)=>formDialog('حذف '+name,[],{},()=>api(action,payload),{above:`<p>تأكيد حذف ${html(name)}؟</p>`,submit:'حذف',after:saved});
 const courseChoice=courses=>select('course','الدورة',courseOpts(courses));
 const titleOfStudent=r=>r.name||'المتدرب';
 const safeDate=x=>new Date(Number(x)*1000).toLocaleString('ar-SA',{timeZone:'Asia/Riyadh',calendar:'gregory'});
 const exportTable=(filename,r,cols)=>saveFile(filename,workbook(cols.map(([,label])=>label),r.map(row=>cols.map(([key])=>typeof key==='function'?key(row):row[key]))));
 function credentials(record){
  if(!record.username||!record.password){notice('تم الحفظ');return;}
  const p=show('بيانات الحساب',`<div class="item"><small>اسم المستخدم</small><b class="secret">${html(record.username)}</b><small>كلمة المرور</small><b class="secret">${html(record.password)}</b>${record.expires?`<small>صالحة حتى ${html(safeDate(record.expires))}</small>`:''}</div><div class="actionbar"><button class="action primary" id="copy-secret">نسخ بيانات الدخول</button></div>`);
  p.querySelector('#copy-secret').onclick=async()=>{try{await navigator.clipboard.writeText(record.username+'\n'+record.password);notice('تم النسخ');}catch{notice('يمكنك تحديد البيانات ونسخها.');}};
 }
 function whatsapp(phone,name,draft=''){
  if(!isLive()){show('واتساب المتدرب','<p>هذا سجل تجريبي. تتاح مراسلة المتدرب عند ربط حساب المعهد.</p>');return;}
  let number=arabicDigits(phone).replace(/[^0-9]/g,'');
  if(number.startsWith('05'))number='966'+number.slice(1);
  if(number.startsWith('00'))number=number.slice(2);
  if(number.length<8||number.length>15)throw Error('رقم الجوال غير صالح.');
  const href='https://wa.me/'+number+'?text='+encodeURIComponent(draft||`السلام عليكم ${name}، معك معهد سكاي روكيت لمتابعة الدورة.`);
  show('إرسال رسالة واتساب',`<p>${html(name)} · ${html(phone)}</p><p>${html(draft)}</p><a class="action primary" target="_blank" rel="noopener noreferrer" href="${html(href)}">متابعة إلى واتساب</a>`);
 }
 async function profileData(student){
  const data=await api('profile',{student});
  const courseIds=[...new Set((data.rows??[]).map(row=>Number(row.course)).filter(Boolean))];
  if(hasRole('manager','supervisor','teacher','student')&&courseIds.length){
   const requests=hasRole('student')?[{}]:courseIds.map(course=>({course}));
   const results=await Promise.allSettled(requests.map(q=>api('grade.parts',q)));
   data.parts=results.filter(result=>result.status==='fulfilled').flatMap(result=>list(result.value))
    .filter(row=>Number(row.student)===Number(student));
  }
  return data;
 }
 function profileMarkup(result,includeFiles){
  const first=result.rows?.[0]??{};
  const courseName=course=>result.rows?.find(row=>Number(row.course)===Number(course))?.course_name??(course?'دورة '+course:'—');
  const labels={address:'العنوان',nationality:'الجنسية',qualification:'المؤهل',venue:'المقر',duration:'المدة',guardian:'جوال ولي الأمر',branch:'الفرع',time:'الوقت',program_type:'نوع البرنامج',start:'تاريخ البداية',end:'تاريخ النهاية',heard:'كيف سمعت عن الدورة؟',acknowledged_name:'اسم صاحب الإقرار',reviewer:'مدقق البيانات'};
  const inspect=data=>{try{return typeof data==='string'?JSON.parse(data):data??{};}catch{return {};}};
  const contact=[['id','رقم المتدرب'],['phone','الجوال'],['guardian','جوال ولي الأمر'],['email','البريد الإلكتروني'],['branch','الفرع']];
  const details=entries=>`<dl class="profile-details">${entries.map(([label,entry])=>`<div><dt>${html(label)}</dt><dd><bdi>${html(value(entry))}</bdi></dd></div>`).join('')}</dl>`;
  const forms=(result.forms??[]).flatMap(row=>{
   const form=inspect(row.data);
   const entries=Object.entries(labels).filter(([key])=>form?.[key]).map(([key,label])=>[label,form[key]]);
   return entries.length?[card('استمارة التسجيل · '+courseName(row.course),details(entries))]:[];
  });
  const grades=result.grades?.length?result.grades:(result.parts??[]).filter(row=>row.total!=null).map(row=>({...row,score:row.total}));
  const parts=(result.parts??[]).filter(row=>row.mc!=null||row.listening!=null);
  const partsView=parts.length?card('تفاصيل الدرجات',table(parts,[[row=>courseName(row.course),'الدورة'],['week','الأسبوع'],['mc','النظري من ٥٠'],['listening','الاستماع من ٥٠'],['total','المجموع']])):'';
  const examType=row=>row.kind==='listening'?'استماع':'نظري';
  const examResult=row=>row.score==null?'—':d.number(row.score)+'٪';
  const examState=row=>row.score!=null?'مكتمل':row.started?'قيد الاختبار':row.status==='closed'?'مغلق':'لم يبدأ';
  const exams=Array.isArray(result.exams)?card('الاختبارات والنتائج',table(result.exams,[
   ['title','الاختبار'],[row=>courseName(row.course),'الدورة'],['week','الأسبوع'],[examType,'النوع'],[examState,'الحالة'],[examResult,'النتيجة']
  ])):'';
  const enrollmentStatus=row=>row.status==='current'?'تسجيل حالي':row.status==='former'?'تسجيل سابق':row.status==='placement'?'تحديد مستوى':row.status;
  return card(first.name||'ملف المتدرب',details(contact.map(([key,label])=>[label,first[key]])))+
   (result.placement?card('نتيجة تحديد المستوى',details([['الاختبار',result.placement.title],['الدرجة',d.number(result.placement.score)+'٪'],['المستوى',result.placement.level]])):'')+
   card('الدورات المسجّلة',table((result.rows??[]).filter(row=>row.course),[['course_name','الدورة'],['course','رقم الدورة'],[enrollmentStatus,'حالة التسجيل']]))+
   card('الدرجات الحاصل عليها',table(grades,[[row=>courseName(row.course),'الدورة'],['week','الأسبوع'],['score','الدرجة']]))+
   exams+partsView+forms.join('')+
   card('الشهادات',table(result.certificates||[],[['public_number','رقم الشهادة'],['course_name','الدورة'],['score','الدرجة']],row=>op('عرض',()=>certificate({...row,name:row.name??first.name}))))+
   (includeFiles&&first.id?fileList(result.files||[],{student:first.id},hasRole('manager','reception')):'');
 }
 function financeRecord(row,amount){
  const isPayment=row.kind==='payment',title=isPayment?'الدفعة':'المصروف';
  const fields=isPayment?[['المتدرب',row.name],['الدورة',row.course_name],['طريقة الدفع',row.method]]:[['وصف المصروف',row.title]];
  fields.push(['المبلغ',amount+' ر.س'],['التاريخ',financeDate(row.created)]);
  show('تفاصيل '+title,`<dl class="finance-detail">${fields.map(([label,entry])=>`<div><dt>${html(label)}</dt><dd><bdi>${html(value(entry))}</bdi></dd></div>`).join('')}</dl>`+
   toolbar(op('تعديل',()=>isPayment?payment(row):expenseForm(row)),op('حذف',()=>remove(title,row.kind+'.delete',{id:row.id}),'danger')));
 }
 function certificate(r){
  const pane=show('عرض الشهادة',certificateMarkup(r)+`<div class="actionbar">
   <button class="action primary" type="button" id="save-cert">حفظ PDF · A4 أفقي</button>
   <button class="action" type="button" id="print-cert">طباعة الشهادة</button>
   <button class="action" type="button" id="share-cert">مشاركة عبر واتساب</button>
  </div><p role="status" id="cert-status"></p>`);
  const art=pane.querySelector('.certificate');
  const stop=fitCertificateName(art);
  const printPage=document.createElement('div'),rules=document.createElement('style');
  printPage.className='certificate-print';
  rules.textContent='@page { size: A4 landscape; margin: 0; }';
  document.body.append(printPage);
  document.head.append(rules);
  document.body.classList.add('printing-certificate');
  const preparePrint=()=>printPage.replaceChildren(art.cloneNode(true));
  window.addEventListener('beforeprint',preparePrint);
  setCleanup(()=>{
   stop();window.removeEventListener('beforeprint',preparePrint);
   printPage.remove();rules.remove();
   document.body.classList.remove('printing-certificate');
  });
  pane.querySelector('#print-cert').onclick=()=>{preparePrint();window.print();};
  const download=pane.querySelector('#save-cert'),share=pane.querySelector('#share-cert');
  const status=pane.querySelector('#cert-status');
  const name=String(r.name||'').replace(/[<>:"/\\|?*\u0000-\u001f]/g,' ').trim();
  const filename=`${name||'شهادة الطالب'}.pdf`;
  let pdfRequest;
  const getPdf=()=>pdfRequest??=certificatePdf(art).then(blob=>new File([blob],filename,{type:'application/pdf'}))
   .catch(error=>{pdfRequest=null;throw error;});
  download.onclick=async()=>{
   download.disabled=true;
   status.textContent='جارٍ تجهيز ملف الشهادة…';
   try{
    saveFile(filename,await getPdf());
    status.textContent='ملف الشهادة جاهز.';
   }catch(error){status.textContent=error.message||'تعذّر تجهيز الشهادة.';}
   finally{download.disabled=false;}
  };
  share.disabled=true;
  void getPdf().then(()=>{share.disabled=false;},()=>{share.disabled=false;});
  share.onclick=async()=>{
   share.disabled=true;
   try{
    const file=await getPdf();
    const data={files:[file]};
    if(typeof navigator.share==='function'&&navigator.canShare?.(data))await navigator.share(data);
    else{
     saveFile(filename,file);
     status.textContent='أرفق ملف الشهادة المحفوظ في محادثة واتساب.';
    }
   }catch(error){
    if(error.name!=='AbortError')status.textContent='تعذّرت المشاركة. احفظ ملف الشهادة وأرفقه في واتساب.';
   }finally{share.disabled=false;}
  };
 }
 function fileList(rows,target,editable){
  return card('المرفقات',toolbar(editable?[op('إضافة مرفق',()=>fileDialog(target))]:[])+table(rows,[['name','الملف'],['mime','النوع']],file=>
   op('عرض المرفق',()=>openFile(file))+(editable?op('تعديل الاسم',()=>formDialog('تعديل اسم الملف',[input('name','اسم الملف')],file,v=>api('file.rename',{id:file.id,name:v.name}),{after:saved}))+op('حذف',()=>remove('المرفق','file.delete',{id:file.id}),'danger'):'')));
 }
 function fileDialog(target){
  formDialog('إضافة مرفق',[input('file','الملف','file')],{},async d=>api('file.put',{...target,...await fileValues(d.file,isLive()?15:2)}),{after:saved});
 }
 async function openFile(file){
  const r=await api('file.get',{id:file.id});
  const mime=r.mime??'application/octet-stream',safe=/^(audio|video)\/(mpeg|mp4|wav|ogg|webm|x-wav)$|^image\/(png|jpeg|webp)$|^application\/pdf$/.test(mime);
  const blob=new Blob([decode(r.data)],{type:safe?mime:'application/octet-stream'});
  const url=URL.createObjectURL(blob);
  const markup=mime.startsWith('audio/')&&safe?`<audio controls autoplay src="${url}"></audio>`:mime.startsWith('video/')&&safe?`<video controls autoplay playsinline src="${url}"></video>`:mime.startsWith('image/')&&safe?`<img src="${url}" alt="${html(r.name)}">`:mime==='application/pdf'?`<iframe title="${html(r.name)}" sandbox src="${url}"></iframe>`:'<p>نزّل الملف وافتحه في تطبيق يدعم صيغته.</p>';
  const pane=show(r.name,`${markup}<div class="actionbar"><button class="action primary" id="download-file">تنزيل الملف</button></div>`);
  if(r.curriculumCourse)pane.dataset.curriculumCourse=r.curriculumCourse;
  pane.querySelector('#download-file').onclick=()=>saveFile(r.name,blob);
  setCleanup(()=>URL.revokeObjectURL(url));
 }
 async function profile(row){const r=await profileData(row.id);show('ملف المتدرب',profileMarkup(r,true));}
 async function studentForm(row,courses=null,prefill={}){
  const editing=!!row;
  const c=courses??await getCourses();
  if(!editing&&!c.length)throw Error('أضف دورة قبل تسجيل المتدرب.');
  let fields=[input('name','الاسم الكامل'),optional('identity','رقم الهوية / الإقامة'),input('phone','الجوال','tel'),optional('email','البريد الإلكتروني','email'),optional('guardian','جوال ولي الأمر','tel'),optional('branch','الفرع')];
  const extra=[optional('nationality','الجنسية'),optional('qualification','المؤهل'),optional('address','العنوان'),optional('program_type','نوع البرنامج'),optional('duration','المدة'),optional('venue','المقر'),optional('start','تاريخ البداية','date'),optional('end','تاريخ النهاية','date'),optional('time','الوقت'),optional('heard','كيف سمعت عن الدورة؟'),optional('acknowledged_name','اسم صاحب الإقرار'),optional('reviewer','مدقق البيانات')];
  let origin={...prefill,...(row??{}),course:row?.course??state.course??c[0]?.id,amount:0};
  if(editing){
   const saved=await api('profile',{student:row.id});const detail=saved.forms?.find(f=>Number(f.course)===Number(row.course));
   try{origin={...JSON.parse(detail?.data??'{}'),...origin};}catch{}
  }else fields.push(courseChoice(c),n('amount','المبلغ المدفوع',{min:0,step:'0.01',default:0}),select('method','طريقة الدفع',paymentTypes));
  fields.push(...extra);
  if(!editing)fields.push(input('accepted','أقر بصحة البيانات وأوافق على الشروط','check',null,{required:true}));
  if(!editing&&!origin.course)origin.course=c[0]?.id;
	  let account;
	  const form=formDialog(editing?'تعديل استمارة المتدرب':'تسجيل متدرب جديد',fields,origin,async q=>{
   q.phone=normalizePhone(q.phone);
   if(!q.phone)throw Error('أدخل رقم جوال صحيحًا.');
   const form=Object.fromEntries(extra.map(({name})=>[name,q[name]||'']));
   for(const {name} of extra)delete q[name];
   if(!editing){form.guardian=q.guardian;form.branch=q.branch;form.accepted=true;form.accepted_at=new Date().toISOString();delete q.accepted;}
   account=await api(editing?'student.update':'register',{...q,form,...(editing?{student:row.id,course:row.course}:{})});
	  },{above:editing?'':'<details class="terms-inline"><summary>انقر هنا للاطلاع على شروط الدورة</summary><div data-terms-inline>جارٍ تحميل الشروط…</div></details>',submit:'حفظ التسجيل',after:async()=>{await saved();if(account?.password)credentials(account);}});
	  const formModal=form.closest('dialog');
	  formModal?.classList.add('registration-form-dialog');
	  setCleanup(()=>formModal?.classList.remove('registration-form-dialog'));
	  if(!editing){
   const termsBox=form.closest('#modal-body')?.querySelector('[data-terms-inline]');
   if(termsBox){
    fetch('assets/course-terms-ar.txt?v=37').then(r=>{if(!r.ok)throw Error();return r.text();}).then(text=>{
     if(!termsBox.isConnected)return;
     termsBox.innerHTML=text.trim().split(/\r?\n/).filter(Boolean).map((line,i)=>i===0?`<strong>${html(line)}</strong>`:`<p>${html(line)}</p>`).join('');
    }).catch(()=>{if(termsBox.isConnected)termsBox.textContent='تعذّر تحميل نص الشروط.';});
   }
   const phone=form.elements.phone;
   const result=document.createElement('p');
	   result.className='muted registration-lookup';
   result.setAttribute('role','status');
   phone.closest('label').append(result);
   let revision=0,timer;
   const lookup=()=>{
    const id=++revision,value=normalizePhone(phone.value);
    clearTimeout(timer);
    result.textContent='';
    if(!value)return;
    timer=setTimeout(async()=>{
     try{
      const placement=await api('placement.lookup',{phone:value});
      if(id!==revision||!form.isConnected)return;
      result.textContent=placement.score!=null?
       `تحديد المستوى · ${placement.title||'الاختبار'} · ${d.number(placement.score)}٪ · ${placement.level}`:
       'لا توجد نتيجة تحديد مستوى محفوظة لهذا الجوال.';
     }catch(error){if(id===revision&&form.isConnected)result.textContent=error.message;}
    },180);
   };
   phone.addEventListener('input',lookup);
   lookup();
  }
 }
 function account(){
  formDialog('اسم المستخدم وكلمة المرور',[input('username','اسم المستخدم'),input('current','كلمة المرور الحالية','password'),optional('new','كلمة مرور جديدة (اختياري)','password')],user(),data=>api('account.update',data),{after:saved});
 }
	 function staffForm(row){
	  const permissions=[['registration','التسجيل والمتدربون'],['attendance','الحضور'],['grades','الدرجات'],['curriculum','المناهج والمعمل والاختبارات'],['messages','الإعلانات']];
	  const roleDefaults={manager:{open:true,close:true},supervisor:{open:true,close:true},reception:{open:true,close:false},teacher:{open:false,close:false},student:{open:false,close:false}};
	  const initial={...(row??{}),role:row?.role??'teacher'};
	  const registration=row?.registrationPermissions??roleDefaults[initial.role]??{open:false,close:false};
	  initial.registration_open=registration.open===true;
	  initial.registration_close=registration.close===true;
	  const specs=[input('name','اسم الموظف'),input('username','اسم المستخدم'),select('role','الدور',Object.entries(roles).filter(([k])=>k!=='student'))];
	  if(row){
	   let configured=row.permissions;
	   if(typeof configured==='string'){try{configured=JSON.parse(configured);}catch{configured=null;}}
	   initial.custom=Array.isArray(configured);
	   specs.push(input('custom','تخصيص صلاحيات الدور','check'),...permissions.map(([key,label])=>input(key,label,'check')));
	   for(const [key] of permissions)initial[key]=!configured||configured.includes(key);
	  }
	  specs.push(input('registration_open','فتح التسجيل للدورات','check'),input('registration_close','إغلاق التسجيل للدورات','check'));
	  let data;
	  const form=formDialog(row?'إدارة حساب الموظف':'إنشاء حساب موظف',specs,initial,async fields=>{
	   const registrationPermissions={open:fields.registration_open==='on',close:fields.registration_close==='on'};
	   data=await api(row?'staff.update':'staff.save',row?{id:row.id,name:fields.name,username:fields.username,role:fields.role,registrationPermissions,permissions:fields.custom&&fields.role!=='manager'?permissions.filter(([k])=>fields[k]==='on').map(([k])=>k):null}:{name:fields.name,staff:fields.username,role:fields.role,registrationPermissions});
		  },{above:'<p class="muted staff-permission-note">حدّد لكل حساب صلاحية الفتح والإغلاق كلًّا على حدة؛ صلاحيتا المدير مفعّلتان دائمًا. إعدادات العرض التجريبي محفوظة على هذا الجهاز فقط.</p>',after:async()=>{await saved();if(data?.password)credentials(data);}});
		  let lastSelection={open:initial.registration_open,close:initial.registration_close};
		  const syncRole=()=>{
		   const manager=form.elements.role.value==='manager';
		   for(const [field,key] of [['registration_open','open'],['registration_close','close']]){
		    const checkbox=form.elements[field];
		    if(manager&&!checkbox.disabled)lastSelection[key]=checkbox.checked;
		    if(manager)checkbox.checked=true;
		    else if(checkbox.disabled)checkbox.checked=lastSelection[key];
		    checkbox.disabled=manager;
		   }
		  };
		  form.elements.role.addEventListener('change',()=>{
		   if(!row&&form.elements.role.value!=='manager'){
		    lastSelection=roleDefaults[form.elements.role.value]??{open:false,close:false};
		    if(!form.elements.registration_open.disabled){form.elements.registration_open.checked=lastSelection.open;form.elements.registration_close.checked=lastSelection.close;}
		   }
		   syncRole();
		  });
		  syncRole();
	 }
 function reset(){formDialog('مسح البيانات',[input('confirm','اكتب مسح البيانات'),...(isLive()?[input('current','كلمة مرور المدير الحالية','password')]:[])],{},v=>api('data.reset',{...v,confirm:document.documentElement.lang==='en'&&v.confirm==='CLEAR'?'مسح البيانات':v.confirm}),{above:`<p>${isLive()?'سيُمسح محتوى قاعدة البيانات المرتبطة.':'سيُعاد ضبط بيانات التجربة في هذا المتصفح.'}</p>`,submit:'مسح البيانات',after:()=>go('home',{tab:'account',course:0})});}
 async function backup(){const r=await api('backup');saveFile(r.name||'Skyrocket-backup.zip',r.json?JSON.stringify(r.json,null,2):decode(r.data),r.json?'application/json':'application/zip');}
 function restore(){formDialog('استعادة نسخة تجريبية',[input('backup','نسخة JSON','file',null,{accept:'.json'})],{},async d=>restoreDemo(JSON.parse(await d.backup.text())),{after:saved});}
 async function credential(row,reset){
  if(!reset){credentials(await api('student.recovery',{student:row.id}));return;}
  let result;
  formDialog('إصدار كلمة مرور مؤقتة',[],{},async()=>{result=await api('student.reset',{student:row.id});},{above:`<p>إصدار كلمة مرور مؤقتة لـ ${html(titleOfStudent(row))}؟</p>`,submit:'إصدار',after:async()=>{await render();credentials(result);}});
 }
 async function notificationList(){
  const data=await api('notifications');
  show('الإشعارات',table(list(data),[['title','الإشعار'],['body','التفاصيل']]));
  if(list(data).length){await api('notifications.read',{through:Math.max(...list(data).map(n=>n.id))});document.querySelector('.bell span').hidden=true;}
 }
 async function metric(label,key,summary){
  const r=hasRole('manager')?await api('dashboard.summary',{months:state.months,cohort:key}):summary;
  show(label,table(list(r),[['name','المتدرب'],['course_name','الدورة'],['average','الدرجة']]));
 }
 const mockCourseDate=()=>d.today();
 function courseForm(row){
  const config=[input('name','اسم الدورة'),optional('branch','الفرع'),n('fee','الرسوم (ريال)',{min:0,step:'0.01',default:0}),n('required_students','العدد المطلوب قبل تعيين المعلم',{min:0,default:10}),input('lesson_start','بداية الحصة','time'),input('start_date','بداية الدورة','date'),input('end_date','نهاية الدورة','date')];
  formDialog(row?'تعديل الدورة':'فتح دورة جديدة',config,{lesson_start:'17:00',start_date:mockCourseDate(),end_date:mockCourseDate(),...(row??{})},v=>api(row?'course.update':'course.open',{...v,...(row?{course:row.id,teacher:row.teacher}:{})}),{after:saved});
 }
 async function assign(c){
  const teachers=list(await api('teachers'));
  if(!teachers.length)throw Error('لا يوجد معلم نشط.');
  formDialog('تعيين معلم للدورة',[select('teacher','المعلم المسؤول',teachers.map(t=>opt(t.id,t.name)))],{teacher:c.teacher??teachers[0].id},v=>api('course.assign',{course:c.id,teacher:v.teacher}),{above:`<p>${html(c.name)} · المسجلون ${html(c.enrolled)} من ${html(c.required_students)}</p>`,after:saved});
 }
 async function courseRoster(c){
  if(hasRole('student')){show(c.name,`<p>${html(value(c.teacher_name))} · ${html(value(c.lesson_start))}</p>`);return;}
  const roster=list(await api('course.roster',{course:c.id}));
  show(c.name,table(roster,[['name','المتدرب'],['status','الحالة']]));
 }
 async function teacherCourses(t,courses){show(t.name,table(courses.filter(c=>Number(c.teacher)===Number(t.id)),[['name','الدورة'],['enrolled','المسجلون'],['lesson_start','الوقت']]));}
 function importPack(){
  formDialog('استيراد حزمة المنهج',[input('file','حزمة المنهج','file',null,{accept:'.skycourse,.json'})],{},async d=>api('course.pack.import',{...await fileValues(d.file,8)}),{after:async result=>{
   notice(result.existing?'المنهج موجود مسبقًا.':'تم استيراد المنهج والاختبارات وتسجيلات الاستماع.');
   await go('lessons',{course:Number(result.course)});
  }});
 }
 async function payment(row){
  const students=row?[]:list(await api('students')),courses=row?[]:await getCourses();
  if(!row&&(!courses.length||!students.length))throw Error('اختر متدربًا مسجّلًا في دورة لتسجيل الدفعة.');
  const fields=[...(row?[]:[select('student','المتدرب',students.map(s=>opt(s.id,s.name))),courseChoice(courses)]),n('amount','المبلغ بالريال',{step:'0.01',min:0.01}),select('method','طريقة الدفع',paymentTypes)];
  formDialog(row?'تعديل الدفعة':'تسجيل دفعة',fields,{student:students[0]?.id,course:state.course||courses[0]?.id,method:'كاش',...row},v=>api(row?'payment.update':'payment.save',{...v,...(row?{id:row.id}:{})}),{after:saved});
 }
 function expenseForm(row){formDialog(row?'تعديل المصروف':'تسجيل مصروف',[input('title','وصف المصروف'),n('amount','المبلغ بالريال',{step:'0.01',min:0.01})],row??{},v=>api(row?'expense.update':'expense.save',{...v,...(row?{id:row.id}:{})}),{after:saved});}
 function announcement(){formDialog('نشر إعلان',[input('ar','الإعلان بالعربية','textarea'),input('en','الإعلان بالإنجليزية','textarea'),select('audience','المستلمون',[opt('all','أصحاب الحسابات'),opt('public','الزوار وأصحاب الحسابات'),opt('current','الحاليون'),opt('former','السابقون')])],{audience:'all'},v=>api('announcement.save',v),{submit:'نشر',after:saved});}
 function banner(){formDialog('تغيير صورة الإعلان',[input('image','صورة الإعلان','file',null,{accept:'image/png,image/jpeg,image/webp'})],{},async data=>{const file=await fileValues(data.image,3);if(!['image/png','image/jpeg','image/webp'].includes(file.mime))throw Error('اختر PNG أو JPEG أو WebP.');return api('dashboard.banner.save',file);},{after:saved});}
 async function messageStudent(){
  const students=list(await api('students')).filter(s=>s.phone);
  if(!students.length)throw Error('لا يوجد متدرب بجوال مسجل في القائمة.');
  let chosen;
  formDialog('مراسلة المتدرب',[select('student','المتدرب',students.map((x,i)=>opt(i,x.name))),input('text','الرسالة','textarea')],{student:0},d=>{chosen={...students[Number(d.student)],text:d.text};},{submit:'عرض الرسالة',after:()=>whatsapp(chosen.phone,chosen.name,chosen.text)});
 }
 async function contact(course,student,kind){
  const r=await api('roster.contact',{course,student,kind});
  const recipients=[['phone',r.phone],['guardian',r.guardian]].filter(([,value])=>value).map(([key])=>opt(key,key==='phone'?'الطالب':'ولي الأمر'));
  if(!recipients.length)throw Error('لا يوجد رقم جوال في ملف المتدرب.');
  let chosen;
  formDialog('مراسلة الطالب أو ولي الأمر',[select('recipient','إلى من؟',recipients),input('text','نص الرسالة','textarea')],{recipient:recipients[0][0],text:`السلام عليكم، معك معهد سكاي روكيت لمتابعة ${r.name}.`},x=>{chosen=x;},{submit:'متابعة',after:()=>whatsapp(r[chosen.recipient],chosen.recipient==='guardian'?'ولي أمر '+r.name:r.name,chosen.text)});
 }
 function registrationTemplate(){saveFile('قالب تسجيل المتدربين.xlsx',workbook(names,[['متدرب تجريبي','0500000000','name@example.test','','الفرع الرئيسي','1','0','كاش']]));}
 function exportStudents(r){exportTable('كشف المتدربين.xlsx',r,studentHeads.map((k,i)=>[k,names[i]]));}
 function importStudents(){
  formDialog('استيراد المتدربين من Excel',[input('file','ملف Excel','file',null,{accept:'.xlsx'})],{},async data=>{
   const [head,...records]=await readWorkbook(data.file);
   if(!head||records.length>1000)throw Error('استخدم قالب التسجيل لعدد لا يتجاوز ١٠٠٠ متدرب.');
   const mapping=head.map(h=>['identity','الهوية','رقم الهوية'].includes(h)?null:studentHeads.includes(h)?h:studentHeads[names.indexOf(h)]);
   const keys=mapping.filter(key=>key!==null);
   if(keys.length!==studentHeads.length||new Set(keys).size!==studentHeads.length||keys.some(key=>!key))throw Error('عناوين الأعمدة لا تطابق قالب التسجيل.');
   await api('register.import',{rows:records.map(row=>{const v=Object.fromEntries(mapping.flatMap((k,i)=>k?[[k,row[i]??'']]:[]));return {...v,amount:v.amount||'0'};})});
  },{above:'<p>حمّل قالب التسجيل أولًا لتطابق عناوين الأعمدة.</p>',after:saved});
 }
 async function placementDirectory(){
  show('سجل تحديد المستوى',table(list(await api('placement.directory')),[['name','الاسم'],['phone','الجوال'],['title','الاختبار'],['score','الدرجة'],['level','المستوى']],row=>row.phone?op('مراسلة',()=>whatsapp(row.phone,row.name)):''));
 }
 function placement(){
  takeGoalExam(d.publicGoalTest,'english',{demo:d.localMode,onRegister:details=>studentForm(null,null,details).catch(d.error)});
 }
 function attendanceSave(payload){
  const rows=[...document.querySelectorAll('#attendance-sheet [data-student]')].map(tr=>({student:Number(tr.dataset.student),...Object.fromEntries([...tr.querySelectorAll('input,select')].map(el=>[el.name,el.value]))}));
  return change('attendance.batch',{...payload,draft:true,rows});
 }
 async function attendanceSummary(payload,period){
  const r=await api('attendance.summary',{...payload,period});
  const headers=[['name','المتدرب'],['present','حاضر'],['late','متأخر'],['absent','غائب'],['total','الإجمالي']];
  const title=period==='week'?'كشف الحضور الأسبوعي':'كشف حضور نهاية الدورة';
  const rows=list(r);
  const printSummary=()=>openReport({
   title,subtitle:[d.courseName(),period==='week'?payload.day:''].filter(Boolean).join(' · '),
   columns:[['اسم المتدرب',.40],['حاضر',.15],['متأخر',.15],['غائب',.15],['الإجمالي',.15]],
   rows:rows.map(row=>[row.name,row.present,row.late,row.absent,row.total]),approval:true
  });
  show(title,table(rows,headers,row=>op('مراسلة',()=>contact(payload.course,row.student??row.id,'attendance')))+toolbar(op('تصدير كشف الحضور',()=>exportTable('كشف الحضور.xlsx',rows,headers)),op('طباعة أو حفظ PDF',printSummary)));
 }
 async function gradeSave(course){
  const lines=[...document.querySelectorAll('[data-grade-sheet] [data-grade-row]')];
  const invalid=lines.flatMap(row=>[...row.querySelectorAll('input')]).find(input=>!input.checkValidity());
  if(invalid){
   invalid.closest('[data-grade-row]').open=true;
   invalid.reportValidity();
   throw Error('راجع حدود الدرجات في الكشف.');
  }
  const rows=lines.flatMap(row=>{
   const changes=[...row.querySelectorAll('input')].filter(i=>i.value!==i.dataset.original);
   return changes.length?[{student:Number(row.dataset.student),...Object.fromEntries(changes.map(i=>[i.name,i.value]))}]:[];
  });
  if(rows.length)await api('grade.batch',{course,rows});
  state.gradeEditCourse=null;
  await saved();
 }
 function updateGradeTotals(){
  const sheet=document.querySelector('[data-grade-sheet]');
  if(!sheet)return;
  for(const row of sheet.querySelectorAll('[data-grade-row]')){
   const values=Object.fromEntries([...row.querySelectorAll('input')].map(i=>[i.name,i.value!==''&&i.checkValidity()?Number(i.value):null]));
   const weeks=[];
   for(let j=1;j<=4;j++){
    const total=row.querySelector('[data-total="'+j+'"]');
    let current=values['week'+j];
    if(total)current=total.dataset.original===''?null:Number(total.dataset.original);
    weeks.push(current);
   }
   const average=gradeAverage(weeks);
   row.querySelector('[data-average]').textContent=average==null?'—':d.number(average)+'٪';
   row.querySelector('[data-rating]').textContent=gradeRating(average);
   const latest=gradeHeadline(weeks,average);
   row.querySelector('[data-latest]').dataset.tone=latest.tone;
   row.querySelector('[data-latest-period]').textContent=latest.period;
   row.querySelector('[data-latest-score]').textContent=latest.score==null?'—':d.number(latest.score)+'٪';
   const rating=row.querySelector('[data-latest-rating]');
   rating.textContent=latest.rating;
   rating.hidden=latest.score==null;
  }
 }
 async function certIssue(){
  const c=await getCourses();if(!c.length)throw Error('أضف دورة أولًا.');
  const cid=state.course||c[0].id;
  formDialog('إصدار الشهادات',[courseChoice(c)],{course:cid},async data=>{
   const eligible=list(await api('certificate.roster',{course:data.course})).filter(x=>x.eligible);
   if(!eligible.length)throw Error('لا توجد أسماء مؤهلة لإصدار شهادة جديدة.');
   return {eligible,course:data.course};
  },{submit:'عرض المؤهلين',after:result=>formDialog('اختر المتدربين المؤهلين',result.eligible.map(x=>input('s'+x.id,x.name,'check')),{},
    q=>{const students=Object.keys(q).map(x=>Number(x.slice(1)));if(!students.length)throw Error('حدّد متدربًا أولًا.');return api('certificate.batch',{course:result.course,students});},{submit:'إصدار',after:saved})});
 }
 async function checkClaude(){
  const courses=await getCourses();
  if(!courses.length)throw Error('أضف دورة ثم جرّب الاتصال.');
  const r=await api('lab.conversation.status',{course:state.course||courses[0].id});
  notice(r.configured?'مفتاح المحادثة مُعدّ على الاستضافة.':'خدمة Claude تحتاج تفعيلًا على استضافة المعهد.');
 }
 const training=createTrainingActions({...d,saved,remove,change,openFile,fileList});
 return {...training,notifications:notificationList,change,remove,metric,profile,profileMarkup,profileData,financeRecord,studentForm,account,staffForm,reset,backup,restore,credential,courseForm,assign,courseRoster,teacherCourses,importPack,payment,expenseForm,announcement,banner,messageStudent,whatsapp,contact,importStudents,exportStudents,exportTable,registrationTemplate,placement,placementDirectory,attendanceSave,attendanceSummary,gradeSave,updateGradeTotals,certIssue,certificate,checkClaude};
}
