import {html,value,saveFile,show,setCleanup} from './ui.js';
import {imagePdf} from './image-pdf.js';

const paper={width:794,height:1123};
const perPage=25;
const label='معهد سكاي روكيت للتدريب';

function reportMarkup({title,subtitle,columns,rows,approval},print=false){
 const manyColumns=columns.length>3;
 return `<article class="report-sheet" dir="rtl">
  ${print?`<header><p>${label}</p><h2>${html(title)}</h2>${subtitle?`<p>${html(subtitle)}</p>`:''}</header>`:
   subtitle?`<p class="report-meta" dir="auto">${html(subtitle)}</p>`:''}
  <table class="${manyColumns&&rows.length?'report-wide':''}" role="table"><colgroup>${columns.map(([,width])=>`<col style="width:${width*100}%">`).join('')}</colgroup>
   <thead role="rowgroup"><tr role="row">${columns.map(([name])=>`<th scope="col" role="columnheader">${html(name)}</th>`).join('')}</tr></thead>
   <tbody role="rowgroup">${rows.length?rows.map(row=>`<tr role="row">${row.map((cell,index)=>`<td role="cell" data-label="${html(columns[index][0])}"><bdi>${html(value(cell))}</bdi></td>`).join('')}</tr>`).join(''):
    `<tr role="row"><td role="cell" colspan="${columns.length}">لا توجد سجلات للعرض.</td></tr>`}</tbody>
  </table>
  ${print&&approval?`<section class="report-approval"><div><strong>اعتماد مدير المعهد</strong><p>الاسم والتوقيع</p></div><div><strong>ختم المعهد</strong></div></section>`:''}
 </article>`;
}

async function reportPdf({title,subtitle,columns,rows,approval}){
 await Promise.all([document.fonts.load('400 15px Cairo'),document.fonts.load('700 24px Cairo')]);
 const pages=[];
 const count=Math.max(1,Math.ceil(rows.length/perPage));
 const {width,height}=paper;
 const margin=52,tableWidth=width-2*margin,rowHeight=30,tableTop=154;
 const canvas=document.createElement('canvas');
 canvas.width=width*2;
 canvas.height=height*2;
 const ctx=canvas.getContext('2d');
 ctx.scale(2,2);
 ctx.textBaseline='middle';
 ctx.direction='rtl';
 function text(entry,x,y,{size=15,bold=false,align='center',maxWidth=tableWidth,color='#142e50'}={}){
  ctx.font=`${bold?700:400} ${size}px Cairo, sans-serif`;
  ctx.textAlign=align;
  ctx.fillStyle=color;
  ctx.fillText(value(entry),x,y,maxWidth);
 }
 function line(x,y,w,h,color='#d6e1ed'){
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
 }
 for(let page=0;page<count;page++){
  line(0,0,width,height,'#fff');
  text(label,width/2,62,{size:16,bold:true});
  text(title,width/2,94,{size:25,bold:true});
  if(subtitle)text(subtitle,width/2,123,{size:13});
  line(margin,140,tableWidth,1,'#173e70');
  line(margin,tableTop,tableWidth,rowHeight,'#edf3fa');
  const chunk=rows.slice(page*perPage,(page+1)*perPage);
  for(const [index,row] of [columns.map(([name])=>name),...chunk].entries()){
   const top=tableTop+index*rowHeight;
   if(index%2===0&&index>0)line(margin,top,tableWidth,rowHeight,'#f8fafc');
   let right=width-margin;
   columns.forEach(([,fraction],column)=>{
    const cellWidth=fraction*tableWidth;
    const first=column===0;
    text(row[column],first?right-12:right-cellWidth/2,top+rowHeight/2,{bold:index===0,align:first?'right':'center',maxWidth:cellWidth-24});
    right-=cellWidth;
   });
   line(margin,top+rowHeight-1,tableWidth,1);
  }
  if(!chunk.length)text('لا توجد سجلات للعرض.',width/2,tableTop+45);
  if(approval&&page===count-1){
   const y=tableTop+(Math.max(chunk.length,1)+1)*rowHeight+24;
   line(margin,y,tableWidth,1);
   text('اعتماد مدير المعهد',width-margin-115,y+25,{bold:true});
   text('الاسم والتوقيع',width-margin-115,y+46,{size:12});
   line(width-margin-210,y+67,190,1);
   ctx.strokeStyle='#b7c9da';
   ctx.strokeRect(margin,y+12,140,70);
   text('ختم المعهد',margin+70,y+31,{size:12});
  }
  text(`${page+1} / ${count}`,width/2,height-42,{size:12});
  const jpg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.96));
  if(!jpg)throw Error('تعذّر تجهيز ملف PDF.');
  pages.push({jpeg:new Uint8Array(await jpg.arrayBuffer()),width:canvas.width,height:canvas.height});
 }
 return imagePdf(pages);
}

export function openReport(report){
 const pane=show(report.title,`<div class="report-preview">${reportMarkup(report)}</div>
  <div class="report-controls">
   <button type="button" class="action primary" data-report-print>طباعة A4</button>
   <button type="button" class="action" data-report-pdf>حفظ PDF</button>
  </div><p class="report-status" data-report-status role="status" hidden></p>`);
 const sheet=document.createElement('div');
 sheet.id='active-print-report';
 const rule=document.createElement('style');
 rule.textContent='@page { size: A4 portrait; margin: 15mm; }';
 const preparePrint=()=>{
  if(sheet.isConnected)return;
  sheet.innerHTML=reportMarkup(report,true);
  document.body.append(sheet);
  document.head.append(rule);
  document.body.classList.add('printing-report');
 };
 const clearPrint=()=>{
  sheet.remove();
  rule.remove();
  document.body.classList.remove('printing-report');
 };
 window.addEventListener('beforeprint',preparePrint);
 window.addEventListener('afterprint',clearPrint);
 setCleanup(()=>{
  window.removeEventListener('beforeprint',preparePrint);
  window.removeEventListener('afterprint',clearPrint);
  clearPrint();
 });
 pane.querySelector('[data-report-print]').onclick=()=>{
  preparePrint();
  window.print();
 };
 const download=pane.querySelector('[data-report-pdf]');
 const status=pane.querySelector('[data-report-status]');
 download.onclick=async()=>{
  download.disabled=true;
  status.hidden=false;
  status.textContent='جارٍ تجهيز ملف PDF…';
  try{
   const blob=await reportPdf(report);
   saveFile(report.title+'.pdf',blob);
   status.textContent='ملف PDF جاهز.';
  }catch(error){
   status.textContent=error.message||'تعذّر تجهيز ملف PDF.';
  }finally{download.disabled=false;}
 };
}
