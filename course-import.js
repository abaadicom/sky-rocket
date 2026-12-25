const supportedFormat='skyrocket-course-v1';
const maxBytes=8*1024*1024;
const text=(value,limit)=>typeof value==='string'&&value.trim().length>0&&value.length<=limit;

function readAudio(value){
 try{
  if(typeof value!=='string')return false;
  const audio=atob(value);
  return audio.length>=500&&audio.length<=3*1024*1024&&
   (audio.startsWith('ID3')||(audio.charCodeAt(0)===255&&(audio.charCodeAt(1)&224)===224));
 }catch{return false;}
}

function readQuestions(items){
 if(!Array.isArray(items)||items.length<1||items.length>100)return null;
 if(items.some(item=>!Array.isArray(item)||item.length!==3||!text(item[0],1000)||
  !Array.isArray(item[1])||item[1].length!==4||item[1].some(choice=>!text(choice,1000))||
  !Number.isInteger(item[2])||item[2]<0||item[2]>3))return null;
 return items.map(([text,options,correct])=>({text,options,correct}));
}

export async function readCoursePack(data){
 let bytes,pack;
 try{
  if(typeof data!=='string'||data.length>4*Math.ceil(maxBytes/3))throw Error();
  bytes=Uint8Array.from(atob(data),letter=>letter.charCodeAt(0));
  if(!bytes.length||bytes.length>maxBytes)throw Error();
  pack=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 }catch{throw Error('اختر حزمة .skycourse صالحة بحجم لا يتجاوز ٨ ميغابايت.');}

 if(pack?.format!==supportedFormat||!text(pack.title,150)||!Array.isArray(pack.weeks)||pack.weeks.length<1||pack.weeks.length>4){
  throw Error('حزمة المنهج يجب أن تحتوي على وحدة واحدة إلى أربع وحدات.');
 }
 const weeks=pack.weeks.map((entry,index)=>{
  const week=index+1;
  if(entry?.week!==week||!['ar','grammar','practice'].every(key=>text(entry[key],5000))||
   (Object.hasOwn(entry,'activity')&&!text(entry.activity,5000)))throw Error('راجع نصوص الوحدة '+week+'.');
  const mc=readQuestions(entry.mc),listening=readQuestions(entry.listening);
  if(!mc||!listening)throw Error('راجع أسئلة الوحدة '+week+'.');
  if(!readAudio(entry.audio?.practice)||!readAudio(entry.audio?.exam))throw Error('راجع ملفي الاستماع في الوحدة '+week+'.');
  return {week,ar:entry.ar,grammar:entry.grammar,practice:entry.practice,
   activity:entry.activity||'طبّق مفردات الدرس في محادثة قصيرة.',audio:entry.audio,mc,listening};
 });
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 const key=Array.from(digest,byte=>byte.toString(16).padStart(2,'0')).join('');
 return {title:pack.title.trim(),weeks,key};
}
