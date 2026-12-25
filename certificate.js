import {html,value} from './ui.js';

const issuedDate=new Intl.DateTimeFormat('en-GB',{
 timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'
});

export function certificateMarkup(certificate){
 const day=new Date(Number(certificate.created)*1000);
 const parts=Object.fromEntries(issuedDate.formatToParts(Number.isFinite(+day)?day:new Date(0)).map(({type,value})=>[type,value]));
 const date=certificate.created&&Number.isFinite(+day)?[parts.year,parts.month,parts.day].join('/'):'—';
 const course=certificate.course_name||'دورة رقم '+value(certificate.course);
 const details=[['رقم الشهادة',certificate.public_number||certificate.id],['تاريخ الإصدار',date],['النسبة النهائية',value(certificate.score)+' / 100']];
 return `<article class="certificate" dir="ltr" aria-label="شهادة إتمام دورة">
 <img class="certificate-frame" src="assets/certificate-frame.svg" alt="">
 <img class="certificate-brand" src="assets/certificate-brand.png" alt="سكاي روكيت">
 <h3 class="certificate-title" dir="rtl">شهادة إتمام دورة</h3>
 <p class="certificate-en" lang="en">C E R T I F I C A T E&nbsp;&nbsp; O F&nbsp;&nbsp; C O M P L E T I O N</p>
 <p class="certificate-lead" dir="rtl">يشهد معهد سكاي روكيت بأن الطالب</p>
 <strong class="certificate-name" dir="rtl">${html(value(certificate.name))}</strong>
 <p class="certificate-course" dir="rtl">أتمّ بنجاح دورة «${html(course)}»</p>
 <dl class="certificate-details">${details.map(([label,entry])=>`<div><dt dir="rtl">${label}</dt><dd>${html(value(entry))}</dd></div>`).join('')}</dl>
 <span class="certificate-award" dir="rtl">وسام الإنجاز</span>
 </article>`;
}

export function fitCertificateName(certificate){
 const name=certificate.querySelector('.certificate-name');
 const content=name.firstChild;
 if(!content)return;
 const range=document.createRange();
 range.selectNodeContents(name);
 const fitted=()=>{
  name.style.removeProperty('font-size');
  const width=range.getBoundingClientRect().width;
  if(width>name.clientWidth&&name.clientWidth>0){
   name.style.fontSize=`${3.74*name.clientWidth/width}cqw`;
  }
 };
 const observer=new ResizeObserver(fitted);
 observer.observe(certificate);
 document.fonts.ready.then(fitted);
 return ()=>observer.disconnect();
}

const a4Width=841.89,a4Height=595.28;
function imagePdf(jpeg,width,height){
 const encode=text=>new TextEncoder().encode(text);
 const chunks=[];
 let size=0;
 const offsets=[0];
 function append(data){
  const bytes=typeof data==='string'?encode(data):data;
  chunks.push(bytes);size+=bytes.length;
 }
 function object(number,...data){
  offsets[number]=size;
  append(number+' 0 obj\n');
  data.forEach(append);
  append('\nendobj\n');
 }
 append('%PDF-1.4\n');
 const scale=Math.min(a4Width/width,a4Height/height);
 const w=width*scale,h=height*scale;
 const draw=`q ${w.toFixed(3)} 0 0 ${h.toFixed(3)} ${((a4Width-w)/2).toFixed(3)} ${((a4Height-h)/2).toFixed(3)} cm /Certificate Do Q\n`;
 object(1,'<< /Type /Catalog /Pages 2 0 R >>');
 object(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
 object(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${a4Width} ${a4Height}] /Resources << /XObject << /Certificate 4 0 R >> >> /Contents 5 0 R >>`);
 object(4,`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.byteLength} >>\nstream\n`,jpeg,'\nendstream');
 object(5,`<< /Length ${encode(draw).length} >>\nstream\n${draw}endstream`);
 const xref=size;
 append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
 for(const offset of offsets.slice(1))append(String(offset).padStart(10,'0')+' 00000 n \n');
 append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
 return new Blob(chunks,{type:'application/pdf'});
}

export async function certificatePdf(certificate){
 const width=1122,height=793;
 const layer=document.createElement('div');
 layer.className='certificate-render-layer';
 layer.style.width=width+'px';
 layer.setAttribute('aria-hidden','true');
 layer.append(certificate.cloneNode(true));
 document.body.append(layer);
 try{
  const art=layer.firstElementChild;
  const images=[...art.querySelectorAll('img')];
  await Promise.all([document.fonts.ready,...images.map(img=>img.decode())]);
  const canvas=document.createElement('canvas');
  canvas.width=width*2;canvas.height=height*2;
  const context=canvas.getContext('2d');
  context.scale(2,2);
  context.fillStyle='white';
  context.fillRect(0,0,width,height);
  const origin=art.getBoundingClientRect();
  for(const image of images){
   const r=image.getBoundingClientRect();
   const scale=Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight);
   const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
   context.drawImage(image,r.x-origin.x+(r.width-w)/2,r.y-origin.y+(r.height-h)/2,w,h);
  }
  const columns=art.querySelectorAll('.certificate-details div');
  context.fillStyle='#d5e0eb';
  const middle=columns[1].getBoundingClientRect();
  for(const x of [middle.left,middle.right])context.fillRect(x-origin.x,middle.top-origin.y,1,middle.height);

  context.textAlign='center';
  context.textBaseline='middle';
  const textNodes=art.querySelectorAll('h3,p,.certificate-name,dt,dd,.certificate-award');
  for(const text of textNodes){
   const r=text.getBoundingClientRect();
   const style=getComputedStyle(text);
   const content=text.textContent;
   const lineHeight=parseFloat(style.lineHeight);
   let fontSize=parseFloat(style.fontSize);
   function setFont(){context.font=`${style.fontWeight} ${fontSize}px ${style.fontFamily}`;}
   setFont();
   const words=content.split(' ');
   const lines=[words.shift()];
   for(const word of words){
    const index=lines.length-1,phrase=lines[index]+' '+word;
    if(text.matches('.certificate-course')&&context.measureText(phrase).width>r.width)lines.push(word);
    else lines[index]=phrase;
   }
   const widest=Math.max(...lines.map(line=>context.measureText(line).width));
   if(widest>r.width&&r.width>0){fontSize*=r.width/widest;setFont();}
   context.direction=style.direction;
   context.fillStyle=style.color;
   lines.forEach((line,index)=>context.fillText(line,r.x-origin.x+r.width/2,r.y-origin.y+lineHeight*(index+.5)));
  }
  const jpg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.96));
  if(!jpg)throw Error('تعذّر تجهيز ملف الشهادة.');
  return imagePdf(new Uint8Array(await jpg.arrayBuffer()),canvas.width,canvas.height);
 }finally{layer.remove();}
}
