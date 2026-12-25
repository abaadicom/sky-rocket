export function normalizePhone(value){
 const digits=String(value??'').trim().replace(/[٠-٩۰-۹]/g,char=>String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(char)%10));
 const phone=digits.replace(/[\s().-]/g,'');
 if(/^05\d{8}$/.test(phone))return '+966'+phone.slice(1);
 if(/^5\d{8}$/.test(phone))return '+966'+phone;
 if(/^9665\d{8}$/.test(phone))return '+'+phone;
 const international=phone.replace(/^00/,'+');
 if(/^\+[1-9]\d{7,14}$/.test(international)&&(!international.startsWith('+966')||/^\+9665\d{8}$/.test(international)))return international;
 return '';
}
export function validatePlacementContact(fields){
 const name=String(fields.name??'').trim(),phone=normalizePhone(fields.phone);
 const address=String(fields.address??'').trim(),email=String(fields.email??'').trim();
 if(!name||name.length>120||!address||address.length>250)throw Error('أدخل الاسم الكامل والعنوان.');
 if(!phone)throw Error('أدخل رقم جوال صحيحًا، مثل 05XXXXXXXX أو بالرمز الدولي.');
 if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('أدخل بريدًا إلكترونيًا صحيحًا.');
 return {name,phone,address,email};
}
