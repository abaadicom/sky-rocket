import {glyph} from './account-center.js';
import {noticeCategories} from './center-data.js';
import {html, message, setCleanup, show} from './ui.js';
import {language} from './i18n.js?v=dashboard-25';

const dialog=document.querySelector('#modal');

function notificationDate(created){
 if(!Number.isFinite(created)||created<=0)return '';
 const date=new Date(created*1000);
 if(!Number.isFinite(date.getTime()))return '';
 const label=new Intl.DateTimeFormat(language==='en'?'en-GB':'ar-SA-u-ca-gregory',{
  dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Riyadh'
 }).format(date);
 return `<time datetime="${date.toISOString()}">${html(label)}</time>`;
}

function notificationCard(row){
 const category=Object.hasOwn(noticeCategories,row.category)?row.category:'general';
 const unread=!row.seen;
 return `<article class="notification-card${unread?' is-unread':''}" data-category="${category}">
 <span class="notification-icon">${glyph('bell')}</span>
 <div class="notification-copy">
 <div class="notification-meta"><span class="notification-category">${noticeCategories[category]}</span>${notificationDate(row.created)}</div>
 <h3 dir="auto" translate="no">${html(row.title)}</h3>
 <p dir="auto" translate="no">${html(row.body)}</p>
 ${unread?`<button type="button" class="notification-read" data-notice-id="${html(row.id)}">تعليم كمقروء</button>`:''}
 </div></article>`;
}

export function openNotificationCenter(request,action,onRead){
 const host=show('مركز التنبيهات',`<div class="notification-filters" role="group" aria-label="تصنيف التنبيهات">
 <button type="button" data-filter="all" aria-pressed="true">الكل</button>
 <button type="button" data-filter="unread" aria-pressed="false">غير المقروءة</button></div>
 <p class="notification-status" role="status"></p><div class="notification-list" aria-busy="true"></div>`,{bottomTab:'notices'});
 dialog.classList.add('notification-center-dialog');
 const filters=host.querySelector('.notification-filters'), list=host.querySelector('.notification-list'), status=host.querySelector('.notification-status');
 let filter='all',revision=0;
 async function load(){
  const version=++revision;
  list.setAttribute('aria-busy','true');
  status.textContent='';
  try{
   const {rows=[]}=await request(action,{unread_only:filter==='unread'});
   if(!list.isConnected||version!==revision)return;
   list.innerHTML=rows.length?rows.map(notificationCard).join(''):
    `<p class="notification-empty">${glyph('bell')}<span>${filter==='unread'?'لا توجد تنبيهات غير مقروءة':'لا توجد تنبيهات'}</span></p>`;
  }catch(error){if(list.isConnected&&version===revision){list.replaceChildren();status.textContent=message(error);}}
  finally{if(version===revision)list.removeAttribute('aria-busy');}
 }
 filters.addEventListener('click',event=>{
  const button=event.target.closest('button[data-filter]');
  if(!button||button.dataset.filter===filter)return;
  filter=button.dataset.filter;
  for(const item of filters.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===button));
  list.replaceChildren();
  void load();
 });
 list.addEventListener('click',async event=>{
  const button=event.target.closest('button[data-notice-id]');
  if(!button)return;
  button.disabled=true;
  try{
   await request(action+'.read',{id:Number(button.dataset.noticeId)});
   if(list.isConnected){
    if(document.activeElement===button)filters.querySelector('[aria-pressed=true]').focus();
    await load();
   }
   void onRead();
  }catch(error){if(list.isConnected){status.textContent=message(error);button.disabled=false;}}
 });
 setCleanup(()=>{dialog.classList.remove('notification-center-dialog');});
 void load();
}

export function showUrgentNotification(row,openCenter){
 const host=show('تنبيه عاجل',`<article class="urgent-notification">
 <span class="urgent-icon">${glyph('bell')}</span>
 <h3 dir="auto" translate="no">${html(row.title)}</h3>
 <p dir="auto" translate="no">${html(row.body)}</p>
 <button type="button" class="action primary">عرض مركز التنبيهات</button>
 </article>`,{bottomTab:'notices'});
 dialog.classList.add('urgent-notification-dialog');
 setCleanup(()=>dialog.classList.remove('urgent-notification-dialog'));
 host.querySelector('.urgent-notification button').addEventListener('click',openCenter);
}
