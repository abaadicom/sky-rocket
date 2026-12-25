import {formDialog,html,input} from './ui.js';

// Use the reception number in international format and the institute's official profile links.
let contacts = {};
export function setContactConfig(value) { contacts = value ?? {}; }
const message = 'السلام عليكم، عندي استفسار لمعهد سكاي روكيت.';

const channels = [
 ['whatsapp','واتساب','#21ce61','<path d="M12 3.4a8.6 8.6 0 0 0-7.4 13l-1.1 4.1 4.2-1.1a8.6 8.6 0 1 0 4.3-16Z"/><path d="M8.6 7.5c-.6 0-1.3.8-1.3 2.1 0 1.6 1.4 3.5 2.5 4.5 1.5 1.4 3.6 2.4 4.8 2.3 1 0 2-.8 2.1-1.6.1-.3 0-.5-.3-.6l-2-.9c-.3-.1-.5-.1-.7.2l-.8 1c-.2.2-.6 0-1-.3-1.2-.7-2.1-1.6-2.7-2.8-.2-.3-.2-.4 0-.6l.6-.7c.2-.3.2-.5.1-.8l-.8-1.6c-.1-.2-.2-.2-.5-.2Z" fill="currentColor" stroke="none"/>'],
 ['snapchat','سناب شات','#ae8005','<path d="M12 4c-3 0-4 2-4 5v2l-2-.5c-1 0-1 1 0 1.5l2 1c-.5 2-2 3-4 3.5l3 1 .5 1.5c2-.5 3 1 4.5 1s2.5-1.5 4.5-1l.5-1.5 3-1c-2-.5-3.5-1.5-4-3.5l2-1c1-.5 1-1.5 0-1.5L16 11V9c0-3-1-5-4-5Z"/>'],
 ['telegram','تيليجرام','#1881ac','<path d="m3 11 17-7-4 16-5-5-3 2 1-5 8-5-10 6-4-2Z" fill="currentColor" stroke="none"/>'],
 ['instagram','إنستغرام','#a33077','<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.5"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/>'],
 ['x','منصة X','#111318','<path d="M4 4h3l13 16h-3L4 4Zm16 0L4 20"/>'],
 ['tiktok','تيك توك','#24334c','<path d="M13 4h3c0 2 2 4 4 4v3a7 7 0 0 1-4-1v6a5 5 0 1 1-5-5v3a2 2 0 1 0 2 2V4Z" fill="currentColor" stroke="none"/>']
];

const intl = value => String(value??'').replace(/[\s+()-]/g,'');
const validPhone = value => /^[1-9]\d{7,14}$/.test(value);
const validEmail = value => /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(value??'');
const whatsappLink = text => {
 const number=intl(contacts.whatsapp||contacts.phone);
 return validPhone(number)?'https://wa.me/'+number+'?text='+encodeURIComponent(text):'';
};
export function linkFor(key){
 if(key==='whatsapp')return whatsappLink(message);
 if(key==='phone')return validPhone(intl(contacts.phone))?'tel:+'+intl(contacts.phone):'';
 if(key==='email')return validEmail(contacts.email)?'mailto:'+contacts.email:'';
 return /^https:\/\//i.test(contacts[key])?contacts[key]:'';
}
function channelControl([key,label,color,path],floating=false){
 const url = linkFor(key);
 const name = floating ? 'واتساب الاستقبال' : label;
 const icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${path}</svg>`;
 const attrs = `class="${floating?'reception-float':'social-icon'}" style="--channel-color:${color}" aria-label="${name}" title="${name}"`;
 return url ? `<a ${attrs} href="${html(url)}" target="_blank" rel="noopener noreferrer">${icon}</a>` :
  `<button type="button" ${attrs} data-act="contact" data-channel="${key}">${icon}</button>`;
}
export const receptionControl = () => channelControl(channels[0],true);
export const socialControls = () => channels.map(channel=>channelControl(channel)).join('');
export const channelLabel = key => channels.find(channel=>channel[0]===key)?.[1]??'التواصل';


export function courseRequest(){
 formDialog('اطلب دورة',[
  input('course','ما الدورة التي تبحث عنها؟','text'),
  input('channel','طريقة الإرسال','select',[['whatsapp','واتساب'],['email','البريد الإلكتروني']])
 ],{},data=>{
  const course=data.course.trim();
  if(!course||course.length>140)throw Error('اكتب اسم الدورة في ١٤٠ حرفًا أو أقل.');
  const text='السلام عليكم، أود الاستفسار عن دورة: '+course;
  const url=data.channel==='whatsapp'?whatsappLink(text):
   validEmail(contacts.email)?'mailto:'+contacts.email+'?subject='+encodeURIComponent('طلب دورة | سكاي روكيت')+'&body='+encodeURIComponent(text):'';
  if(!url)throw Error(data.channel==='whatsapp'?'سيُتاح الإرسال بعد ربط رقم واتساب الاستقبال.':'سيُتاح الإرسال بعد ربط بريد الاستقبال.');
  if(data.channel==='whatsapp')window.open(url,'_blank','noopener,noreferrer');
  else window.location.href=url;
 },{submit:'إرسال',above:'<p class="muted">تُفتح رسالة جاهزة في واتساب أو البريد لمراجعتها وإرسالها.</p>'});
}
