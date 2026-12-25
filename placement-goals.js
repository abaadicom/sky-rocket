import {lockExam,releaseExam} from './exam-shell.js';
import {showScorePanel} from './score-panel.js?v=polish-19';
import {validatePlacementContact} from './placement-contact.js';
import {formDialog,html,input,fields,show,setCleanup} from './ui.js';

export const goalKeys=['step','ielts','aptitude','achievement','english','career','kids'];

export function validateGoalExam(data){
 const title=typeof data.title==='string'?data.title.trim():'';
 if(!title||title.length>120||typeof data.published!=='boolean'||!Array.isArray(data.questions)||!data.questions.length||data.questions.length>20)throw Error('أدخل عنوانًا وبين سؤال واحد و٢٠ سؤالًا.');
 const questions=data.questions.map(question=>{
  const text=typeof question?.text==='string'?question.text.trim():'';
  const options=Array.isArray(question?.options)?question.options.map(value=>typeof value==='string'?value.trim():''):[];
  if(!text||text.length>500||options.length!==4||options.some(value=>!value||value.length>180)||!Number.isInteger(question.correct)||question.correct<0||question.correct>3)throw Error('راجع نص السؤال والخيارات الأربعة والإجابة الصحيحة.');
  return {text,options,correct:question.correct};
 });
 return {title,questions,published:data.published};
}

const activePlacementKey='skyrocket-active-placement';

export async function resumeGoalExam(api){
 const current=JSON.parse(sessionStorage.getItem(activePlacementKey)||'null');
 if(!current)return;
 const exam=await api('goal-test.resume',{goal:current.goal,ticket:current.ticket});
 if(!exam.available){sessionStorage.removeItem(activePlacementKey);return;}
 runGoalExam(api,current.goal,exam,current.answers);
}

function runGoalExam(api,goal,exam,answers=[],onResult=null){
 const specs=exam.questions.map((item,index)=>input('q'+index,item.text,'select',[
  ['', 'اختر إجابة'],...item.options.map((text,option)=>[option,text])
 ],{required:false}));
 const host=show(exam.title,'<p class="exam-lock-note">أجب عن جميع الأسئلة قبل التسليم. عند انتهاء الوقت تُسلّم الإجابات المحفوظة تلقائيًا.</p><div class="exam-timer" aria-live="off"></div><form class="fields">'+
  fields(specs,Object.fromEntries(answers.map((value,index)=>['q'+index,value??''])))+
  '<p class="feedback danger" role="status"></p><button type="submit" class="action primary">تسليم الاختبار</button></form>');
 lockExam();
 const clock=host.querySelector('.exam-timer'),form=host.querySelector('form');
 const submit=form.querySelector('button'),feedback=form.querySelector('.feedback');
 const deadline=Date.now()+Math.max(0,(exam.deadline-exam.now)*1000);
 let busy=false,complete=false,retryAt=0;
 const values=()=>specs.map(({name})=>form.elements[name].value===''?null:Number(form.elements[name].value));
 const left=()=>Math.max(0,Math.ceil((deadline-Date.now())/1000));
 const remember=()=>sessionStorage.setItem(activePlacementKey,JSON.stringify({goal,ticket:exam.ticket,answers:values()}));
 function update(){
  const remaining=left(),answered=values().filter(value=>value!==null).length;
  clock.textContent='الوقت المتبقي · '+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
  submit.disabled=busy||(remaining>0&&answered!==specs.length);
  for(const control of form.querySelectorAll('select'))control.disabled=busy||remaining===0;
 }
 async function finish(){
  const selected=values();
  if(busy||complete||left()&&selected.includes(null))return;
  busy=true;update();
  try{
   const result=await api('goal-test.submit',{goal,ticket:exam.ticket,revision:exam.revision,answers:selected});
   complete=true;sessionStorage.removeItem(activePlacementKey);releaseExam();
   const panel=showScorePanel({caption:'نتيجة اختبار تحديد المستوى',title:exam.title,percent:result.score,
    earned:result.correct,total:result.total,detail:'الإجابات الصحيحة',
    actions:onResult?'<button type="button" class="action primary" data-register-placement>متابعة التسجيل</button>':''});
   if(onResult)panel.querySelector('[data-register-placement]').onclick=onResult;
  }catch(error){feedback.textContent=error.message;retryAt=Date.now()+4000;}
  finally{busy=false;if(!complete)update();}
 }
 form.onchange=()=>{remember();update();};
 form.onsubmit=event=>{event.preventDefault();void finish();};
 const timer=setInterval(()=>{update();if(!left()&&Date.now()>=retryAt)void finish();},500);
 setCleanup(()=>clearInterval(timer));
 remember();update();
}

export function takeGoalExam(api,goal,{onRegister,demo=false}={}){
 const contact=[input('name','الاسم الكامل'),input('phone','رقم الجوال','tel'),
  input('address','العنوان'),input('email','البريد الإلكتروني','email')];
 let exam,details;
 formDialog('بيانات اختبار تحديد المستوى',contact,{},async data=>{
  details=validatePlacementContact(data);
  exam=await api('goal-test.start',{goal,...details});
 },{submit:'ابدأ الاختبار',above:demo?'<p class="muted">هذه نسخة تجريبية. استخدم بيانات تجريبية تُحفظ في هذا المتصفح.</p>':'',after:()=>{
  if(!exam.available){show('اختبار تحديد المستوى','<p>سيظهر اختبار هذا المسار هنا بعد أن ينشره المعهد.</p>');return;}
  runGoalExam(api,goal,exam,[],onRegister?()=>onRegister(details):null);
 }});
}

export async function editGoalExam(api,goal,label,after){
 const current=await api('goal-test.read',{goal});
 const initial=current.questions?.length?current.questions:[{}];
 const host=show('اختبار تحديد المستوى · '+label,`<form class="fields goal-editor">
  ${fields([input('title','عنوان الاختبار'),input('published','نشر الاختبار على بطاقة المسار','check',null,{required:false})],{title:current.title??label,published:current.published})}
  <div class="goal-editor-questions"></div>
  <button class="action" type="button" data-add-question>إضافة سؤال</button>
  <div class="feedback danger" role="status"></div>
  <button class="action primary" type="submit">حفظ الاختبار</button>
 </form>`);
 const form=host.querySelector('form'),list=form.querySelector('.goal-editor-questions');
 const add=form.querySelector('[data-add-question]'),save=form.querySelector('[type=submit]'),feedback=form.querySelector('.feedback');
 function refresh(){
  const rows=[...list.querySelectorAll('fieldset')];
  rows.forEach((row,index)=>{
   row.querySelector('legend').textContent='السؤال '+new Intl.NumberFormat('ar-SA').format(index+1);
   row.querySelector('[data-remove-question]').disabled=rows.length===1;
  });
  add.disabled=rows.length>=20;
 }
 function append(question={}){
  list.insertAdjacentHTML('beforeend',`<fieldset class="goal-editor-question"><legend></legend>
   ${fields([input('text','نص السؤال','textarea'),...Array.from({length:4},(_,i)=>input('option'+i,'الخيار '+(i+1))),input('correct','الإجابة الصحيحة','select',[['','اختر رقم الخيار'],...[0,1,2,3].map(i=>[i,'الخيار '+(i+1)])])],
    {text:question.text,correct:question.correct,...Object.fromEntries((question.options??[]).map((value,index)=>['option'+index,value]))})}
   <button type="button" class="action" data-remove-question>إزالة السؤال</button>
  </fieldset>`);
  refresh();
 }
 initial.forEach(append);
 add.addEventListener('click',()=>{append();list.lastElementChild.querySelector('textarea').focus();});
 list.addEventListener('click',event=>{
  const remove=event.target.closest('[data-remove-question]');
  if(remove&&!remove.disabled){remove.closest('fieldset').remove();refresh();add.focus();}
 });
 form.addEventListener('submit',async event=>{
  event.preventDefault();save.disabled=true;feedback.textContent='';
  try{
   const questions=[...list.querySelectorAll('fieldset')].map(row=>{
    const value=name=>row.querySelector(`[name="${name}"]`).value;
    return {text:value('text'),options:Array.from({length:4},(_,index)=>value('option'+index)),correct:Number(value('correct'))};
   });
   const exam=validateGoalExam({title:form.elements.title.value,published:form.elements.published.checked,questions});
   await api('goal-test.save',{goal,...exam});
   await after(exam.published);
  }catch(error){feedback.textContent=error.message;}
  finally{save.disabled=false;}
 });
}
