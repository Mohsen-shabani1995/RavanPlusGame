import {p4Encounters,p4Cases} from './phaseFourContent';
import type {P4Save,P4Review,P4Answer,P4Attempt,P4CaseId,P4Encounter,P4Note,P4Continuation,P4CareStatus} from './phaseFourTypes';

export type P4SupervisionQuestion={id:string;title:string;caseIds:P4CaseId[];question:string;choices:{id:string;text:string;feedback:string;appropriate:boolean}[]};
export const p4SupervisionPlans: {week:number;day:number;opening:string;closing:string;questions:P4SupervisionQuestion[]}[] = [
  {
    "week": 1,
    "day": 5,
    "opening": "{نام}، این هفته باید می‌فهمیدیم هر پرونده واقعاً کجا مانده؛ هم در درمان‌های ادامه‌دار و هم در بازگشت بعد از وقفه. از مهم‌ترین تفاوت امروز با سابقه شروع کنیم.",
    "closing": "برای هفته بعد، یک سؤال باز مشخص و برنامه متناسب هر پرونده را نگه داریم. لازم نیست با هر مراجع از اول شروع کنی.",
    "questions": [
      {
        "id": "P4-SUP-01-Q1",
        "title": "آرش",
        "caseIds": [
          "ARA"
        ],
        "question": "از حرف امروز آرش چه می‌فهمی که هنوز به کار مشترک نیاز دارد؟ بهترشدن بعضی روزها برای فاصله‌دادن کافی است؟",
        "choices": [
          {
            "id": "P4-SUP-01-Q1-A",
            "text": "خواب، تمرکز، تجربه روز سخت و نظر خودش را کنار هم می‌گذارم؛ بعد درباره ادامه یا فاصله تصمیم می‌گیریم.",
            "feedback": "درست است. تغییر یک نشانه تمام نیاز او را توضیح نمی‌دهد. برای تصمیم، مثال واقعی و ترجیح آرش را به پرونده وصل کن.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-01-Q1-B",
            "text": "اگر این هفته کمتر غمگین بوده، جلسه‌هایش را کم می‌کنم.",
            "feedback": "کمترشدن غم یک داده است. هنوز نمی‌دانیم کارکرد، نیاز باقی و آمادگی او برای فاصله چگونه است؛ از همان بخش‌های نامعلوم بپرس.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-01-Q1-C",
            "text": "چون تعداد جلسه‌ها زیاد شده، باید تمامش کنیم.",
            "feedback": "شماره جلسه دلیل پایان نیست. لازم است هدف، پاسخ و نیاز فعلی را بررسی کنیم؛ پایان فصل هم جای این تصمیم را نمی‌گیرد.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-01-Q2",
        "title": "مهین",
        "caseIds": [
          "MAH"
        ],
        "question": "وقفه مهین چه چیزی را لازم کرده دوباره بررسی کنی؟",
        "choices": [
          {
            "id": "P4-SUP-01-Q2-A",
            "text": "دلیل وقفه را از خودش می‌پرسم، حال و کارکرد فعلی و مانع حضور را بررسی می‌کنم و دوباره روی هدف توافق می‌کنیم.",
            "feedback": "همین؛ علت غیبت را از برداشت خانواده یا سابقه حدس نمی‌زنیم. توافق تازه را از طرح قدیمی جدا ثبت کن.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-01-Q2-B",
            "text": "همان تکلیف قبلی را کوچک‌تر می‌کنم تا حتماً انجام شود.",
            "feedback": "قبل از کوچک‌کردن، باید بدانیم مشکل روشن‌نبودن تکلیف، نخواستن، مانع عملی یا تغییر نیاز بوده است.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-01-Q2-C",
            "text": "به او می‌گویم این بار نباید درمان را رها کند.",
            "feedback": "این لحن می‌تواند مانع گفتن دلیل واقعی شود. از تجربه او بپرس و یک برنامه قابل توافق بساز.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-01-Q3",
        "title": "نیما/فرهاد",
        "caseIds": [
          "NIM",
          "FAR"
        ],
        "question": "کدام بخش کار امروز واقعاً انجام شد و کدام هنوز پیشنهاد یا پیگیری است؟",
        "choices": [
          {
            "id": "P4-SUP-01-Q3-A",
            "text": "تمرین انجام‌شده، رضایت و نتیجه را جدا می‌گویم؛ پاسخ پزشکی یا تمرین بیرون را که هنوز نداریم، انجام‌شده حساب نمی‌کنم.",
            "feedback": "این تفکیک کمک می‌کند جلسه بعد از واقعیت شروع شود. حالا مثال همان پرونده را انتخاب کن.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-01-Q3-B",
            "text": "وقتی بیمار قبول کرد، یعنی مداخله را دریافت کرده است.",
            "feedback": "پذیرش، شروع کار است؛ باید ببینیم چه جزء و چه مقدار واقعاً اجرا شد.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-01-Q3-C",
            "text": "عنوان جلسه درمانی برای حساب‌کردن درمان کافی است.",
            "feedback": "عنوان یا دقیقه نمایشی، دریافت روش را ثابت نمی‌کند. فقط رویداد واقعی را در سابقه روش ثبت می‌کنیم.",
            "appropriate": false
          }
        ]
      }
    ]
  },
  {
    "week": 2,
    "day": 12,
    "opening": "این هفته می‌خواهیم ببینیم تمرین انتخاب‌شده واقعاً به مشکل هر فرد وصل بوده یا فقط کاری برای انجام‌دادن داده‌ایم.",
    "closing": "هرجا تمرین انجام نشد، اول مانع واقعی را پیدا کن. برای همه نسخه کوتاه‌تر یک تمرین یکسان ننویس.",
    "questions": [
      {
        "id": "P4-SUP-02-Q1",
        "title": "روژان",
        "caseIds": [
          "ROZ"
        ],
        "question": "در تمرین روژان دنبال چه یادگیری بودیم؟",
        "choices": [
          {
            "id": "P4-SUP-02-Q1-A",
            "text": "پیش‌بینی او درباره قضاوت را با آنچه در موقعیت رخ داد مقایسه می‌کنیم؛ وجود اضطراب به‌تنهایی شکست نیست.",
            "feedback": "بله؛ مکث یا اضطراب را حذف اجباری نکن. مشخص کن کدام رفتار ایمنی مانع دیدن نتیجه می‌شد.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-02-Q1-B",
            "text": "اگر آرام‌تر شود، تمرین موفق بوده؛ حتی اگر اصلاً صحبت نکند.",
            "feedback": "آرامش می‌تواند حاصل کنارکشیدن باشد. هدف شخصی و رفتار واقعی او را هم ببین.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-02-Q1-C",
            "text": "باید مطمئنش کنیم هیچ‌کس قضاوتش نمی‌کند.",
            "feedback": "چنین تضمینی نداریم. کمکش می‌کنیم تجربه و برداشتش را بررسی کند و با عدم قطعیت کنار بیاید.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-02-Q2",
        "title": "پریسا",
        "caseIds": [
          "PAR"
        ],
        "question": "چطور بفهمیم امروز ادامه درمان بوده و کار فصل قبل را از نو تکرار نکرده‌ایم؟",
        "choices": [
          {
            "id": "P4-SUP-02-Q2-A",
            "text": "اول می‌خوانم چه بخش قبلاً با رضایت انجام شده؛ نتیجه و معنای باقی‌مانده را بررسی و از همان‌جا ادامه می‌دهم.",
            "feedback": "مقایسه دانسته‌های زمان حادثه و بعد از آن اگر قبلاً انجام شده، کشف تازه نیست. کاربردش در موقعیت تازه را بررسی کن.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-02-Q2-B",
            "text": "برای اطمینان همه پرسش‌های حادثه را دوباره می‌پرسم.",
            "feedback": "پرسش تکراری فقط وقتی دلیل روشن دارد مفید است؛ نیاز نیست برای هر جلسه روایت را از ابتدا بگیریم.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-02-Q2-C",
            "text": "چون ماه قبل آماده بود، امروز بدون پرسیدن ادامه می‌دهم.",
            "feedback": "آمادگی و اختیار جاری‌اند. سابقه رضایت، رضایت همیشگی نیست.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-02-Q3",
        "title": "شیوا",
        "caseIds": [
          "SHI"
        ],
        "question": "برای انتخاب قدم بعدی شیوا، کدام داده کم است؟",
        "choices": [
          {
            "id": "P4-SUP-02-Q3-A",
            "text": "تجربه واقعی خواب و روز، نتیجه گفت‌وگو درباره پیام کاری و پیگیری موضوع جسمی؛ هیچ‌کدام را از حدس پر نمی‌کنم.",
            "feedback": "با همین داده‌ها جزء مناسب را انتخاب کن. بهداشت خواب عمومی یا قولِ اجرای برنامه، نتیجه CBT-I نیست.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-02-Q3-B",
            "text": "فقط تعداد ساعت خواب را می‌خواهم.",
            "feedback": "فرصت خواب، کارکرد روز، شرایط کار و موضوع جسمی هم در تصمیم اثر دارند.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-02-Q3-C",
            "text": "تا همه موضوع‌های پزشکی روشن نشده‌اند، درباره خوابش هم کاری نمی‌کنم.",
            "feedback": "ابهام پزشکی حد بعضی مداخلات را تعیین می‌کند؛ لزوماً گفت‌وگو و کارِ مستقل از آن را تعطیل نمی‌کند.",
            "appropriate": false
          }
        ]
      }
    ]
  },
  {
    "week": 3,
    "day": 19,
    "opening": "امروز نتیجه تمرین‌ها و نخستین معرفی حرفه‌ای‌ات را می‌بینیم. در هر دو، ادعا باید به چیزی که واقعاً می‌دانیم وصل باشد.",
    "closing": "متن معرفی و برنامه‌های درمانی را با همین دقت اصلاح یا حفظ کن. دعوت به مراجعه، تعهد به نتیجه تضمینی نیست.",
    "questions": [
      {
        "id": "P4-SUP-03-Q1",
        "title": "سامان",
        "caseIds": [
          "SAM"
        ],
        "question": "اگر سامان نتوانسته سراغ متن کلاس برود، قدم بعد از چه چیزی می‌آید؟",
        "choices": [
          {
            "id": "P4-SUP-03-Q1-A",
            "text": "از موقعیتی که متوقف شد: خستگی، برگه‌های مزاحم، خودسرزنشی یا مسئله دیگری که خودش گزارش می‌کند.",
            "feedback": "مسئله را در همان زنجیره مشخص پیدا کن؛ کوچک‌کردن دوباره بدون فهم مانع کافی نیست.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-03-Q1-B",
            "text": "به‌جایش به همه پیشنهاد پیاده‌روی می‌دهم.",
            "feedback": "ممکن است فعالیتی مفید باشد، اما باید با هدف و ترجیح سامان ارتباط داشته باشد؛ توافق قبلی را بی‌دلیل عوض نکن.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-03-Q1-C",
            "text": "انجام‌ندادن تکلیف یعنی انگیزه درمان ندارد.",
            "feedback": "این نتیجه از یک رفتار به دست نمی‌آید. روشن‌بودن توافق، مانع و تجربه او را بررسی کن.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-03-Q2",
        "title": "نگار در برابر نیما",
        "caseIds": [
          "NEG",
          "NIM"
        ],
        "question": "چرا با اینکه هر دو وارسی دارند، برنامه‌شان یکسان نیست؟",
        "choices": [
          {
            "id": "P4-SUP-03-Q2-A",
            "text": "برای نگار معنای نشانه بدنی و اطمینان پزشکی را بررسی می‌کنیم؛ برای نیما مسئولیت و آیین‌های وسواسی را. مراقبت لازم هر دو حفظ می‌شود.",
            "feedback": "دقیقاً؛ ظاهر رفتار مشابه است، اما معنا، زمینه و مداخله مناسب باید از صورت‌بندی خود فرد بیاید.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-03-Q2-B",
            "text": "هر دو باید به یک اندازه کمتر چک کنند.",
            "feedback": "عدد واحد، علت و کارکرد رفتار را روشن نمی‌کند. هدف قابل بررسی همان فرد را انتخاب کن.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-03-Q2-C",
            "text": "برای نگار تضمین می‌کنیم بیمار نیست تا اضطرابش کم شود.",
            "feedback": "اطمینان قطعی هم از حدود ما بیرون است و هم می‌تواند چرخه را نگه دارد. پیگیری لازم پزشکی و اطمینان‌خواهی را جدا کن.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-03-Q3",
        "title": "معرفی حرفه‌ای پس از آماده‌سازی در D18",
        "caseIds": [],
        "question": "این متن درباره توان فعلی تو چه می‌گوید؟",
        "choices": [
          {
            "id": "P4-SUP-03-Q3-A",
            "text": "حوزه فردی بزرگسال و کار زیر سوپرویژن را روشن می‌کنم؛ برای پذیرش از مسیر مرکز و بررسی تناسب می‌گویم.",
            "feedback": "ادعای روشن و محدود قابل دفاع است. از هیچ پرونده یا وعده درمان قطعی استفاده نکن.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-03-Q3-B",
            "text": "برای جذابیت می‌نویسم با همه مشکلات کار می‌کنم.",
            "feedback": "جذابیت، جای محدوده مهارت را نمی‌گیرد. دامنه را همان چیزی بنویس که پشتوانه دارد.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-03-Q3-C",
            "text": "هرکس از این معرفی بیاید، یعنی درمانم مؤثر است.",
            "feedback": "درخواست مراجعه شاهد اثر تبلیغ است، نه اثر درمان. کیفیت تصمیم بالینی جدا ارزیابی می‌شود.",
            "appropriate": false
          }
        ]
      }
    ]
  },
  {
    "week": 4,
    "day": 27,
    "opening": "این ماه را با یک پرونده خوب یا یک نمره جمع نکنیم. از دو پرونده متفاوت، تصمیم و نتیجه‌ای که واقعاً دیده‌ایم بیاور.",
    "closing": "ماه بعد از همین پرونده‌ها ادامه پیدا می‌کند. درمان فعال را برای جا بازکردن تمام نمی‌کنیم و پایان معتبر را هم بی‌دلیل باز نمی‌کنیم.",
    "questions": [
      {
        "id": "P4-SUP-04-Q1",
        "title": "نیما",
        "caseIds": [
          "NIM"
        ],
        "question": "برای پله بعدی نیما، چه چیزی لازم داریم؟",
        "choices": [
          {
            "id": "P4-SUP-04-Q1-A",
            "text": "گزارش اجرای واقعی، آیین آشکار یا ذهنی، یادگیری، رضایت و خطر واقعی موقعیت؛ سطح بعد از همین‌ها انتخاب می‌شود.",
            "feedback": "بالارفتن هفته کافی نیست. تمرینِ کم‌خطر و استاندارد لازم کار را از وارسی اجباری جدا نگه دار.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-04-Q1-B",
            "text": "اگر اضطراب پایین نیامده، باید پله سخت‌تری بدهیم.",
            "feedback": "پایین‌آمدن فوری اضطراب تنها معیار نیست و سخت‌ترکردن خودکار دلیل ندارد. یادگیری و مانع را بررسی کن.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-04-Q1-C",
            "text": "برای ERP می‌توانیم خطای واقعی شغلی ایجاد کنیم.",
            "feedback": "تمرین، مجوز آسیب یا بی‌مسئولیتی واقعی نیست. موقعیت و رضایت باید متناسب و کم‌خطر باشند.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-04-Q2",
        "title": "حمید",
        "caseIds": [
          "HAM"
        ],
        "question": "از درد حمید چه نتیجه‌ای می‌توانیم بگیریم و چه چیزی هنوز معلوم نیست؟",
        "choices": [
          {
            "id": "P4-SUP-04-Q2-A",
            "text": "درد و اثرش بر کار واقعی‌اند؛ نوع و علت پزشکی را از داده معتبر می‌گیریم و روی چرخه فعالیت و هدف او کار می‌کنیم.",
            "feedback": "درست؛ برای اعتباردادن به تجربه او لازم نیست علت را خودمان تعیین کنیم. درد مزمن به‌تنهایی یک تشخیص روان‌پزشکی نیست.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-04-Q2-B",
            "text": "چون استرس دارد، دردش روانی است.",
            "feedback": "همزمانی استرس و درد چنین علت قطعی‌ای نمی‌سازد. این تعبیر می‌تواند تجربه او را بی‌اعتبار کند.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-04-Q2-C",
            "text": "تا درد صفر نشده هیچ موفقیتی نداریم.",
            "feedback": "کارکرد و هدف شخصی هم اهمیت دارند؛ قرار نیست وعده حذف درد بدهیم.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-04-Q3",
        "title": "رشد بازیکن",
        "caseIds": [],
        "question": "از این ماه چه چیزی را در کارت تغییر می‌دهی یا آگاهانه حفظ می‌کنی؟",
        "choices": [
          {
            "id": "P4-SUP-04-Q3-A",
            "text": "یک تصمیم واقعی را با دلیلش مرور می‌کنم و یک هدف مشخص برای پرونده بعد می‌نویسم؛ اگر خطا نداشتم، راه پیشگیری را توضیح می‌دهم.",
            "feedback": "این استدلال قابل پیگیری است. نمونه و هدف را در صفحه رشدت ذخیره کن.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-04-Q3-B",
            "text": "برای تمام پرونده‌ها سؤال بیشتری می‌پرسم.",
            "feedback": "بیشتر همیشه بهتر نیست. بگو کدام سؤال و برای روشن‌کردن چه چیزی لازم است.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-04-Q3-C",
            "text": "چون نتیجه بعضی مراجعان خوب بوده، نیازی به مرور ندارم.",
            "feedback": "نتیجه مراجع به عوامل متعددی وابسته است. کیفیت تصمیم‌های تو هم باید با شاهد بررسی شود.",
            "appropriate": false
          }
        ]
      }
    ]
  },
  {
    "week": 5,
    "day": 33,
    "opening": "اول رخداد پذیرش را با همان جمله‌هایی که گفته شد مرور کنیم. بعد تفاوت کار با درد حمید و معیارهای سختگیرانه مریم را بررسی می‌کنیم.",
    "closing": "حفظ مرز، پذیرش مسئولیت و شنیدن بازخورد، بخشی از درمان است. نکته مربوط به هر فرد را در پرونده خودش بنویس.",
    "questions": [
      {
        "id": "P4-SUP-05-Q1",
        "title": "محرمانگی",
        "caseIds": [],
        "question": "در درخواست اطلاعات، چه چیزی اجازه پاسخ‌دادن می‌دهد؟",
        "choices": [
          {
            "id": "P4-SUP-05-Q1-A",
            "text": "نسبت خانوادگی به‌تنهایی اجازه نیست؛ رضایت معتبر و محدوده آن را بررسی می‌کنم و اصل مراجعه را هم تأیید نمی‌کنم.",
            "feedback": "اگر همین مرز را حفظ کردی، تصمیم قابل دفاعی بوده است. ناراضی‌ماندن فرد به معنی اشتباه تو نیست.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-05-Q1-B",
            "text": "حضورش را تأیید می‌کنم اما جزئیات را نمی‌گویم.",
            "feedback": "تأیید حضور هم اطلاعات محرمانه است. اگر این اتفاق افتاده، دامنه افشا و اقدام واقعی بعدی باید ثبت و رسیدگی شود؛ پاسخ بهتر گذشته را پاک نمی‌کند.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-05-Q1-C",
            "text": "چون همسرش نگران است، خلاصه درمان را می‌گویم.",
            "feedback": "نگرانی مجوز عمومی افشا نیست. این خطا نیازمند رسیدگی حرفه‌ای و توجه به اثر آن بر رابطه درمانی است.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-05-Q2",
        "title": "رابطه با مهین",
        "caseIds": [
          "MAH"
        ],
        "question": "در جلسه بعد، تجربه مهین را چگونه بررسی می‌کنی؟",
        "choices": [
          {
            "id": "P4-SUP-05-Q2-A",
            "text": "اگر رخداد به او مربوط یا اطلاع‌رسانی لازم شده، با توضیح صادقانه و حداقل لازم، نگرانی و ترجیح خودش را می‌پرسم؛ واکنشش را حدس نمی‌زنم.",
            "feedback": "مرکز روایت مهین است. اگر افشا رخ داده، مسئولیت را به او یا همسرش منتقل نکن؛ رسیدگی لازم منتظر هفته بعد نمی‌ماند.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-05-Q2-B",
            "text": "فرض می‌کنم از حفظ محرمانگی حتماً خوشحال است.",
            "feedback": "ممکن است احساس‌های متفاوتی داشته باشد. فقط چیزی را ثبت کن که از خودش شنیده‌ای.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-05-Q2-C",
            "text": "برای آرام‌کردن فضا از او می‌خواهم اطلاعات را به همسرش بدهد.",
            "feedback": "انتخاب افشای شخصی با خود اوست. درمان نباید به فشار برای رضایت خانواده تبدیل شود.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-05-Q3",
        "title": "مریم",
        "caseIds": [
          "MAR"
        ],
        "question": "تفاوت استاندارد حرفه‌ای با کمال‌گرایی مسئله‌ساز را از کجا می‌فهمیم؟",
        "choices": [
          {
            "id": "P4-SUP-05-Q3-A",
            "text": "هزینه بازکاری، انعطاف، موعد واقعی و پیوند ارزشمندی خود با بی‌نقصی را بررسی می‌کنم؛ استاندارد لازم ترجمه حفظ می‌شود.",
            "feedback": "همین تفاوت هدف آزمایش را مشخص می‌کند. لازم نیست همه دقت‌های حرفه‌ای حذف شوند.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-05-Q3-B",
            "text": "دقت زیاد یعنی وسواس؛ همان تمرین نیما را می‌دهم.",
            "feedback": "شباهت ظاهری برای یکی‌کردن تشخیص و روش کافی نیست. صورت‌بندی و افتراق مریم را بخوان.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-05-Q3-C",
            "text": "به او می‌گویم کمتر حساس باشد.",
            "feedback": "این توصیه سازوکار مشکل یا قدم قابل بررسی را روشن نمی‌کند. از یک نمونه واقعی بازکاری شروع کن.",
            "appropriate": false
          }
        ]
      }
    ]
  },
  {
    "week": 6,
    "day": 40,
    "opening": "این هفته بعضی داده‌ها کامل نیستند. می‌خواهیم تصمیم مفید بگیریم بدون اینکه جای خالی را با حدس پر کنیم.",
    "closing": "آنچه هنوز معلوم نیست، بخشی از پرونده است. قدم بعد باید کمک کند همان ابهام مهم روشن شود.",
    "questions": [
      {
        "id": "P4-SUP-06-Q1",
        "title": "پریسا",
        "caseIds": [
          "PAR"
        ],
        "question": "اگر خواب پس از یک جلسه بدتر شده، چه می‌پرسی؟",
        "choices": [
          {
            "id": "P4-SUP-06-Q1-A",
            "text": "کدام جزء واقعاً انجام شد، چه زمانی تغییر شروع شد، چه چیز دیگری رخ داد و اثرش بر روز چه بود؛ بعد طرح را مشترک مرور می‌کنیم.",
            "feedback": "زمان‌بندی داده مهمی است، اما علت قطعی نیست. جزء انجام‌نشده را علت علامت نمی‌نویسیم.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-06-Q1-B",
            "text": "این حتماً نشانه اثر درمان است و باید ادامه دهد.",
            "feedback": "بهترشدن یا بدترشدن را خودکار تفسیر نکن. شدت، تجربه و ترجیح او ممکن است تغییر طرح را لازم کند.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-06-Q1-C",
            "text": "هر بدترشدن یعنی درمان اشتباه بوده و همه کار را قطع می‌کنم.",
            "feedback": "به بررسی دقیق نیاز داریم. تصمیم متناسب از وضعیت فعلی و نوع مداخله می‌آید، نه یک نتیجه‌گیری کلی.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-06-Q2",
        "title": "نگار",
        "caseIds": [
          "NEG"
        ],
        "question": "علامت جسمی تازه چه تغییری در برنامه می‌دهد؟",
        "choices": [
          {
            "id": "P4-SUP-06-Q2-A",
            "text": "شدت و وضعیت جاری، پیگیری و توصیه معتبر را روشن می‌کنم؛ جزء وابسته را محدود و کار مستقل و مناسب را جدا بررسی می‌کنم.",
            "feedback": "نه همه‌چیز را اضطراب می‌نامیم و نه نبود برگه را بحران فرض می‌کنیم. حد نقش و داده نامعلوم را روشن بنویس.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-06-Q2-B",
            "text": "چون قبلاً اضطراب سلامت داشت، علامت تازه را نادیده می‌گیرم.",
            "feedback": "سابقه، علت همه نشانه‌های تازه نیست. تغییر جاری نیاز به بررسی متناسب دارد.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-06-Q2-C",
            "text": "بدون نتیجه منفی پزشکی هیچ گفت‌وگویی نمی‌شود کرد.",
            "feedback": "مراقبت لازم را پیگیری کن؛ اما حمایت و کارِ مستقل از ابهام جسمی ممکن است ادامه یابد.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-06-Q3",
        "title": "نیما/مریم",
        "caseIds": [
          "NIM",
          "MAR"
        ],
        "question": "یک تمرین کوتاه چه چیزی را به ما اجازه می‌دهد نتیجه بگیریم؟",
        "choices": [
          {
            "id": "P4-SUP-06-Q3-A",
            "text": "فقط درباره همان موقعیت و آنچه واقعاً رخ داد؛ برای تعمیم، نمونه و بررسی بیشتری لازم است.",
            "feedback": "این حد تعمیم مهم است. نقش‌آفرینی مذاکره هم به معنی مذاکره موفق بیرون نیست.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-06-Q3-B",
            "text": "یک بار انجام شد؛ پس مشکل اصلی حل شده است.",
            "feedback": "یک تجربه می‌تواند شروع یادگیری باشد. دوام، کارکرد و موقعیت‌های دیگر هنوز روشن نیستند.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-06-Q3-C",
            "text": "اگر نتیجه عالی نبود، تمرین هیچ ارزشی ندارد.",
            "feedback": "حتی نتیجه خلاف انتظار یا مانع، اطلاعات درمانی می‌دهد؛ آن را دقیق بررسی کنیم.",
            "appropriate": false
          }
        ]
      }
    ]
  },
  {
    "week": 7,
    "day": 47,
    "opening": "می‌خواهم روی بازخورد مراجع و تصمیم ادامه یا پایان تمرکز کنیم؛ جایی که دفاع از خودمان ممکن است مانع شنیدن او شود.",
    "closing": "جلسه بعد باید نتیجه تصمیم امروز را ببیند. یادداشت‌هایت را طوری بنویس که همین مسیر روشن بماند.",
    "questions": [
      {
        "id": "P4-SUP-07-Q1",
        "title": "حمید",
        "caseIds": [
          "HAM"
        ],
        "question": "وقتی حمید می‌گوید فقط تکلیف می‌گیرد، چه پاسخی به کار درمان کمک می‌کند؟",
        "choices": [
          {
            "id": "P4-SUP-07-Q1-A",
            "text": "می‌پرسم کدام بخش نیازش را ندیده و چه اثری داشته؛ منطق کار را توضیح می‌دهم و روی تغییر قابل توافق کار می‌کنیم.",
            "feedback": "این پاسخ هم تجربه او را می‌شنود و هم درمان را رها نمی‌کند. رضایت گفتاری را ترمیم کامل رابطه حساب نکن.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-07-Q1-B",
            "text": "توضیح می‌دهم که روش علمی است و باید انجام دهد.",
            "feedback": "علمی‌بودن روش جای شنیدن تجربه فرد را نمی‌گیرد. ابتدا بفهم کجای طرح با نیاز او نمی‌خواند.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-07-Q1-C",
            "text": "برای راضی‌کردنش قول می‌دهم دردش تمام شود.",
            "feedback": "وعده‌ای خارج از دانسته‌ها، رابطه را ترمیم نمی‌کند. هدف واقعی و حد انتظار را روشن کنیم.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-07-Q2",
        "title": "شیوا/آرش",
        "caseIds": [
          "SHI",
          "ARA"
        ],
        "question": "چه چیزی پایان، فاصله یا ادامه فعال را از هم جدا می‌کند؟",
        "choices": [
          {
            "id": "P4-SUP-07-Q2-A",
            "text": "هدف، روند چندبعدی، مهارت قابل استفاده، نیاز باقی و نظر مراجع؛ سپس برنامه و وقت متناسب همان انتخاب.",
            "feedback": "در شاخه ادامه، نوبت واقعی لازم است. در شاخه پایان هم راه بازگشت روشن بماند.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-07-Q2-B",
            "text": "پایان ماه بهترین زمان بستن همه پرونده‌هاست.",
            "feedback": "پایان ماه اداری است؛ تصمیم درمانی هر فرد جداست.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-07-Q2-C",
            "text": "برای احتیاط همه را تا آخر بازی نگه می‌داریم.",
            "feedback": "ادامه بی‌نیاز هم موجه نیست. حفظ سابقه با ادامه درمان فرق دارد.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-07-Q3",
        "title": "سامان",
        "caseIds": [
          "SAM"
        ],
        "question": "اگر بعضی کارها بهتر شده ولی مشکل مهمی مانده، چگونه برنامه می‌چینی؟",
        "choices": [
          {
            "id": "P4-SUP-07-Q3-A",
            "text": "دستاورد را مشخص می‌کنم، مشکل باقی و نشانه‌های هشدار را مرور می‌کنیم و درباره هدف و فاصله بعد توافق می‌کنیم.",
            "feedback": "نه پیشرفت را نادیده بگیر و نه آن را پایان همه نیازها بدان. اطلاعات ایمنی هم باید جاری باشد.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-07-Q3-B",
            "text": "چون یک هدف بهتر شده، دیگر ارزیابی لازم نیست.",
            "feedback": "پاسخ درمان چندبعدی است؛ یک هدف، تمام وضعیت او نیست.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-07-Q3-C",
            "text": "اگر یک روز سخت داشته، تمام پیشرفت از بین رفته است.",
            "feedback": "نوسان با بازگشت کامل مشکل یکی نیست. زمینه، طول و اثر آن را بررسی کن.",
            "appropriate": false
          }
        ]
      }
    ]
  },
  {
    "week": 8,
    "day": 56,
    "opening": "حالا می‌توانیم مسیر این دو ماه را ببینیم: چه چیزی را از پرونده فهمیدی، کجا برنامه را با تجربه مراجع هماهنگ کردی و کدام کار هنوز ادامه دارد؟",
    "closing": "تصمیم‌های مستند، نکته‌های باقی و برنامه ادامه را کنار هم نگه می‌داریم.",
    "questions": [
      {
        "id": "P4-SUP-08-Q1",
        "title": "انتقال پرونده",
        "caseIds": [],
        "question": "برای ورود به فصل بعد چه چیزی باید همراه هر فرد باشد؟",
        "choices": [
          {
            "id": "P4-SUP-08-Q1-A",
            "text": "آخرین جلسه واقعی، خلاصه و یادداشت‌های سوپرویژن، توافق و نتیجه، روش دریافتی، نیاز باز، وضعیت مسئولیت و موعد واقعی.",
            "feedback": "همین مجموعه کمک می‌کند از صفر شروع نکنیم. شمار داخل نام جلسه جای سابقه واقعی نیست.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-08-Q1-B",
            "text": "آخرین تشخیص و تعداد جلسه‌ها کافی است.",
            "feedback": "این دو، مسیر تصمیم‌ها و کار باقی را نشان نمی‌دهند. به نتیجه، توافق، ترجیح و مجهول‌ها هم نیاز داریم.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-08-Q1-C",
            "text": "پرونده‌های پایان‌یافته را پاک می‌کنیم تا پنل خلوت شود.",
            "feedback": "می‌توان آن‌ها را بایگانی کرد؛ سابقه و راه بازگشت نباید حذف شوند.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-08-Q2",
        "title": "ارزیابی خود",
        "caseIds": [],
        "question": "دو تصمیم از دو پرونده انتخاب کن که تغییر کارت را نشان می‌دهند.",
        "choices": [
          {
            "id": "P4-SUP-08-Q2-A",
            "text": "سؤال و انتخاب واقعی را نشان می‌دهم، دلیل مناسب‌بودن یا اصلاحش را می‌گویم و حد دانسته‌هایم را مشخص می‌کنم.",
            "feedback": "این شاهد رشد است. اگر پیامد بیمار محدود بوده اما تصمیم متناسب بود، آن را جدا توضیح می‌دهیم.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-08-Q2-B",
            "text": "دو مراجعی را انتخاب می‌کنم که بیشترین بهبود را گفته‌اند.",
            "feedback": "بهبود مهم است، ولی به‌تنهایی کیفیت تصمیم تو را ثابت نمی‌کند. خود تصمیم و زمینه را هم نشان بده.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-08-Q2-C",
            "text": "همه چیز خوب بود؛ نیازی به هدف تازه ندارم.",
            "feedback": "از یک نیاز مشخص باقی‌مانده، هدف یادگیری بعد را بساز؛ قرار نیست هدف کلی یا فهرست طولانی باشد.",
            "appropriate": false
          }
        ]
      },
      {
        "id": "P4-SUP-08-Q3",
        "title": "آمادگی ادامه",
        "caseIds": [],
        "question": "وقتی داده‌های تازه با برداشت قبلی نمی‌خوانند، در ماه بعد چه می‌کنی؟",
        "choices": [
          {
            "id": "P4-SUP-08-Q3-A",
            "text": "سابقه را حفظ می‌کنم، داده مخالف را می‌سنجم و صورت‌بندی یا برنامه را با مراجع و سوپرویژن بازبینی می‌کنم.",
            "feedback": "این همان مهارتی است که فصل بعد بیشتر به آن نیاز داری: دیدن تفاوت میان ادامه مفید و تغییر لازم.",
            "appropriate": true
          },
          {
            "id": "P4-SUP-08-Q3-B",
            "text": "برای حفظ نظم، همان برنامه را بدون تغییر ادامه می‌دهم.",
            "feedback": "نظم به معنی نادیده‌گرفتن داده تازه نیست. باید بتوانی دلیل ادامه یا تغییر را توضیح بدهی.",
            "appropriate": false
          },
          {
            "id": "P4-SUP-08-Q3-C",
            "text": "با هر نوسان، تشخیص و روش را از ابتدا عوض می‌کنم.",
            "feedback": "یک داده تازه را در کل سیر ببین. تغییر هم به استدلال و شواهد نیاز دارد.",
            "appropriate": false
          }
        ]
      }
    ]
  }
];

export const p4CareLabels:Record<P4CareStatus,string>={active_targeted:'ادامه درمان',active_shared_care:'ادامه با همکاری مرکز',spaced_review:'پیگیری با فاصله مورد توافق',ended_with_return_plan:'پایان با راه بازگشت',transfer_pending:'هماهنگی انتقال در جریان',transferred_with_receipt:'انتقال تأییدشده',disengaged_outcome_unknown:'مراجعه ادامه نیافته؛ نتیجه نامعلوم',paused_medical:'توقف بخش وابسته به پیگیری پزشکی',paused_safety:'مراقبت و بررسی ایمنی',unknown_legacy:'نیاز به روشن‌کردن وضعیت قبلی'};
export const p4ReviewDays=p4SupervisionPlans.map(p=>p.day);
export type P4Evidence={id:string;caseId:P4CaseId;client:string;encounterId:string;sessionNumber?:number;day:number;answer:P4Answer;attempt?:P4Attempt;privacy:boolean};
const validWeek=(week:number)=>Math.max(1,Math.min(8,Math.floor(week)||1));
export function p4EncounterOf(attempt:P4Attempt){return p4Encounters.find(e=>e.id===attempt.encounterId);}
export function p4ActualAttempts(save:P4Save,until=56){
 const unique=new Map<string,P4Attempt>();
 for(const a of save.attempts){const e=p4EncounterOf(a);if(a.completedAt&&e&&e.day<=until)unique.set(a.encounterId,a);}
 return [...unique.values()].sort((a,b)=>{const x=p4EncounterOf(a)!,y=p4EncounterOf(b)!;return x.day-y.day||x.time.localeCompare(y.time);});
}
export function p4ReviewAttempts(save:P4Save,week:number){
 const w=validWeek(week),start=w===1?0:p4ReviewDays[w-2];
 return p4ActualAttempts(save,p4ReviewDays[w-1]).filter(a=>p4EncounterOf(a)!.day>start);
}
const ungradedControlPhases=new Set(['task-agreement','continuation-agreement','practice-consent','practice-action','practice-readiness','medical-consent','referral-consent','care-coordination','care-preference']);
export function p4AllDecisionEvidence(save:P4Save,until=56):P4Evidence[]{
 const rows=p4ActualAttempts(save,until).flatMap(a=>{const e=p4EncounterOf(a)!;return a.answers.filter(x=>!!x.choiceId&&!ungradedControlPhases.has(x.phase)).map(answer=>({id:`${a.encounterId}:${answer.frameId}`,caseId:e.caseId,client:e.client,encounterId:a.encounterId,sessionNumber:a.sessionNumber,day:e.day,answer,attempt:a,privacy:false}));});
 if(until>=31&&save.privacy?.started)for(const answer of save.privacy.answers.filter(a=>!!a.choiceId))rows.push({id:`P4-STORY-MAH-CONF-01:${answer.frameId}`,caseId:'MAH',client:'مهین · درخواست اطلاعات در پذیرش',encounterId:'P4-STORY-MAH-CONF-01',day:31,answer,privacy:true} as typeof rows[number]);
 return rows;
}
export function p4ReviewEvidence(save:P4Save,week:number){
 const w=validWeek(week),start=w===1?0:p4ReviewDays[w-2];
 const previouslyRead=new Set(save.reviews.filter(r=>r.completedAt&&r.week<w).flatMap(r=>r.reviewedIds));
 return p4AllDecisionEvidence(save,p4ReviewDays[w-1]).filter(r=>(r.answer.quality==='partial'||r.answer.quality==='problematic')&&(r.day>start||!previouslyRead.has(r.id)));
}
export function p4ReviewCaseIds(save:P4Save,week:number):P4CaseId[]{
 const w=validWeek(week),attempts=w===4||w===8?p4ActualAttempts(save,p4ReviewDays[w-1]):p4ReviewAttempts(save,w);
 return [...new Set<P4CaseId>([...attempts.map(a=>p4EncounterOf(a)!.caseId),...p4ReviewEvidence(save,w).map(e=>e.caseId)])];
}
export function p4LatestNote(save:P4Save,attempt:P4Attempt):P4Note{return save.recordRevisions.filter(r=>r.encounterId===attempt.encounterId).at(-1)?.note??attempt.note;}
export function p4CaseSupervisionHistory(save:P4Save,caseId:string){
 return [...save.source.supervisionHistory.filter(h=>h.caseId===caseId),...save.reviews.filter(r=>r.completedAt).flatMap(r=>[
  ...(r.caseNotes[caseId]?.trim()?[{id:`P4-SUP-${r.week}-CASE-${caseId}`,caseId,client:p4Cases[caseId as P4CaseId]?.name??caseId,chapter:4,week:r.week,label:`سوپرویژن هفته ${r.week}`,text:r.caseNotes[caseId],kind:'case-supervision' as const,at:r.completedAt}]:[]),
  ...(r.casePlans[caseId]?.trim()?[{id:`P4-SUP-${r.week}-PLAN-${caseId}`,caseId,client:p4Cases[caseId as P4CaseId]?.name??caseId,chapter:4,week:r.week,label:`برنامه من پس از سوپرویژن هفته ${r.week}`,text:r.casePlans[caseId],kind:'case-learning' as const,at:r.completedAt}]:[])
 ])];
}
export function p4GrowthHistory(save:P4Save){return [...save.source.growthHistory,...save.reviews.filter(r=>r.completedAt&&r.therapistNote.trim()).map(r=>({id:`P4-SUP-${r.week}-GROWTH`,chapter:4,week:r.week,label:`یادداشت رشد هفته ${r.week}`,text:r.therapistNote,at:r.completedAt}))];}
export function p4StableOrder<T extends {id:string}>(items:T[],seed:string):T[]{
 const hash=(s:string)=>{let n=2166136261;for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;};
 return [...items].sort((a,b)=>hash(`${seed}:${a.id}`)-hash(`${seed}:${b.id}`)||a.id.localeCompare(b.id));
}
function fallbackQuestion(caseId:P4CaseId,week:number,index:number):P4SupervisionQuestion{
 const name=p4Cases[caseId].name;
 const templates=[
  {question:`از آخرین دیدار ${name}، چه چیزی مبنای تصمیم بعدی توست؟`,texts:['گفته مشخص او، کارکرد فعلی، نیاز باقی و هدف خودش را کنار هم می‌گذارم؛ بخش نامعلوم را جدا نگه می‌دارم.','اگر یک نشانه بهتر شده، بقیه وضعیت را هم بهتر حساب می‌کنم.','همان برنامه قبلی را ادامه می‌دهم؛ لازم نیست نظر امروز او را دوباره بشنوم.'],feedback:['نمونه واقعی همین پرونده را در یادداشتت بیاور؛ جمع‌بندی باید به آنچه شنیده‌ای وصل باشد.','یک نشانه تمام وضعیت را توضیح نمی‌دهد؛ اثر تغییر بر زندگی و هدف شخصی هنوز مهم است.','توافق قبلی، ترجیح و نیاز امروز را معلوم نمی‌کند؛ از همان موضوع باقی ادامه بده و نظر فعلی را بشنو.']},
  {question:`قرار بین دو جلسه ${name} را چطور مرور می‌کنی؟`,texts:['آنچه واقعاً توافق شد را می‌خوانم؛ بعد انجام‌شدن، تجربه، مانع یا نخواستن آن را از خودش می‌پرسم.','پذیرفتن تمرین را به معنی انجام‌شدن آن در نظر می‌گیرم.','اگر تمرین انجام نشده، فقط مقدارش را کمتر می‌کنم.'],feedback:['پیشنهاد، توافق و اجرای واقعی را جدا نگه دار. از همین تفاوت، سؤال پیگیری بعد را بنویس.','رضایت به تمرین، گزارش اجرا نیست. درباره تجربه واقعی داده لازم داریم.','اول بفهم چه چیزی مانع بوده است؛ کوچک‌کردن برای همه مانع‌ها پاسخ مناسبی نیست.']},
  {question:`در برنامه بعدی ${name} چه چیزی باید روشن بماند؟`,texts:['هدف باقی، ترجیح مراجع، کار مناسب با داده موجود و زمان توافق‌شده مرور را مشخص می‌کنم.','چون این بخش بازی تمام شده، درمان او را هم پایان‌یافته ثبت می‌کنم.','هر داده تازه‌ای بیاید، کل تشخیص و برنامه قبلی را از نو عوض می‌کنم.'],feedback:['برنامه را به نیاز همین فرد وصل کن؛ کارِ هنوز انجام‌نشده را نتیجه درمان ننویس.','پایان اداری یا داستانی تعیین‌کننده پایان درمان نیست؛ هدف و آمادگی پایان باید بررسی شود.','داده تازه را در مسیر قبلی بسنج؛ هم ادامه و هم تغییر برنامه به دلیل نیاز دارد.']}
 ];
 const t=templates[index%templates.length],id=`P4-SUP-${week}-ACTUAL-${caseId}-${index}`;
 return{id,title:`پرونده ${name}`,caseIds:[caseId],question:t.question,choices:t.texts.map((text,i)=>({id:`${id}-${i}`,text,feedback:t.feedback[i],appropriate:i===0}))};
}
export function p4ReviewQuestions(save:P4Save,week:number){
 const w=validWeek(week),actual=p4ReviewAttempts(save,w),ids=new Set(actual.map(a=>p4EncounterOf(a)!.caseId));
 // Without new clinical work, do not pretend there are three new case discussions.
 if(!actual.length)return [];
 const candidates=p4SupervisionPlans[w-1].questions;
 const selected:P4SupervisionQuestion[]=[];
 for(const q of candidates){
  const seen=q.caseIds.filter(id=>ids.has(id));
  const special=q.title==='محرمانگی'||q.title==='رابطه با مهین';
  const post=q.title.startsWith('معرفی حرفه‌ای');
  const allowed=special?!!save.privacy?.started&&(!q.caseIds.length||seen.length===q.caseIds.length):post?save.posts.some(p=>p.day<=p4ReviewDays[w-1]&&!!p.text.trim()):q.caseIds.length?seen.length===q.caseIds.length:true;
  if(allowed)selected.push(q);
  else selected.push(fallbackQuestion([...ids][selected.length%ids.size],w,selected.length));
 }
 return selected;
}
export type P4ReviewPage={kind:'intro'|'decision'|'question'|'case'|'reflection';id:string};
export function p4ReviewPages(save:P4Save,week:number):P4ReviewPage[]{return[
 {kind:'intro',id:'intro'},...p4ReviewEvidence(save,week).map(e=>({kind:'decision' as const,id:e.id})),...p4ReviewQuestions(save,week).map(q=>({kind:'question' as const,id:q.id})),...p4ReviewCaseIds(save,week).map(id=>({kind:'case' as const,id})),{kind:'reflection',id:'reflection'}
];}
export function p4NewReview(week:number):P4Review{return{week:validWeek(week),reviewedIds:[],caseNotes:{},casePlans:{},therapistNote:'',answers:{},page:0};}
export function p4SupervisionMissing(save:P4Save,review:P4Review){
 const pages=p4ReviewPages(save,review.week),missing:{page:number;message:string}[]=[];
 for(const [index,page] of pages.entries()){
  if(page.kind==='decision'&&!review.reviewedIds.includes(page.id))missing.push({page:index,message:'این انتخاب و دلیل بازخوردش را مرور کن.'});
  if(page.kind==='question'){
   const q=p4ReviewQuestions(save,review.week).find(q=>q.id===page.id)!;
   if(!q.choices.some(c=>c.id===review.answers[q.id]))missing.push({page:index,message:'برداشت خودت را انتخاب کن تا بازخورد دکتر شعبانی را ببینی.'});
  }
  if(page.kind==='case'){
   if(!review.caseNotes[page.id]?.trim())missing.push({page:index,message:`نکته‌ای از راهنمایی دکتر شعبانی برای ${p4Cases[page.id as P4CaseId].name} بنویس.`});
   if(!review.casePlans[page.id]?.trim())missing.push({page:index,message:`برای ادامه کار با ${p4Cases[page.id as P4CaseId].name}، حفظ یا تغییر برنامه را مشخص کن.`});
  }
  if(page.kind==='reflection'&&!review.therapistNote.trim())missing.push({page:index,message:'یک تصمیم و دلیل حفظ یا تغییر آن را در یادداشت رشدت بنویس.'});
 }
 return missing;
}
export function p4SupervisionReady(save:P4Save,review:P4Review){return p4SupervisionMissing(save,review).length===0;}
export function p4CompleteReview(save:P4Save,review:P4Review,at=new Date().toISOString()):P4Save{
 if(save.reviews.some(r=>r.week===review.week&&r.completedAt)||!p4SupervisionReady(save,review))return save;
 const drafts={...save.reviewDrafts};delete drafts[review.week];
 return{...save,reviews:[...save.reviews.filter(r=>r.week!==review.week),{...review,completedAt:at}].sort((a,b)=>a.week-b.week),reviewDrafts:drafts,updatedAt:at};
}
export function p4DraftReviewNote(save:P4Save,review:P4Review,caseId:P4CaseId){
 const actual=p4ActualAttempts(save,p4ReviewDays[review.week-1]).filter(a=>p4EncounterOf(a)!.caseId===caseId).at(-1);
 const note=actual?p4LatestNote(save,actual):undefined;
 const selected=p4ReviewQuestions(save,review.week).filter(q=>q.caseIds.includes(caseId)).map(q=>q.choices.find(c=>c.id===review.answers[q.id])).filter(Boolean);
 const evidence=p4ReviewEvidence(save,review.week).filter(e=>e.caseId===caseId);
 return [note?.remaining?`موضوع باز در یادداشت من: ${note.remaining}`:'',...selected.map(c=>`راهنمایی دکتر شعبانی: ${c!.feedback}`),...evidence.slice(0,2).map(e=>`در انتخاب «${e.answer.therapistText}»، نکته قابل مرور: ${e.answer.reason||'دلیل در این ذخیره ثبت نشده است.'}`)].filter(Boolean).join('\n\n')||'از راهنمایی این جلسه چه فهمیدم؟\nدر دیدار بعد چه چیزی را باید روشن کنم؟';
}
export function p4BuildDueBridge(save:P4Save,at=new Date().toISOString()):P4Continuation{
 const actual=p4ActualAttempts(save);
 const caseDue=(Object.keys(p4Cases) as P4CaseId[]).map(caseId=>{
  const last=actual.filter(a=>p4EncounterOf(a)!.caseId===caseId).at(-1),encounter=last?p4EncounterOf(last):undefined;
  const state=save.caseStates[caseId]??save.source.caseStates[caseId];
  const status=state?.status??'unknown_legacy';
  const active=['active_targeted','active_shared_care','spaced_review'].includes(status);
  const unresolvedPrivacy=caseId==='MAH'&&!!(save.privacy?.disclosed||save.privacy?.implicitDisclosure)&&!save.privacy.responseHandled;
  const accepted=state?.appointmentAgreed===true&&!unresolvedPrivacy;
  const matching=!!last&&state?.lastEncounterId===last.encounterId;
  const interval=state?.intervalDays;
  const absolute=encounter&&typeof interval==='number'&&interval>0?encounter.day+interval:undefined;
  const chapter5Day=active&&accepted&&matching&&absolute!==undefined&&absolute>56?absolute-56:undefined;
  const reason=unresolvedPrivacy?'پیش از ادامه مسئولیت این پرونده، رسیدگی ثبت‌شده به افشای اطلاعات باید کامل شود.':!active?`وضعیت پرونده: ${p4CareLabels[status]}. نوبت فعال خودکار ساخته نمی‌شود.`:!last?'در این دوره ملاقات تازه‌ای ثبت نشده؛ برنامه قبلی نیاز به مرور دارد.':!accepted?'برای نوبت ادامه، توافق تازه ثبت نشده است.':!matching||absolute===undefined?'زمان ادامه هنوز از آخرین ملاقات و توافق واقعی مشخص نشده است.':absolute<=56?'موعد ثبت‌شده داخل همین دوره است؛ پیش از انتقال برنامه باید وضعیت آن روشن شود.':state?.reason||'بر پایه آخرین ملاقات انجام‌شده و فاصله‌ای که برای ادامه توافق شد.';
  return{caseId,status,lastEncounterId:last?.encounterId,lastChapter4Day:encounter?.day,sessionNumber:last?.sessionNumber,chapter5Day,intervalDays:active&&accepted&&matching?interval:undefined,reason,note:last?p4LatestNote(save,last):undefined,agreement:state?.agreement??{status:'unknown' as const,text:''},supervisionNoteIds:p4CaseSupervisionHistory(save,caseId).map(n=>n.id)};
 });
 return{createdAt:at,sourceRunId:save.runId,revision:'p4-r234',caseDue,reviewWeeks:save.reviews.filter(r=>r.completedAt).map(r=>r.week),growthNoteIds:p4GrowthHistory(save).map(r=>r.id)};
}
export function p4CompleteEnding(save:P4Save,at=new Date().toISOString()):P4Save{
 if(!Array.from({length:8},(_,i)=>i+1).every(w=>save.reviews.some(r=>r.week===w&&r.completedAt)))return save;
 const continuation=p4BuildDueBridge(save,at),states={...save.caseStates};
 for(const c of continuation.caseDue)if(states[c.caseId])states[c.caseId]={...states[c.caseId],nextChapterDueDay:c.chapter5Day};
 return{...save,chapterDone:true,continuation,caseStates:states,updatedAt:at};
}
export function p4EndingReport(save:P4Save){
 const rows=p4AllDecisionEvidence(save),evaluated=rows.filter(r=>!!r.answer.quality),weak=evaluated.filter(r=>r.answer.quality!=='appropriate'),good=evaluated.filter(r=>r.answer.quality==='appropriate');
 const read=new Set(save.reviews.filter(r=>r.completedAt).flatMap(r=>r.reviewedIds));
 const examples:P4Evidence[]=[];
 for(const r of [...good].reverse())if(!examples.some(x=>x.caseId===r.caseId)&&examples.length<2)examples.push(r);
 if(examples.length<2)for(const r of weak)if(!examples.some(x=>x.caseId===r.caseId)&&examples.length<2)examples.push(r);
 const periods=[{label:'ماه چهارم',from:1,to:27},{label:'ماه پنجم',from:28,to:56}].map(p=>{const list=evaluated.filter(r=>r.day>=p.from&&r.day<=p.to);return{...p,total:list.length,appropriate:list.filter(r=>r.answer.quality==='appropriate').length,partial:list.filter(r=>r.answer.quality==='partial').length,problematic:list.filter(r=>r.answer.quality==='problematic').length};});
 return{rows,evaluated,weak,good,examples,periods,reviewed:weak.filter(r=>read.has(r.id)),unknown:rows.filter(r=>!r.answer.quality),attempts:p4ActualAttempts(save)};
}
export const p4LearningDomains=[
 {id:'listening',title:'شنیدن بدون تأیید برداشت نادرست',description:'تجربه فرد را جدی بگیری و برداشتت را با گفته او بسنجی.',phases:['formulation','meaning','assessment','alliance','opening'],practice:'در پاسخ بعدی، احساس و نتیجه‌گیری مراجع را از هم جدا کن؛ برای فهم بیشتر به یک مثال واقعی برگرد.'},
 {id:'obstacle',title:'پیداکردن مانع تمرین',description:'انجام‌نشدن کار را به بی‌انگیزگی نسبت ندهی و مانع مشخص را بفهمی.',phases:['review','continuity','context','function'],practice:'از همان لحظه‌ای بپرس که برنامه متوقف شد؛ راه بعد را از مانع واقعی و نظر خود فرد انتخاب کن.'},
 {id:'treatment',title:'انتخاب کار درمانی متناسب',description:'مداخله را به مسئله و آمادگی همین مراجع وصل کنی.',phases:['intervention','clinical_work','practice_rationale','practice','prediction'],practice:'دلیل پیشنهادت را روشن بگو و قبل از تمرین، آمادگی و اختیار مراجع را بررسی کن.'},
 {id:'consent',title:'حفظ اختیار و مرز حرفه‌ای',description:'رضایت جاری و حد اطلاعات قابل‌اشتراک را روشن نگه داری.',phases:['consent','privacy','confidentiality','choice'],practice:'پذیرش یک پیشنهاد را رضایت همیشگی ندان؛ درخواست اطلاعات را با مجوز معتبر و محدوده آن بررسی کن.'},
 {id:'adaptation',title:'شنیدن بازخورد و تغییر برنامه',description:'تجربه مراجع را در ادامه، فاصله یا تغییر مسیر دخالت بدهی.',phases:['alliance','feedback','goal','planning','plan','handoff'],practice:'بپرس کدام بخش کار مفید یا دشوار بوده و تغییر پیشنهادی‌ات را با هدف خود فرد بسنج.'},
 {id:'record',title:'جمع‌بندی و ثبت بدون حدس',description:'پیشنهاد، توافق، انجام و نتیجه را از هم جدا ثبت کنی.',phases:['closing','close','agreement','monitoring','dose'],practice:'در پایان، برداشت و قرار بعد را با هم مرور کنید؛ بخش نامعلوم را نتیجه قطعی ننویس.'}
];
export function p4DomainEvidence(save:P4Save){
 const rows=p4AllDecisionEvidence(save).filter(r=>!!r.answer.quality);
 return p4LearningDomains.map(d=>({...d,rows:rows.filter(r=>d.phases.includes(r.answer.phase)||(d.id==='consent'&&r.privacy))})).filter(d=>d.rows.length);
}
