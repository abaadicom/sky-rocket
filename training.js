import {lockExam,releaseExam} from './exam-shell.js';
import {showScorePanel} from './score-panel.js?v=polish-19';

export function createTrainingActions(d){
 const {api,list,html,value,number,card,toolbar,button,table,op,input,opt,formDialog,show,setCleanup,notice,error,close,fileValues,readWorkbook,workbook,saveFile,encode,decode,state,hasRole,isLive,saved,change,remove,fileList,listeningSample,courseName}=d;
 const select=(name,label,items)=>input(name,label,'select',items);
 const num=(name,label,min,max,def)=>input(name,label,'number',null,{min,max,default:def});
 function lessonForm(row,kind='theory'){
  const specs=[input('title','عنوان الدرس'),num('unit','رقم الوحدة',1,100,1),select('part','الجزء',['A','B']),input('body','محتوى الدرس','textarea',null,{required:false})];
  formDialog(row?'تعديل الدرس':'إضافة درس',specs,{part:'A',...row},v=>api(row?'lesson.update':'lesson.save',{...v,course:row?.course??state.course,level:1,kind:row?.kind??kind,...(row?{lesson:row.id}:{})}),{after:saved});
 }
 async function lesson(row,editable){
  const files=list(await api('files',{lesson:row.id}));
  const sample=!isLive()&&row.id===11&&row.kind==='listening'?(await listeningSample()).questions[0]:null;
  const media=sample?`<audio class="quiz-media" controls src="data:audio/mpeg;base64,${html(sample.audio)}"></audio>`:'';
  const chat=row.kind==='listening'?toolbar(op('محادثة فورية',()=>claude(row.course))):'';
  const panel=show(row.title,`<p>${html(row.body)}</p>${media}${chat}`+fileList(files,{lesson:row.id},editable));
  if(!isLive())panel.dataset.curriculumCourse=row.course;
 }
 function importMaterial(category){
  const accept=category==='office'?'.pptx,.xlsx':'.skylab,.mp3,.m4a,.wav,.mp4,.pdf';
  formDialog(category==='office'?'استيراد ملف المنهج':'استيراد مادة المعمل',[input('file','الملف','file',null,{accept}),input('title','العنوان','text',null,{required:false}),num('unit','الوحدة',1,100,1),select('part','الجزء',['A','B'])],{part:'A'},async q=>{
   const file=await fileValues(q.file,isLive()?15:2);
   return api('material.import',{...file,course:state.course,category,title:q.title,unit:q.unit,part:q.part});
  },{submit:'استيراد',after:saved});
 }
 async function homeworkForm(){
  const roster=list(await api('course.roster',{course:state.course}));
  formDialog('إضافة واجب',[select('student','المستلم',[opt(0,'جميع طلاب الدورة'),...roster.map(r=>opt(r.id,r.name))]),input('title','عنوان الواجب'),input('body','التعليمات','textarea')],{student:0},
   q=>api('homework.save',{...q,student:Number(q.student)||null,course:state.course}),{submit:'نشر الواجب',after:saved});
 }
 function labForm(lessons){
  formDialog('فتح جلسة استماع',[input('title','عنوان الجلسة'),num('minutes','مدة جلسة الطالب بالدقائق',1,240,30),select('lesson','المادة المرفقة',[opt('','بدون تسجيل'),...lessons.map(x=>opt(x.id,x.title))])],{},q=>api('lab.open',{course:state.course,title:q.title,lesson:q.lesson,duration:Number(q.minutes)*60}),{submit:'فتح الجلسة',after:saved});
 }
 async function labSession(row){
  const learner=hasRole('student'),visit=learner?await api('lab.start',{lab:row.id}):null;
  const lessonId=visit?.lesson??row.lesson;
  const files=lessonId?list(await api('files',{lesson:lessonId})):[];
  const form=learner?`<form id="lab-response" class="fields"><label>استجابة الطالب<textarea name="response">${html(visit.answers?.response??'')}</textarea></label><div class="actionbar"><button class="action primary" name="action" value="lab.answer">حفظ الإجابة</button><button class="action" name="action" value="lab.finish">إنهاء الجلسة</button></div><p role="status"></p></form>`:'';
  const remaining=visit?Math.max(0,Math.floor((visit.deadline-visit.now)/60)):0;
  const sample=!isLive()&&lessonId===11?(await listeningSample()).questions[0]:null;
  const panel=show(row.title,`<p>${learner?'الوقت المتبقي عند فتح الجلسة · '+remaining+' دقيقة':'مدة الجلسة · '+Math.ceil(Number(row.duration||0)/60)+' دقيقة'}</p>`+
   toolbar(op('محادثة فورية',()=>claude(row.course)))+fileList(files,{lesson:lessonId},false)+(sample?`<audio controls class="quiz-media" src="data:audio/mpeg;base64,${html(sample.audio)}"></audio>`:'')+form);
  if(!isLive()&&lessonId)panel.dataset.curriculumCourse=row.course;
  const response=panel.querySelector('#lab-response');
  if(response)response.addEventListener('submit',async e=>{
   e.preventDefault();
   try{await api(e.submitter.value,{lab:row.id,answers:{response:response.elements.response.value}});if(e.submitter.value==='lab.finish'){close();notice('أُغلقت الجلسة.');}else response.querySelector('[role=status]').textContent='تم حفظ الإجابة.';}
   catch(e){response.querySelector('[role=status]').textContent=e.message;}
  });
 }
 async function claude(course){
  const check=await api('lab.conversation.status',{course});
  const turns=[];const speech=window.SpeechRecognition||window.webkitSpeechRecognition;let recognition;
  const controls=(speech?'<button type="button" class="action" id="mic">الميكروفون</button>':'')+('speechSynthesis' in window?'<button type="button" class="action" id="speak">اقرأ الرد</button>':'');
  const body=show('محادثة فورية · Claude',`<p>${isLive()?(check.configured?'تدرّب بالصوت أو الكتابة بالإنجليزية.':'حساب المعهد يحتاج تفعيل Claude على الاستضافة.'):'محادثة تجريبية محلية بردود نموذجية.'}</p><div id="messages"></div><form class="fields" id="chat"><label>رسالتك بالإنجليزية<textarea name="prompt" maxlength="900" required dir="ltr"></textarea></label><div class="actionbar"><button class="action primary" type="submit">إرسال</button>${controls}</div><div role="status"></div></form>`);
  const form=body.querySelector('form'),textarea=form.elements.prompt,status=form.querySelector('[role=status]');
  form.addEventListener('submit',async e=>{
   e.preventDefault();const text=textarea.value.trim();if(!text)return;
   const submit=form.querySelector('[type=submit]');submit.disabled=true;status.textContent='جارٍ إرسال الرسالة…';
   try{
    const prompt={role:'user',content:text};
    const r=await api('lab.conversation',{course,messages:[...turns.slice(-10),prompt]});
    turns.push(prompt,{role:'assistant',content:r.reply});textarea.value='';status.textContent='';
    body.querySelector('#messages').innerHTML=turns.map(t=>`<div class="item" dir="ltr"><strong>${t.role==='user'?'You':'Claude'}</strong><p>${html(t.content)}</p></div>`).join('');
   }catch(e){status.textContent=e.message;}finally{submit.disabled=false;}
  });
  if(speech)body.querySelector('#mic').onclick=()=>{
   try{recognition?.abort();recognition=new speech();recognition.lang='en-US';recognition.onresult=e=>{textarea.value=e.results[0][0].transcript;};recognition.onerror=()=>{status.textContent='لم يعمل الميكروفون. يمكنك كتابة رسالتك.';};recognition.start();}
   catch{status.textContent='المتصفح لم يسمح بتشغيل الميكروفون.';}
  };
  const speak=body.querySelector('#speak');
  if(speak)speak.onclick=()=>{if(!turns.length)return;const msg=new SpeechSynthesisUtterance(turns.at(-1).content);msg.lang='en-US';speechSynthesis.speak(msg);};
  setCleanup(()=>{recognition?.abort();window.speechSynthesis?.cancel();});
 }
 const examHead=['السؤال','الخيار أ','الخيار ب','الخيار ج','الخيار د','الإجابة الصحيحة'];
 function choices(questions,answers={}){
  return questions.map((q,i)=>`<fieldset class="quiz-item" dir="ltr"><legend>${html(q.text)}</legend>${q.options.map((x,n)=>`<label class="check-line"><input name="q${i}" value="${n}" type="radio" required${Number(answers[i])===n&&answers[i]!=null?' checked':''}> ${html(x)}</label>`).join('')}</fieldset>`).join('');
 }
 async function importExam(){
  let imported=[];
  formDialog('استيراد أسئلة Excel',[input('file','ملف Excel','file',null,{accept:'.xlsx'})],{},async q=>{
   if(isLive()){const response=await api('exam.import',await fileValues(q.file,10));imported=response.questions??[];return;}
   const [head,...r]=await readWorkbook(q.file);
   if(head?.slice(0,6).join('|')!==examHead.join('|'))throw Error('استخدم عناوين الأعمدة في قالب الاختبار.');
   imported=r.map(x=>{const m={'أ':0,'ا':0,'ب':1,'ج':2,'د':3},correct=m[x[5]]??Number(d.arabicDigits(x[5]))-1;if(![0,1,2,3].includes(correct)||x.slice(0,5).filter(Boolean).length!==5)throw Error('راجع السؤال والخيارات والإجابة الصحيحة.');return {text:x[0],options:x.slice(1,5),correct};});
   if(!imported.length||imported.length>100)throw Error('أدخل من سؤال واحد إلى ١٠٠ سؤال.');
  },{above:`<p>استخدم قالب الأسئلة ثم ارفع الملف.</p>`+toolbar(op('تنزيل قالب الاختبار',()=>saveFile('قالب الاختبار.xlsx',workbook(examHead,[['Choose the answer.','A','B','C','D','أ']])))),submit:'متابعة',after:()=>examForm(null,'mc',imported)});
 }
 async function examForm(record,kind='mc',preset=null){
  const cid=state.course;
  const questions=preset??record?.questions??[{text:'',options:['','','',''],correct:0}];
  const head=[input('title','اسم الاختبار'),num('week','الأسبوع',1,4,1),num('minutes','مدة الاختبار بالدقائق',1,180,30)];
  if(kind==='listening')head.push(input('audio','المقطع الصوتي أو الفيديو','file',null,{accept:'.mp3,.mp4',required:!record}));
  const specifications=(items)=>items.flatMap((_,i)=>[input('text'+i,`السؤال ${i+1}`),...[0,1,2,3].map(j=>input(`option${i}-${j}`,`خيار ${j+1}`)),select('correct'+i,'الإجابة الصحيحة',[0,1,2,3].map(j=>opt(j,`الخيار ${j+1}`)))]);
  const initial={title:record?.title,week:record?.week??1,minutes:Math.ceil((record?.duration??1800)/60),...Object.fromEntries(questions.flatMap((q,i)=>[['text'+i,q.text],['correct'+i,q.correct],...q.options.map((v,j)=>[`option${i}-${j}`,v])]))};
  const spec=[...head,...specifications(questions)];
  const form=formDialog(record?'تعديل الاختبار':'إعداد الاختبار',spec,initial,async q=>{
   const questions=Array.from({length:Number(form.dataset.count)},(_,i)=>({text:q['text'+i].trim(),options:[0,1,2,3].map(j=>q[`option${i}-${j}`].trim()),correct:Number(q['correct'+i])}));
   const audio=q.audio?.size?await fileValues(q.audio,5):null;
   return api('exam.create',{course:cid,title:q.title,week:q.week,minutes:q.minutes,questions,kind,draft:record?.status!=='published',...(record?{exam:record.id}:{}),...(audio?{audio:audio.data,media_type:audio.name.toLowerCase().endsWith('.mp4')?'video/mp4':'audio/mpeg'}:{})});
  },{above:'<p>راجع خيارات الإجابة قبل الحفظ.</p><button type="button" class="action" id="add-question">إضافة سؤال آخر</button>',after:saved});
  form.dataset.count=String(questions.length);
  document.querySelector('#add-question').onclick=()=>{
   const i=Number(form.dataset.count);if(i>=100)return;
   const newFields=specifications(Array.from({length:i+1})).slice(-6);
   form.querySelector('[role=status]').insertAdjacentHTML('beforebegin',d.fields(newFields,{['correct'+i]:0}));
   form.dataset.count=String(i+1);
  };
 }
 async function timedImport(){
  formDialog('نموذج استماع مؤقّت',[num('week','أسبوع الاختبار',1,4,1),input('file','ملف skyexam (اختياري)','file',null,{accept:'.skyexam',required:false})],{},async q=>{
   const file=q.file?.size?q.file:new Blob([JSON.stringify(await listeningSample())],{type:'application/json'});
   return api('exam.practical.import',{course:state.course,week:q.week,data:await encode(file)});
  },{above:'<p>عند ترك الملف فارغًا يُستخدم النموذج الجاهز. يُحفظ كمسودة للمراجعة والنشر.</p>',submit:'إضافة مسودة',after:saved});
 }
 async function examDetails(r){
  const e=await api('exam.details',{exam:r.id});
  const target=e.status==='published'?'closed':'published';
  const admin=hasRole('manager','supervisor');
  show(e.title,`<p>${e.kind==='listening'?'اختبار عملي':'اختبار نظري'} · ${e.final?'الاختبار الشامل':'الأسبوع '+html(e.week)}</p>`+
   (admin?toolbar(op(target==='published'?'فتح الاختبار':'إغلاق الاختبار',async()=>{await api('exam.status',{exam:e.id,status:target});close();await saved();},'primary'),
    !e.timed&&!e.book?op('تعديل الاختبار',()=>examForm(e,e.kind)):[],!e.book?op('حذف الاختبار',()=>remove('الاختبار','exam.delete',{exam:e.id}),'danger'):[]):'')+
   table(e.questions??[],[['text','السؤال'],[q=>q.options?.join(' / '),'الاختيارات'],...(admin?[[q=>q.options?.[q.correct],'الإجابة الصحيحة']]:[])]));
 }
 async function takeExam(row){
  const exam=row.id;
  const first=await api('exam.start',{exam});
  function markAttempt(active){
   if(!isLive()){
    const url=new URL(location.href);
    if(active)url.searchParams.set('exam',exam);
    else url.searchParams.delete('exam');
    history.replaceState(null,'',url);
   }
   if(active)lockExam();else releaseExam();
  }
  function finish(result){
   markAttempt(false);
   const max=Number(result.max_score??100);
   const score=Math.round(Number(result.score)*max)/100;
   showScorePanel({
    caption:'نتيجة الاختبار',title:row.title,percent:Number(result.score),
    earned:score,total:max,detail:'الدرجة من المجموع',saved:true,
    actions:button('عرض كشف الدرجات',{nav:'grades',cls:'primary'})
   });
  }
  if(first.completed){finish(first);return;}
  markAttempt(true);
  const instructions='<p class="exam-lock-note">أجب عن جميع الأسئلة ثم سلّم الاختبار. عند انتهاء الوقت تُسلّم الإجابات المحفوظة تلقائيًا.</p>';
  if(first.timed){
   let snapshot=first,anchor=Date.now(),busy=false,timer=null,pane=null;
   function picture(){
    const {question,index,count,choice}=snapshot;
    anchor=Date.now();
    pane=show(row.title,`${instructions}<div class="item"><strong>السؤال ${number(index+1)} من ${number(count)}</strong><span id="exam-clock" aria-live="off"></span></div><audio class="quiz-media" src="data:audio/mpeg;base64,${html(question.audio)}" autoplay controls></audio><form id="timed-answer" class="fields">${choices([question],{0:choice})}<p role="status"></p></form>`);
    const sound=pane.querySelector('audio'),form=pane.querySelector('form'),response=form.querySelector('[role=status]');
    if(snapshot.answer_opens!=null&&snapshot.now>=snapshot.answer_opens){sound.removeAttribute('autoplay');sound.pause();}
    else sound.play().catch(()=>{response.textContent='اضغط تشغيل للاستماع إلى المقطع.';});
    form.addEventListener('change',async e=>{
     if(!e.target.matches('input[type=radio]'))return;
     if(busy)return;busy=true;response.textContent='';
     try{
      const result=await api('exam.answer',{exam,index:snapshot.index,choice:Number(e.target.value)});
      if(result.completed){finish(result);return;}
      response.textContent='تم حفظ الإجابة';
     }catch(error){response.textContent=error.message;}finally{busy=false;}
    });
    async function step(){
     const now=snapshot.now+(Date.now()-anchor)/1000;
     const opens=snapshot.answer_opens??snapshot.now,end=snapshot.ends;
     const ready=now>=opens&&now<end;
     for(const control of form.querySelectorAll('input'))control.disabled=!ready||busy;
     pane.querySelector('#exam-clock').textContent=now<opens?'استمع إلى المقطع':`الوقت المتبقي · ${number(Math.max(0,Math.ceil(end-now)))} ث`;
     if(now<end||busy)return;
     busy=true;
     try{
      const next=await api('exam.start',{exam});
      if(next.completed){finish(next);return;}
      if(next.index!==snapshot.index){snapshot=next;picture();}
     }catch(e){response.textContent=e.message;}
     finally{busy=false;}
    }
    timer=setInterval(()=>void step(),250);
    setCleanup(()=>clearInterval(timer));
    void step();
   }
   picture();return;
  }
  const tag=first.media_type==='video/mp4'?'video':'audio';
  const source=first.audio_url??(first.audio?`data:${tag==='video'?'video/mp4':'audio/mpeg'};base64,${first.audio}`:'');
  const file=source?`<${tag} controls class="quiz-media" src="${html(source)}"></${tag}>`:'';
  const host=show(row.title,`<div class="exam-timer" id="normal-clock" aria-live="off"></div>${instructions}${file}<form class="fields">${choices(first.questions,first.answers)}<p role="status"></p>${button('تسليم الاختبار',{type:'submit',cls:'primary'})}</form>`);
  const form=host.querySelector('form'),start=Date.now(),feedback=form.querySelector('[role=status]');
  const submitButton=form.querySelector('[type=submit]');
  let inFlight=false,pending=Promise.resolve();
  const readAnswers=()=>Object.fromEntries([...new FormData(form)].map(([key,val])=>[key.slice(1),Number(val)]));
  function updateSubmit(){
   const count=Object.keys(readAnswers()).length;
   submitButton.disabled=count!==first.questions.length||inFlight;
   submitButton.textContent=`تسليم الاختبار (${number(count)} / ${number(first.questions.length)})`;
  }
  form.addEventListener('change',()=>{
   const answers=readAnswers();
   updateSubmit();
   pending=pending.then(async()=>{
    if(!form.isConnected)return;
    try{
     const result=await api('exam.answer',{exam,answers});
     if(result.completed){finish(result);return;}
     feedback.textContent='';
    }catch(error){feedback.textContent=error.message;}
   });
  });
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   const answers=readAnswers();
   if(inFlight||Object.keys(answers).length!==first.questions.length)return;
   inFlight=true;updateSubmit();
   try{
    await pending;
    if(form.isConnected)finish(await api('exam.submit',{exam,answers}));
   }catch(error){feedback.textContent=error.message;}
   finally{inFlight=false;if(form.isConnected)updateSubmit();}
  });
  async function tick(){
   const remain=Math.max(0,Math.ceil(first.deadline-first.now-(Date.now()-start)/1000));
   host.querySelector('#normal-clock').textContent=`الوقت المتبقي · ${number(Math.floor(remain/60))}:${number(remain%60).padStart(2,'٠')}`;
   if(remain||inFlight)return;
   inFlight=true;updateSubmit();
   try{
    await pending;
    if(!form.isConnected)return;
    const result=await api('exam.start',{exam});
    if(result.completed)finish(result);
   }catch(error){feedback.textContent=error.message;}
   finally{inFlight=false;if(form.isConnected)updateSubmit();}
  }
  updateSubmit();
  const timer=setInterval(()=>void tick(),500);
  setCleanup(()=>clearInterval(timer));
  void tick();
 }
 return {lessonForm,lesson,importMaterial,homeworkForm,labForm,labSession,claude,examForm,examDetails,importExam,timedImport,takeExam};
}
