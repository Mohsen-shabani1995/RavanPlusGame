import fs from 'node:fs/promises';
import {Workbook, SpreadsheetFile} from '@oai/artifact-tool';
const out = 'D:/work/RavanPlusGame/outputs/market-2026-09-29';
const wb = Workbook.create();
const sheets = Object.fromEntries(['Summary','Assumptions','Forecast','Monthly'].map(n=>[n,wb.worksheets.add(n)]));
const money='#,##0;(#,##0);"-"';
const colors={ink:'#17243B',navy:'#243B61',blue:'#125BC1',green:'#227447',pale:'#EEF3F9'};
function val(s,c,v){s.getRange(c).values=[[v]];}
function form(s,c,v){s.getRange(c).formulas=[[v]];s.getRange(c).format.font.color=v.includes('!')?colors.green:'#111111';}
function head(s,r,last=6){s.getRangeByIndexes(r-1,2,1,last-2).format={fill:colors.navy,font:{color:'#FFFFFF',bold:true},rowHeight:28};}
for(const [n,s] of Object.entries(sheets)){
 s.showGridLines=false;s.getRange('A1:Q155').format.font={name:'Arial',size:11,color:colors.ink};
 s.getRange('A1:B155').format.columnWidth=2.5;
 s.getRange('C1:C155').format.columnWidth=47;
 s.getRange('D1:F155').format.columnWidth=20;
 s.getRange('G1:G155').format.columnWidth=3;
 s.getRange('H1:H155').format.columnWidth=66;
 s.getRange('C1:H155').format.rowHeight=23;
 s.getRange('C1:H155').format.verticalAlignment='center';
 s.getRange('D1:F155').setNumberFormat(money);
 val(s,'C2',n==='Summary'?'روان‌پلاس | برآورد فروش و درآمد':n==='Assumptions'?'فرض‌های قابل تغییر':n==='Forecast'?'محاسبه سالانه فروش بازی':'فروش ماهانه سال اول');
 s.getRange('C2').format.font={bold:true,size:16,color:colors.ink};
 val(s,'C4','سناریوی انتخاب‌شده');
 if(n!=='Assumptions')form(s,'D4',"='Assumptions'!D5");
}
const a=sheets.Assumptions,f=sheets.Forecast,s=sheets.Summary,m=sheets.Monthly;
a.tabColor='#54729B';s.tabColor=colors.navy;
val(a,'D4',2);a.getRange('D4').format={fill:'#FFF2CC',font:{color:colors.blue,bold:true}};
a.getRange('D4').dataValidation={rule:{type:'list',values:['1','2','3']}};
form(a,'D5','=CHOOSE(D4,"محتاطانه","میانی","خوش‌بینانه")');
val(a,'H4','۱ محتاطانه | ۲ میانی | ۳ خوش‌بینانه');
val(a,'H5','همه قیمت‌ها تومان ثابت ۷ مهر ۱۴۰۵؛ سناریو، نه فروش قطعی');
val(a,'C7','داده‌های اعلام‌شده توسط محسن');head(a,7);
[['دنبال‌کنندگان مجموع صفحات',80000],['بازدید معمول اعلام‌شده',30000],['ظرفیت پرشده هر دوره، حداقل',50],['ظرفیت پرشده هر دوره، حداکثر',100]].forEach((x,i)=>{val(a,`C${8+i}`,x[0]);val(a,`D${8+i}`,x[1]);a.getRange(`D${8+i}`).format.font.color=colors.blue;});
val(a,'H8','منبع: پیام محسن ۲۰۲۶-۰۹-۲۹؛ درمانگر و دانشجو، نسبت نامعلوم');
val(a,'H9','نوع بازدید و یکتابودن نامعلوم؛ وارد فرمول فروش نمی‌شود');
val(a,'H10','قیمت، دفعات دوره و خریدار یکتا هنوز معلوم نیست');
val(a,'C13','عامل / وضعیت');a.getRange('D13:F13').values=[['سال ۱ پس از عرضه','سال ۲ پس از عرضه','سال ۳ پس از عرضه']];head(a,13);
const drivers=[
 ['dedup','سهم دنبال‌کنندگان یکتا',[[.75,.75,.75],[.85,.85,.85],[.9,.9,.9]],'فرض؛ باید همپوشانی صفحات اندازه‌گیری شود','pct'],
 ['reach','دسترسی سالانه به مخاطب یکتا',[[.45,.45,.45],[.6,.6,.6],[.75,.75,.75]],'فرض سال اول؛ سال‌های بعد از حجم فروش تازه استفاده می‌کنند','pct'],
 ['device','سهم دارای دستگاه و دسترسی مناسب',[[.45,.45,.45],[.6,.6,.6],[.7,.7,.7]],'فرض بسیار حساس؛ حداقل سخت‌افزار هنوز نهایی نیست','pct'],
 ['visit','سهم بازدید واجدشرایط صفحه/دمو',[[.12,.12,.12],[.2,.2,.2],[.25,.25,.25]],'از مخاطب واجد دستگاه؛ اندازه‌گیری نشده','pct'],
 ['convert','خرید از بازدیدکننده واجدشرایط',[[.15,.15,.15],[.2,.2,.2],[.25,.25,.25]],'فرض؛ نرخ تبدیل مشاهده‌شده نیست','pct'],
 ['other','خریدار تازه از بیرون صفحات در سال ۱',[[80,0,0],[220,0,0],[600,0,0]],'پس از حذف همپوشانی با خریداران خود صفحات','num'],
 ['newlater','خریداران تازه در سال‌های بعد',[[0,500,700],[0,2000,3000],[0,4500,6000]],'هدف فروش مستقل؛ فروش دوباره به خریدار قبلی لحاظ نشده','num'],
 ['launch','قیمت ورود / پیشنهاد محدود',[[1490000,1490000,1490000],[1490000,1490000,1490000],[1490000,1490000,1490000]],'سال۱ آغاز عرضه؛ سال۲/۳ فرض پیشنهاد محدود واقعی برای مشتری تازه','num'],
 ['student','قیمت دانشجویی کمپین کامل',[[1790000,1790000,1790000],[1790000,1790000,1790000],[1790000,1790000,1790000]],'پیشنهاد با احراز ساده و کمینه اطلاعات','num'],
 ['regular','قیمت عادی کمپین کامل',[[2490000,2490000,2490000],[2490000,2490000,2490000],[2490000,2490000,2490000]],'پیشنهاد؛ فرض امکان تحویل همه دامنه فروخته‌شده','num'],
 ['launchmix','سهم خرید با قیمت ورود/کمپین',[[.4,.4,.4],[.2,.2,.2],[.1,.1,.1]],'قیمت ثابت واقعی؛ ادامه همین ترکیب فرض مدل است','pct'],
 ['studentmix','سهم خرید دانشجویی',[[.45,.45,.45],[.3,.3,.3],[.25,.25,.25]],'سهم فروش؛ به معنی نسبت دانشجویان صفحات نیست','pct'],
 ['refund','نرخ بازپرداخت',[[.08,.08,.08],[.05,.05,.05],[.03,.03,.03]],'فرض؛ از فروش ناخالص کسر می‌شود','pct'],
 ['fee','هزینه وصول و پرداخت',[[.02,.02,.02],[.02,.02,.02],[.02,.02,.02]],'ذخیره فرضی؛ تعرفه تأییدشده هیچ درگاهی نیست','pct'],
 ['variable','خدمت متغیر و ذخیره هر فروش',[[200000,200000,200000],[250000,250000,250000],[300000,300000,300000]],'شامل پشتیبانی متغیر و ذخیره خدمت آتی؛ برآورد فنی نیست','num'],
 ['fixed','هزینه ثابت سالانه بهره‌برداری',[[960000000,1104000000,1248000000],[1440000000,1680000000,1920000000],[2400000000,2880000000,3360000000]],'فرض تیم نگهداری، زیرساخت ثابت و امور اجرایی؛ ساخت اولیه جدا','num'],
 ['marketing','بودجه بازاریابی سالانه',[[80000000,120000000,160000000],[240000000,480000000,720000000],[720000000,1080000000,1440000000]],'شامل تولید کمپین و جذب بیرونی؛ دنبال‌کننده رایگان فرض نشده','num'],
 ['buildcost','سرمایه ساخت اولیه فرضی',[[6000000000,0,0],[6000000000,0,0],[6000000000,0,0]],'صرفاً سنجش بازگشت سرمایه با ۶میلیارد؛ قیمت پیمانکار نیست','num'],
];
const rows={};let r=14;
for(const [id,label,cases,note,type] of drivers){
 rows[id]=r;val(a,`C${r}`,label);val(a,`H${r}`,note);a.getRange(`C${r}:F${r}`).format.fill=colors.pale;a.getRange(`C${r}`).format.font.bold=true;
 for(let j=0;j<3;j++){const c=String.fromCharCode(68+j);form(a,`${c}${r}`,`=IF(ISNUMBER(CHOOSE($D$4,${c}${r+1},${c}${r+2},${c}${r+3})),CHOOSE($D$4,${c}${r+1},${c}${r+2},${c}${r+3}),NA())`);}
 cases.forEach((vals,i)=>{val(a,`C${r+i+1}`,['محتاطانه','میانی','خوش‌بینانه'][i]);a.getRange(`D${r+i+1}:F${r+i+1}`).values=[vals];a.getRange(`D${r+i+1}:F${r+i+1}`).format.font.color=colors.blue;});
 if(type==='pct')a.getRange(`D${r}:F${r+3}`).setNumberFormat('0.0%');r+=5;
}
a.freezePanes.freezeRows(13);
val(f,'H4','فقط بازی کامل؛ درآمد دوره، سازمان و افزونه در این مدل صفر است');
f.getRange('C7:F7').values=[['محاسبه','سال ۱','سال ۲','سال ۳']];head(f,7);
const labels={8:'دنبال‌کننده یکتا',9:'دسترسی یکتا در سال',10:'مخاطب دارای دستگاه مناسب',11:'بازدیدکننده واجدشرایط',12:'خریدار ارگانیک تازه، سال ۱',13:'خریدار بیرونی تازه، سال ۱',14:'خریدار تازه هدف، سال‌های بعد',15:'کل خریداران تازه',17:'قیمت ورود / پیشنهاد محدود',18:'قیمت دانشجویی',19:'قیمت عادی',20:'سهم ورود / پیشنهاد محدود',21:'سهم دانشجویی',22:'سهم عادی',23:'میانگین قیمت فروش',25:'فروش ناخالص',26:'بازپرداخت',27:'فروش پس از بازپرداخت',28:'هزینه وصول و پرداخت',29:'خدمت متغیر و ذخیره آتی',30:'مانده پس از هزینه متغیر',31:'هزینه ثابت بهره‌برداری',32:'بازاریابی',33:'مازاد عملیاتی برآوردی',35:'مانده واحد پس از هزینه متغیر',36:'خریدار لازم برای سربه‌سر عملیاتی',37:'سرمایه ساخت فرضی',38:'مازاد عملیاتی تجمعی',39:'مانده تجمعی پس از ساخت فرضی',40:'حاشیه عملیاتی بر فروش ناخالص',42:'کنترل سهم قیمت‌ها',43:'مالیات، استهلاک و سرمایه در گردش'};
for(const [row,label] of Object.entries(labels))val(f,`C${row}`,label);
const aref=(id,col)=>`'Assumptions'!${col}${rows[id]}`;
for(let j=0;j<3;j++){
 const c=String.fromCharCode(68+j),prev=String.fromCharCode(67+j);
 const fm={
 8:j?'=0':`='Assumptions'!$D$8*${aref('dedup',c)}`,
 9:j?'=0':`=${c}8*${aref('reach',c)}`,
 10:j?'=0':`=${c}9*${aref('device',c)}`,
 11:j?'=0':`=${c}10*${aref('visit',c)}`,
 12:j?'=0':`=ROUND(${c}11*${aref('convert',c)},0)`,
 13:`=${aref('other',c)}`,14:`=${aref('newlater',c)}`,15:`=SUM(${c}12:${c}14)`,
 17:`=${aref('launch',c)}`,18:`=${aref('student',c)}`,19:`=${aref('regular',c)}`,
 20:`=${aref('launchmix',c)}`,21:`=${aref('studentmix',c)}`,22:`=1-SUM(${c}20:${c}21)`,
 23:`=IF(OR(MIN(${c}20:${c}22)<0,MAX(${c}20:${c}22)>1),NA(),SUMPRODUCT(${c}17:${c}19,${c}20:${c}22))`,
 25:`=${c}15*${c}23`,26:`=${c}25*${aref('refund',c)}`,27:`=${c}25-${c}26`,
 28:`=${c}27*${aref('fee',c)}`,29:`=${c}15*${aref('variable',c)}`,30:`=${c}27-SUM(${c}28:${c}29)`,
 31:`=${aref('fixed',c)}`,32:`=${aref('marketing',c)}`,33:`=${c}30-SUM(${c}31:${c}32)`,
 35:`=${c}23*(1-${aref('refund',c)})*(1-${aref('fee',c)})-${aref('variable',c)}`,
 36:`=IF(${c}35>0,ROUNDUP(SUM(${c}31:${c}32)/${c}35,0),"n.a.")`,37:`=${aref('buildcost',c)}`,
 38:j?`=${prev}38+${c}33`:`=${c}33`,39:`=${c}38-SUM($D$37:${c}37)`,40:`=IF(${c}25=0,"n.a.",${c}33/${c}25)`,42:`=IF(OR(MIN(${c}20:${c}22)<0,MAX(${c}20:${c}22)>1),1,ABS(SUM(${c}20:${c}22)-1))`
 };for(const [row,formula] of Object.entries(fm))form(f,`${c}${row}`,formula);
 val(f,`${c}43`,'لحاظ نشده');
}
f.getRange('D20:F22').setNumberFormat('0.0%');f.getRange('D40:F40').setNumberFormat('0.0%');
for(const rr of [15,23,25,30,33,36,39]){f.getRange(`C${rr}:F${rr}`).format.fill=colors.pale;f.getRange(`C${rr}:F${rr}`).format.font.bold=true;}
val(f,'H8','ردیف‌های قیف فقط سال اول‌اند؛ دنبال‌کنندگان هر سال دوباره فروخته نمی‌شوند');
val(f,'H29','ذخیره خدمت آتی از مازاد کسر شده؛ خروج نقد همان سال فرض نمی‌شود');
val(f,'H33','پیش از مالیات، هزینه مالی و بازیابی سرمایه ساخت؛ سود خالص حسابداری نیست');
val(f,'H37','عدد یکسان ۶میلیارد فقط برای مقایسه؛ با برآورد مهدیار جایگزین شود');
val(f,'H43','برنامه وصول نقد و شناسایی درآمد هنوز نهایی نیست');
f.freezePanes.freezeRows(7);
const weights=[.12,.10,.08,.06,.06,.07,.09,.10,.08,.08,.08,.08];
m.getRange('C7:K7').values=[['ماه پس از عرضه','سهم فروش','خریدار تازه','فروش ناخالص','هزینه متغیر','هزینه ثابت','بازاریابی','مازاد برآوردی','مازاد تجمعی']];head(m,7,11);
m.getRange('C7:C20').format.columnWidth=20;m.getRange('D7:K20').format.columnWidth=19;
weights.forEach((w,i)=>{const rr=i+8;val(m,`C${rr}`,`ماه ${i+1}`);if(i===11){form(m,`D${rr}`,'=IF(SUM(D8:D18)<=1,1-SUM(D8:D18),NA())');}else{val(m,`D${rr}`,w);m.getRange(`D${rr}`).format.font.color=colors.blue;}
 form(m,`E${rr}`,i===11?`=IF(SUM(E8:E18)<='Forecast'!$D$15,'Forecast'!$D$15-SUM(E8:E18),NA())`:`=ROUND('Forecast'!$D$15*D${rr},0)`);
 form(m,`F${rr}`,`=E${rr}*'Forecast'!$D$23`);
 form(m,`G${rr}`,`=F${rr}*'Assumptions'!D${rows.refund}+F${rr}*(1-'Assumptions'!D${rows.refund})*'Assumptions'!D${rows.fee}+E${rr}*'Assumptions'!D${rows.variable}`);
 form(m,`H${rr}`,"='Forecast'!$D$31/12");form(m,`I${rr}`,"='Forecast'!$D$32/12");form(m,`J${rr}`,`=F${rr}-SUM(G${rr}:I${rr})`);form(m,`K${rr}`,i?`=K${rr-1}+J${rr}`:`=J${rr}`);
});
val(m,'C20','سال اول');for(const c of 'DEFGHIJ')form(m,`${c}20`,`=SUM(${c}8:${c}19)`);form(m,'K20','=K19');
m.getRange('D8:D20').setNumberFormat('0.0%');m.getRange('E8:K20').setNumberFormat(money);
val(m,'C23','ماه ۱۲ باقیمانده فروش سال است؛ مجموع سهم ماه‌های ۱ تا ۱۱ باید حداکثر ۱ باشد');
val(m,'C25','تطبیق تعداد با سالانه');form(m,'E25',"=E20-'Forecast'!D15");
val(m,'C26','تطبیق مازاد با سالانه');form(m,'E26',"=J20-'Forecast'!D33");
val(m,'C27','تطبیق سهم ماه‌ها');form(m,'E27','=D20-1');
for(const rr of [25,26,27])m.getRange(`E${rr}`).setNumberFormat('0.00;(0.00);0.00');
m.freezePanes.freezeRows(7);
s.getRange('C7:F7').values=[['شاخص','سال ۱ پس از عرضه','سال ۲ پس از عرضه','سال ۳ پس از عرضه']];head(s,7);
const sumrows=[[8,15,'خریداران تازه'],[9,23,'میانگین قیمت فروش (تومان)'],[10,25,'فروش ناخالص (تومان)'],[11,27,'فروش پس از بازپرداخت'],[12,33,'مازاد عملیاتی برآوردی'],[13,36,'خریدار لازم برای سربه‌سر'],[14,39,'مانده تجمعی پس از ساخت فرضی']];
for(const [rr,fr,label] of sumrows){val(s,`C${rr}`,label);for(const c of 'DEF'){form(s,`${c}${rr}`,`='Forecast'!${c}${fr}`);s.getRange(`${c}${rr}`).format.font.color=colors.ink;}}
s.getRange('C10:F10').format.fill=colors.pale;s.getRange('C12:F12').format.font.bold=true;
val(s,'C17','مبنای این مدل: عرضه کمپین کامل ۱۲فصلی؛ بسته انتشار هنوز تصمیم‌گیری نشده');
val(s,'C19','مبالغ به ارزش ثابت امروز؛ زمان عرضه نامعلوم و تورم در این جدول اعمال نشده');
val(s,'C21','مازاد عملیاتی، سود خالص یا وجه نقد قابل برداشت نیست');
val(s,'C23','ساخت اولیه فرضی ۶میلیارد؛ مالیات، استهلاک و سرمایه در گردش جدا بررسی می‌شوند');
val(s,'C25','درآمد سازمانی، اشتراک، دوره‌ها و افزونه‌های ساخته‌نشده در این مدل لحاظ نشده');
val(s,'C27','تغییر سناریو: خانه D4 در Assumptions؛ ورودی‌های آبی قابل تغییرند');
val(s,'C29','مقایسه سه سناریو در گزارش همراه، با همین محاسبات و فرض‌های تاریخ گزارش آمده است');
for(const sh of [s,f])sh.getRange('D8:F43').conditionalFormats.add('cellIs',{operator:'lessThan',formula:0,format:{font:{color:'#AD3030'}}});
const chart=m.charts.add('line',[m.getRange('C7:C19'),m.getRange('F7:F19'),m.getRange('J7:J19')]);
chart.title='فروش و مازاد ماهانه (میلیون تومان)';chart.setPosition('C30','K45');chart.titleTextStyle.typeface='Arial';chart.titleTextStyle.fontSize=14;
chart.legend={position:'top',textStyle:{typeface:'Arial',fontSize:11}};
chart.xAxis={axisType:'textAxis',textStyle:{typeface:'Arial',fontSize:10}};
chart.yAxis={numberFormatCode:'#,##0,,',numberFormatSourceLinked:false,textStyle:{typeface:'Arial',fontSize:10}};
chart.series.items[0].line={fill:'#243B61',style:'solid',width:2};chart.series.items[1].line={fill:'#BC654A',style:'solid',width:2};
const d=wb.worksheets.add('Downloads');sheets.Downloads=d;d.showGridLines=false;
d.getRange('C1:H48').format.font={name:'Arial',size:11,color:colors.ink};d.getRange('C1:C48').format.columnWidth=48;d.getRange('D1:D48').format.columnWidth=25;d.getRange('E1:E48').format.columnWidth=3;d.getRange('F1:F48').format.columnWidth=69;d.getRange('C1:H48').format.rowHeight=24;d.getRange('D1:D48').setNumberFormat(money);
val(d,'C2','هدف محسن: دانلود و پرداخت');d.getRange('C2').format.font={size:16,bold:true};
val(d,'C4','محاسبه مستقل هدف ۱۰هزار دانلود / ۵هزار پرداخت‌کننده');
val(d,'C5','دوازده ماه پس از عرضه؛ بازه فرضی برای مقایسه');
d.getRange('C7:D7').values=[['ورودی','مقدار']];head(d,7,4);
const din=[['دنبال‌کننده اعلام‌شده',80000],['دانلودکننده یکتای هدف',10000],['پرداخت‌کننده یکتای هدف',5000],['متوسط پرداخت سالانه هر خریدار',2080000],['مرجوعی',.05],['هزینه وصول',.02],['خدمت پس از خرید، هر نفر',300000],['آغاز تجربه، هر دانلود',20000],['هزینه ثابت سالانه',2400000000],['بازاریابی سالانه',720000000],['ساخت اولیه فرضی',6000000000]];
din.forEach((x,i)=>{val(d,`C${8+i}`,x[0]);val(d,`D${8+i}`,x[1]);d.getRange(`D${8+i}`).format.font.color=colors.blue;});d.getRange('D12:D13').setNumberFormat('0.0%');
val(d,'F8','منبع: داده و هدف پیشنهادی محسن، ۲۰۲۶-۰۹-۲۹');val(d,'F11','فقط نمونه خرید کمپین کامل؛ خرید خرد متوسط متفاوتی دارد');val(d,'F14','همه هزینه‌ها فرض بودجه‌اند؛ هزینه فنی واقعی هنوز معلوم نیست');val(d,'F15','آغاز تجربه همه کاربران، جدا از خدمت پس از خرید');val(d,'F18','۶میلیارد صرفاً حساسیت سرمایه؛ بودجه مصوب ساخت نیست');
const dc={21:['دانلود / دنبال‌کننده','=IF(D8>0,D9/D8,"n.a.")'],22:['پرداخت‌کننده / دانلود','=IF(D9>0,D10/D9,"n.a.")'],23:['پرداخت‌کننده / دنبال‌کننده','=IF(D8>0,D10/D8,"n.a.")'],25:['فروش ناخالص','=D10*D11'],26:['مرجوعی','=D25*D12'],27:['وصول پس از مرجوعی','=(D25-D26)*D13'],28:['خدمت پرداخت‌کنندگان','=D10*D14'],29:['آغاز تجربه همه دانلودها','=D9*D15'],30:['ثابت سالانه','=D16'],31:['بازاریابی','=D17'],32:['مازاد عملیاتی برآوردی','=D25-SUM(D26:D31)'],33:['مانده پس از ساخت فرضی','=D32-D18']};
for(const [rr,[label,fo]] of Object.entries(dc)){val(d,`C${rr}`,label);form(d,`D${rr}`,fo);}d.getRange('D21:D23').setNumberFormat('0.0%');d.getRange('C32:D33').format.fill=colors.pale;
val(d,'F32','پیش از مالیات، استهلاک و هزینه سرمایه؛ سود خالص نیست');
d.getRange('C37:D37').values=[['متوسط پرداخت سالانه هر فرد','فروش ناخالص']];head(d,37,4);
[250000,500000,1000000,2080000].forEach((v,i)=>{val(d,`C${38+i}`,v);d.getRange(`C${38+i}`).format.font.color=colors.blue;d.getRange(`C${38+i}`).setNumberFormat(money);form(d,`D${38+i}`,`=C${38+i}*$D$10`);});
val(d,'C44','جدول پایین فقط فروش است؛ هزینه مدل خرید خرد باید جدا سنجیده شود');
val(d,'C46','مدل اصلی سه‌سناریویی با این هدف جایگزین نشده است');
// Capture report values by recalculating the same build, not by adding case forecasts.
const cases=[];
for(let k=1;k<=3;k++){val(a,'D4',k);wb.recalculate();cases.push({case:k,summary:s.getRange('C8:F14').values,forecast:f.getRange('C8:F43').values,monthly:m.getRange('C8:K20').values});}
// Independent arithmetic controls and input-change behavior.
for(let k=0;k<3;k++){
 const get=id=>drivers.find(d=>d[0]===id)[2][k][0];
 const q=Math.round(80000*get('dedup')*get('reach')*get('device')*get('visit')*get('convert'))+get('other');
 const asp=get('launch')*get('launchmix')+get('student')*get('studentmix')+get('regular')*(1-get('launchmix')-get('studentmix'));
 const op=q*asp*(1-get('refund'))*(1-get('fee'))-q*get('variable')-get('fixed')-get('marketing');
 if(Math.abs(cases[k].summary[0][1]-q)>.01||Math.abs(cases[k].summary[4][1]-op)>.01)throw Error('Independent scenario check failed');
}
val(a,'D4',2);const old=a.getRange(`E${rows.newlater+2}`).values[0][0];val(a,`E${rows.newlater+2}`,old+100);wb.recalculate();if(f.getRange('E15').values[0][0]!==old+100)throw Error('Later year input check failed');val(a,`E${rows.newlater+2}`,old);
const orig=a.getRange('D8').values[0][0];val(a,'D8',0);wb.recalculate();if(f.getRange('D15').values[0][0]!==220)throw Error('Zero audience boundary failed');val(a,'D8',orig);
const cr=rows.convert+2;const cv=a.getRange(`D${cr}`).values[0][0];val(a,`D${cr}`,null);wb.recalculate();if(typeof f.getRange('D15').values[0][0]==='number')throw Error('Missing active input silently became numeric');val(a,`D${cr}`,cv);
const mixrow=rows.launchmix+2;const oldmix=a.getRange(`D${mixrow}`).values[0][0];val(a,`D${mixrow}`,.9);wb.recalculate();if(typeof f.getRange('D23').values[0][0]==='number')throw Error('Invalid price mix silently accepted');val(a,`D${mixrow}`,oldmix);
const oldweight=m.getRange('D8').values[0][0];val(m,'D8',.9);wb.recalculate();if(typeof m.getRange('D19').values[0][0]==='number')throw Error('Invalid monthly allocation silently accepted');val(m,'D8',oldweight);
wb.recalculate();
if(Math.abs(d.getRange('D32').values[0][0]-4862400000)>.01)throw Error('Download target arithmetic failed');
await fs.writeFile(`${out}/scenario-results.json`,JSON.stringify(cases,null,2));
const inspected=await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',options:{useRegex:true,maxResults:50},summary:'final formula scan'});
const formulaErrors=[];for(const [name,sh] of Object.entries(sheets)){const vv=sh.getRange('C1:K110').values;vv.forEach((row,i)=>row.forEach((v,j)=>{if(typeof v==='string'&&/^#(REF!|DIV\/0!|VALUE!|NAME\?|N\/A|NUM!|NULL!|SPILL!|CALC!)/.test(v))formulaErrors.push({sheet:name,row:i+1,col:j+3,value:v});}));}
if(formulaErrors.length)throw Error('Final errors: '+JSON.stringify(formulaErrors));
await fs.writeFile(`${out}/verification.json`,JSON.stringify({formulaScan:inspected,formulaErrors,checks:'Independent three-scenario arithmetic; selector; later-year change; zero audience; missing active input; invalid price mix; annual/monthly reconciliation',reconciliation:m.getRange('E25:E27').values},null,2));
for(const n of Object.keys(sheets)){const range=n==='Summary'?'C2:F29':n==='Assumptions'?'C2:F32':n==='Forecast'?'C2:F43':n==='Downloads'?'C2:F46':'C7:K20';const b=await wb.render({sheetName:n,range,scale:1.4,format:'png'});await fs.writeFile(`${out}/${n}.png`,new Uint8Array(await b.arrayBuffer()));}
const png=await wb.render({sheetName:'Monthly',range:'C30:K45',scale:1.4,format:'png'});await fs.writeFile(`${out}/Trend.png`,new Uint8Array(await png.arrayBuffer()));
const x=await SpreadsheetFile.exportXlsx(wb);await x.save(`${out}/RavanPlus-Market-Financial-Model.xlsx`);
console.log(JSON.stringify({output:`${out}/RavanPlus-Market-Financial-Model.xlsx`,cases:cases.map(c=>({case:c.case,results:c.summary})),checks:m.getRange('E25:E27').values}));
