import {englishLabels} from './english-ui.js?v=dashboard-25';

const storageKey='skyrocket-language';
const labels=new Map();
const key=text=>text.normalize('NFC').replace(/[\u064B-\u065F\u0670]/g,'').replace(/ـ/g,'').replace(/\s+/g,' ').trim();
for(const line of englishLabels.trim().split('\n')){
 const split=line.indexOf('|');
 if(split!==-1)labels.set(key(line.slice(0,split).trim()),line.slice(split+1).trim());
}

export let language='ar';
try{if(localStorage.getItem(storageKey)==='en')language='en';}catch{}

const digits=text=>text.replace(/[٠-٩۰-۹]/g,digit=>String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)%10))
 .replace(/٪/g,'%').replace(/٫/g,'.').replace(/٬/g,',');
const quantities=new Map([
 ['الوحدة','Unit'],['الأسبوع','Week'],['السؤال','Question'],['الخيار','Option'],['مجموع','Total for']
]);
function english(source){
 const input=source.trim();
 const direct=labels.get(key(input));
 if(direct)return source.replace(input,()=>direct);
 const ending=input.match(/[.!…]+$/)?.[0]??'';
 const base=ending?input.slice(0,-ending.length):input;
 const match=labels.get(key(base));
 if(match)return source.replace(input,()=>match+ending);
 if(/^[\d٠-٩۰-۹٠-٩٪٫٬\s./:%–—-]+$/.test(source))return digits(source);
 if(!/[ء-ي]/.test(base))return source;
 const standardized=digits(base);
 const pieces=standardized.split(/(\s+[·|]\s+)/);
 if(pieces.length>1)return source.replace(input,()=>pieces.map(p=>p.trim()==='·'||p.trim()==='|'?p:english(p)).join('')+ending);
 const of=standardized.match(/^(\d+(?:[–-]\d+)?) من (\d+)$/);
 if(of)return source.replace(input,()=>of[1]+' of '+of[2]+ending);
 const monthYear=standardized.match(/^(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر) (\d{4})$/);
 if(monthYear)return source.replace(input,()=>english(monthYear[1])+' '+monthYear[2]);
 const mark=standardized.match(/^(نظري|استماع) ([\d—]+ \/ [\d—]+)$/);
 if(mark)return source.replace(input,()=>english(mark[1])+' '+mark[2]);
 const prompt=base.match(/^(تأكيد حذف|حذف|إصدار كلمة مرور مؤقتة لـ) (.+?)(؟)?$/);
 if(prompt){
  const label=prompt[1]==='إصدار كلمة مرور مؤقتة لـ'?'Issue a temporary password for':english(prompt[1]);
  return source.replace(input,()=>label+' '+english(prompt[2])+(prompt[3]?'?':ending));
 }
 const amount=standardized.match(/^([\d,.]+) ر\.س$/);
 if(amount)return source.replace(input,()=>amount[1]+' SAR');
 const counted=standardized.match(/^(.+?) (\d+)(?:\s+(.*))?$/);
 if(counted&&quantities.has(counted[1]))return source.replace(input,()=>quantities.get(counted[1])+' '+counted[2]+(counted[3]?' '+english(counted[3]):'')+ending);
 const registered=standardized.match(/^(\d+) مسجل$/);
 if(registered)return source.replace(input,()=>registered[1]+' enrolled');
 const limit=standardized.match(/^الحد الأقصى (\d+) ميغابايت$/);
 if(limit)return source.replace(input,()=>'Maximum file size: '+limit[1]+' MB'+ending);
 const submit=standardized.match(/^تسليم الاختبار (\([\d/ ]+\))$/);
 if(submit)return source.replace(input,()=>'Submit test '+submit[1]);
 return digits(source);
}

const textState=new WeakMap();
const attrState=new WeakMap();
const attributes=['aria-label','title','placeholder','alt'];
const untouched='[translate="no"],script,style,textarea,[contenteditable],.certificate,.certificate-render-layer';
function updateText(node){
 const parent=node.parentElement;
 if(!parent||parent.closest(untouched)||parent.closest('[data-ui-english]'))return;
 const seen=textState.get(node);
 const source=seen?.shown===node.data?seen.source:node.data;
 const shown=language==='en'?english(source):source;
 if(shown!==source||seen)textState.set(node,{source,shown});
 if(shown!==node.data){
  if(parent.tagName==='OPTION'&&!parent.hasAttribute('value'))parent.setAttribute('value',parent.value);
  node.data=shown;
 }
}
function updateElement(el){
 if(el.closest(untouched))return;
 if(el.hasAttribute('data-ui-english')){
  const ar=el.dataset.uiArabic??el.textContent;
  el.dataset.uiArabic=ar;
  const display=language==='en'?el.dataset.uiEnglish:ar;
  if(display!==el.textContent)el.textContent=display;
 }
 let values=attrState.get(el);
 for(const name of attributes){
  const value=el.getAttribute(name);
  if(value===null)continue;
  const seen=values?.[name];
  const source=seen?.shown===value?seen.source:value;
  const shown=language==='en'?english(source):source;
  if(shown!==source||seen){
   values??={};values[name]={source,shown};
   attrState.set(el,values);
  }
  if(shown!==value)el.setAttribute(name,shown);
 }
}
function localize(root){
 if(root.nodeType===Node.TEXT_NODE){updateText(root);return;}
 if(root.nodeType!==Node.ELEMENT_NODE)return;
 if(root.closest(untouched))return;
 updateElement(root);
 const tree=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{
  acceptNode:node=>node.nodeType===Node.ELEMENT_NODE&&node.matches(untouched)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT
 });
 while(tree.nextNode()){
  const node=tree.currentNode;
  if(node.nodeType===Node.TEXT_NODE)updateText(node);else updateElement(node);
 }
}
function applyLanguage(next){
 language=next==='en'?'en':'ar';
 const root=document.documentElement;
 root.lang=language;root.dir=language==='en'?'ltr':'rtl';
 document.title=language==='en'?'Skyrocket Training Institute':'معهد سكاي روكيت';
 localize(document.body);
 for(const select of document.querySelectorAll('[data-language]'))select.value=language;
}
export function initializeLanguage(){
 applyLanguage(language);
 const observer=new MutationObserver(records=>{
  if(language!=='en')return;
  for(const record of records){
   if(record.type==='childList')for(const node of record.addedNodes)localize(node);
   else if(record.type==='attributes')updateElement(record.target);
   else updateText(record.target);
  }
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
 document.addEventListener('change',event=>{
  const select=event.target.closest('[data-language]');if(!select)return;
  applyLanguage(select.value);
  try{localStorage.setItem(storageKey,language);}catch{}
  document.dispatchEvent(new Event('skyrocket:language'));
 });
 window.addEventListener('storage',event=>{
  if(event.key===storageKey){
   applyLanguage(event.newValue);
   document.dispatchEvent(new Event('skyrocket:language'));
  }
 });
}
