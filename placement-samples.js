function test(title, text) {
 const questions=text.trim().split('\n').map((line,index)=>{
  const [text,correct,...options]=line.split('|').map(value=>value.trim());
  const position=(index*3+1)%4;
  options.splice(position,0,correct);
  return {text,options,correct:position};
 });
 return {title,questions,published:true,revision:'diagnostic-v1'};
}

export const placementSamples={
 step:test('STEP · اختبار تشخيصي',`
  Maha usually ___ her notes before class. | reviews | review | reviewing | reviewed
  If you miss the bus, you ___ late. | will be | would have been | had been | are being
  Choose the closest meaning of “brief”. | short | costly | noisy | distant
  Neither applicant ___ the form yet. | has completed | have completed | completing | complete
  The notice says: “The library is closed on Friday. Books can be returned in the drop box.” What can readers do on Friday? | Return books in the drop box. | Borrow books inside. | Meet a librarian inside. | Collect new library cards.
  Ali left early because the weather was getting worse. Why did he leave early? | He was concerned about the weather. | The weather had improved. | He wanted to stay longer. | The bus never arrived.
 `),
 ielts:test('IELTS · اختبار تشخيصي',`
  Choose the best paraphrase of “The number of visitors fell slightly.” | There was a small drop in visitors. | Visitors doubled. | The number stayed the same. | The number fell sharply.
  A town opened a new park in 2022. In its first year, most visitors came at weekends. Does the passage give the total number of visitors? | No, it is not given. | Yes, it was 2022. | Yes, it was 52. | Yes, it was 12.
  Choose the best word: The bus was expensive. ___, it was the fastest option. | However | Therefore | Similarly | For instance
  Sales were 40 units in May and 60 in June. Which sentence is accurate? | Sales increased by 20 units. | Sales dropped by 20 units. | Sales remained stable. | Sales doubled.
  Choose the strongest supporting example for “Cycling can reduce traffic.” | When more commuters cycle, fewer cars use the roads. | Some bicycles are blue. | Traffic lights are often red. | I bought a helmet yesterday.
  “The scheme was introduced to reduce waste.” What was its purpose? | To make less waste. | To collect more fees. | To increase packaging. | To improve lighting.
 `),
 aptitude:test('القدرات · اختبار تشخيصي',`
  ما قيمة ٢٥٪ من ١٦٠؟ | ٤٠ | ٣٠ | ٥٠ | ٦٠
  النسبة بين التفاح والبرتقال ٢ إلى ٣، والمجموع ٢٠. كم عدد التفاح؟ | ٨ | ١٠ | ١٢ | ١٥
  ما العدد التالي في المتتالية ٣، ٧، ١٥، ٣١؟ | ٦٣ | ٤٧ | ٥٥ | ٦١
  اختر العلاقة المشابهة: طبيب : مستشفى. | معلّم : مدرسة | قلم : ورقة | ماء : بحر | جبل : قمة
  أقرب معنى لكلمة «يقتصد» هو: | يقلل الإنفاق | يستعجل | يتباهى | ينسى
  إذا كان كل أفراد فريق ألف متدرّبين، وكان خالد من فريق ألف، فما النتيجة اللازمة؟ | خالد متدرّب | كل المتدربين في فريق ألف | خالد قائد الفريق | خالد خارج الفريق
 `),
 achievement:test('التحصيلي · اختبار تشخيصي',`
  ما قيمة س في المعادلة ٣س − ٥ = ١٠؟ | ٥ | ٣ | ١٠ | ١٥
  قطع جسم ١٢٠ مترًا في ٢٠ ثانية بسرعة ثابتة. ما سرعته؟ | ٦ م/ث | ٤ م/ث | ١٠ م/ث | ١٤ م/ث
  أي الجسيمات يحدد عددها العدد الذري للعنصر؟ | البروتونات | النيوترونات | الإلكترونات الخارجية | فوتونات الضوء
  في أي عضية يجري البناء الضوئي في الخلايا النباتية؟ | البلاستيدات الخضراء | النواة | الريبوسومات | الفجوة العصارية
  محلول رقمه الهيدروجيني ٣ يكون: | حمضيًا | قاعديًا | متعادلًا | غير قابل للتصنيف
  ما احتمال ظهور عدد زوجي على حجر نرد عادل له ستة أوجه؟ | ١/٢ | ١/٣ | ١/٦ | ٢/٣
 `),
 english:test('General English · Placement Check',`
  I ___ from Jeddah. | am | is | are | be
  He ___ English every day. | studies | study | studying | to study
  Where ___ you go yesterday? | did | do | are | have
  Could I have ___ water, please? | some | a | an | many
  What is the best reply to “Nice to meet you”? | Nice to meet you, too. | It is at eight. | I am on the left. | No, I don’t.
  “The train leaves at 9:20. Arrive ten minutes early.” What time should you arrive? | 9:10 | 9:20 | 9:30 | 8:50
 `),
 kids:test('الإنجليزية للأطفال · تحديد المستوى',`
  Choose the animal. | cat | apple | pencil | shoe
  Which word is a color? | blue | book | jump | door
  Complete the sentence: I ___ Sara. | am | is | do | to
  What do you say when you meet someone in the morning? | Good morning! | Good night! | See you tomorrow! | Happy birthday!
  Read: “Lina has two books.” How many books does Lina have? | Two | One | Three | Four
 `),
 career:test('التطوير المهني · اختبار تشخيصي',`
  وصلك تكليف موعده غير واضح. ما الإجراء الأنسب؟ | اسأل عن الموعد والمخرج المتوقع | افترض أن التسليم غدًا | تجاهل الرسالة | ابدأ بعمل غير مرتبط
  ما العنصر الذي يجعل رسالة المتابعة أكثر فاعلية؟ | الإجراء المطلوب ومن سينفذه ومتى | مقدمة أطول | حذف اسم المرسل | عنوان عام فقط
  أمامك مهمتان، وإحداهما تمنع بدء عمل فريق آخر. ما الاعتبار الأهم عند ترتيب الأولوية؟ | أثر التأخير على الفريق والموعد | طول عنوان المهمة | ترتيب الرسائل في الصندوق | ألوان قائمة المهام
  اختلف زميلان على نتيجة تقرير. ما الخطوة الأولى المناسبة؟ | مراجعة مصدر الأرقام معهما | إرسال التقرير فورًا | حذف الأرقام | اختيار رأي الأقدم دون مراجعة
  ما الهدف الأفضل للقياس؟ | تسليم ثلاثة تقارير مكتملة قبل الخميس | العمل بشكل أفضل | متابعة الأمور مستقبلًا | زيادة النشاط عمومًا
  استلمت ملاحظة عامة على عملك. كيف تستفيد منها؟ | اطلب مثالًا محددًا واتفق على تعديل قابل للمراجعة | ارفض الملاحظة | غيّر كل شيء دفعة واحدة | احذف ما أنجزته
 `),
};
