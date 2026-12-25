const read=new TextDecoder(),write=new TextEncoder();
const xml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const cells=(doc,tag)=>[...doc.getElementsByTagNameNS('*',tag)];
function parse(body){const doc=new DOMParser().parseFromString(body,'application/xml');if(doc.querySelector('parsererror'))throw Error('ملف Excel غير صالح.');return doc;}
export async function readWorkbook(file){
 if(file.size>10*1024*1024)throw Error('الحد الأقصى لملف Excel هو ١٠ ميغابايت.');
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);
 let end=bytes.length-22;
 while(end>=Math.max(0,bytes.length-65557)&&view.getUint32(end,true)!==0x06054b50)end--;
 if(end<0||view.getUint32(end,true)!==0x06054b50)throw Error('اختر ملف Excel بصيغة XLSX.');
 const count=view.getUint16(end+10,true),parts={};let pos=view.getUint32(end+16,true);
 for(let i=0;i<count;i++){
  if(view.getUint32(pos,true)!==0x02014b50)throw Error('تعذّر قراءة محتوى Excel.');
  const length=view.getUint16(pos+28,true),name=read.decode(bytes.slice(pos+46,pos+46+length));
  if(['xl/worksheets/sheet1.xml','xl/sharedStrings.xml'].includes(name)){
   const mode=view.getUint16(pos+10,true),start=view.getUint32(pos+42,true);
   const size=view.getUint32(pos+20,true), limit=view.getUint32(pos+24,true);
   if(limit>10*1024*1024||view.getUint16(pos+8,true)&1)throw Error('ملف Excel كبير أو محمي بكلمة مرور.');
   const off=start+30+view.getUint16(start+26,true)+view.getUint16(start+28,true);
   const data=bytes.slice(off,off+size);
   if(mode===0)parts[name]=read.decode(data);
   else if(mode===8){
    const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    let n=0,body='';while(true){const {value,done}=await stream.read();if(done)break;n+=value.length;if(n>10*1024*1024){await stream.cancel();throw Error('حجم ورقة Excel كبير.');}body+=read.decode(value,{stream:true});}parts[name]=body+read.decode();
   }else throw Error('صيغة ضغط Excel غير مدعومة.');
  }
  pos+=46+length+view.getUint16(pos+30,true)+view.getUint16(pos+32,true);
 }
 const sheet=parts['xl/worksheets/sheet1.xml'];
 if(!sheet)throw Error('الورقة الأولى غير موجودة.');
 const shared=parts['xl/sharedStrings.xml']?cells(parse(parts['xl/sharedStrings.xml']),'si').map(s=>cells(s,'t').map(n=>n.textContent).join('')):[];
 return cells(parse(sheet),'row').map(row=>{
  const values=[];
  for(const cell of cells(row,'c')){
   if(cells(cell,'f').length)throw Error('أزل المعادلات من ملف الاستيراد.');
   const col=(cell.getAttribute('r')??'').match(/^[A-Z]+/)?.[0];if(!col)continue;
   const index=[...col].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1;
   const value=cells(cell,'v')[0]?.textContent??'';
   const type=cell.getAttribute('t');
   values[index]=type==='inlineStr'?cells(cell,'t').map(n=>n.textContent).join(''):type==='s'?shared[Number(value)]??'':value;
  }return values;
 }).filter(row=>row.some(Boolean));
}
function crc(data){let c=-1;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (~c)>>>0;}
function zip(entries){
 let offset=0,centralSize=0;
 const all=[],directory=[];
 const h=(n)=>{const bytes=new Uint8Array(n);return [bytes,new DataView(bytes.buffer)];};
 for(const [filename,body] of Object.entries(entries)){
  const name=write.encode(filename),data=write.encode(body),checksum=crc(data);
  const [local,L]=h(30);L.setUint32(0,0x04034b50,true);L.setUint16(4,20,true);L.setUint32(14,checksum,true);L.setUint32(18,data.length,true);L.setUint32(22,data.length,true);L.setUint16(26,name.length,true);
  const [record,C]=h(46);C.setUint32(0,0x02014b50,true);C.setUint16(4,20,true);C.setUint16(6,20,true);C.setUint32(16,checksum,true);C.setUint32(20,data.length,true);C.setUint32(24,data.length,true);C.setUint16(28,name.length,true);C.setUint32(42,offset,true);
  all.push(local,name,data);directory.push(record,name);offset+=local.length+name.length+data.length;centralSize+=record.length+name.length;
 }
 const [end,E]=h(22);E.setUint32(0,0x06054b50,true);E.setUint16(8,directory.length/2,true);E.setUint16(10,directory.length/2,true);E.setUint32(12,centralSize,true);E.setUint32(16,offset,true);
 return new Blob([...all,...directory,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function column(index){let label='';for(let i=index+1;i>0;i=Math.floor((i-1)/26))label=String.fromCharCode(65+(i-1)%26)+label;return label;}
export function workbook(headings,values){
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 const sheet=[headings,...values].map((row,i)=>`<row r="${i+1}">${row.map((value,j)=>`<c r="${column(j)}${i+1}" t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`).join('')}</row>`).join('');
 return zip({
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
 '_rels/.rels':`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
 'xl/workbook.xml':`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="Skyrocket" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
 'xl/worksheets/sheet1.xml':`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews><sheetData>${sheet}</sheetData></worksheet>`
 });
}
