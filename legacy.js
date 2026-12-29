"use strict";

// أقسام منقولة من «لوحة الموجهة الطلابية» القديمة (20 ديسمبر 2026):
// سجل أعمالي وتقاريري، والاستبانات والنماذج، والحقائب والملفات، واستيراد ما حُفظ في اللوحة القديمة.
// البيانات بلا أسماء طالبات. روابط Drive وForms لا تفتح إلا من حساب وفاء.
// الرابط الإداري للوحة تحليل النتائج (بمفتاحه) لا يُكتب هنا لأن المستودع عام، ويُحفظ في هذا الجهاز فقط بعد الاستيراد.
(() => {
const OLD_EV=[
 ["توفر المدرسة مناخًا آمنًا للتعلم والنمو نفسيًا واجتماعيًا","رفق، الوقاية النفسية، المجلس الطلابي",["تقرير برنامج رفق وصوره","حصة أو إذاعة عن التنمر","المشاركة في اليوم العالمي لمكافحة التنمر أو منع العنف","رسالة أو نشرة لأولياء الأمور"]],
 ["توفر المدرسة برامج داعمة للسلوك الإيجابي","تعزيز السلوك الإيجابي، الفئات الخاصة، المهارات النفسية",["حصر المشكلات السلوكية","نماذج التحويل من الوكيلة","جلسات إرشاد جمعي للمتكررات","خطط تعديل السلوك"]],
 ["تعزز المدرسة مشاركة الأسرة","توثيق العلاقة بين الأسرة والمدرسة، مجالس أولياء الأمور",["محضر مجلس أولياء الأمور","رسائل منصة مدرستي","دعوات حفل التكريم","توثيق الزيارات في نور"]],
 ["يعتز المتعلمون بالقيم والهوية الوطنية","تعزيز السلوك الإيجابي، المناسبات الوطنية، الاستخدام الآمن للإنترنت",["تقرير اليوم الوطني","تقرير يوم التأسيس","استبانة قصيرة للطالبات","مشاركات الطالبات"]],
 ["يلتزم المتعلمون بالممارسات الصحية السليمة","الوقاية النفسية، الرعاية الطلابية",["نشرة مع الموجهة الصحية","فعالية اليوم العالمي للصحة النفسية","استبانة الوعي الصحي"]],
 ["يلتزم المتعلمون بقواعد السلوك والانضباط","قواعد السلوك والمواظبة، رعاية متكررات الغياب",["التوعية بقواعد السلوك","توقيع عقد الالتزام المدرسي","الإحصائية الأسبوعية للغياب والتأخر","الخطط العلاجية للمتكررات"]],
 ["نافس: رضا الطالبات عن الحياة المدرسية","الدعم النفسي والوقائي، الإرشاد الفردي والجماعي",["أنشطة مهارات التكيف وإدارة الضغوط","جلسات إرشاد فردي موثقة"]],
 ["نافس: مستوى الانضباط في البيئة التعليمية","تعزيز السلوك الإيجابي، متابعة الحالات",["متابعة الخطط العلاجية","تكريم المنضبطات"]],
 ["نافس: نسبة أولياء الأمور المشاركين في الأنشطة","لقاءات توعوية وورش افتراضية",["قوائم حضور أولياء الأمور","لقاء عن الاستعداد للاختبارات"]]
];
const REP=[
 ["r55","28 سبتمبر (17 ربيع الآخر 1448هـ)","المجلس الطلابي","شكّلتُ المجلس الطلابي من خمس عضوات ترشّحهن زميلاتهن في الفصول، وعقدتُ الاجتماع الأول بحضورهن جميعًا (100٪): تعارف، وعرض المهام، ومساهمة العضوات في الكشف عن التنمر وإبلاغ الموجهة.",1,[1,6],"تقرير برنامج المجلس الطلابي 1448 (PDF)","https://drive.google.com/file/d/14bjxaZlP3uHvs1l89XzqZcON5K1M5ZiW/view"],
 ["r56","3 و 6 ديسمبر (23 و 26 جمادى الآخرة 1448هـ)","اليوم العالمي لذوي الإعاقة","ضمن برنامج رعاية ذوات الاحتياجات والفئات الخاصة: أشرفتُ على إذاعة مدرسية قدّمتها الطالبات في 3 ديسمبر، ونفّذتُ محاضرة توعوية بحقوق ذوي الإعاقة بفيديو «حقوقي وحقوق غيري» في 6 ديسمبر. استفادت 120 طالبة من 120 (100٪).",1,[0,3],"تقرير اليوم العالمي لذوي الإعاقة 1448 (PDF)","https://drive.google.com/file/d/15ADZeG9OGeztmfpcLfHG4HU7TUVuDv7J/view"],
 ["r57","6 ديسمبر (26 جمادى الآخرة 1448هـ)","تعزيز القيم والسلوك الإيجابي والانضباط","نفّذتُ حصة توعوية حضورية لجميع طالبات المدرسة عن السلوك المتوقع وقيم الاحترام والمسؤولية والأمانة. استفادت 120 طالبة من 120 (100٪)، وكان تفاعلهن عاليًا.",1,[1,3,5],"تقرير برنامج تعزيز السلوك الإيجابي 1448 (PDF)","https://drive.google.com/file/d/1WWJThL4Q4U6TNL_IjDoWCrm2SE_i7rRb/view"],
 ["r50","3 ديسمبر","تعزيز السلوك الإيجابي واستقبال الحالات","نفّذتُ استشارة لحالة فردية (العناد والسلوك العدواني) بالتعاون مع المستشارة النفسية.",1,[1,7],"سجل الحالات (سري)"],
 ["r51","3 ديسمبر","تعزيز السلوك الإيجابي","نفّذتُ مع المعلمات خطة تدخل سلوكي موحّدة «إشارة المرور» ببطاقات وجواز تعزيز يومي وأسبوعي، بالتعاون مع المستشارة النفسية.",1,[1],"البطاقات وجواز التعزيز"],
 ["r52","15 ديسمبر","التوعية الصحية والوقاية","نفّذتُ استشارة لحالة فردية في الوقاية من التدخين بالتعاون مع المستشارة النفسية.",1,[0,7],"سجل الحالات (سري)"],
 ["r28","23/3/1448هـ","تكريم المتفوقات","أعددتُ تقرير تكريم المتفوقات، وشمل التكريم 20 طالبة.",1,[6],"تقرير التكريم (PDF)","https://drive.google.com/file/d/1BiUt507T8VWPzcKcxk-7wZ2AN601wr_j/view"],
 ["r29","27/3/1448هـ","خط مساندة الطفل","فعّلتُ خط مساندة الطفل بالتوعية به، وأعددتُ تقرير التنفيذ.",1,[0],"تقرير خط مساندة الطفل 1448 (PDF)","https://drive.google.com/file/d/1BVPrp0iaFI7nPXfCy7YWXsgKtQE74_Uw/view"],
 ["r30","27 سبتمبر (الأسبوع السادس)","التهيئة الإرشادية للمستجدات","استقبلتُ طالبات الصف الرابع المستجدات وتعرّفتُ عليهن بعد عودتي من الإجازة.",1,[6],"الجدول الأسبوعي"],
 ["r31","27–29 سبتمبر","استقبال الحالات ودراسة الحالة","استقبلتُ إحالة من معلمة لطالبة بالصف الرابع، وأجريتُ مقابلة إرشادية معها ومع ولية أمرها، وجمعتُ ملاحظات معلماتها، وفتحتُ لها حالة في فهرس الحالات.",1,[1,6,7],"نموذج المقابلة الإرشادية، فهرس الحالات (سري)"],
 ["r32","30 سبتمبر","دراسة الحالة","أعددتُ مسودة دراسة حالة للطالبة وفق نموذج نور، مع فصل المعلومات المؤكدة عمّا يحتاج استكمالًا.",0,[1],"المسودة (سرية)"],
 ["r33","30 سبتمبر","توثيق علاقة الأسرة مع المدرسة","سجّلتُ في نور زيارة ولية أمر طالبة بالصف الرابع بغرض توثيق علاقة الأسرة مع المدرسة.",1,[2,8],"سجل زيارات أولياء الأمور في نور"],
 ["r34","30 سبتمبر","الغياب والتأخر الصباحي","نفّذتُ جلسة إرشاد جمعي لثلاث طالبات من الصف السادس متأخرات صباحيًا.",1,[5,7],"سجل التوجيه الجمعي"],
 ["r35","30 سبتمبر – 1 أكتوبر","رِفق والوقاية من التنمر","نفّذتُ حصتي توجيه جمعي عن التنمر وكيفية التعامل معه، وأعددتُ إذاعة صباحية عنه في 1 أكتوبر ورصدتُها في نور ضمن التوجيه الجمعي.",1,[0],"رصد نور، نص الإذاعة"],
 ["r36","2 أكتوبر","متابعة الغياب","تابعتُ غياب طالبة بالصف السادس (9 أيام، 4 منها بعذر): تواصلتُ مع الأم وقابلتُ الطالبة وعبّأتُ بطاقة متابعة الغياب.",1,[5],"بطاقة متابعة الغياب (سرية)"],
 ["r37","2 أكتوبر","الخطة التشغيلية","أعددتُ الخطة التشغيلية للفصل الأول بناءً على خطة التوجيه والإرشاد، ونسخة مختصرة في ورقة واحدة.",1,[],"الخطة التشغيلية"],
 ["r38","3 أكتوبر","استقبال الحالات","أعددتُ استمارة «ملاحظة مؤشرات الطالبة» للمعلمات ونشرتُها برابط ثابت، وردودها في جدول خاص بي.",1,[1,6],"الاستمارة وجدول الردود"],
 ["r39","3 أكتوبر","الإرشاد وقت الأزمات","أعددتُ خطة الإرشاد وقت الأزمات ومحضر اجتماع ونموذج مقابلة إرشادية ونموذج إحالة.",0,[0],"الخطة والنماذج"],
 ["r40","4 أكتوبر","حصص الانتظار","أعددتُ لحصتي انتظار للصفين الرابع والخامس نشاط «كلمتي تصنع فرقًا» عن احترام الآخرين، مع عرض تقديمي للطالبات.",0,[0,1],"العرض التقديمي"],
 ["r41","4 أكتوبر","تعزيز السلوك الإيجابي ورِفق","أعددتُ حقيبة «مدرستنا رفيقة.. سلوكي يصنع فرقًا»: 11 أداة في 25 صفحة، فيها سيناريو الحصة وبطاقات المواقف والتقييم القبلي والبعدي ونموذج التقرير.",0,[0,1],"الحقيبة (Word وPDF)"],
 ["r25","4 أكتوبر","خطة التوجيه الطلابي 1448هـ","أنجزتُ أسبوع التهيئة الإرشادية للطالبات.",1,[0],"استمارة متابعة التهيئة، صور الأسبوع"],
 ["r24","4 أكتوبر – 16 نوفمبر","المساعد الرقمي لمتابعة أعمالي","بنيتُ بمساعدة Codex منصة عربية لمتابعة الخطة وبرامجها الـ16، وحفظتُ نسخة احتياطية مشفرة في 16 نوفمبر.",0,[],"لقطات من المنصة"],
 ["r48","الفصل الأول (التاريخ يُستكمل)","تعزيز القيم والسلوك الإيجابي","نفّذتُ توجيهًا جمعيًا للتعريف ببرامج التوجيه الطلابي وتعزيز السلوك الإيجابي لفصلي سادس/1 ورابع/1.",1,[1],"صفحة «تعزيز القيم» في ChatGPT"],
 ["r49","أكتوبر","رِفق والوقاية من التنمر","أعددتُ استبانة قبلية وبعدية لقياس أثر برنامج رِفق، ونظّمتُ مجلدات البرنامج (الخطة والأنشطة والنماذج والشواهد والتقارير).",0,[0],"استبانات برنامج رفق (Word)"],
 ["r54","6 أكتوبر","المشاركة في الاصطفاف الصباحي","شاركتُ فعليًا في الاصطفاف الصباحي، ونفّذتُ جلسة إرشادية وتواصلًا مع أولياء الأمور لثلاث مستفيدات.",1,[5],"تقرير العمل (مسودة في المنصة)"],
 ["r42","6 أكتوبر","قواعد السلوك والمواظبة","نفّذتُ التوعية بقواعد السلوك في الفصول الستة، ووقّعت الطالبات على الالتزام المدرسي، واعتمدتُ تقرير البرنامج في منصتي.",1,[5],"التقرير المعتمد، نماذج الالتزام"],
 ["r43","6 أكتوبر","رعاية متكررات الغياب والتأخر","حصرتُ متكررات الغياب والتأخر، وقدّمتُ لخمس طالبات إرشادًا جمعيًا وجلسات إرشادية، وتواصلتُ مع أسرهن، واعتمدتُ التقرير.",1,[5,7],"التقرير المعتمد"],
 ["r44","6 أكتوبر","تعزيز السلوك الإيجابي","نفّذتُ نشاط تعزيز السلوك الإيجابي لفصلي رابع/1 ورابع/2 ببطاقات مواقف وحوار.",1,[1],"حقيبة البرنامج والبطاقات"],
 ["r45","6 أكتوبر","حصر الفئات الخاصة","أعددتُ استبانة لأولياء الأمور لحصر بيانات الفئات الخاصة 1448هـ بطلب من إدارة التعليم، ونشرتُها بردود سرية.",1,[1,2],"الاستبانة وجدول الردود"],
 ["r23","6 و7 أكتوبر","الاستخدام الآمن للإنترنت والألعاب","نفّذتُ إذاعتين صباحيتين توعويتين.",1,[0,3],"نص الإذاعتين، صور"],
 ["r22","11 أكتوبر","مسابقة «عزيزة بقيمي»","صمّمتُ بطلب من المديرة مسابقة قيم لطالبات الرابع والخامس ومسارًا للموظفات، وجهّزتُ حقيبتها.",0,[3],"حقيبة المسابقة"],
 ["r21","12 أكتوبر","حصر الفئات الخاصة والتهيئة للدمج","طابقتُ قوائم الفئات الخاصة بين المدرسة ونور، وجهّزتُ إذاعة «لكل طالبة مكان وطريقة للتعلم» لموعد 3 ديسمبر.",0,[1],"القائمة المحدثة، نص الإذاعة"],
 ["r20","12 أكتوبر","رِفق: حملة «قلوبنا رفيقة»","نفّذتُ ورشة لفصل سادس/1، أولى ورش الحملة للوقاية من التنمر.",1,[0,1],"صور الورشة، خطة الورشة"],
 ["r19","13 أكتوبر","كشوف الصفوف العليا","استخرجتُ كشوف الصفوف الرابع إلى السادس من نور، ونظّمتُها وسلّمتُها.",1,[],"الكشوف"],
 ["r18","16 أكتوبر","متابعة الغياب","أنشأتُ نماذج أعذار غياب حسب الصف برموز QR ورفع صورة العذر، ونشرتُ نموذجي الرابع والسادس.",1,[5],"النماذج ورموز QR"],
 ["r17","19 أكتوبر","التوثيق الفردي والحماية","خصّصتُ مسارات توثيق منفصلة للجلسات والحالات والمواقف الطارئة وتواصل الأسرة.",1,[6,7],"السجلات المحمية (لا تُشارك)"],
 ["r46","7/5/1448هـ","رِفق: «مدرستنا رفيقة»","أكملتُ تنفيذ برنامج «مدرستنا رفيقة» في جميع فصول المدرسة، ومنه لقاء الرفق والأخلاق الطيبة للصف الرابع/2 (الحصة الخامسة) عن حسن التعامل ومراعاة مشاعر الزميلات وأثر التنمر، مع تثقيف عام عن النظافة الشخصية والبلوغ.",1,[0,1],"صفحة متابعة المشروع، صور اللقاءات"],
 ["r16","19–20 أكتوبر","استبانة الشراكة المجتمعية","أعددتُ استبانة للأسر وجمعتُ 10 استجابات: 4 موافقات مبدئية، و3 طلبن التفاصيل، و3 لا يرغبن.",1,[2,8],"نتائج الاستبانة"],
 ["r15","21–22 أكتوبر","استبانة تحسين البيئة المدرسية","أعددتُ استبانة للموظفات وجمعتُ 13 استجابة، منها 12 «راضية جدًا».",1,[0],"نتائج الاستبانة"],
 ["r14","22 و29 أكتوبر","إذاعات الخميس","أعددتُ بنك 11 إذاعة بصيغتي Docs وPDF في ملف جامع مرتب زمنيًا. نُفّذت إذاعة 22 أكتوبر، وشارك الصف الرابع في إذاعة 29 أكتوبر.",1,[3],"بنك الإذاعات، صور"],
 ["r13","22 أكتوبر","تكافل «وجبتي»","أعددتُ رسالة توعية لأولياء الأمور عن برنامج وجبتي.",0,[2],"نص الرسالة"],
 ["r12","22 أكتوبر","الاستخدام الآمن للإنترنت والألعاب","نفّذتُ إذاعة «شاشة آمنة وكلمة محترمة».",1,[0,3],"نص الإذاعة، صور"],
 ["r53","21 أكتوبر","رِفق والوقاية من التنمر","نفّذتُ برنامج رِفق في فصلي رابع/1 ورابع/2، وسجّلتُه في المنصة المنشورة (نسبة البرنامج 33٪ حينها).",1,[0,1],"سجل المنصة المنشورة"],
 ["r11","22 أكتوبر","رِفق: حملة «قلوبنا رفيقة»","نفّذتُ ورش خامس/1 وخامس/2 وسادس/2، مدة كل ورشة 45 دقيقة.",1,[0,1],"صور الورش، تقرير الحملة"],
 ["r10","28 أكتوبر","تحسين الاختبارات القصيرة وأعمال السنة","أعددتُ تذكيرًا وديًّا للمعلمات.",0,[],"نص التذكير"],
 ["r9","28 أكتوبر","تحليل النتائج","أعددتُ نموذج Microsoft ورابط رفع OneDrive برمز QR لتجمع المعلمات ملفات تحليل النتائج.",0,[],"النموذج ورمز QR"],
 ["r8","18/4/1448هـ","نافس","صغتُ إفادة المدرسة بشأن أوراق عمل نافس.",0,[6],"نص الإفادة"],
 ["r7","24/5/1448هـ","مجلس التواصل الثاني مع أولياء الأمور","قدّمتُ لقاءً للأسر حضرته 39 أمًّا واثنتان عن بُعد، والمجموع 41.",1,[2,8],"التقرير، قائمة الحضور، الشواهد"],
 ["r6","8 نوفمبر","مسابقة «بإبداعي أنشر الرفق»","أطلقتُ مسابقة في اليوم الدولي لمكافحة العنف والتنمر بإعلان ولوحة Padlet ورمز QR.",1,[0],"الإعلان، لوحة Padlet، رمز QR"],
 ["r5","8 نوفمبر","الاستخدام الآمن للإنترنت والألعاب","نفّذتُ حصة توجيه جمعي لفصل سادس/2 مدتها 45 دقيقة.",1,[0,3],"خطة الحصة، صور"],
 ["r47","9 نوفمبر","زيارات أولياء الأمور","جهّزتُ سجلًا لمتابعة زيارات أولياء أمور 118 طالبة خلال الفصل، يفرّق بين الموعد والحضور والتسجيل في نور.",0,[2,8],"سجل متابعة الزيارات"],
 ["r4","10 نوفمبر","حقيبة «قيمة تكبر معي»","كيّفتُ حقيبة القيم لتناسب الصفوف الرابع إلى السادس.",0,[3],"الحقيبة"],
 ["r3","18 نوفمبر","اليوم العالمي للتسامح","أعددتُ إعلان لقاء بشراكة مع إحدى الأمهات وبالتعاون مع مشرفة النشاط.",0,[3,8],"الإعلان"],
 ["r2","23 نوفمبر","التوجيه المهني والمجلس الطلابي","أعددتُ مسودة إذاعة مهنية لموعد 10 ديسمبر.",0,[6],"مسودة الإذاعة"],
 ["r27","الفصل الأول","واتساب التوجيه","أعددتُ نصوص رسائل جاهزة للتواصل مع الأسر.",0,[2],"النصوص"],
 ["r1","ديسمبر","التواصل مع الأسرة","رددتُ على رسالة ولية أمر قلقة برسالة مطمئنة، ووعدتُ بمتابعة الموقف مع المعلمة.",1,[2],"نص الرد"]
].reverse();
const GF="https://docs.google.com/forms/d/";
const FRM=[
 ["استمارة ملاحظة مؤشرات الطالبة","المعلمات","3 أكتوبر","منشورة","ملاحظات واقعية غير تشخيصية للمؤشرات النفسية والسلوكية والاجتماعية، مع التكرار والشدة والإجراء.",GF+"e/1FAIpQLSdVTRj40lZTeRTYvjbcHzoEL2WDMlEcIE331qDDhYqsJyNp3Q/viewform",GF+"1cDuxhJ-7wdGT-RwyxSgT3HN8WzMs_Vabmk3zm5KmWIw/edit","f"],
 ["استبانة حصر الفئات الخاصة 1448هـ","أولياء الأمور","6 أكتوبر","منشورة","حصر احتياجات الطالبات من الفئات الخاصة بطلب إدارة التعليم، بردود سرية.","https://forms.gle/2rA7e7rCgB1Yme1BA",GF+"1iNTiFWWo3Mi2VjqpFJJQC4MzqMG65RHI6D-34AxRVDM/edit","f"],
 ["عزيزة بقيمي: مشاركات الطالبات","الطالبات","11 أكتوبر","أُعدّ، لم يُطلَق","نموذج مشاركة الطالبات في مسابقة القيم للفصل الأول.","",GF+"1ys_z_blxLjH1rrbjjaBxKXOhQbMM1KOrJBqRywIxhMI/edit","f"],
 ["عزيزة بقيمي: مشاركات الكادر","الكادر التعليمي والإداري","11 أكتوبر","أُعدّ، لم يُطلَق","نموذج مشاركة الموظفات في مسابقة القيم.","",GF+"12VG9X8nk0gYmpM-nJx943_j45xYnzmBFBvyR_lEfk20/edit","f"],
 ["نماذج أعذار الغياب حسب الصف","أولياء الأمور","16 أكتوبر","الرابع والسادس منشوران","نموذج لكل صف برمز QR ورفع صورة العذر.","","","f"],
 ["استبانة الشراكة المجتمعية","الأسر","19 أكتوبر","منشورة · 10 ردود","الرغبة في المشاركة مع المدرسة ونوع الإسهام.","",GF+"13VZJKoemvazb-e4Co2-9pMzLMBH2xHpZIvYSkUe9Gv4/edit","f"],
 ["استبانة تحسين البيئة المدرسية","الموظفات","19 أكتوبر","13 ردًا","مقترحات الموظفات وقياس رضاهن عن البيئة المدرسية.","",GF+"1no5Vc-iyTPRd0EoeqMQyHJvEh_wDnmfH3iHoYxNjrWY/edit","f"],
 ["استبانة ولي الأمر لدعم الطالبة","وليّة أمر","21 أكتوبر","في Google Drive","جمع معلومات من الأسرة لدعم حالة طالبة.","",GF+"11A6hXS4g-Iv2r4grwvZZZQpOBsc8xWKE9Sza14iPvfE/edit","f"],
 ["استبانة المعلمات: ملاحظات تربوية","المعلمات","21 أكتوبر","في Google Drive","ملاحظات المعلمات عن حالة طالبة برمز دون اسم.","",GF+"1mAp97cObSsQfz95yN5HddjZ1C3VqmBADTx0H5U1lgdk/edit","f"],
 ["لوحة تحليل النتائج ومعالجات الضعف","المعلمات","20 ديسمبر","منشورة","رابط واحد لكل المعلمات: كل معلمة تختار اسمها وتكتب رقمها السري، وتعبي تحليل فصولها ومعالجات الطالبات الضعيفات. أيقونة «تحليل النتائج» فوق تدخلك لوحة المتابعة مباشرة بدون رقم سري. «فتح النموذج» هنا هو رابط المعلمات.","https://script.google.com/macros/s/AKfycbyN48VETfzCvACjto1ZERSEy_uh_S2MIRBuDnAYwQXks12-DhSP6R5KOvy4bFReMf4B/exec","https://docs.google.com/spreadsheets/d/19iI5J6QzPKQgcbBBrSGGRl3Rqexpm-5myFQhZRhnbd4/edit","f"],
 ["نموذج تحليل النتائج ورابط رفع الملفات","المعلمات","28 أكتوبر – 9 نوفمبر","أُعدّ","نموذج Microsoft Forms ورابط رفع على OneDrive، مع إعلان Word برمز QR.","","","m"],
 ["متابعة سريعة ودليل التعامل للمعلمة","المعلمات","1 نوفمبر","في Google Drive","متابعة سريعة لحالة، مع دليل للتعامل داخل الفصل.","",GF+"17cOTx6IoG7QlN0F8YQ_iQiPCCcv2-ahPQgLC3lh8yC4/edit","f"],
 ["استبانة المتابعة الأسبوعية لوليّة الأمر","وليّة أمر","8 نوفمبر","في Google Drive","متابعة أسبوعية مع الأسرة لشهر نوفمبر.","",GF+"13HI1mvUVTZNvHTALlpZ0qhoI9guDJaRS-9xQgi_bw9Q/edit","f"],
 ["لوحة Padlet «بإبداعي أنشر الرفق»","الطالبات والأسر","8 نوفمبر","منشورة","مشاركات مسابقة اليوم الدولي لمكافحة العنف والتنمر برمز QR.","","","p"],
 ["استبانة رِفق القبلية والبعدية","الطالبات","أكتوبر","ملف Word","لقياس أثر برنامج رِفق قبل التنفيذ وبعده.","","","w"]
];
const FIC={f:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10l1.5 1.5L13 9M9 16l1.5 1.5L13 15M15 10.5h1M15 16.5h1"/>',m:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 15V9l4 4 4-4v6"/>',p:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h4v4H7zM13 9h4M13 13h4"/>',w:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12l1.2 5 1.8-4 1.8 4L15 12"/>'};
const DF="https://drive.google.com/file/d/",DD="https://drive.google.com/drive/folders/",DOC="https://docs.google.com/document/d/";
const KIT=[
 ["الخطط",[
  ["الخطة التشغيلية للتوجيه الطلابي","الفصل الأول 1448هـ، مبنية على خطة التوجيه والإرشاد.",DF+"1SzhNEOpSaZ8Rbtj2o2jIwTjqnOHyhusn/view","فتح الخطة","","",""],
  ["الخطة التشغيلية المختصرة","صيغة في ورقة واحدة للفصل الأول.",DF+"1KpRZyEZmJ-QEoe9KZpEJhGihs0GgLOyr/view","فتح المختصرة","","",""],
  ["خريطة أعمال التوجيه الطلابي","128 بندًا تجمع أعمال الموجهة ومصادرها (مسودة التأسيس).",DF+"1TkJmIHA9_rS4KWFUfIqpH5nsSG-LdDk_/view","فتح الخريطة","","",""]]],
 ["سجلات العمل",[
  ["جدول العمل الأسبوعي","نسخة عمل 1448هـ لتوثيق أعمال كل أسبوع.",DF+"1xDBNFc4tOVzmp_fSa6elg2DiqVkBw3Sy/view","فتح الجدول","","",""],
  ["بطاقة متابعة متكررات الغياب","نسخة عمل لمتابعة الغياب والتأخر.",DF+"1q55VTB_ZdwjfPvu2aiWToqSikzTSjeDQ/view","فتح البطاقة","","",""],
  ["فهرس الحالات (سري)","فهرس الحالات للعام. فيه بيانات طالبات، فلا تشاركيه.",DF+"1ddx4vm-RKuTg6x0HfHpijfvgfAzFumGT/view","فتح الفهرس","","",""]]],
 ["حقائب البرامج",[
  ["حقيبة «مدرستنا رفيقة»","11 أداة في 25 صفحة: سيناريو الحصة، وبطاقات المواقف، والتقييم القبلي والبعدي، ونموذج التقرير.",DD+"1rXXtrr6V9yRl-l0iUNR9kbdPldKcxGtR","مجلد الحقيبة",DF+"1P_yE2mJx78bIqLTcjMQk3cbyxBtWHtyu/view","خطة التنفيذ",""],
  ["حقيبة «عزيزة بقيمي»","مسابقة القيم للرابع والخامس ومسار للموظفات، مع الدليل والإعلانات وسجلات التحكيم.",DD+"1eAy91K4aM0wRA8d3F2sFqaMiLbdKBB_p","مجلد المسابقة",DF+"11XYINyWw-1zv8TQkUSgbDGo8u4GXxWx_/view","دليل المسابقة",""],
  ["نشاط «قيمة تكبر معي»","حقيبة القيم بعد تكييفها للصفوف الرابع إلى السادس.","","","","","لم أجد رابطه في Drive، ابحثي عنه بالاسم."],
  ["بنك إذاعات الخميس","11 إذاعة إرشادية من 15 أكتوبر إلى 31 ديسمبر، مرتبة زمنيًا.",DOC+"1Z3cC0AWpPGgz8ALRfCZyH_XSfn3rh6l07jiS4UYkhm4/edit","ملف الإذاعات",DD+"165K-rpzqWG6qjv_2rdH9_4LxjQi4leRz","مجلد الإذاعات",""]]],
 ["حزمة الأزمات",[
  ["خطة الإرشاد وقت الأزمات","نسخة عمل 1448هـ.",DF+"1mKB2Wnmh5gIchyL2n_zTHj_paipqDa-h/view","فتح الخطة",DD+"19RxLIGfpDTR__QG25uK4JSyg9e7kDGV3","مجلد الأزمات",""],
  ["محضر اجتماع جاهزية الإرشاد وقت الأزمات","نسخة عمل 1448هـ.",DF+"1SW3ab9i_zAmzzxb206SXan8XnXKAx728/view","فتح المحضر","","",""],
  ["نموذج المقابلة الإرشادية","جاهز للاستخدام.",DF+"1cRlg-r2gy98baohQO1ewk5PTRpsUZo_r/view","فتح النموذج","","",""],
  ["نموذج إحالة حالة طلابية","نسخة عمل مقترحة.",DF+"1ccIU-BHHLRdyb14doz7Sh77qclVGNGyh/view","فتح النموذج","","",""]]],
 ["العروض والمواد",[
  ["عرض «كلمتي تصنع فرقًا»","عرض PowerPoint لحصص الانتظار عن احترام الآخرين.","https://docs.google.com/presentation/d/1NqiXYdjZOP0Hb8GGJhKiyNy1sMo01amB6zil5CZo1JE/edit","فتح العرض","","",""],
  ["كشوف الصفوف من نور","كشوف الصفوف الرابع إلى السادس بعد تنظيمها.","","","","","لم أجد رابطها في Drive، ابحثي عنها بالاسم."],
  ["نصوص رسائل واتساب","نصوص جاهزة للتواصل مع الأسر.","","","","","لم أجد رابطها في Drive، ابحثي عنها بالاسم."]]]
];
const KIC='<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KEY = "tawjeeh1448.worklog.v1";
const LINKS = "tawjeeh1448.mylinks.v1";
const TEACHER_URL = FRM.find(F => F[5].includes("script.google.com"))[5];
let W = { rep: {} };
const loadW = () => { W = { rep: {} }; try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && typeof v === "object") W = { rep: {}, ...v }; } catch (e) { /* نبدأ من جديد */ } };
loadW();
const saveW = () => { try { localStorage.setItem(KEY, JSON.stringify(W)); } catch (e) { /* التخزين ممتلئ */ } };
const myLinks = () => { try { return JSON.parse(localStorage.getItem(LINKS) || "{}") || {}; } catch (e) { return {}; } };

// ===== الأقسام =====
const NEW = [
    { id: "home-live", label: "ملخص سريع", fold: false, caption: "يتجدد تلقائيًا من «سجل أعمالي» نفسه، فكل عمل يُعدّ مرة واحدة مهما ظهر في البنود والمؤشرات. الشاهد الداعم لا يعني تنفيذ البند ولا اعتماده.",
      body: `<div class="tiles" id="home-tiles"></div><div class="tiles" id="home-eval"></div><div class="row-add"><a class="act" href="#unified">فتح سجل أعمالي</a><a class="act soft" href="./forms.html#report">إضافة تنفيذ</a></div>` },
    { id: "programs", label: "البرامج", fold: false, caption: "برامج الخطة الستة عشر بأسابيعها، وعدد أعمال كل برنامج في «سجل أعمالي». أعمال السجل السابق بلا برنامج محدد، فلا تُحسب هنا حتى تُحوَّل إلى تقرير.",
      body: `<div class="rep-grid" id="prog-list"></div>` },
    { id: "unified", label: "سجل أعمالي", fold: false, caption: "كل أعمالك في مكان واحد وبعدد واحد: تقارير «نماذجي»، وأعمال سجلك السابق، و«سجل المنجزات»، بلا تكرار. «منفذ · غير موثق» يعني نُفّذ ولا شاهد محفوظ له، و«معد» يعني لم يُنفّذ بعد. الربط بالبنود والمؤشرات شاهد داعم فقط، لا يعني التنفيذ ولا الاعتماد.",
      body: `<div class="row-add"><a class="act" href="./forms.html#report">إضافة تنفيذ من «بطاقة البرنامج»</a></div>
        <div class="tiles" id="uni-tiles"></div>
        <div class="uni-filters" role="search">
            <label class="field">بحث <input type="search" id="uni-q" placeholder="اسم البرنامج أو العمل أو الفصل"></label>
            <label class="field">المرحلة <select id="uni-stage"><option value="">الكل</option><option value="معد">معد (لم يُنفّذ)</option><option value="منفذ">منفذ غير موثق</option><option value="موثق">موثق</option><option value="قيد المراجعة">قيد المراجعة</option><option value="معتمد">معتمد</option></select></label>
            <label class="field">المصدر <select id="uni-src"><option value="">الكل</option><option value="rec">تقارير نماذجي</option><option value="rep">السجل السابق</option><option value="done">سجل المنجزات</option></select></label>
            <label class="field">البرنامج <select id="uni-prog"><option value="">الكل</option></select></label>
            <label class="field">المؤشر <select id="uni-ind"><option value="">الكل</option></select></label>
            <label class="field">الأسبوع <select id="uni-week"><option value="">الكل</option></select></label>
            <label class="choice"><input type="checkbox" id="uni-missing"> الشواهد الناقصة فقط</label>
        </div>
        <p class="caption" id="uni-lead" role="status"></p><div class="rep-grid" id="uni-list"></div>
        <details class="card" id="uni-term"><summary><span class="card-heading"><b class="tag">ف</b><span><strong>التقرير الفصلي (من سجل أعمالي)</strong><small>يُبنى من التنفيذات نفسها، ولا يضيف ما لم يُسجَّل</small></span></span></summary><div class="card-body" id="uni-term-body"></div></details>` },
    { id: "worklog", label: "سجل أعمالي وتقاريري", fold: false, caption: "كل عمل موثّق مع حالته وشاهده. اضغطي زر الحالة لتغييرها، و«نسخ التقرير» لنسخ تقرير مختصر تلصقينه في نور أو في ملف الشواهد.",
      body: `<div class="tabs" id="rep-flt" role="group" aria-label="تصفية الأعمال"><button type="button" data-f="all" aria-pressed="true">الكل</button><button type="button" data-f="1" aria-pressed="false">نُفّذ</button><button type="button" data-f="0" aria-pressed="false">أُعدّ ولم يُنفّذ بعد</button><button type="button" data-f="noev" aria-pressed="false">شاهده لم يُحفظ</button></div>
        <p class="caption" id="rep-lead"></p><div class="rep-grid" id="rep-list"></div>
        <p class="caption">جُمعت هذه الأعمال من «رشا» ومحادثات التوجيه في Codex ومنصة «المساعد الرقمي»، دون أسماء الطالبات أو تفاصيل الحالات.</p>` },
    { id: "myforms", label: "الاستبانات والنماذج", fold: true, caption: "«فتح النموذج» هو الرابط الذي ترسلينه للمجيبات. «التعديل والردود» يفتح النموذج في حسابك على Google، ولا يعمل إلا من حسابك. الردود تبقى في Google ولا تُنقل إلى هذه الصفحة.",
      body: `<p class="caption" id="frm-lead"></p><div class="rep-grid" id="frm-list"></div>` },
    { id: "kit", label: "الحقائب والملفات", fold: true, caption: "الروابط تفتح ملفاتك في Google Drive، ولا تعمل إلا من حسابك. الملفات التي فيها بيانات طالبات تبقى في Drive.",
      body: `<p class="caption" id="kit-lead"></p><div id="kit-list"></div>` },
    { id: "import", label: "نقل بيانات اللوحة القديمة", fold: true, caption: "مرة واحدة فقط: انسخي بياناتك من «لوحة الموجهة الطلابية» القديمة بزر «نقل بياناتي إلى الموقع»، ثم الصقيها هنا. تُحفظ في هذا الجهاز.",
      body: `<textarea id="imp-text" rows="5" aria-label="البيانات المنسوخة من اللوحة القديمة" placeholder="الصقي هنا ما نسختِه من اللوحة القديمة"></textarea>
        <div class="row-add"><button type="button" class="act" id="imp-go">استيراد</button><span class="caption" id="imp-msg" role="status"></span></div>` },
];
const sections = $("sections");
let anchor = $("donelog");
NEW.forEach(S => {
    const body = `<div class="section-body">${S.caption ? `<p class="caption">${esc(S.caption)}</p>` : ""}${S.body}</div>`;
    const title = `<h2 id="${S.id}-title">${esc(S.label)}</h2>`;
    const html = S.fold ? `<details class="section" id="${S.id}"><summary>${title}</summary>${body}</details>` : `<section class="section" id="${S.id}" aria-labelledby="${S.id}-title">${title}${body}</section>`;
    if (S.id === "import" || !anchor) sections.insertAdjacentHTML("beforeend", html);
    else { anchor.insertAdjacentHTML("afterend", html); anchor = $(S.id); }
});
// روابط الأقسام في الشريط، بعد «سجل المنجزات»
const links = $("section-links"), after = links.querySelector('a[href="#donelog"]');
const navHtml = NEW.map(S => `<a href="#${S.id}">${esc(S.label)}</a>`).join("");
if (after) after.insertAdjacentHTML("afterend", navHtml); else links.insertAdjacentHTML("beforeend", navHtml);
// زر «تحليل النتائج»: لوحة المتابعة الإدارية إن حُفظ رابطها في هذا الجهاز، وإلا رابط المعلمات
const forms = document.querySelector(".forms-link");
const hot = document.createElement("a");
hot.className = "forms-link analysis-link"; hot.target = "_blank"; hot.rel = "noopener";
const setHot = () => { const a = myLinks().analysisAdmin; hot.href = a || TEACHER_URL; hot.textContent = "تحليل النتائج"; hot.title = a ? "لوحة المتابعة (رابطك الإداري)" : "رابط المعلمات. استوردي بيانات اللوحة القديمة ليصبح رابطك الإداري"; };
setHot(); forms?.before(hot);

// ===== سجل أعمالي =====
let rf = "all";
const rSt = R => { const o = W.rep[R[0]]; return o && o.st !== undefined ? o.st : R[4]; };
const rEv = R => !!(W.rep[R[0]] && W.rep[R[0]].ev);
function rep() {
    const done = REP.filter(R => rSt(R)).length, sv = REP.filter(rEv).length;
    $("rep-lead").textContent = REP.length + " عملًا موثقًا: " + done + " نُفّذ، و" + (REP.length - done) + " أُعدّ. الشواهد المحفوظة " + sv + " من " + REP.length + ".";
    const list = REP.filter(R => rf === "all" || (rf === "noev" ? !rEv(R) : String(rSt(R)) === rf));
    $("rep-list").innerHTML = list.length ? list.map(R => {
        const d = rSt(R), e = rEv(R);
        return `<article class="rc ${d ? "d" : ""}"><small>${esc(R[1])}</small><h3>${esc(R[2])}</h3><p>${esc(R[3])}</p>
            ${R[5].length ? `<div class="badges">${R[5].map(i => `<span class="badge">${esc(OLD_EV[i][0])}</span>`).join("")}</div>` : ""}
            <p class="caption">الشاهد: ${esc(R[6])}${R[7] ? ` · <a href="${esc(R[7])}" target="_blank" rel="noopener">فتح الشاهد</a>` : ""}</p>
            <div class="rc-ctl"><button type="button" class="act soft st" data-rs="${R[0]}" aria-label="تغيير الحالة">${d ? "نُفّذ" : "أُعدّ"}</button>
            <label class="choice"><input type="checkbox" data-re="${R[0]}" ${e ? "checked" : ""}>الشاهد محفوظ</label>
            <button type="button" class="act soft" data-rc="${R[0]}">نسخ التقرير</button></div></article>`;
    }).join("") : `<p class="caption">لا أعمال في هذا التصنيف.</p>`;
}
$("rep-flt").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; rf = b.dataset.f; $("rep-flt").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); rep(); });
$("rep-list").addEventListener("change", e => { const k = e.target.dataset.re; if (!k) return; W.rep[k] = { ...W.rep[k], ev: e.target.checked ? 1 : 0 }; saveW(); rep(); });
$("rep-list").addEventListener("click", async e => {
    const s = e.target.dataset.rs, c = e.target.dataset.rc;
    if (s) { const R = REP.find(x => x[0] === s); W.rep[s] = { ...W.rep[s], st: rSt(R) ? 0 : 1 }; saveW(); rep(); return; }
    if (!c) return;
    const R = REP.find(x => x[0] === c);
    const t = ["تقرير تنفيذ: " + R[2], "التاريخ: " + R[1], "المنفذة: الموجهة الطلابية", "الحالة: " + (rSt(R) ? "نُفّذ" : "أُعدّ"), "ما أُنجز: " + R[3]]
        .concat(R[5].length ? ["المؤشرات التي يخدمها: " + R[5].map(i => OLD_EV[i][0]).join("، ")] : [], ["الشواهد: " + R[6] + (R[7] ? " — " + R[7] : "")]).join("\n");
    try { await navigator.clipboard.writeText(t); e.target.textContent = "نُسخ ✓"; } catch (x) { e.target.textContent = "تعذر النسخ"; }
    setTimeout(() => { e.target.textContent = "نسخ التقرير"; }, 2000);
});

// ===== الاستبانات والنماذج =====
const icon = p => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function frm() {
    $("frm-lead").textContent = FRM.length + " نموذجًا واستبانة، منها " + FRM.filter(F => F[5]).length + " برابط جاهز للفتح.";
    $("frm-list").innerHTML = FRM.map(F => {
        const L = [];
        if (F[5]) L.push(`<a class="act" href="${esc(F[5])}" target="_blank" rel="noopener">فتح النموذج</a>`);
        if (F[6]) L.push(`<a class="act soft" href="${esc(F[6])}" target="_blank" rel="noopener">التعديل والردود</a>`);
        if (!L.length) L.push(`<span class="caption">الرابط ليس محفوظًا هنا، ابحثي عنه بالاسم في حسابك</span>`);
        return `<article class="rc fc"><div class="fc-hd">${icon(FIC[F[7]])}<div><h3>${esc(F[0])}</h3><small>${esc(F[1])} · ${esc(F[2])} · ${esc(F[3])}</small></div></div><p>${esc(F[4])}</p><div class="rc-ctl">${L.join("")}</div></article>`;
    }).join("");
}
function kit() {
    let n = 0, l = 0;
    $("kit-list").innerHTML = KIT.map(([g, items]) => `<h3>${esc(g)}</h3><div class="rep-grid">${items.map(K => {
        n++; const L = [];
        if (K[2]) L.push(`<a class="act" href="${esc(K[2])}" target="_blank" rel="noopener">${esc(K[3])}</a>`);
        if (K[4]) L.push(`<a class="act soft" href="${esc(K[4])}" target="_blank" rel="noopener">${esc(K[5])}</a>`);
        if (L.length) l++;
        return `<article class="rc fc"><div class="fc-hd">${icon(KIC)}<h3>${esc(K[0])}</h3></div><p>${esc(K[1])}</p>${K[6] ? `<p class="caption">${esc(K[6])}</p>` : ""}${L.length ? `<div class="rc-ctl">${L.join("")}</div>` : ""}</article>`;
    }).join("")}</div>`).join("");
    $("kit-lead").textContent = n + " ملفًا وحقيبة في " + KIT.length + " مجموعات، منها " + l + " برابط في Google Drive.";
}

// ===== الاستيراد =====
$("imp-go").addEventListener("click", () => {
    const msg = $("imp-msg");
    let p;
    try { p = JSON.parse($("imp-text").value.trim()); } catch (e) { msg.textContent = "النص غير صحيح. انسخيه كاملًا من اللوحة القديمة ثم الصقيه."; return; }
    if (!p || p.kind !== "mowajjiha-board-export") { msg.textContent = "هذا ليس نص النقل من اللوحة القديمة."; return; }
    let r;
    try { r = window.tawjeehBoard.importOld(p); } catch (e) { msg.textContent = "تعذر الاستيراد: " + e.message; return; }
    let rc = 0;
    Object.entries(p.rep || {}).forEach(([id, o]) => { if (REP.some(R => R[0] === id) && o && typeof o === "object") { W.rep[id] = { ...W.rep[id], ...o }; rc++; } });
    saveW();
    if (p.adminUrl && /^https:\/\/script\.google\.com\//.test(p.adminUrl)) { const m = myLinks(); m.analysisAdmin = p.adminUrl; localStorage.setItem(LINKS, JSON.stringify(m)); setHot(); }
    const parts = ["نُقلت " + r.tasks + " مهمة منجزة", r.custom + " مهمة مستجدة", r.ev + " شاهدًا", rc + " حالة في سجل أعمالي"];
    if (r.noor) parts.push("أرقام نور");
    if (p.adminUrl) parts.push("رابط لوحة تحليل النتائج الإداري");
    msg.textContent = parts.join("، ") + "." + (r.evMissed.length ? " شواهد بلا مقابل في الموقع: " + r.evMissed.join("، ") + "." : "") + " ستُحدَّث الصفحة الآن.";
    setTimeout(() => location.reload(), 4000);
});

rep(); frm(); kit();

// ===== السجل الموحد للتنفيذ =====
// يقرأ ثلاثة مصادر ويعرضها مرة واحدة: السجل الموحد (tawjeeh1448.rec.*)، وسجل أعمالي السابق (REP)، وسجل المنجزات (done-log.json).
// لا يحذف شيئًا ولا يغيّر المصادر القديمة. يُشغَّل بعد تحميل sync.js (الذي يعرّف TawjeehRecords).
const OLD_EV_S = ["S1", "S3", "S4", "S5", "S6", "S7", "", "", ""];            // ترتيب OLD_EV ← مؤشرات التقويم المدرسي (6–8 مؤشرات نافس)
const DONE_REP = { "2026-12-03-001": "r50", "2026-12-03-002": "r51", "2026-12-15-001": "r52" }; // نفس العمل مسجَّل في المصدرين
const STAGE_LABEL = { "معد": "معد · لم يُنفّذ", "منفذ": "منفذ · غير موثق", "موثق": "موثق", "قيد المراجعة": "قيد المراجعة", "معتمد": "معتمد (بإقرارك)" };
const STAGE_KIND = { "معد": "", "منفذ": "need", "موثق": "have", "قيد المراجعة": "have", "معتمد": "have" };
const SRC_LABEL = { rec: "تقرير في نماذجي", rep: "السجل السابق", done: "سجل المنجزات" };
const dText = v => { const d = new Date(v + "T12:00:00"); return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(d); };
let UNI = [];
// تقرأ منها صفحة الأسبوع (board.js) حالة كل برنامج، فالمصدر واحد. convert: فتح عمل من سجل المنجزات في بطاقته بمعرّفه نفسه.
window.tawjeehWorks = {
    list: () => UNI,
    convert(id) {
        const u = UNI.find(x => x.id === id && x.src === "done");
        if (!u || !/^[A-Za-z0-9_-]{1,40}$/.test(id)) return false;
        openAsReport(u);
        return true;
    },
};
const progName = id => (typeof DONE !== "undefined" && DONE.programs.get(id)) || id || "";

function unified() {
    const RR = window.TawjeehRecords;
    const recs = RR ? RR.list() : [];
    const hidden = new Set(recs.map(r => r.legacyId).filter(Boolean));
    const out = recs.map(r => {
        const L = r.links || {};
        const missing = [];
        if (r.executed !== false && !r.snapshot) missing.push("صورة التقرير");
        if (r.executed !== false && !(r.photos || []).length && !(Array.isArray(r.classes) && r.evidenceUrl)) missing.push(Array.isArray(r.classes) ? "صورة تنفيذ أو رابط شاهد" : "صور التنفيذ");
        if ((L.groups || []).length && !(L.itemsMet || []).length) missing.push("تأكيد متطلبات بنود الاستمارة");
        return { src: "rec", id: r.id, title: r.programTitle || progName(r.program) || "تنفيذ", desc: [r.target, r.classroom && "الفصل: " + r.classroom, r.beneficiaries && "المستفيدات: " + r.beneficiaries, (r.methods || []).join("، ")].filter(Boolean).join(" · "),
            date: r.date, when: dText(r.date), week: L.week || RR.weekOf(r.date), evidenced: RR.hasEvidence(r),
            weeks: [...new Set((Array.isArray(r.classes) && r.classes.length ? r.classes.map(c => RR.weekOf(c.date)) : [RR.weekOf(r.date)]).filter(Boolean))], program: r.program || "", stage: RR.stageOf(r), indicators: L.indicators || [], elements: L.elements || [],
            groups: L.groups || [], itemsMet: L.itemsMet || [], evidence: [r.snapshot && "صورة التقرير في «شواهدي»", (r.photos || []).length && (r.photos.length + " صورة في هذا الجهاز"), r.evidenceUrl && "رابط Drive"].filter(Boolean).join("، ") || "لا شاهد بعد",
            open: "./forms.html?record=" + encodeURIComponent(r.id) + "#report", ext: r.evidenceUrl || "", missing, rev: r.rev || 1,
            sent: window.TawjeehReports?.info(r.id) || null, notes: [window.TawjeehReports?.describe(r)].filter(Boolean) };
    });
    const doneEntries = typeof DONE !== "undefined" ? DONE.entries : [];
    const mergedRep = new Set(doneEntries.map(e => DONE_REP[e.id]).filter(Boolean));
    // السجل السابق: الحالة والشاهد من مصدر واحد (الأصل في REP، وتغييرك في tawjeeh1448.worklog.v1 بالمعرّف نفسه)
    REP.forEach(R => {
        if (hidden.has(R[0]) || mergedRep.has(R[0])) return;
        const o = W.rep[R[0]] || {}, st = rSt(R), mark = rEv(R), link = !!R[7];
        const stage = !st ? "معد" : (mark || link) ? "موثق" : "منفذ";
        const notes = [];
        if (o.st !== undefined && Number(o.st) !== Number(R[4])) notes.push("غيّرتِ حالته يدويًا (كانت في السجل: " + (R[4] ? "نُفّذ" : "أُعدّ") + ")");
        if (!st && (mark || link)) notes.push("له شاهد لكنه «معد»: الشاهد لا يعني التنفيذ");
        const evidence = [link && "رابط الشاهد في Drive", mark && "أشّرتِ أن الشاهد محفوظ", R[6] && "المذكور: " + R[6]].filter(Boolean).join("، ") || "لا شاهد";
        out.push({ src: "rep", id: R[0], title: R[2], desc: R[3], date: "", when: R[1], week: null, program: "", stage,
            indicators: [...new Set(R[5].map(i => OLD_EV_S[i]).filter(Boolean))], nafes: R[5].some(i => i >= 6), elements: [], groups: [], itemsMet: [],
            evidence, ext: R[7] || "", missing: stage === "منفذ" ? ["الشاهد غير محفوظ"] : [], notes, repId: R[0], mark });
    });
    // سجل المنجزات (done-log.json): يبقى «نُفذ» كما في ملفه؛ الأعمال الثلاثة المسجلة أيضًا في السجل السابق تُعرض مرة واحدة
    doneEntries.forEach(e => {
        const repId = DONE_REP[e.id], R = repId ? REP.find(x => x[0] === repId) : null;
        if (hidden.has(e.id) || (repId && hidden.has(repId))) return;
        const mark = R ? rEv(R) : false;
        const notes = [];
        if (R) notes.push("مسجّل أيضًا في السجل السابق بعنوان «" + R[2] + "»، فيُعرض مرة واحدة");
        if (R && !rSt(R)) notes.push("تعارض: سجل المنجزات يقول «نُفذ» والسجل السابق «أُعدّ»؛ المعروض «نُفذ» من سجل المنجزات");
        out.push({ src: "done", id: e.id, title: e.title, desc: [e.type, e.source && "من " + e.source, e.note].filter(Boolean).join(" · "),
            date: e.date, when: dText(e.date), week: e.week || null, type: e.type || "", program: e.program || "", stage: mark ? "موثق" : "منفذ", indicators: e.indicators || [], elements: [], groups: [], itemsMet: [],
            evidence: mark ? "أشّرتِ أن الشاهد محفوظ" + (R && R[6] ? " (" + R[6] + ")" : "") : "لا شاهد محفوظ", ext: "", missing: mark ? [] : ["الشاهد غير محفوظ"], notes, repId: repId || "", mark });
    });
    out.forEach(u => { if (u.src !== "rec") u.open = "#uni-card-" + u.src + "-" + u.id; });
    return out.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
const stageText = u => u.stage === "معتمد" && u.sent ? "معتمد من المديرة" : STAGE_LABEL[u.stage] || u.stage;
const stageBadge = u => `<span class="badge ${STAGE_KIND[u.stage]}">${esc(stageText(u))}</span>`;
const indName = id => { const i = (window.TawjeehRecords?.INDICATORS || []).find(x => x.id === id); return i ? id + " " + i.short : id; };
function uniCard(u) {
    const tags = [stageBadge(u), `<span class="badge goal">${esc(SRC_LABEL[u.src])}</span>`];
    if (u.program) tags.push(`<span class="badge">${esc(progName(u.program))}</span>`);
    if (u.week) tags.push(`<span class="badge">الأسبوع ${u.week}</span>`);
    const links = [...u.indicators.map(id => `<span class="badge have">${esc(indName(id))}</span>`), ...u.elements.map(n => `<span class="badge goal">العنصر ${n}</span>`),
        ...(u.nafes ? ['<span class="badge goal">نافس</span>'] : []), ...u.groups.map(f => `<span class="badge">${esc(window.TawjeehRecords.itemId(f))}${u.itemsMet.some(id => { const g = window.TawjeehRecords.GROUPS.find(x => x.first === f); return g && Number(id.slice(1)) >= f && Number(id.slice(1)) < f + g.items.length; }) ? " ✓" : ""}</span>`)];
    const key = esc(u.src + ":" + u.id), ctl = [];
    if (u.src === "rec") ctl.push(`<a class="act soft" href="${esc(u.open)}">فتح التقرير وتعديله</a>`);
    else ctl.push(`<button type="button" class="act soft" data-uopen="${key}">فتحه تقريرًا وتعديله</button>`);
    if (u.src === "rep") ctl.push(`<button type="button" class="act soft st" data-ust="${esc(u.id)}" aria-label="تغيير الحالة، الحالية: ${u.stage === "معد" ? "أُعدّ" : "نُفّذ"}">${u.stage === "معد" ? "أُعدّ ← نُفّذ" : "نُفّذ ← أُعدّ"}</button>`);
    if (u.repId) ctl.push(`<label class="choice"><input type="checkbox" data-uev="${esc(u.repId)}" ${u.mark ? "checked" : ""}>الشاهد محفوظ</label>`);
    if (u.sent?.approvedAt) ctl.push(`<button type="button" class="act soft" data-ureport="${esc(u.id)}">${u.sent.state === "approved" ? "فتح التقرير المعتمد" : "فتح النسخة المعتمدة السابقة"}</button>`);
    ctl.push(`<button type="button" class="act soft" data-ucopy="${key}">نسخ التقرير</button>`);
    return `<article class="rc ${u.stage === "معد" ? "" : "d"}" id="uni-card-${esc(u.src + "-" + u.id)}" data-uni="${key}"><small>${esc(u.when || "بلا تاريخ")}</small><h3>${esc(u.title)}</h3>
        <div class="badges">${tags.join("")}</div>${u.desc ? `<p>${esc(u.desc)}</p>` : ""}
        ${links.length ? `<div class="badges" aria-label="الروابط">${links.join("")}</div>` : ""}
        <p class="caption">الشاهد: ${esc(u.evidence)}${u.ext ? ` · <a href="${esc(u.ext)}" target="_blank" rel="noopener">فتح الشاهد</a>` : ""}${u.rev > 1 ? " · عُدّل " + (u.rev - 1) + " مرة" : ""}</p>
        ${(u.notes || []).map(n => `<p class="caption uni-note">${esc(n)}</p>`).join("")}
        ${u.missing.length ? `<p class="caption uni-missing">ينقص: ${esc(u.missing.join("، "))}</p>` : ""}
        <div class="rc-ctl">${ctl.join("")}</div></article>`;
}
// نص التقرير المختصر لكل عمل (يُلصق في نور أو ملف الشواهد)
function uniText(u) {
    const RR = window.TawjeehRecords;
    if (u.src === "rep") {
        const R = REP.find(x => x[0] === u.id);
        return ["تقرير تنفيذ: " + R[2], "التاريخ: " + R[1], "المنفذة: الموجهة الطلابية", "الحالة: " + (rSt(R) ? "نُفّذ" : "أُعدّ"), "ما أُنجز: " + R[3]]
            .concat(R[5].length ? ["المؤشرات التي يخدمها: " + R[5].map(i => OLD_EV[i][0]).join("، ")] : [], ["الشواهد: " + R[6] + (R[7] ? " — " + R[7] : "")]).join("\n");
    }
    if (u.src === "rec") {
        const r = RR.get(u.id) || {};
        const line = (label, v) => (Array.isArray(v) ? v.length : v) ? [label + ": " + (Array.isArray(v) ? v.join("، ") : v)] : [];
        return ["تقرير تنفيذ: " + u.title, ...line("التاريخ", u.when), "المنفذة: الموجهة الطلابية", "الحالة: " + stageText(u), ...line("الفئة المستهدفة", r.target), ...line("الفصل", r.classroom),
            ...line("المستفيدات", r.beneficiaries), ...line("الأساليب", r.methods), ...line("الأهداف", r.objectives), ...line("النتائج", r.outcomes), ...line("ملاحظة النتائج", r.outcomeNote),
            ...line("التوصيات", r.recommendations), ...line("المؤشرات", u.indicators.map(indName)), "الشواهد: " + u.evidence + (u.ext ? " — " + u.ext : "")].join("\n");
    }
    return ["تقرير تنفيذ: " + u.title, "التاريخ: " + u.when, "المنفذة: الموجهة الطلابية", "الحالة: " + (STAGE_LABEL[u.stage] || u.stage), ...(u.desc ? ["ما أُنجز: " + u.desc] : []),
        ...(u.program ? ["البرنامج: " + progName(u.program)] : []), ...(u.indicators.length ? ["المؤشرات: " + u.indicators.map(indName).join("، ")] : []), "الشواهد: " + u.evidence].join("\n");
}
// فتح عمل قديم في «تقرير تنفيذ برنامج»: يُحفظ تقريرًا مربوطًا بمعرّفه القديم، فيظهر مرة واحدة ويبقى القديم محفوظًا.
function openAsReport(u) {
    const d = { legacyId: u.id, title: u.title, date: u.date || "", when: u.when || "", desc: u.desc || "", program: u.program || "", executed: u.stage !== "معد", evidenceUrl: u.ext || "", indicators: u.indicators || [] };
    try { sessionStorage.setItem("tawjeeh1448.legacyOpen", JSON.stringify(d)); } catch (e) { /* يكمل بلا تعبئة */ }
    location.href = "./forms.html?legacy=" + encodeURIComponent(u.id) + "#report";
}
const findUni = key => UNI.find(u => u.src + ":" + u.id === key);
function renderUnified() {
    const box = $("uni-list");
    if (!box) return;
    UNI = unified();
    window.dispatchEvent(new CustomEvent("tawjeeh-works"));
    const count = s => UNI.filter(u => u.stage === s).length;
    $("uni-tiles").innerHTML = [["الأعمال كلها", UNI.length, "بلا تكرار"], ["منفذ وموثق", count("موثق") + count("قيد المراجعة") + count("معتمد"), "له شاهد"], ["منفذ غير موثق", count("منفذ"), "يحتاج شاهدًا"], ["معد", count("معد"), "لم يُنفّذ بعد"]]
        .map(([l, v, d], i) => `<div class="tile${i === 2 && v ? " warning" : ""}"><strong>${v}</strong><b>${esc(l)}</b><small>${esc(d)}</small></div>`).join("");
    const fill = (id, opts) => { const s = $(id), cur = s.value; s.innerHTML = `<option value="">الكل</option>` + opts.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(""); s.value = opts.some(o => String(o[0]) === cur) ? cur : ""; };
    fill("uni-prog", [...new Set(UNI.map(u => u.program).filter(Boolean))].sort().map(p => [p, progName(p)]));
    fill("uni-ind", (window.TawjeehRecords?.INDICATORS || []).map(i => [i.id, i.id + " " + i.short]).concat([["nafes", "نافس"]]));
    fill("uni-week", Object.keys(typeof WEEK_LABEL !== "undefined" ? WEEK_LABEL : {}).map(w => [w, "الأسبوع " + w]));
    const q = $("uni-q").value.trim(), st = $("uni-stage").value, src = $("uni-src").value, pg = $("uni-prog").value, ind = $("uni-ind").value, wk = $("uni-week").value, miss = $("uni-missing").checked;
    const shown = UNI.filter(u => (!q || [u.title, u.desc, u.when, progName(u.program)].join(" ").includes(q)) && (!st || u.stage === st) && (!src || u.src === src) && (!pg || u.program === pg)
        && (!ind || (ind === "nafes" ? u.nafes : u.indicators.includes(ind))) && (!wk || String(u.week) === wk) && (!miss || u.missing.length));
    const recNow = UNI.filter(u => u.src === "rec").length;
    const conv = UNI.filter(u => u.src === "rec" && (window.TawjeehRecords.get(u.id) || {}).legacyId).length;
    const reps = n => n === 1 ? "تقرير واحد" : n === 2 ? "تقريران" : n >= 3 && n <= 10 ? n + " تقارير" : n + " تقريرًا";
    $("uni-lead").textContent = "يظهر " + shown.length + " من " + UNI.length + " عملًا (" + reps(recNow) + " في نماذجي" + (conv ? "، منها " + conv + " من السجل السابق بعد تحويلها" : "") + "، و" + UNI.filter(u => u.src === "rep").length + " من السجل السابق، و" + UNI.filter(u => u.src === "done").length + " من سجل المنجزات). الأعمال الثلاثة المسجلة في سجل المنجزات والسجل السابق معًا تظهر مرة واحدة.";
    box.innerHTML = shown.length ? shown.map(uniCard).join("") : `<p class="caption">لا أعمال بهذه التصفية.</p>`;
    renderTerm(); renderOverlays(); renderHome(); renderPrograms();
}
// ===== الملخص السريع في الرئيسية: من UNI نفسه =====
function renderHome() {
    const RR = window.TawjeehRecords, tiles = $("home-tiles");
    if (!tiles || !RR) return;
    const count = s => UNI.filter(u => u.stage === s).length;
    const tile = ([l, v, d, warn]) => `<div class="tile${warn && v ? " warning" : ""}"><strong>${esc(String(v))}</strong><b>${esc(l)}</b><small>${esc(d)}</small></div>`;
    tiles.innerHTML = [["أعمالي كلها", UNI.length, "كل عمل مرة واحدة"], ["موثق", count("موثق"), "له شاهد، قبل المراجعة"], ["منفذ غير موثق", count("منفذ"), "يحتاج شاهدًا", 1], ["معد", count("معد"), "لم يُنفّذ بعد"],
        ["قيد المراجعة", count("قيد المراجعة"), "تقارير عند المديرة"], ["معتمد", count("معتمد"), "باعتماد المديرة"]].map(tile).join("");
    const recs = UNI.filter(u => u.src === "rec");
    const allItems = RR.GROUPS.reduce((n, g) => n + g.items.length, 0);
    const met = new Set(recs.flatMap(u => u.itemsMet));
    const sup = new Set();
    recs.forEach(u => u.groups.forEach(f => { const g = RR.GROUPS.find(x => x.first === f); if (g) g.items.forEach((_, i) => { const id = RR.itemId(f + i); if (!met.has(id)) sup.add(id); }); }));
    const inds = RR.INDICATORS.filter(i => UNI.some(u => u.indicators.includes(i.id))).length;
    $("home-eval").innerHTML = [["بنود استوفت متطلبها", met.size + " من " + allItems, "بتأكيدك في خريطة الربط"], ["بنود عليها شاهد داعم فقط", sup.size, "لا تُحتسب «نُفذ»"],
        ["مؤشرات لها عمل مرتبط", inds + " من " + RR.INDICATORS.length, "وجود عمل لا يعني تحقق المؤشر"]].map(tile).join("");
}
// ===== البرامج: من programs.json وأسابيع الخطة، وأعمال كل برنامج من UNI =====
function renderPrograms() {
    const box = $("prog-list");
    if (!box || typeof DONE === "undefined") return;
    const weeks = {};
    if (typeof WEEK_PROGRAMS !== "undefined") Object.entries(WEEK_PROGRAMS).forEach(([w, ps]) => ps.forEach(p => { (weeks[p] = weeks[p] || []).push(Number(w)); }));
    const ids = DONE.programs.size ? [...DONE.programs.keys()] : Object.keys(weeks).sort();
    box.innerHTML = ids.length ? ids.map(id => {
        const mine = UNI.filter(u => u.program === id), ex = mine.filter(u => u.stage !== "معد").length;
        const wk = (weeks[id] || []).sort((a, b) => a - b);
        return `<article class="rc fc"><small>${esc(id)}${wk.length ? " · الأسبوع " + wk.join("، ") : ""}</small><h3>${esc(progName(id))}</h3>
            <p class="caption">${mine.length ? "في سجل أعمالي: " + mine.length + " (منفذ " + ex + "، معد " + (mine.length - ex) + ")" : "لا أعمال مسجلة لهذا البرنامج بعد"}</p>
            <div class="rc-ctl">${id === "P16" ? "" : `<a class="act soft" href="./forms.html?program=${encodeURIComponent(id)}#report">فتح بطاقة البرنامج</a>`}${mine.length ? `<button type="button" class="act soft" data-prog="${esc(id)}">أعماله في سجل أعمالي</button>` : ""}</div></article>`;
    }).join("") : `<p class="caption">تعذّر تحميل قائمة البرامج الآن.</p>`;
}
// ===== التقرير الفصلي: من التنفيذات المسجّلة نفسها =====
function termText() {
    const ex = UNI.filter(u => u.stage !== "معد");
    const by = (key, label) => { const m = {}; ex.forEach(u => (Array.isArray(u[key]) ? u[key] : [u[key]]).filter(Boolean).forEach(k => { m[k] = (m[k] || 0) + 1; })); return Object.entries(m).map(([k, n]) => label(k) + ": " + n); };
    const benef = ex.filter(u => u.src === "rec").reduce((s, u) => s + (Number((window.TawjeehRecords.get(u.id) || {}).beneficiaries) || 0), 0);
    return ["التقرير الفصلي لأعمال التوجيه الطلابي — الابتدائية العاشرة بالرس — الفصل الأول 1448هـ", "",
        "الأعمال المنفذة: " + ex.length + " (موثق " + ex.filter(u => STAGE_KIND[u.stage] === "have").length + "، غير موثق " + ex.filter(u => u.stage === "منفذ").length + ")، والمعدة ولم تُنفّذ: " + UNI.filter(u => u.stage === "معد").length + ".",
        "مجموع المستفيدات في تقارير نماذجي: " + benef + ".", "", "حسب البرنامج:", ...by("program", progName), "", "حسب مؤشر التقويم الخارجي:", ...by("indicators", indName), "", "حسب عنصر السلم:", ...by("elements", n => "العنصر " + n), "",
        "الأعمال المنفذة:", ...ex.map(u => "- " + (u.when || "بلا تاريخ") + ": " + u.title + " (" + STAGE_LABEL[u.stage] + ")"), "",
        "ملاحظة: هذا التقرير يجمع ما سُجّل فقط. ما يُرصد في نور يُؤخذ من نور نفسه، واعتماد المديرة لا يُفترض."].join("\n");
}
function renderTerm() {
    const body = $("uni-term-body");
    if (!body) return;
    body.innerHTML = `<pre class="uni-term">${esc(termText())}</pre><div class="rc-ctl"><button type="button" class="act" id="uni-term-copy">نسخ التقرير</button><button type="button" class="act soft" id="uni-term-print">طباعة</button></div>`;
}
// ===== روابط السجل الموحد داخل الأقسام الأخرى (استمارة المديرة، العناصر، المؤشرات، مهام الأسبوع) =====
function uniBlock(list, title) {
    return `<strong>${esc(title)} (${list.length})</strong><ul class="checklist linked-list">${list.map(u => `<li><span class="linked-mark" aria-hidden="true">✓</span><span>${esc(u.title)} ${stageBadge(u)}
        <small>${esc(u.when)}${u.missing.length ? " · ينقص: " + esc(u.missing.join("، ")) : ""}</small> <a href="${esc(u.open)}">${u.src === "rec" ? "فتح التقرير" : "عرضه في سجل أعمالي"}</a></span></li>`).join("")}</ul>`;
}
function setBlock(host, cls, html) {
    if (!host) return;
    let el = host.querySelector(":scope > ." + cls);
    if (!html) { el?.remove(); return; }
    if (!el) { el = document.createElement("div"); el.className = "ev-linked has " + cls; host.prepend(el); }
    el.innerHTML = html;
}
function renderOverlays() {
    const RR = window.TawjeehRecords;
    if (!RR) return;
    const recs = UNI.filter(u => u.src === "rec");
    // بنود استمارة المديرة: الحالة الأصلية تبقى، ويُضاف بجانبها ما في سجل أعمالي
    document.querySelectorAll('th[scope="row"]').forEach(th => {
        const id = th.textContent.trim();
        if (!/^M\d{3}$/.test(id)) return;
        const n = Number(id.slice(1)), g = RR.GROUPS.find(x => n >= x.first && n < x.first + x.items.length);
        const cell = th.parentElement.children[2];
        if (!g || !cell) return;
        cell.querySelector(".uni-item")?.remove();
        const met = recs.filter(u => u.itemsMet.includes(id)), sup = recs.filter(u => u.groups.includes(g.first) && !u.itemsMet.includes(id));
        if (!met.length && !sup.length) return;
        const span = document.createElement("span");
        span.className = "uni-item";
        const a = (u, t) => `<a href="${esc(u.open)}">${esc(t)}</a>`;
        span.innerHTML = met.length ? `<span class="badge have">استوفى متطلبه في تنفيذ</span> ${met.map(u => a(u, u.when)).join("، ")}`
            : `<span class="badge">شاهد داعم، لم يُؤكَّد المتطلب</span> ${sup.map(u => a(u, u.when)).join("، ")}`;
        cell.append(" ", span);
    });
    // عناصر السلم
    RR.ELEMENTS.forEach(e => {
        const card = $("element-" + e.n), mine = recs.filter(u => u.elements.includes(e.n));
        setBlock(card?.querySelector(".card-body"), "uni-el", mine.length ? uniBlock(mine, "أعمال من «سجل أعمالي» تدعم هذا العنصر (شاهد داعم)") : "");
    });
    // مؤشرات التقويم الخارجي (البطاقات بنفس ترتيب SCHOOL_IND)
    // كل أعمال «سجل أعمالي» المرتبطة بالمؤشر (تقارير نماذجي والسجل السابق وسجل المنجزات)، كل عمل مرة واحدة.
    if (typeof SCHOOL_IND !== "undefined") SCHOOL_IND.forEach((ind, i) => {
        const card = document.querySelectorAll("#external details.card")[i], mine = UNI.filter(u => u.indicators.includes(ind.id));
        setBlock(card?.querySelector(".card-body"), "uni-ind", mine.length ? uniBlock(mine, "أعمال من «سجل أعمالي» مرتبطة بهذا المؤشر (شاهد داعم، لا يعني تحقق المؤشر)")
            : `<strong>أعمال من «سجل أعمالي»: لا أعمال مرتبطة بعد</strong>`);
        const badges = card?.querySelector(".badges");
        if (badges) {
            let b = badges.querySelector(".uni-ind-count");
            if (!b) { b = document.createElement("span"); badges.append(b); }
            b.className = "badge uni-ind-count " + (mine.length ? "have" : "");
            b.textContent = "أعمال مرتبطة: " + mine.length;
        }
    });
    // مهام الأسبوع المعروض
    const tasks = $("week-tasks");
    if (tasks) {
        const m = /الأسبوع\s+(\d+)/.exec(tasks.querySelector(".week-name strong")?.textContent || "");
        const w = m ? Number(m[1]) : null;
        let box = $("uni-week-box");
        if (!box) { box = document.createElement("div"); box.id = "uni-week-box"; tasks.after(box); }
        // برامج الأسبوع ظاهرة ببطاقاتها في الأعلى؛ هنا بقية أعمال الأسبوع فقط
        const own = typeof WEEK_PROGRAMS !== "undefined" ? WEEK_PROGRAMS[w] || [] : [];
        const mine = UNI.filter(u => w && u.week === w && !(u.src === "rec" && own.includes(u.program)));
        box.className = mine.length ? "ev-linked has" : "";
        box.innerHTML = mine.length ? uniBlock(mine, "أعمال أخرى هذا الأسبوع في «سجل أعمالي»") : "";
    }
}
function startUnified() {
    ["uni-q", "uni-stage", "uni-src", "uni-prog", "uni-ind", "uni-week", "uni-missing"].forEach(id => $(id)?.addEventListener(id === "uni-q" ? "input" : "change", renderUnified));
    $("uni-term")?.addEventListener("click", async e => {
        if (e.target.id === "uni-term-copy") { try { await navigator.clipboard.writeText(termText()); e.target.textContent = "نُسخ ✓"; } catch (x) { e.target.textContent = "تعذر النسخ"; } }
        if (e.target.id === "uni-term-print") {
            const w = window.open("", "_blank");
            if (!w) return;
            w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>التقرير الفصلي</title><style>body{font-family:system-ui,sans-serif;padding:24px;line-height:1.8}pre{white-space:pre-wrap;font:inherit}</style></head><body><pre>${esc(termText())}</pre></body></html>`);
            w.document.close(); w.print();
        }
    });
    let t;
    const again = () => { clearTimeout(t); t = setTimeout(renderUnified, 150); };
    // بيانات وصلت من جهاز آخر أو تبويب آخر: تُقرأ من جديد قبل أي حفظ من هذه الصفحة.
    window.addEventListener("tawjeeh-synced", () => { loadW(); rep(); setHot(); again(); });
    window.addEventListener("tawjeeh-records", again);
    window.addEventListener("donelog", again);
    window.addEventListener("storage", e => { if (!e.key || e.key === KEY) { loadW(); rep(); } if (!e.key || /^tawjeeh1448\.(rec\.|worklog)/.test(e.key)) again(); });
    window.addEventListener("pageshow", again);
    $("strip")?.addEventListener("click", () => setTimeout(renderOverlays, 0));
    $("week-tasks")?.addEventListener("click", () => setTimeout(renderOverlays, 0));
    $("rep-list")?.addEventListener("click", again);
    $("rep-list")?.addEventListener("change", again);
    // وظائف السجل السابق داخل «سجل أعمالي»: تغيير الحالة والشاهد يكتبان في المفتاح نفسه (tawjeeh1448.worklog.v1) وبالمعرّف نفسه
    $("uni-list")?.addEventListener("change", e => {
        const k = e.target.dataset.uev;
        if (!k || !REP.some(R => R[0] === k)) return;
        W.rep[k] = { ...W.rep[k], ev: e.target.checked ? 1 : 0 }; saveW(); rep(); renderUnified();
    });
    $("uni-list")?.addEventListener("click", async e => {
        const t = e.target.closest("button");
        if (!t) return;
        if (t.dataset.ust) {
            const R = REP.find(x => x[0] === t.dataset.ust);
            if (!R) return;
            W.rep[R[0]] = { ...W.rep[R[0]], st: rSt(R) ? 0 : 1 }; saveW(); rep(); renderUnified();
            $("uni-card-rep-" + R[0])?.querySelector("[data-ust]")?.focus();
            return;
        }
        if (t.dataset.ureport) {
            t.disabled = true;
            try { await window.TawjeehReports.openFile(t.dataset.ureport, true); } catch (x) { t.textContent = x.message; } finally { t.disabled = false; }
            return;
        }
        const u = findUni(t.dataset.ucopy || t.dataset.uopen || "");
        if (!u) return;
        if (t.dataset.uopen) { openAsReport(u); return; }
        try { await navigator.clipboard.writeText(uniText(u)); t.textContent = "نُسخ ✓"; } catch (x) { t.textContent = "تعذر النسخ"; }
        setTimeout(() => { t.textContent = "نسخ التقرير"; }, 2000);
    });
    $("prog-list")?.addEventListener("click", e => {
        const p = e.target.closest("[data-prog]")?.dataset.prog;
        if (!p) return;
        ["uni-q", "uni-stage", "uni-src", "uni-ind", "uni-week"].forEach(id => { $(id).value = ""; });
        $("uni-missing").checked = false;
        renderUnified(); $("uni-prog").value = p; renderUnified();
        location.hash = "#unified";
    });
    // رابط إلى بطاقة عمل مخفية بالتصفية: تُمسح التصفية ليظهر العمل.
    window.tawjeehUni = {
        reveal(id) {
            if (!/^uni-card-/.test(id) || $(id)) return;
            ["uni-q", "uni-stage", "uni-src", "uni-prog", "uni-ind", "uni-week"].forEach(x => { if ($(x)) $(x).value = ""; });
            if ($("uni-missing")) $("uni-missing").checked = false;
            renderUnified();
        },
    };
    renderUnified();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startUnified); else startUnified();
})();
