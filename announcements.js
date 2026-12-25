import {html} from './ui.js';

const readable=rows=>rows.filter(row=>row.ar?.trim()||row.en?.trim());
const headline=row=>{
 const ar=row.ar?.trim(),en=row.en?.trim();
 return ar&&en?`<span dir="auto" data-ui-english="${html(en)}">${html(ar)}</span>`:
  `<span dir="auto" ${ar==='مرحبًا بك في سكاي روكيت. استكشف المسارات التدريبية.'?'':'translate="no"'}>${html(ar||en)}</span>`;
};

export function announcementStrip(rows){
 const headlines=readable(rows).map(row=>headline(row)).join('');
 return headlines ?
  `<section class="announcement-strip" aria-label="آخر الإعلانات"><button type="button" class="announcement-open" data-act="announcements" aria-label="عرض آخر الإعلانات"><strong class="announcement-badge"><i></i> آخر الإعلانات</strong><span class="announcement-window" aria-hidden="true"><span class="announcement-track"><span>${headlines}</span><span>${headlines}</span></span></span></button><button type="button" class="announcement-pause" data-act="ticker-pause" aria-label="إيقاف حركة الإعلانات" aria-pressed="false">Ⅱ</button></section>` :
  '<section class="announcement-strip"><button type="button" class="announcement-open" data-act="announcements"><strong class="announcement-badge">آخر الإعلانات</strong><span>لا توجد إعلانات حاليًا</span></button></section>';
}

export function announcementDetails(rows){
 const visible=readable(rows);
 return visible.length?`<ul class="announcement-list">${visible.map(row=>`<li><p>${headline(row)}</p></li>`).join('')}</ul>`:'<p>لا توجد إعلانات حاليًا.</p>';
}
