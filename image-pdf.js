export function imagePdf(images,{width=595.28,height=841.89}={}){
 const encode=text=>new TextEncoder().encode(text);
 const chunks=[],offsets=[0];
 let size=0;
 function append(data){
  const bytes=typeof data==='string'?encode(data):data;
  chunks.push(bytes);
  size+=bytes.length;
 }
 function object(number,...data){
  offsets[number]=size;
  append(number+' 0 obj\n');
  data.forEach(append);
  append('\nendobj\n');
 }
 append('%PDF-1.4\n');
 object(1,'<< /Type /Catalog /Pages 2 0 R >>');
 object(2,`<< /Type /Pages /Count ${images.length} /Kids [${images.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`);
 images.forEach(({jpeg,width:pixelsWide,height:pixelsHigh},index)=>{
  const page=3+index*3;
  const scale=Math.min(width/pixelsWide,height/pixelsHigh);
  const w=pixelsWide*scale,h=pixelsHigh*scale;
  const draw=`q ${w.toFixed(3)} 0 0 ${h.toFixed(3)} ${((width-w)/2).toFixed(3)} ${((height-h)/2).toFixed(3)} cm /Sheet Do Q\n`;
  object(page,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Sheet ${page+1} 0 R >> >> /Contents ${page+2} 0 R >>`);
  object(page+1,`<< /Type /XObject /Subtype /Image /Width ${pixelsWide} /Height ${pixelsHigh} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.byteLength} >>\nstream\n`,jpeg,'\nendstream');
  object(page+2,`<< /Length ${encode(draw).length} >>\nstream\n${draw}endstream`);
 });
 const xref=size;
 append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
 for(const offset of offsets.slice(1))append(String(offset).padStart(10,'0')+' 00000 n \n');
 append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
 return new Blob(chunks,{type:'application/pdf'});
}
