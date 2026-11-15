import fs from 'node:fs/promises';
import {Workbook, SpreadsheetFile} from '@oai/artifact-tool';

// Conditional sales arithmetic only. No forecast, assumed conversion, or invented costs.
const out='D:/work/RavanPlusGame/outputs/market-2026-09-29';
const wb=Workbook.create();
const sheets=Object.fromEntries(['Calculator','Sensitivity','Monthly','Guide'].map(n=>[n,wb.worksheets.add(n)]));
const colors={ink:'#17243B',navy:'#243B61',blue:'#125BC1',green:'#227447',input:'#EAF3FF',pale:'#EEF3F9'};
const money='#,##0;(#,##0);0';
function v(s,c,x){s.getRange(c).values=[[x]];}
function f(s,c,x){s.getRange(c).formulas=[[x]];s.getRange(c).format.font.color=x.includes('!')?colors.green:'#111111';}
function input(s,c,x=null){v(s,c,x);s.getRange(c).format.fill=colors.input;s.getRange(c).format.font.color=colors.blue;}
function header(s,r){s.getRange(r).format={fill:colors.navy,font:{color:'#FFFFFF',bold:true},rowHeight:29};}
function title(s,t,sub){v(s,'C2',t);s.getRange('C2:H2').format={fill:colors.navy,font:{color:'#FFFFFF',bold:true,size:17},rowHeight:38};v(s,'C4',sub);s.getRange('C4:H4').format.font={color:'#52657F',size:11};}
function note(s,c,t){v(s,c,t);s.getRange(c).format.font={color:'#52657F',size:10};}
function row(s,n,label,value){v(s,'C'+n,label);v(s,'D'+n,value);}
for(const s of Object.values(sheets)){
 s.showGridLines=false;
 s.getRange('C1:H36').format.font={name:'Arial',size:11,color:colors.ink};
 s.getRange('C1:C36').format.columnWidth=48;
 s.getRange('D1:D36').format.columnWidth=25;
 s.getRange('E1:E36').format.columnWidth=3;
 s.getRange('F1:H36').format.columnWidth=24;
 s.getRange('C1:H36').format.rowHeight=27;
 s.getRange('C1:H36').format.verticalAlignment='center';
 s.getRange('D7:D22').setNumberFormat(money);
}
const g=sheets.Guide,c=sheets.Calculator,s=sheets.Sensitivity,m=sheets.Monthly;
title(g,'راهنمای مدل فروش مشروط','مبنای ثبت: گفته‌های کاربر در ۲۹ سپتامبر ۲۰۲۶؛ هیچ عدد فروش آینده فرض نشده است.');
g.getRange('C6:D6').values=[['اطلاعات اعلام‌شده توسط کاربر','مقدار']];header(g,'C6:D6');
row(g,7,'قیمت خود بازی — تومان',0);
row(g,8,'حداقل آموزش در کاتالوگ مورد نظر',10);
row(g,9,'کف قیمت هر آموزش — تومان',500000);
row(g,10,'دنبال‌کننده اینستاگرام — تقریبی',80000);
row(g,11,'بازدید معمول — تقریبی',30000);
row(g,12,'ظرفیت پُرشده دوره — حداقل نفر',50);
row(g,13,'ظرفیت پُرشده دوره — حداکثر نفر',100);
row(g,14,'ضبط مجدد به ازای فروش — تومان',0);
note(g,'F8','عنوان دقیق آموزش‌ها هنوز مشخص نشده است.');
note(g,'F10','ترکیب درمانگر و دانشجو؛ تعداد افراد یکتا معلوم نیست.');
note(g,'F11','ممکن است بازدید تکراری باشد؛ بازه زمانی معلوم نیست.');
note(g,'F12','قیمت و تعداد دفعات برگزاری دوره‌ها معلوم نیست.');
note(g,'F14','مربوط به آموزش‌های از قبل ساخته‌شده؛ سایر هزینه‌ها نامعلوم است.');
note(g,'C17','هزینه‌های دیگر و سود خالص نامعلوم‌اند و در این مدل برآورد نمی‌شوند.');
note(g,'C19','قیمت رسمی سایت روان‌پلاس مبنای قیمت‌گذاری این فایل نیست؛ کف قیمت را کاربر تعیین کرده است.');
note(g,'C21','خانه آبی: ورودی قابل تغییر. خانه سبز: ارجاع به برگه دیگر. سایر نتایج: فرمول.');
note(g,'C23','درآمد ناخالص = خریدار یکتا × میانگین تعداد آموزش خریداری‌شده × قیمت هر آموزش.');
note(g,'C25','جدول حساسیت فقط نمونه محاسباتی است؛ پیش‌بینی یا فروش در یک بازه زمانی مشخص نیست.');
note(g,'C27','در برگه ماهانه، تعداد واحد آموزش فروخته‌شده ثبت می‌شود؛ این عدد تعداد افراد یکتا نیست.');
note(g,'C29','درآمد نمایش‌داده‌شده پیش از تخفیف، برگشت وجه، مالیات، کارمزد و سایر هزینه‌هاست.');
note(g,'C31','درآمد افزودنی‌ها و قرارداد سازمانی در هیچ جمعی وارد نشده است.');
note(g,'C33','ورودی خالی یعنی اطلاعات ناقص؛ صفرِ واردشده یعنی فروش صفر ثبت‌شده.');
note(g,'C35','ساخت قبلی بسیاری از آموزش‌ها اعلام شده؛ آمادگی انتشار همه ۱۰ عنوان، ساعات و حقوق آنها احراز نشده است.');

title(c,'محاسبه فروش آموزش','بازی رایگان است. خریدار و تعداد خرید را وارد کنید؛ این برگه پیش‌بینی فروش نیست.');
c.getRange('C6:D6').values=[['ورودی / نتیجه','مقدار']];header(c,'C6:D6');
v(c,'C7','قیمت بازی — تومان');f(c,'D7',"='Guide'!D7");
v(c,'C8','قیمت هر آموزش — تومان');input(c,'D8',500000);
v(c,'C9','وضعیت قیمت');f(c,'D9','=IF(NOT(ISNUMBER(D8)),"اطلاعات ناقص",IF(D8<\'Guide\'!D9,"کمتر از کف قیمت","معتبر"))');
v(c,'C10','تعداد خریدار یکتا');input(c,'D10');
v(c,'C11','میانگین آموزش خریداری‌شده برای هر نفر');input(c,'D11');c.getRange('D11').setNumberFormat('0.00');
v(c,'C12','وضعیت اطلاعات');f(c,'D12','=IF(OR(NOT(ISNUMBER(D8)),NOT(ISNUMBER(D10)),NOT(ISNUMBER(D11))),"اطلاعات ناقص",IF(D9<>"معتبر",D9,IF(OR(D10<0,D10<>INT(D10),D11<1),"ورودی نامعتبر","آماده محاسبه")))');
v(c,'C15','فروش ناخالص آموزش‌ها — تومان');f(c,'D15','=IF(D12="آماده محاسبه",D8*D10*D11,D12)');c.getRange('C15:D15').format.fill=colors.pale;c.getRange('C15:D15').format.font.bold=true;
v(c,'C17','تعداد واحد آموزش در محاسبه');f(c,'D17','=IF(D12="آماده محاسبه",D10*D11,D12)');c.getRange('D17').setNumberFormat('#,##0.00');
v(c,'C20','ضبط مجدد برای هر فروش — تومان');f(c,'D20',"='Guide'!D14");
row(c,21,'سایر هزینه‌ها','نامعلوم');row(c,22,'سود خالص','نامعلوم');
note(c,'F8','فقط قیمت مساوی یا بیشتر از ۵۰۰٬۰۰۰ تومان معتبر است.');
note(c,'F10','خالی است؛ از دنبال‌کننده یا بازدید استنتاج نشده است.');
note(c,'F11','میانگین می‌تواند اعشاری باشد؛ حداقل ۱ آموزش برای خریدار.');
note(c,'C25','وجود ۱۰ آموزش به این معنی نیست که هر خریدار هر ۱۰ آموزش را می‌خرد.');
note(c,'C27','هیچ نرخ تبدیل، زمان رسیدن به فروش یا تعداد خریدار پیش‌فرضی تعیین نشده است.');
note(c,'C29','محاسبه با یک قیمت یکسان برای هر واحد است؛ تخفیف و ترکیب قیمت باید جداگانه ثبت شود.');
c.dataValidations.add({range:'D8',rule:{type:'whole',operator:'between',formula1:500000,formula2:1000000000000}});
c.dataValidations.add({range:'D10',rule:{type:'whole',operator:'between',formula1:0,formula2:1000000000}});

title(s,'حساسیت مبلغ فروش به تعداد خرید','همه خانه‌ها نمونه محاسباتی‌اند؛ پیش‌بینی نیستند و بازه زمانی ندارند.');
v(s,'C6','قیمت هر آموزش — تومان');f(s,'D6','=IF(\'Calculator\'!D9="معتبر",\'Calculator\'!D8,"قیمت نامعتبر")');s.getRange('D6').setNumberFormat(money);
s.getRange('D1:H36').format.columnWidth=22;
s.getRange('C8:H8').values=[['خریدار / آموزش برای هر نفر',1,2,3,5,10]];header(s,'C8:H8');
const buyers=[100,500,1000,2000,5000],amounts=[1,2,3,5,10];
buyers.forEach((b,i)=>{const r=i+9;v(s,'C'+r,b);amounts.forEach((k,j)=>{const col=String.fromCharCode(68+j);f(s,col+r,'=IF(ISNUMBER($D$6),$C'+r+'*'+col+'$8*$D$6,"قیمت نامعتبر")');});});
s.getRange('D9:H13').setNumberFormat(money);s.getRange('C9:C13').setNumberFormat('#,##0');
s.getRange('C13:H13').format.fill=colors.pale;
note(s,'C16','واحد همه مبالغ: تومان. تعداد خریداران و تعداد خریدها فقط نمونه‌اند و داده بازار نیستند.');
note(s,'C18','فرمول هر خانه: تعداد خریدار سطر × تعداد آموزش ستون × قیمت هر آموزش.');
note(s,'C20','این جدول فروش ناخالص را نشان می‌دهد؛ هزینه و سود قابل استخراج از آن نیست.');

title(m,'ثبت فروش در دوازده ماه','شروع دوره و سال مشخص نشده است. خانه‌های فروش ماهانه عمداً خالی‌اند.');
v(m,'C6','قیمت هر آموزش — تومان');f(m,'D6','=IF(\'Calculator\'!D9="معتبر",\'Calculator\'!D8,"قیمت نامعتبر")');m.getRange('D6').setNumberFormat(money);
m.getRange('C8:F8').values=[['ماه','واحد آموزش فروخته‌شده','', 'فروش ناخالص — تومان']];header(m,'C8:D8');header(m,'F8:F8');m.getRange('F1:F36').format.columnWidth=30;
for(let i=0;i<12;i++){const r=i+9;v(m,'C'+r,'ماه '+(i+1));input(m,'D'+r);f(m,'F'+r,'=IF(NOT(ISNUMBER(D'+r+')),"اطلاعات ناقص",IF(OR(D'+r+'<0,D'+r+'<>INT(D'+r+')),"ورودی نامعتبر",IF(ISNUMBER($D$6),D'+r+'*$D$6,"قیمت نامعتبر")))');}
v(m,'C22','جمع دوره دوازده‌ماهه');f(m,'D22','=IF(COUNT(F9:F20)=12,SUM(D9:D20),"اطلاعات ناقص")');f(m,'F22','=IF(COUNT(F9:F20)=12,SUM(F9:F20),"اطلاعات ناقص")');m.getRange('C22:F22').format.fill=colors.pale;m.getRange('C22:F22').format.font.bold=true;m.getRange('F9:F22').setNumberFormat(money);
m.dataValidations.add({range:'D9:D20',rule:{type:'whole',operator:'between',formula1:0,formula2:1000000000}});
note(m,'C25','جمع دوره فقط زمانی محاسبه می‌شود که داده معتبر هر ۱۲ ماه وارد شده باشد.');
note(m,'C27','هیچ رشد خودکار یا فروش پیش‌فرضی وجود ندارد؛ مقدار هر ماه باید ثبت شود.');
note(m,'C29','هر نفر ممکن است چند آموزش بخرد؛ از جمع این ستون تعداد خریداران یکتا به دست نمی‌آید.');
note(m,'C31','فروش با قیمت یکسان محاسبه می‌شود؛ این جدول گردش نقدی یا سود نیست.');
for(const [sh,range] of [[c,'D9:D17'],[m,'F9:F22']]){
 sh.getRange(range).conditionalFormats.add('containsText',{text:'ناقص',format:{fill:'#FFF3CF',font:{color:'#8A5D10'}}});
 sh.getRange(range).conditionalFormats.add('containsText',{text:'نامعتبر',format:{fill:'#FFE5E5',font:{color:'#A22B2B'}}});
}

const checks=[];
function get(sh,cell){return sh.getRange(cell).values[0][0];}
function check(name,actual,expected){if(actual!==expected)throw new Error(name+': '+JSON.stringify({actual,expected}));checks.push({name,actual,expected,passed:true});}
wb.recalculate();
check('blank buyers and basket remain incomplete',get(c,'D15'),'اطلاعات ناقص');check('blank monthly period remains incomplete',get(m,'F22'),'اطلاعات ناقص');
v(c,'D10',1000);v(c,'D11',2);wb.recalculate();check('1000 buyers times 2 at floor price',get(c,'D15'),1000000000);
v(c,'D8',600000);wb.recalculate();check('price input propagation',get(c,'D15'),1200000000);check('sensitivity price propagation',get(s,'F11'),1800000000);
v(c,'D8',499999);wb.recalculate();check('below floor rejected',get(c,'D15'),'کمتر از کف قیمت');check('below floor sensitivity blocked',get(s,'D9'),'قیمت نامعتبر');
v(c,'D8',500000);v(c,'D10',0);wb.recalculate();check('explicit zero buyers is zero revenue',get(c,'D15'),0);
v(c,'D10',1.5);wb.recalculate();check('fractional buyer rejected',get(c,'D15'),'ورودی نامعتبر');
v(c,'D10',100);v(c,'D11',1.5);wb.recalculate();check('fractional average basket allowed',get(c,'D15'),75000000);
v(c,'D11',0);wb.recalculate();check('zero average purchase rejected',get(c,'D15'),'ورودی نامعتبر');
v(c,'D10',null);v(c,'D11',null);v(m,'D9',0);wb.recalculate();check('explicit monthly zero is zero revenue',get(m,'F9'),0);check('partial monthly period incomplete',get(m,'F22'),'اطلاعات ناقص');
for(let i=0;i<12;i++)v(m,'D'+(i+9),i+1);wb.recalculate();check('complete period units',get(m,'D22'),78);check('complete period revenue',get(m,'F22'),39000000);
v(m,'D14',-1);wb.recalculate();check('negative monthly unit rejected',get(m,'F14'),'ورودی نامعتبر');check('invalid month blocks total',get(m,'F22'),'اطلاعات ناقص');
for(let i=0;i<12;i++)v(m,'D'+(i+9),null);wb.recalculate();
buyers.forEach((b,i)=>amounts.forEach((k,j)=>check('sensitivity '+b+' x '+k,get(s,String.fromCharCode(68+j)+(i+9)),b*k*500000)));
check('restored calculator blank',get(c,'D15'),'اطلاعات ناقص');check('restored monthly blank',get(m,'F22'),'اطلاعات ناقص');
for(const [name,sh] of Object.entries(sheets))for(const line of sh.getRange('C1:H36').values)for(const value of line)if(typeof value==='string'&&/^#(REF!|DIV\/0!|VALUE!|NAME\?|N\/A|NUM!|SPILL!|CALC!)/.test(value))throw new Error(name+' formula error: '+value);
const inspection=await wb.inspect({kind:'table',range:'Calculator!C6:D22',include:'values,formulas',tableMaxRows:17,tableMaxCols:2});
await fs.writeFile(out+'/conditional-inspection.json',JSON.stringify(inspection,null,2));
await fs.writeFile(out+'/verification.json',JSON.stringify({model:'conditional sales arithmetic; no forecast',date:'2026-09-29',engine:'@oai/artifact-tool',checksPassed:checks.length,checks,formulaErrors:0,nativeExcelOpened:false,inputsRestoredBlank:true},null,2));
await fs.writeFile(out+'/scenario-results.json',JSON.stringify({status:'superseded by conditional sensitivity',notice:'No forecast. No time period. No assumed conversion or costs.',priceToman:500000,conditionalExamples:buyers.map(b=>({buyers:b,revenuesByCourses:amounts.map(k=>({coursesPerBuyer:k,revenueToman:b*k*500000}))}))},null,2));
for(const [name,range] of Object.entries({Calculator:'C2:H29',Sensitivity:'C2:H20',Monthly:'C2:H31',Guide:'C2:H35'})){
 const result=await wb.render({sheetName:name,range,scale:1.3,format:'png'});await fs.writeFile(out+'/'+name+'.png',new Uint8Array(await result.arrayBuffer()));
}
await (await SpreadsheetFile.exportXlsx(wb)).save(out+'/RavanPlus-Market-Financial-Model.xlsx');
console.log(JSON.stringify({checksPassed:checks.length,formulaErrors:0,output:out+'/RavanPlus-Market-Financial-Model.xlsx',sheets:Object.keys(sheets)}));
