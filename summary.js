export const weeks=['أسبوع أول','أسبوع ثاني','أسبوع ثالث','الفاينل'];
export function gradeRating(score){
 if(score==null)return '—';
 if(score>=90)return 'ممتاز';
 if(score>=80)return 'جيد جدًا';
 if(score>=70)return 'جيد';
 if(score>=60)return 'مقبول';
 return 'لم يجتز';
}
function gradeTotal(scores){
 return scores.length===4&&scores.every(score=>score!=null)?Math.round(scores.reduce((sum,score)=>sum+Number(score),0)*100)/100:null;
}
export function gradeAverage(scores){
 const total=gradeTotal(scores);
 return total==null?null:Math.round(total*25)/100;
}
const gradeTones={'ممتاز':'excellent','جيد جدًا':'very-good','جيد':'good','مقبول':'pass','لم يجتز':'fail'};
export function gradeHeadline(scores,average){
 const labels=['الأسبوع الأول','الأسبوع الثاني','الأسبوع الثالث','الفاينل'];
 const latest=scores.findLastIndex(score=>score!=null&&score!==''&&Number.isFinite(Number(score)));
 const final=average!=null&&average!==''&&Number.isFinite(Number(average));
 const score=final?Number(average):latest<0?null:Number(scores[latest]);
 const period=final?'النسبة النهائية':labels[latest]??'لا توجد درجة';
 const rating=gradeRating(score);
 return {score,period,rating,tone:gradeTones[rating]??'pending'};
}
const dateFormat=new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{timeZone:'Asia/Riyadh',year:'numeric',month:'numeric',day:'numeric'});
const bucketFormat=new Intl.DateTimeFormat('en-CA-u-ca-gregory',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit'});
const monthFormat=new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{timeZone:'UTC',month:'long'});
export const financeDate=stamp=>stamp?dateFormat.format(new Date(Number(stamp)*1000)):'—';
const monthKey=date=>{
 const parts=bucketFormat.formatToParts(date);
 return [parts.find(p=>p.type==='year').value,parts.find(p=>p.type==='month').value].join('-');
};
export function financeMonth(stamp){
 const date=new Date(Number(stamp)*1000);
 return stamp&&Number.isFinite(+date)?monthKey(date):null;
}
export function financeSummary({payments,expenses},selectedYear,now=new Date()){
 const totals={income:0,expenses:0},undated={income:0,expenses:0},buckets=new Map();
		const currentYear=String(Math.max(2026,Number(monthKey(now).slice(0,4))));
		const lastYear=Number(currentYear)+5;
		const years=new Set(Array.from({length:lastYear-2026+1},(_,index)=>String(2026+index)));
 for(const [kind,rows] of [['income',payments],['expenses',expenses]]){
  for(const row of rows){
   const amount=Math.round(Number(row.amount)*100);
   totals[kind]+=amount;
   const key=financeMonth(row.created);
   if(!key){undated[kind]+=amount;continue;}
	  if(Number(key.slice(0,4))>=2026)years.add(key.slice(0,4));
   if(!buckets.has(key))buckets.set(key,{income:0,expenses:0});
   buckets.get(key)[kind]+=amount;
  }
 }
	 const year=years.has(String(selectedYear))?String(selectedYear):currentYear;
 const breakdown=Array.from({length:12},(_,i)=>{
  const key=year+'-'+String(i+1).padStart(2,'0');
  return {label:monthFormat.format(new Date(Date.UTC(Number(year),i,1))),...buckets.get(key)};
 });
 return {totals,undated,year,years:[...years].sort().reverse(),breakdown};
}
