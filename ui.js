import {examLocked} from './exam-shell.js';
export const $=(selector,base=document)=>base.querySelector(selector);
export const html=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const value=x=>x===null||x===undefined||x===''?'—':String(x);
export const list=r=>r?.rows??[];
export const number=x=>new Intl.NumberFormat('ar-SA',{maximumFractionDigits:2}).format(Number(x||0));
export const id=c=>Number(c?.id??0);
export const opt=(value,label)=>[value,label??value];
export const courseOpts=courses=>courses.map(c=>opt(c.id,c.name));
export const card=(caption,body)=>`<section class="card work-card">${caption?`<h2>${html(caption)}</h2>`:''}${body}</section>`;
export const actionGroup=(...items)=>`<span class="action-group">${items.join('')}</span>`;
export const toolbar=(...items)=>`<div class="actionbar">${items.flat().join('')}</div>`;
let toastTimer;
export function notice(message){
 const b=$('#toast');b.hidden=false;b.textContent=String(message||'تم الحفظ');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{b.hidden=true;},4300);
}
export const message=e=>e instanceof Error?e.message:String(e);
export const error=e=>notice(message(e));
export function button(name,opts={}){const {act,nav,cls='',key='',type='button'}=opts;return `<button type="${type}" class="action ${cls}" ${act?`data-act="${html(act)}"`:''} ${nav?`data-nav="${html(nav)}"`:''} ${key?`data-key="${html(key)}"`:''}>${html(name)}</button>`;}
export const input=(name,label,type='text',options=null,config={})=>({name,label,type,options,...config});
export function options(values,selected){return values.map(x=>Array.isArray(x)?x:[x,x]).map(([v,label])=>`<option value="${html(v)}"${String(v)===String(selected??'')?' selected':''}>${html(label)}</option>`).join('');}
export function fields(specs,initial={}){
 return specs.map(s=>{
  const current=initial[s.name]??s.default??'';
  if(s.type==='check')return `<label class="check-line"><input name="${s.name}" type="checkbox"${current?' checked':''}${s.required?' required':''}>${html(s.label)}</label>`;
  const arg=`name="${s.name}"${s.required===false?'':' required'}`;
  let field;
  if(s.type==='select')field=`<select ${arg}>${options(s.options,current)}</select>`;
  else if(s.type==='textarea')field=`<textarea ${arg}>${html(current)}</textarea>`;
  else if(s.type==='file')field=`<input ${arg} type="file"${s.accept?` accept="${html(s.accept)}"`:''}>`;
  else field=`<input ${arg} type="${s.type}" value="${s.type==='password'?'':html(current)}"${s.min!=null?` min="${s.min}"`:''}${s.max!=null?` max="${s.max}"`:''}${s.step?` step="${s.step}"`:''}${s.type==='password'?' autocomplete="off"':''}>`;
  return `<label>${html(s.label)}${field}</label>`;
 }).join('');
}
export const cell=(label,contents,classes='')=>`<td role="cell" class="${classes}" data-label="${html(label)}"><span class="mobile-label" aria-hidden="true">${html(label)}</span><div class="cell-value">${contents}</div></td>`;
export function table(entries,columns,actions=null){
 if(!entries.length)return '<p class="muted">لا توجد سجلات للعرض.</p>';
 return `<div class="grid"><table class="record-table" role="table"><thead role="rowgroup"><tr role="row">${columns.map(([_,label])=>`<th scope="col">${html(label)}</th>`).join('')}${actions?'<th scope="col" class="actions-heading">الإجراءات</th>':''}</tr></thead><tbody role="rowgroup">${entries.map(row=>`<tr role="row" data-search="${html(Object.values(row).filter(v=>typeof v==='string').join(' ').toLowerCase())}">${columns.map(([key,label],index)=>cell(label,html(value(typeof key==='function'?key(row):row[key])),index===0?'record-title':'')).join('')}${actions?cell('الإجراءات',`<div class="sheet-action">${actions(row)}</div>`,'record-actions'):''}</tr>`).join('')}</tbody></table></div>`;
}
const modal=$('#modal'),title=$('#modal-title'),body=$('#modal-body');
let cleanup=null,focusBack=null,returnDialog=null;
export function setDialogReturn(render){returnDialog=render;}
function backToDialog(){
 if(!returnDialog||examLocked())return false;
 const render=returnDialog;returnDialog=null;render();return true;
}
modal.querySelector('form[method=dialog]').addEventListener('submit',event=>{
 if(backToDialog())event.preventDefault();
});
modal.addEventListener('cancel',event=>{
 if(backToDialog())event.preventDefault();
});
modal.addEventListener('close',()=>{if(modal.open)return;returnDialog=null;cleanup?.();cleanup=null;for(const media of body.querySelectorAll('audio,video'))media.pause();body.replaceChildren();if(focusBack?.getClientRects().length)focusBack.focus();});
export function show(caption,markup,{bottomTab}={}){
 cleanup?.();cleanup=null;for(const media of body.querySelectorAll('audio,video'))media.pause();
 delete body.dataset.curriculumCourse;
 title.textContent=caption;body.innerHTML=markup;
 if(bottomTab)modal.dataset.bottomTab=bottomTab;else delete modal.dataset.bottomTab;
 if(!modal.open){focusBack=document.activeElement;modal.showModal();}
 modal.dispatchEvent(new Event('skyrocket:dialog-tab'));return body;
}
export function setCleanup(fn){cleanup=fn;}
export function close(){if(!examLocked())modal.close();}
export function formDialog(caption,specs,initial,save,{submit='حفظ',above='',after=null}={}){
 const host=show(caption,`${above}<form class="fields">${fields(specs,initial)}<span class="feedback danger" role="status"></span><div class="actionbar">${button(submit,{type:'submit',cls:'primary'})}</div></form>`);
 const form=$('form',host),feedback=$('.feedback',form);
 form.addEventListener('submit',async e=>{
  e.preventDefault();const submitButton=$('[type=submit]',form);submitButton.disabled=true;feedback.textContent='';
  try{const data=Object.fromEntries(new FormData(form));const result=await save(data,form);if(result!==false){close();if(after)await after(result);}}catch(e){feedback.textContent=message(e);}
  finally{submitButton.disabled=false;}
 });return form;
}
export function confirmAction(caption,question,func){formDialog(caption,[],{},func,{above:`<p>${html(question)}</p>`,submit:'تأكيد'});}
export function saveFile(name,data,type='application/octet-stream'){
 const blob=data instanceof Blob?data:new Blob([data],{type});
 if(globalThis.Capacitor?.isNativePlatform?.()&&typeof navigator.share==='function'){
  try{
   const file=new File([blob],name,{type:blob.type||type});
   if(navigator.canShare?.({files:[file]})){
    navigator.share({files:[file],title:name}).catch(err=>{if(err?.name!=='AbortError')notice('تعذّرت مشاركة الملف.');});
    return;
   }
  }catch{}
 }
 const url=URL.createObjectURL(blob);
 const link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
export const decode=data=>Uint8Array.from(atob(data),c=>c.charCodeAt(0));
export function encode(blob){return new Promise((ok,fail)=>{const reader=new FileReader();reader.onerror=()=>fail(Error('تعذّرت قراءة الملف.'));reader.onload=()=>ok(String(reader.result).split(',')[1]);reader.readAsDataURL(blob);});}
export async function fileValues(file,limit=15){
 if(!(file instanceof File)||!file.size)throw Error('اختر ملفًا أولًا.');
 if(file.size>limit*1024*1024)throw Error(`الحد الأقصى ${limit} ميغابايت.`);
 return {name:file.name,mime:file.type||'application/octet-stream',data:await encode(file)};
}
export function arabicDigits(input){return String(input??'').replace(/[٠-٩۰-۹]/g,x=>String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(x)%10));}
