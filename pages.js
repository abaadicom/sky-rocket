import {openReport} from './report-print.js?v=skyrocket-v50-13-mobile';
import {glyph} from './account-center.js?v=quickchat-1';
import {accountCenter} from './account-center.js?v=quickchat-1';
import {homeCarousel} from './home-carousel.js?v=skyrocket-v50-4-option2-review';
import {units as a1Units} from './a1-content.js';
import {bookCourse} from './book-access.js';
import {announcementStrip} from './announcements.js?v=bilingual-18';
import {socialControls} from './contact.js';
import {goalCards,goalLabels} from './goals.js?v=bilingual-18';
import {weeks,gradeRating,gradeAverage,gradeHeadline,financeSummary,financeDate,financeMonth} from './summary.js?v=skyrocket-v50-9-mobile';
export function createPages(d){
 const {api,list,state,card,toolbar,button,op,go,render,html,value,table,actionGroup,number,id,opt,options,courseBar,filterBar,getCourses,selected,staff,hasRole,canManageGoalTests,user,isLive}=d;
 const act=d.actions;
 const writer=()=>hasRole('manager','reception');
 const examAdmin=()=>hasRole('manager','supervisor');
 const partScores=(mc,listening)=>(mc!=null||listening!=null)?`<small class="grade-parts">نظري <b>${html(value(mc))} / ٥٠</b> · استماع <b>${html(value(listening))} / ٥٠</b></small>`:'';
 const link=(name,page)=>button(name,{nav:page});
 const bookLink=(label,query='')=>`<a class="action primary sample-course-link" href="./english-a1.html${query}">${html(label)}</a>`;
 const bookStatus=cid=>!isLive()&&Number(cid)===bookCourse?api('book.status',{course:cid}):Promise.resolve({visible:false});
 const unitCards=(view='unit',label='فتح',collapsible=false)=>`<ul class="curriculum-units${collapsible?' curriculum-unit-list':''}" aria-label="وحدات المنهج">${a1Units.map((unit,index)=>{
  const week=index+1;
  if(collapsible)return `<li>${disclosure('الوحدة '+number(week),toolbar(bookLink(label,`?view=${view}&week=${week}`)),{subtitle:unit.title})}</li>`;
  return `<li class="curriculum-unit">
   <div class="curriculum-unit-copy"><strong>الوحدة ${number(week)}</strong>
   <span lang="en" dir="ltr">${html(unit.title)}</span></div>
   ${bookLink(label,`?view=${view}&week=${week}`)}
  </li>`;
 }).join('')}</ul>`;
 const moveCurriculum=async(course,transition)=>{
  await api('curriculum.transition',{course,transition});
  await render();
 };
 const curriculumLabels={draft:'بانتظار اعتماد المدير',supervisor:'معتمد ومتاح للمشرف',learners:'مرسل للمعلم والطلاب'};
 const stages={draft:'مسودة',teacher:'بانتظار المشرف',supervisor:'بانتظار المدير',approved:'معتمد',published:'منشور',closed:'مغلق'};
 const status=s=>stages[s]??s??'—';
 const representative=async (choose=true)=>{
  const courses=await getCourses();if(choose)selected(courses);return courses;
 };
 const simple=(name,collection,columns,ops)=>card(name,table(collection,columns,ops));
 const disclosure=(title,body,{attributes='',hint='',subtitle=''}={})=>`<details class="admin-group list-disclosure" ${attributes}>
  <summary><span class="list-disclosure-copy"><strong dir="auto">${html(value(title))}</strong>${subtitle?`<span dir="auto">${html(subtitle)}</span>`:''}</span>
   ${hint?`<small class="record-state">${html(hint)}</small>`:''}
   <span class="list-chevron" aria-hidden="true"><svg class="admin-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></summary>
  <div class="admin-group-content">${body}</div>
 </details>`;
 const recordFields=fields=>fields.length?`<dl class="record-fields">${fields.map(([label,content])=>`<div><dt>${html(label)}</dt><dd>${content}</dd></div>`).join('')}</dl>`:'';
 function records(entries,columns,actions,summary=0){
  if(!entries.length)return '<p class="muted">لا توجد سجلات للعرض.</p>';
  return entries.map(row=>{
   const fields=columns.map(([key,label])=>[label,value(typeof key==='function'?key(row):row[key])]);
   const search=[...Object.values(row).filter(v=>typeof v==='string'),...fields.map(([,content])=>content)].join(' ').toLowerCase();
   return disclosure(fields[summary][1],recordFields(fields.filter((_,i)=>i!==summary).map(([label,content])=>[label,`<bdi>${html(content)}</bdi>`]))+
    toolbar(actions?.(row)??''),{attributes:`data-search="${html(search)}"`});
  }).join('');
 }
 const curriculumTile=(icon,title,description,actions='')=>`<div class="curriculum-overview-cell">
  <span class="curriculum-icon">${glyph(icon)}</span><h3>${html(title)}</h3>
  <p>${html(description)}</p>${actions?toolbar(actions):''}
 </div>`;
 const curriculumOverview=(statusTile,book)=>statusTile||book.visible?card('المنهج والكتاب',`<div class="curriculum-overview-grid">${statusTile}${
  book.visible?curriculumTile('file','كتاب الإنجليزية A1','الكتاب الكامل والوحدات',bookLink('فتح الكتاب بالكامل')):''
 }</div>`):'';
 const emptyCourse=()=>card('', '<p class="muted">اختر دورة من القائمة لعرض البيانات.</p>');
 function nearDate(seconds){return seconds?new Date(Number(seconds)*1000).toLocaleString('ar-SA',{timeZone:'Asia/Riyadh',calendar:'gregory'}):'—';}
 function studentActions(row){
  return op('الملف',()=>act.profile(row))+(writer()?actionGroup(op('تعديل',()=>act.studentForm(row)),
   hasRole('manager')?op('حذف',()=>act.remove('المتدرب','student.delete',{student:row.id}),'danger'):''):'')+
   (row.phone?op('واتساب',()=>act.whatsapp(row.phone,row.name)):'');
 }
 function lessonList(rows,editable=false){return records(rows,[['title','عنوان الدرس'],['unit','الوحدة'],['part','الجزء']],row=>
  op('فتح',()=>act.lesson(row,editable))+(editable?actionGroup(op('تعديل',()=>act.lessonForm(row)),op('حذف',()=>act.remove('الدرس','lesson.delete',{lesson:row.id}),'danger')):''));}
 function ledger({payments,expenses},years,money){
  const records=[...payments.map(row=>({...row,kind:'payment'})),...expenses.map(row=>({...row,kind:'expense'}))];
  records.sort((a,b)=>(Number(b.created)||0)-(Number(a.created)||0)||Number(b.id)-Number(a.id));
  const monthOptions=years.flatMap(year=>Array.from({length:12},(_,i)=>{
   const key=year+'-'+String(i+1).padStart(2,'0');
   return opt(key,new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(Number(year),i,1))));
  }));
  const markup=records.map(row=>{
   const payment=row.kind==='payment',title=payment?row.name:row.title,amount=money(Math.round(Number(row.amount)*100));
   const details=()=>act.financeRecord(row,amount);
   return `<li hidden data-ledger-row data-kind="${row.kind}" data-month="${financeMonth(row.created)??'undated'}" data-text="${html([title,row.course_name,row.method,amount,row.amount,row.id].join(' ').toLowerCase())}"><div class="ledger-name"><strong>${html(value(title))}</strong><small>${html(payment?value(row.method):'مصروف')}</small></div><div class="ledger-value"><strong>${amount} ر.س</strong><small>${html(financeDate(row.created))}</small></div>${op('التفاصيل',details)}</li>`;
  }).join('');
  return `<div id="finance-ledger"><div class="ledger-filters"><label class="filter ledger-search">بحث في السجل<input id="ledger-search" type="search" placeholder="اسم المتدرب أو الدورة أو المبلغ"></label><label class="filter">نوع الحركة<select id="ledger-kind">${options([opt('payment','الدفعات'),opt('expense','المصروفات'),opt('','كل الحركات')])}</select></label><label class="filter">الشهر<select id="ledger-month">${options([opt('','كل الأشهر'),...monthOptions,opt('undated','بلا تاريخ')])}</select></label></div><ul class="ledger-rows">${markup}</ul><p id="ledger-empty" hidden class="muted">لا توجد حركات مطابقة.</p><div class="ledger-pages"><button type="button" class="action" data-ledger-step="-1">السابق</button><span id="ledger-status" role="status"></span><button type="button" class="action" data-ledger-step="1">التالي</button></div></div>`;
 }
	 const dashboardNumbers=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
	 const dashboardNumber=value=>dashboardNumbers.format(Number(value??0));
	 const money=cents=>dashboardNumber((cents??0)/100);
	 const net=row=>(row.income??0)-(row.expenses??0);
	 const courseDate=date=>{
	  if(!date)return 'لم يحدد بعد';
	  const raw=String(date),parsed=new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw)?`${raw}T00:00:00Z`:raw);
	  return Number.isNaN(parsed.getTime())?raw:new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(parsed);
	 };
	 const financeMetrics=totals=>`<dl class="finance-metrics">${[['إجمالي الإيرادات',totals.income,'revenue'],['إجمالي المصاريف',totals.expenses,'expenses'],['إجمالي صافي الربح',net(totals),'net']].map(([label,amount,kind])=>`<div class="finance-metric ${kind}"><dt>${label}</dt><dd><bdi class="dashboard-number">${money(amount)}</bdi> <small>ر.س</small></dd></div>`).join('')}</dl>`;
	 const choice=(name,key)=>op(name,()=>{state.tab=key;return render();},state.tab===key?'current':'');
 return {
 async home(){
  const manager=hasRole('manager');
  const [stats,banner,announcements,finance,courseData]=await Promise.all([
   api(manager?'dashboard.summary':'home',{months:state.months}),
   api('dashboard.banner').catch(()=>({})),api('announcements').catch(()=>({rows:[]})),
   manager?api('finance.records').catch(()=>null):null,
   manager?api('courses').catch(()=>({rows:[]})):Promise.resolve({rows:[]})
  ]);
  const overview=finance?`<section class="card desktop-finance" aria-labelledby="desktop-finance-title">
   <header class="section-head"><h2 id="desktop-finance-title">المالية</h2>${link('عرض المالية','finance')}</header>
   ${financeMetrics(financeSummary(finance).totals)}
  </section>`:'';
  const social=`<section class="social-panel" aria-label="وسائل التواصل"><h2>تواصل معنا</h2><div>${socialControls()}</div></section>`;
  const defs=[['إجمالي المسجلين','students','users'],['قيد التدريب','training','clipboard-check'],['اجتازوا','passed','book-open'],['الشهادات الصادرة','certified','graduation-cap']];
  const custom=banner.data&&['image/png','image/jpeg','image/webp'].includes(banner.mime);
  const school=homeCarousel({customImage:custom?`data:${banner.mime};base64,${html(banner.data)}`:null});
  const metrics=hasRole('manager','supervisor','teacher','reception')?`<section class="metrics">${defs.map(([label,key,icon],i)=>{
   const action=()=>key==='students'&&staff()?go('registered',{course:0}):key==='certified'&&staff()?go('certificates'):act.metric(label,key,stats);
   const token=op(label,action).match(/data-key="([^"]+)"/)[1];
   return `<button class="metric metric-${key} ${i===0?'total':''}" data-act="op" data-key="${token}"><span class="metric-label">${label}${i===0?'<i class="metric-sweep" aria-hidden="true"></i>':''}</span><strong class="dashboard-number" dir="ltr">${dashboardNumber(stats[key])}</strong><span class="symbol"><img width="19" src="assets/${icon}.png" alt=""></span></button>`;
  }).join('')}</section>`:'';
  const chart=stats.chart||[];
  const max=Math.max(1,...chart.map(x=>x.registered??x.students??0));
  const dateName=new Intl.DateTimeFormat('ar',{month:'short',timeZone:'UTC'});
  const bars=chart.map(x=>`<div class="month" aria-label="${number(x.registered??x.students)} مسجل"><div class="bar-pair"><i style="height:${(x.registered??x.students??0)*100/max}%"></i><i style="height:${(x.training??0)*100/max}%"></i></div><span>${html(x.label??dateName.format(new Date(Date.UTC(2026,(x.month||1)-1))))}</span></div>`).join('');
  const peakMonth=chart.reduce((best,item)=>!best||Number(item.registered??item.students??0)>Number(best.registered??best.students??0)?item:best,null);
  const peakSummary=peakMonth?`<article class="card peak-month-card"><div class="section-head"><h2>ملخص الأشهر المعروضة</h2><span class="demo-caption">بيانات العرض التجريبي</span></div><div class="peak-month-highlight"><div><span>أعلى شهر في التسجيل</span><strong>${html(peakMonth.label??'—')}</strong></div><span class="peak-month-badge">ذروة الرسم: ${dashboardNumber(peakMonth.registered??peakMonth.students)}</span></div><p class="peak-totals-note">الأرقام أدناه إجماليات العرض، وليست إحصاءات خاصة بشهر الذروة.</p><div class="peak-month-stats"><div><bdi class="dashboard-number">${dashboardNumber(stats.students)}</bdi><span>إجمالي المسجلين</span></div><div><bdi class="dashboard-number">${dashboardNumber(stats.passed)}</bdi><span>اجتازوا</span></div><div><bdi class="dashboard-number">${dashboardNumber(stats.certified)}</bdi><span>الشهادات الصادرة</span></div></div></article>`:'';
	  const openCourses=list(courseData).filter(course=>course.registrationOpen!==false);
	  const courseFact=(label,content)=>`<div class="open-course-fact"><dt>${html(label)}</dt><dd>${content}</dd></div>`;
	  const courseAccordions=openCourses.map(course=>`<details class="open-course-item">
	   <summary><span class="open-course-name">${html(value(course.name))}</span><span class="open-course-hint">اضغط لعرض التفاصيل</span><span class="open-course-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="m7 10 5 5 5-5"/></svg></span></summary>
	   <div class="open-course-details"><dl class="open-course-facts">
	    ${courseFact('تاريخ البداية',html(courseDate(course.start_date)))}
	    ${courseFact('تاريخ النهاية',html(courseDate(course.end_date)))}
	    ${courseFact('عدد الطلاب',`<bdi class="dashboard-number" dir="ltr">${dashboardNumber(course.enrolled)}</bdi> طالب`)}
	    ${courseFact('المعلم',html(course.teacher_name||'لم يعيّن بعد'))}
	    ${courseFact('وقت الدورة',`<bdi dir="ltr">${html(value(course.lesson_start))}</bdi>`)}
	    ${courseFact('الفرع',html(value(course.branch)))}
	    ${courseFact('المسجلون / المطلوب',`<bdi class="dashboard-number" dir="ltr">${dashboardNumber(course.enrolled)} / ${dashboardNumber(course.required_students)}</bdi>`)}
	    ${courseFact('اجتازوا',`<bdi class="dashboard-number" dir="ltr">${dashboardNumber(course.passed)}</bdi>`)}
	    ${courseFact('الشهادات الصادرة',`<bdi class="dashboard-number" dir="ltr">${dashboardNumber(course.certificates)}</bdi>`)}
	    ${courseFact('حالة التسجيل','<span class="open-course-status"><i aria-hidden="true"></i>متاح للتسجيل</span>')}
	   </dl><div class="open-course-footer"><span>تفاصيل الدورة الكاملة وإدارتها</span>${button('المزيد',{nav:'courses',cls:'open-course-more'})}</div></div>
	  </details>`).join('');
	  const coursesSummary=manager?`<section class="card dashboard-courses"><div class="section-head"><div><h2>الدورات المفتوحة حاليًا</h2><p class="open-courses-subtitle">اختر اسم الدورة لعرض مواعيدها وبياناتها</p></div><span class="courses-count">${dashboardNumber(openCourses.length)} دورات</span></div>${openCourses.length?`<div class="open-course-list">${courseAccordions}</div>`:'<p class="muted">لا توجد دورات مفتوحة حاليًا.</p>'}</section>`:'';
  const training=Number(stats.training??0),passed=Number(stats.passed??0),failed=Number(stats.failed??0);
  const count=training+passed+failed;
  const pct=count?100*training/count:0,passEnd=count?100*(training+passed)/count:0;
  const shareOf=n=>count?Math.round(100*n/count):0;
  const trainingShare=shareOf(training),passedShare=shareOf(passed),failedShare=shareOf(failed);
  const distributionCard=hasRole('manager')?`<article class="card distribution-card">
    <div class="section-head"><div><h2>توزيع المتدربين</h2><small class="distribution-scope">يشمل جميع الدورات في بيانات العرض الحالية، وليس دورة أو فترة محددة</small></div><span class="distribution-total"><bdi class="dashboard-number">${dashboardNumber(stats.students)}</bdi> الإجمالي</span></div>
    <div class="distribution-focus"><div class="donut distribution-donut" style="--portion:${pct}%;--pass-end:${passEnd}%"><strong class="dashboard-number" dir="ltr">${dashboardNumber(stats.students)}</strong><span>متدربًا</span></div><div class="distribution-caption"><strong>توزيع واضح في لمحة</strong><span>تظهر حالة كل متدرب في بطاقة مستقلة</span></div></div>
    <div class="distribution-legend" aria-label="مفتاح ألوان التوزيع"><span class="training">قيد التدريب</span><span class="passed">اجتازوا</span><span class="failed">لم يجتازوا</span></div>
    <div class="distribution-tiles" aria-label="حالات المتدربين">
      <div class="distribution-tile training"><span class="distribution-mark" aria-hidden="true">◷</span><strong class="dashboard-number">${dashboardNumber(training)}</strong><span>قيد التدريب</span><small>${trainingShare}% من الإجمالي</small></div>
      <div class="distribution-tile passed"><span class="distribution-mark" aria-hidden="true">✓</span><strong class="dashboard-number">${dashboardNumber(passed)}</strong><span>اجتازوا</span><small>${passedShare}% من الإجمالي</small></div>
      <div class="distribution-tile failed"><span class="distribution-mark" aria-hidden="true">—</span><strong class="dashboard-number">${dashboardNumber(failed)}</strong><span>لم يجتازوا</span><small>${failedShare}% من الإجمالي</small></div>
    </div>
    <div class="distribution-meter"><div class="distribution-meter-head"><span>اكتمال توزيع الحالات</span><strong>${dashboardNumber(count)} من ${dashboardNumber(stats.students)}</strong></div><div class="distribution-meter-track" style="--training-share:${trainingShare}%;--passed-share:${passedShare}%;--failed-share:${failedShare}%"><i></i><i></i><i></i></div></div>
    <div class="distribution-foot"><span>حالة العرض الحالية</span><strong>${dashboardNumber(passed)} اجتازوا · ${dashboardNumber(training)} قيد التدريب</strong></div>
   </article>`:'';
  return school+announcementStrip(list(announcements))+metrics+overview+
   (hasRole('manager')?`<section class="lower"><div class="monthly-column"><article class="card month-chart-card"><div class="section-head"><h2>نظرة عامة على الأداء</h2></div><div class="legend"><span>المسجلون</span><span class="in">قيد التدريب</span></div><div class="bars">${bars}</div><div class="chart-preserved-note"><i aria-hidden="true"></i><span><strong>الرسم الأصلي:</strong> الفترة المحددة، والأعمدة والألوان كما هي</span></div></article>${peakSummary}</div>${distributionCard}</section>`:'')+coursesSummary+
   goalCards()+social+card('الوصول السريع',toolbar(link('لوحة التحكم','control'),link('الدورات','courses'),...(hasRole('reception')?[]:[link('المعمل','lab'),link('الاختبارات','exams')])));
 },
 async about(){
  return `<section class="about-intro"><img class="sky-brand-ar" src="assets/skyrocket-brand.svg" alt="سكاي روكيت" lang="ar" translate="no"><img class="sky-brand-en" src="assets/skyrocket-brand-en.svg" alt="Skyrocket Training Institute" lang="en"><p class="about-wordmark" lang="en" dir="ltr">Skyrocket</p><h2>معهد سكاي روكيت للتدريب</h2><p>نساعد المتدربين على تطوير لغتهم الإنجليزية من خلال دروس في المحادثة والاستماع والتطبيق العملي. نبدأ بتحديد المستوى ونوفّر للمتدرب مكانًا واحدًا لمتابعة دروسه ونتائجه.</p>${toolbar(button('استعرض الدورات',{nav:'courses',cls:'primary'}))}</section>
   <section class="social-panel" aria-label="وسائل التواصل"><h2>تواصل معنا</h2><div>${socialControls()}</div></section>`;
 },
 async control(){
  const management=hasRole('manager');
  const groups=[
   ['الإدارة الأكاديمية','file', [...(staff()?[['الاعتمادات','approvals','shield'],['كشف الدرجات','grades','file'],['الحضور','attendance','file']]:[]),...(canManageGoalTests()?[['اختبارات المسارات','goal-tests','file']]:[])]],
   ['الإعلانات والتواصل','bell', [...(staff()?[['إدارة الإعلانات','announcements','bell']]:[]),...(management?[
    ['إعداد قنوات التواصل','center-channels','phone'],['نشر إعلان حصري','center-exclusive','bell'],['صندوق الشكاوى والاقتراحات','center-feedback-inbox','chat']]:[]),
    ...(hasRole('manager','supervisor','teacher')?[['إرسال تنبيه','center-send-notice','bell']]:[])]],
   ['إعدادات متقدمة','settings', management?[['إعداد Claude','claude','settings'],['مسح البيانات','reset','trash']]:[]],
   [management?'إعدادات المدير':'إعدادات الحساب','profile',[['بيانات الدخول','account','profile']]],
   ['الصلاحيات','shield',management?[['إدارة الموظفين والصلاحيات','staff','shield']]:[]]
  ];
  const tabs=groups.flatMap(([, ,items])=>items).filter(([,key])=>!key.startsWith('center-'));
  if(!tabs.some(([,key])=>key===state.tab))state.tab='';
  let body='';
  switch(state.tab){
   case 'account':body=card('إعدادات الحساب',`<p>${html(user().name||user().username)} · ${html(d.roles[user().role])}</p>`+toolbar(op('تعديل اسم المستخدم وكلمة المرور',act.account,'primary'),...(staff()?[link('إجمالي المسجلين','registered')]:[])));break;
   case 'approvals':{
    const r=hasRole('manager')?(await Promise.all([api('dashboard.approvals'),api('dashboard.grade_approvals')])).flatMap((x,i)=>list(x).map(y=>({...y,kind:i?'grade_review':'attendance'}))):list(await api('dashboard.actions'));
    body=simple('الاعتمادات والكشوف',r,[['name','الدورة'],[x=>x.kind==='attendance'?'حضور':'درجات','الكشف'],['day','اليوم'],['count','السجلات']],row=>op('عرض الكشف',()=>go(row.kind==='attendance'?'attendance':'grades',{course:Number(row.course),day:row.day||d.today()})));break;
   }
   case 'goal-tests':body=card('اختبارات تحديد المستوى لكل مسار',
    '<p>اختر مسارًا لتعديل أسئلته ونشر الاختبار.</p>'+
    `<div class="goal-admin-list">${goalLabels.map(([key,title])=>`<button type="button" class="admin-tile" data-act="edit-goal-test" data-goal="${key}">${html(title)}</button>`).join('')}</div>`);break;
   case 'grades':body=await this.grades();break;
   case 'attendance':body=await this.attendance();break;
   case 'announcements':body=await this.messages(true);break;
   case 'staff':{
    const employees=list(await api('staff'));
    const employeeList=employees.map(employee=>{
     const current=employee.id===user().id;
     const status=employee.active?'نشط':'موقوف';
     const controls=current?'<p class="muted">حسابك الحالي</p>':toolbar(
      op('الصلاحيات',()=>act.staffForm(employee)),
      op(employee.active?'إيقاف':'تفعيل',()=>act.change('staff.status',{id:employee.id,active:!employee.active})),
      op('حذف',()=>act.remove('الحساب','staff.delete',{id:employee.id}),'danger')
     );
     return `<details class="admin-group staff-record">
      <summary>${glyph('profile')}<span class="staff-record-name"><strong>${html(employee.name||employee.username)}</strong><small>${html(d.roles[employee.role]||employee.role)}</small></span>
       <span class="staff-status ${employee.active?'is-active':'is-inactive'}">${status}</span>
       <svg class="admin-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <div class="admin-group-content"><dl class="staff-record-details"><dt>اسم المستخدم</dt><dd><bdi>${html(employee.username)}</bdi></dd></dl>${controls}</div>
     </details>`;
    }).join('');
    body=card('إدارة الموظفين والصلاحيات',toolbar(op('إنشاء حساب',()=>act.staffForm(),'primary'))+
     (employeeList||'<p class="muted">لا توجد حسابات موظفين.</p>'));
    break;
   }
   case 'claude':body=card('إعداد Claude',`<p>${isLive()?'أضف مفتاح Anthropic إلى متغير ANTHROPIC_API_KEY في استضافة المعهد.':'يمكنك فتح المحادثة التجريبية من المعمل. الردود التجريبية محلية.'}</p>`+toolbar(op('فحص إعداد المحادثة',act.checkClaude),link('فتح المعمل','lab')));break;
   case 'reset':body=card('مسح البيانات',`<p>${isLive()?'هذا الإجراء يمسح بيانات الاستضافة المرتبطة بالحساب الحالي.':'إعادة بيانات التجربة إلى حالتها الأولى.'}</p>`+toolbar(op('مسح البيانات',act.reset,'danger')));break;
  }
  const administration=groups.filter(([, ,items])=>items.length).map(([title,icon,items])=>{
   const active=items.some(([,key])=>state.tab===key);
   const tiles=items.map(([label,key,itemIcon])=>{
    const direct=key.startsWith('center-');
    const classes=`admin-tile${key==='reset'?' admin-destructive':''}`;
    const content=`${glyph(itemIcon)}<span>${html(label)}</span>`;
    if(direct)return `<button type="button" class="${classes}" data-act="${key}">${content}</button>`;
    const select=async()=>{
     state.tab=key;
     await render();
     const detail=document.querySelector('.admin-detail');
     detail?.focus({preventScroll:true});
     detail?.scrollIntoView({block:'nearest'});
    };
    const token=op(label,select).match(/data-key="([^"]+)"/)[1];
    return `<button type="button" class="${classes}" data-act="op" data-key="${token}" aria-pressed="${state.tab===key}">${content}</button>`;
   }).join('');
   return `<details class="admin-group"${active?' open':''}>
    <summary>${glyph(icon)}<span>${html(title)}</span><svg class="admin-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
    <div class="admin-group-content"><div class="admin-grid">${tiles}</div>${active?`<div class="admin-detail" tabindex="-1">${body}</div>`:''}</div>
   </details>`;
  }).join('');
  return accountCenter(user(),card('إدارة الحساب والمعهد',administration));
 },
 async register(){
  const courses=await getCourses();
  return card('القبول والتسجيل',toolbar(op('تسجيل متدرب جديد',()=>act.studentForm(null,courses),'primary'),op('بدء اختبار تحديد المستوى',act.placement),op('سجل تحديد المستوى',act.placementDirectory),op('استيراد Excel',act.importStudents),op('تحميل قالب التسجيل',act.registrationTemplate),op('تسجيل دفعة',act.payment)));
 },
	 async courses(){
	  const [courses,access]=await Promise.all([getCourses(),isLive()?Promise.resolve({canOpen:false,canClose:false}):api('course.registration.access').catch(()=>({canOpen:false,canClose:false}))]);
	  return card('إدارة الدورات',toolbar(hasRole('manager','supervisor')&&(isLive()||access.canOpen)?[op('فتح دورة جديدة',()=>act.courseForm(),'primary')]:[],hasRole('manager')?[op('استيراد حزمة المنهج',act.importPack)]:[],staff()?[link('المناهج والدروس','lessons')]:[],link('المعمل','lab'),link('الاختبارات','exams'))+records(courses,[['name','الدورة'],['teacher_name','المعلم'],['branch','الفرع'],[c=>courseDate(c.start_date),'تاريخ البداية'],[c=>courseDate(c.end_date),'تاريخ النهاية'],['lesson_start','وقت الحصة'],[c=>`${dashboardNumber(c.enrolled)} / ${dashboardNumber(c.required_students)}`,'المسجلون / المطلوب'],[c=>c.registrationOpen===false?'مغلق':'متاح للتسجيل','حالة التسجيل']],c=>{
   const toggle=c.registrationOpen===false?access.canOpen?op('فتح التسجيل',async()=>{await api('course.update',{course:c.id,registrationOpen:true});await getCourses();await render();},'primary'):'':access.canClose?op('إغلاق التسجيل',async()=>{await api('course.update',{course:c.id,registrationOpen:false});await getCourses();await render();},'danger'):'';
   return op('كشف المتدربين',()=>act.courseRoster(c))+(staff()?op('تعيين المعلم',()=>act.assign(c))+actionGroup(op('تعديل',()=>act.courseForm(c)),hasRole('manager')?op('حذف',()=>act.remove('الدورة','course.delete',{course:c.id}),'danger'):''):'')+toggle;
  }));
 },
 async teachers(){
  const [teachers,courses]=await Promise.all([api('teachers'),getCourses()]);
  return card('المعلمون',records(list(teachers),[['name','المعلم']],teacher=>op('الدورات المعيّنة',()=>act.teacherCourses(teacher,courses))))+
   card('تعيين معلمين للدورات',records(courses,[['name','الدورة'],['teacher_name','المعلم الحالي'],['enrolled','المسجلون'],['required_students','العدد المطلوب']],c=>op('تعيين المعلم للدورة',()=>act.assign(c))));
 },
 async students(){
  const courses=await getCourses(),rows=list(await api('students',state.course?{course:state.course}:{}));
  return card('دليل المتدربين',`<div class="columns">${courseBar(courses,'فرز المتدربين حسب الدورة',true)}${filterBar()}</div>`+
   toolbar(writer()?[op('تسجيل متدرب',()=>act.studentForm(null,courses),'primary'),op('استيراد Excel',act.importStudents)]:[],op('تصدير Excel',()=>act.exportStudents(rows)))+
   records(rows,[['id','الرقم'],['name','الاسم'],['course_name','الدورة'],['average','الدرجة'],[r=>r.result==='passed'?'اجتاز':r.result==='failed'?'لم يجتز':'قيد التدريب','الحالة']],studentActions,1));
 },
 async registered(){
  const courses=await getCourses(),rows=list(await api('registered.directory',state.course?{course:state.course}:{}));
  return card('إجمالي المسجلين وبيانات الدخول',`<div class="columns">${courseBar(courses,'عرض المسجلين حسب الدورة',true)}${filterBar()}</div>`+table(rows,[['name','الاسم'],['phone','الجوال'],['guardian','ولي الأمر'],['username','اسم المستخدم'],[r=>r.recovery_until>Date.now()/1000?'مؤقتة · سارية':'كلمة خاصة','حالة كلمة المرور']],r=>op('إصدار كلمة مؤقتة',()=>act.credential(r,true))+(r.recovery_until>Date.now()/1000?op('عرض الكلمة المؤقتة',()=>act.credential(r,false)):'')+op('ملف المتدرب',()=>act.profile(r))));
 },
 async profile(){
  const data=await act.profileData(user().id);
  return act.profileMarkup(data,false);
 },
 async attendance(){
  const courses=await representative(),cid=state.course;
  if(!cid)return courseBar(courses)+emptyCourse();
  const payload={course:cid,day:state.day},r=await api('attendance.roster',payload),editable=hasRole('teacher','supervisor');
  const choices=['','حاضر','غائب','متأخر'];
  const time=(key,x)=>editable?`<input type="time" name="${key}" aria-label="${key==='arrived'?'وقت الحضور':'وقت الانصراف'}" value="${html(x[key]??'')}">`:html(value(x[key]));
  const attendanceRows=list(r);
  const markup=attendanceRows.length?`<div id="attendance-sheet">${attendanceRows.map(x=>{
   const sid=x.student??x.id;
   const stateField=editable?`<select class="attendance-state" name="state" aria-label="الحالة">${options(choices,x.state)}</select>`:html(value(x.state));
   const notes=editable?`<input name="note" aria-label="الملاحظات" value="${html(x.note??'')}">`:html(value(x.note));
   const actions=op('مراسلة',()=>act.contact(cid,sid,'attendance'))+
    (editable&&x.state?op('حذف',()=>act.remove('سجل الحضور','attendance.delete',{...payload,student:sid}),'danger'):'');
   return disclosure(x.name,recordFields([['الحالة',stateField],['وقت الحضور',time('arrived',x)],['وقت الانصراف',time('departed',x)],['ملاحظات',notes],['الاعتماد',html(status(x.stage))]])+toolbar(actions),{
    hint:x.state,attributes:`data-attendance="${html(x.state??'')}" data-student="${Number(sid)}"${state.filter&&x.state!==state.filter?' hidden':''}`
   });
  }).join('')}</div>`:'<p class="muted">لا توجد سجلات للعرض.</p>';
  const printAttendance=()=>openReport({
   title:'كشف الحضور اليومي',subtitle:[courses.find(c=>Number(c.id)===Number(cid))?.name,payload.day].filter(Boolean).join(' · '),
   columns:[['اسم المتدرب',.34],['الحالة',.18],['الحضور',.13],['الانصراف',.13],['ملاحظات',.22]],
   rows:attendanceRows.filter(x=>!state.filter||x.state===state.filter).map(x=>[x.name,x.state,x.arrived,x.departed,x.note]),approval:true
  });
  return card('كشف الحضور اليومي',`<div class="columns">${courseBar(courses)}<label class="filter attendance-date">اليوم<input id="day" type="date" value="${html(state.day)}"></label><label class="filter">حالة الحضور<select id="sheet-filter">${options([opt('','جميع الحالات'),...choices.slice(1)],state.filter)}</select></label></div><p class="muted">بداية الحصة · ${html(value(r.starts))}</p>`+
    toolbar(editable?[op('حفظ',()=>act.attendanceSave(payload),'primary'),op('إرسال للمشرف',()=>act.change('attendance.submit',payload))]:[],hasRole('supervisor')?[op('اعتماد الحضور',()=>act.change('attendance.approve',payload))]:[],op('الكشف الأسبوعي',()=>act.attendanceSummary(payload,'week')),op('كشف نهاية الدورة',()=>act.attendanceSummary(payload,'course')),op('طباعة أو حفظ PDF',printAttendance))+markup);
 },
 async grades(){
  const courses=await representative(),cid=state.course;
  if(!cid)return courseBar(courses)+emptyCourse();
  if(hasRole('student')){
   const [grades,parts]=await Promise.all([api('grades'),api('grade.parts')]);
   const mine=r=>list(r).filter(x=>Number(x.course)===cid);
   const scores=weeks.map((_,i)=>mine(grades).find(row=>Number(row.week)===i+1)?.score??null);
   const average=gradeAverage(scores);
   return card('درجاتي',courseBar(courses)+`<div class="personal-grades">${weeks.map((label,i)=>`<div><span>${label}</span><strong>${html(value(scores[i]))}</strong>${(()=>{const part=mine(parts).find(row=>Number(row.week)===i+1);return partScores(part?.mc,part?.listening);})()}</div>`).join('')}</div><div class="personal-grades results"><div><span>النسبة النهائية</span><strong>${average==null?'—':number(average)+'٪'}</strong></div><div><span>التقدير</span><strong>${gradeRating(average)}</strong></div></div>`);
  }
  const r=await api('grade.review',{course:cid}),split=(r.split_weeks??[]).map(Number);
  const administrative=hasRole('manager','supervisor');
  const editing=administrative?state.gradeEditCourse===Number(cid):hasRole('teacher');
  const setEditing=active=>{state.gradeEditCourse=active?Number(cid):null;return render();};
  const markup=!list(r).length?'<p class="muted">لا يوجد متدربون في هذه الدورة.</p>':`<div class="grade-accordion" data-grade-sheet>${list(r).map(row=>{
   const sid=row.student??row.id;
   const scores=weeks.map((_,i)=>row['week'+(i+1)]);
   const latest=gradeHeadline(scores,row.average);
   const percent=score=>score==null?'—':number(score)+'٪';
   const weekly=weeks.map((label,i)=>{
    const week=i+1,key='week'+week,stored=html(row[key]??'');
    const canEdit=editing&&(administrative||!split.includes(week));
    const display=canEdit?
     `<input aria-label="${label}" type="number" name="${key}" min="0" max="100" step="0.01" data-original="${stored}" value="${stored}">`:
     `<output class="weekly-total" data-total="${week}" data-original="${stored}" aria-label="مجموع ${label}">${html(value(row[key]))}</output>`;
    return `<div class="grade-slot"><span>${label}</span>${display}${partScores(row['mc'+week],row['listening'+week])}
     ${row['manualWeek'+week]?'<small class="grade-parts">درجة معدّلة</small>':''}</div>`;
   }).join('');
   return `<details class="admin-group grade-record" data-grade-row data-student="${Number(sid)}">
    <summary><span class="grade-name"><small>المتدرب</small>${html(row.name)}</span>
     <span class="grade-latest" data-latest data-tone="${latest.tone}">
      <span data-latest-period>${latest.period}</span><bdi data-latest-score>${percent(latest.score)}</bdi><span data-latest-rating ${latest.score==null?'hidden':''}>${latest.rating}</span>
     </span>
     <svg class="admin-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </summary>
    <div class="grade-expanded"><div class="grade-week-list">${weekly}</div>
     <div class="grade-final"><span>النسبة النهائية <output data-average>${percent(row.average)}</output></span>
      <span>التقدير <output data-rating>${gradeRating(row.average)}</output></span></div>
     <div class="grade-expanded-actions">${toolbar(op('ملف الطالب',()=>act.profile({id:sid,course:cid})),op('مراسلة',()=>act.contact(cid,sid,'grades')))}</div>
    </div>
   </details>`;
  }).join('')}</div>`;
  const printGrades=()=>openReport({
   title:'كشف الدرجات النهائية',subtitle:[courses.find(c=>Number(c.id)===Number(cid))?.name,'حالة الكشف: '+status(r.stage)].filter(Boolean).join(' · '),
   columns:[['اسم المتدرب',.72],['الدرجة النهائية',.28]],
   rows:list(r).map(row=>[row.name,row.average==null?'—':number(row.average)+'٪']),approval:true
  });
  const label={teacher:'إرسال للمشرف',supervisor:'رفع للمدير',manager:'اعتماد الدرجات'}[user().role];
  const editControls=editing?[op('حفظ الدرجات',()=>act.gradeSave(cid),'primary'),
   administrative?op('إلغاء التعديل',()=>setEditing(false)):null].filter(Boolean):
   [op('تعديل الدرجات',()=>setEditing(true),'primary')];
  const exports=[['name','الاسم'],...weeks.map((label,i)=>['week'+(i+1),label]),
   ['average','النسبة النهائية'],[row=>gradeRating(row.average),'التقدير']];
  return card('كشف الدرجات',courseBar(courses)+`<p class="muted">حالة الكشف · ${html(status(r.stage))}</p>`+
   toolbar(editControls,...(!editing||!administrative?[op(label,()=>act.change('grade.forward',{course:cid})),
    op('طباعة أو حفظ PDF',printGrades),op('تصدير كشف الدرجات',()=>act.exportTable('كشف الدرجات.xlsx',list(r),exports))]:[]))+markup);

 },
 async lessons(){const courses=await representative(),cid=state.course;
  if(!cid)return courseBar(courses)+emptyCourse();
  const manager=hasRole('manager');
  const [materials,book,curriculum]=await Promise.all([api('lessons',{course:cid}),bookStatus(cid),
   isLive()?null:api('curriculum.status',{course:cid})]);
  const rows=list(materials).filter(x=>x.kind!=='listening');
  const units=[...new Set(rows.map(r=>r.unit))];
  const edits=manager||isLive()?toolbar(op('إضافة درس',()=>act.lessonForm(null,'theory'),'primary'),
   op('استيراد ملف',()=>act.importMaterial('office')),manager?[op('استيراد حزمة المنهج',act.importPack)]:[]):'';
  let curriculumCell='';
  if(curriculum){
   const stage=curriculum.stage;
   const action=manager?(stage==='draft'
    ?curriculum.hasMaterials&&op('اعتماد المنهج وإرساله للمشرف',()=>moveCurriculum(cid,'approve'),'primary')
    :op('سحب المنهج من الجميع',()=>moveCurriculum(cid,'withdraw'),'danger')):
    stage==='supervisor'?op('إرسال المنهج للمعلم والطلاب',()=>moveCurriculum(cid,'send'),'primary'):
     stage==='learners'?op('سحب المنهج من المعلم والطلاب',()=>moveCurriculum(cid,'recall'),'danger'):'';
   curriculumCell=curriculumTile('shield','حالة المنهج',curriculumLabels[stage]??status(stage),action);
  }
  const overview=curriculumOverview(curriculumCell,book);
  const bookUnits=book.visible?unitCards('unit','فتح',true):'';
  return card('المناهج والدروس',courseBar(courses)+edits)+overview+bookUnits+
   units.map(unit=>disclosure('الوحدة '+unit,lessonList(rows.filter(r=>r.unit===unit),manager||isLive()))).join('');
 },
	 async received(){
	  const courses=await representative(),cid=state.course;
	  const header=card('الدروس المستلمة',courseBar(courses));
	  if(!cid)return header;
	  const [lessons,book,curriculum]=await Promise.all([api('lessons',{course:cid}),bookStatus(cid),
	   isLive()?null:api('curriculum.status',{course:cid})]);
	  const records=list(lessons);
	  const units=[...new Set(records.map(row=>row.unit))];
	  const curriculumCell=curriculum?curriculumTile('shield','حالة المنهج',curriculumLabels[curriculum.stage]??status(curriculum.stage)):'';
	  const overview=curriculumOverview(curriculumCell,book);
	  return header+overview+(book.visible?unitCards('unit','فتح',true):'')+
	   units.map(unit=>disclosure('الوحدة '+unit,lessonList(records.filter(row=>row.unit===unit),false))).join('')+
	   (!overview&&!units.length?card('','<p class="muted">لا توجد وحدات مرسلة لهذه الدورة.</p>'):'');
	 },
 async homework(){
  const courses=await representative(),cid=state.course;
  if(!cid)return courseBar(courses)+emptyCourse();
  const rows=list(await api('homework.list',{course:cid}));
  return card('واجبات الدورة',courseBar(courses)+toolbar(hasRole('teacher')?[op('إضافة واجب',act.homeworkForm,'primary')]:[])+`<div class="row-list">${rows.map(r=>`<article class="row-item"><h3>${html(r.title)}</h3><p>${html(r.body)}</p>${hasRole('teacher')?op('حذف',()=>act.remove('الواجب','homework.delete',{id:r.id,course:cid}),'danger'):''}</article>`).join('')||'<p class="muted">لا توجد واجبات منشورة لهذه الدورة.</p>'}</div>`);
 },
 async lab(){
  const courses=await representative(),cid=state.course;
  if(!cid)return courseBar(courses)+emptyCourse();
  const [practices,sessions,book]=await Promise.all([api('lab.practice'),api('lab'),bookStatus(cid)]);
  const lessonRows=list(practices).filter(x=>Number(x.course)===cid),sessionRows=list(sessions).filter(x=>Number(x.course)===cid);
  return card('معمل الاستماع',courseBar(courses)+toolbar(op('محادثة فورية',()=>act.claude(cid),'primary'),
   hasRole('manager')||isLive()&&!hasRole('student')?op('استيراد فيديو أو صوت أو PDF',()=>act.importMaterial('listening')):'',
   hasRole('student')?'':op('فتح جلسة',()=>act.labForm(lessonRows))))+
   (book.visible?unitCards('lab','فتح الاستماع'):'')+
   simple('جلسات المعمل',sessionRows,[['title','الجلسة'],[x=>nearDate(x.closes),'إغلاق الدخول']],r=>hasRole('student')?op('دخول الجلسة',()=>act.labSession(r)):op('عرض الجلسة',()=>act.labSession(r)))+
   card('ملفات الحصص',lessonList(lessonRows,hasRole('manager')||isLive()&&!hasRole('student')));
 },
 async exams(){
  const courses=await representative(),cid=state.course;
  if(!cid)return courseBar(courses)+emptyCourse();
  const exams=await api('exams',{course:cid});
  const rows=list(exams).filter(x=>Number(x.course)===cid);
  const filter=state.examFilter||'all';
  const visible=rows.filter(x=>filter==='all'||x.status===filter);
  return card(hasRole('student')?'اختباراتي':'إدارة الاختبارات',courseBar(courses)+
   toolbar(examAdmin()?[op('إنشاء اختبار نظري',()=>act.examForm(),'primary'),op('استيراد أسئلة Excel',act.importExam),op('اختبار استماع عملي',()=>act.examForm(null,'listening')),op('نموذج استماع مؤقّت',act.timedImport)]:[])+
   toolbar([['all','الكل'],['published','مفتوحة'],['draft','مسودات'],['closed','مغلقة']].filter(([k])=>k!=='draft'||examAdmin()).map(([k,label])=>op(label,()=>{state.examFilter=k;return render();},filter===k?'current':'')))+
   records(visible,[['title','اسم الاختبار'],[x=>x.kind==='listening'?'عملي · استماع':'نظري','النوع'],[x=>x.final?'الفاينل':x.week,'الأسبوع'],['question_count','الأسئلة'],[x=>x.completed?'مكتمل':x.status==='published'?'مفتوح':status(x.status),'الحالة']],r=>
    hasRole('student')?op(r.completed?'عرض الدرجة':'بدء أو متابعة الاختبار',()=>act.takeExam(r),'primary'):
    actionGroup(op('عرض التفاصيل',()=>act.examDetails(r)),examAdmin()
     ?op(r.status==='published'?'إغلاق الاختبار':'فتح الاختبار',async()=>{
       await api('exam.status',{exam:r.id,status:r.status==='published'?'closed':'published'});await render();
      },'primary'):'')
   ));

 },
 async certificates(){
  const rows=list(await api('certificates.list'));
  return card('الشهادات الصادرة',toolbar(staff()?[op('إصدار شهادات المؤهلين',act.certIssue,'primary')]:[])+records(rows,[['name','المتدرب'],['course_name','الدورة'],['public_number','رقم الشهادة'],['score','النتيجة']],r=>op('عرض الشهادة',()=>act.certificate(r))+(staff()?op('حذف',()=>act.remove('الشهادة','certificate.delete',{id:r.id}),'danger'):'')));
 },
 async reports(){
	const actions=toolbar(op('حفظ نسخة احتياطية',act.backup),link('الرسائل والإعلانات','messages'),link('كشف بأسماء المتدربين','registered'),op('تصدير الأسماء Excel',async()=>act.exportStudents(list(await api('export')))),link('كشف نتائج الدورات','grades'),link('كشف الحضور والانصراف','attendance'));
	return card('كشوف المتدربين والتقارير',`<div class="reports-actions" role="region" aria-label="أزرار التقارير، قابلة للتمرير أفقيًا" tabindex="0">${actions}</div>`);
 },
 async finance(){
  const r=await api('finance.records');
  const {totals,undated,year,years,breakdown}=financeSummary(r,state.financeYear);
  const metrics=financeMetrics(totals);
  const yearSelect=`<label class="filter finance-year">السنة الميلادية<select id="finance-year">${options(years,year)}</select></label>`;
  const selectedMonth=String(state.financeMonth??'');
  const monthOptions=[opt('','جميع الأشهر'),...breakdown.map((month,index)=>opt(String(index+1).padStart(2,'0'),month.label))];
  const monthSelect=`<label class="filter finance-month">الشهر<select id="finance-month">${options(monthOptions,selectedMonth)}</select></label>`;
  const periodFilters=`<div class="finance-summary-filters">${yearSelect}${monthSelect}</div>`;
  const visibleBreakdown=selectedMonth?breakdown.filter((_,index)=>String(index+1).padStart(2,'0')===selectedMonth):breakdown;
  const monthRows=visibleBreakdown.map(month=>`<tr><th scope="row">${month.label}</th><td>${money(month.income)}</td><td>${money(month.expenses)}</td><td class="net${net(month)<0?' danger':''}">${money(net(month))}</td></tr>`).join('');
  const undatedRow=!selectedMonth&&(undated.income||undated.expenses)?`<tr><th scope="row">بلا تاريخ</th><td>${money(undated.income)}</td><td>${money(undated.expenses)}</td><td class="net">${money(net(undated))}</td></tr>`:'';
  const months=`<table class="finance-months"><thead><tr><th>الشهر</th><th>الإيرادات</th><th>المصاريف</th><th>الصافي</th></tr></thead><tbody>${monthRows}${undatedRow}</tbody></table>`;
  return card('الملخص المالي',metrics+toolbar(op('تسجيل دفعة',act.payment,'primary'),op('إضافة مصروف',()=>act.expenseForm()),op('طباعة أو حفظ PDF',()=>openReport({title:'الملخص المالي',subtitle:'السنة الميلادية '+year,columns:[['الشهر',.34],['الإيرادات',.22],['المصاريف',.22],['الصافي',.22]],rows:[...visibleBreakdown,...(undatedRow?[{label:'بلا تاريخ',...undated}]:[])].map(month=>[month.label,money(month.income),money(month.expenses),money(net(month))])}))))+
   card('الملخص حسب الشهر (ر.س)',periodFilters+months)+card('السجل المالي',ledger(r,years,money));
 },
 async messages(inControl=false){
  const rows=list(await api('announcements'));
  return card('الرسائل والإعلانات',toolbar(staff()?[op('نشر إعلان',act.announcement,'primary'),op('تغيير صورة الإعلان',act.banner)]:[],...(!inControl?[op('مراسلة متدرب',act.messageStudent)]:[]))+table(rows,[['ar','الإعلان بالعربية'],['en','English'],[x=>({public:'الزوار وأصحاب الحسابات',all:'أصحاب الحسابات',current:'الحاليون',former:'السابقون'})[x.audience]??x.audience,'المستلمون']]));
 },
 };
}
