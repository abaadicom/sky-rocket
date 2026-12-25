import {html,number,show} from './ui.js';

export function showScorePanel({caption,title,percent,earned,total,detail,saved=false,actions=''}) {
 const heading=html(caption);
 const displayPercent=number(Math.round(percent*100)/100);
 const host=show(caption,`<section class="exam-score" aria-label="${heading}" tabindex="-1">
  <div class="exam-score-brand">
   <img class="sky-brand-ar" src="assets/skyrocket-brand.svg" alt="سكاي روكيت" lang="ar" translate="no">
   <img class="sky-brand-en" src="assets/skyrocket-brand-en.svg" alt="Skyrocket Training Institute" lang="en">
  </div>
  <p class="exam-score-status"><span aria-hidden="true">✓</span> اكتمل الاختبار</p>
  <h3 dir="auto">${html(title)}</h3>
  <div class="exam-score-medal">
   <span class="exam-score-label">الدرجة النهائية</span>
   <strong dir="ltr">${displayPercent}٪</strong>
  </div>
  <div class="exam-score-breakdown"><span>${html(detail)}</span><b dir="ltr">${number(earned)} / ${number(total)}</b></div>
  ${saved?'<p class="exam-score-saved">تم تسجيل الدرجة في كشف الدرجات</p>':''}
 </section>${actions?`<div class="exam-score-actions actionbar">${actions}</div>`:''}`);
 host.querySelector('.exam-score').focus();
 return host;
}
