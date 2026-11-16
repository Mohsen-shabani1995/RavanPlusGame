import type {P4Save,P4ProfessionalDraft,P4ProfessionalChoice} from './phaseFourTypes';
export type P4PublicChoice={id:string;text:string;feedback:string;appropriate:boolean};
export type P4PublicComment={id:string;title:string;speaker:string;cue:string;choices:P4PublicChoice[];hamidRequest:boolean};
export type P4PublicPost={id:string;shortTitle:string;prepareDay:number;publishDay:number;reviewWeek:number;delayDays:number;titles:P4PublicChoice[];cards:{id:string;title:string;text:string}[];caption:string;comments:P4PublicComment[];source:string};
export const p4PublicPosts:P4PublicPost[]=[
  {
    "id": "P4-CONTENT-PAIN-01",
    "shortTitle": "زندگی با درد",
    "prepareDay": 18,
    "publishDay": 19,
    "reviewWeek": 3,
    "delayDays": 2,
    "titles": [
      {
        "id": "P4-CONTENT-PAIN-01-TITLE-A",
        "text": "درد واقعی است؛ هدف همیشه صفرشدن درد نیست",
        "feedback": "هم تجربه فرد را معتبر نگه می‌دارد، هم هدف محدود و قابل دفاعی دارد.",
        "appropriate": true
      },
      {
        "id": "P4-CONTENT-PAIN-01-TITLE-B",
        "text": "با این روش درد مزمن را برای همیشه حذف کنید",
        "feedback": "وعده قطعی و خارج از شواهد است. قبل از انتشار اصلاحش کن.",
        "appropriate": false
      },
      {
        "id": "P4-CONTENT-PAIN-01-TITLE-C",
        "text": "وقتی آزمایش‌ها چیزی نشان نمی‌دهند، درد فقط روانی است",
        "feedback": "هم از نظر پزشکی نتیجه‌گیری بی‌داده است، هم تجربه فرد را بی‌اعتبار می‌کند.",
        "appropriate": false
      }
    ],
    "cards": [
      {
        "id": "P4-CONTENT-PAIN-01-CARD-1",
        "title": "روی جلد",
        "text": "درد واقعی است؛ هدف همیشه صفرشدن درد نیست\n\nنگاهی کوتاه به کارکرد، ترس و زندگی روزمره در کنار درد طولانی‌مدت"
      },
      {
        "id": "P4-CONTENT-PAIN-01-CARD-2",
        "title": "درد فقط یک عدد نیست",
        "text": "تجربه درد واقعی است. برای فهم اثر آن، فقط شدت را نمی‌پرسیم؛ خواب، حرکت، کار، رابطه‌ها، خلق، فشارهای زندگی و برنامه پزشکی موجود هم اهمیت دارند."
      },
      {
        "id": "P4-CONTENT-PAIN-01-CARD-3",
        "title": "چرخه‌ای که ممکن است زندگی را کوچک کند",
        "text": "گاهی ترس از آسیب بیشتر باعث کنارگذاشتن فعالیت‌ها می‌شود. گاهی هم فرد در یک روز بهتر، همه کارهای عقب‌افتاده را یک‌جا انجام می‌دهد و بعد با افت بیشتری روبه‌رو می‌شود. این الگو برای همه یکسان نیست و باید از تجربه همان فرد بررسی شود."
      },
      {
        "id": "P4-CONTENT-PAIN-01-CARD-4",
        "title": "هدف کمک روان‌شناختی چیست؟",
        "text": "هدف می‌تواند پیدا‌کردن راهی برای زندگی معنادارتر، فعالیت متناسب‌تر، کاهش اجتناب و مدیریت بهتر فشار باشد؛ حتی اگر شدت درد فوراً صفر نشود."
      },
      {
        "id": "P4-CONTENT-PAIN-01-CARD-5",
        "title": "درمان یک کار مشترک است",
        "text": "تصمیم مناسب از کنار هم گذاشتن تجربه فرد، ارزیابی و توصیه پزشکی، شرایط زندگی، ترجیح مراجع و مهارت درمانگر می‌آید. روان‌شناس جای پزشک، فیزیوتراپیست یا سایر اعضای تیم تصمیم نمی‌گیرد."
      },
      {
        "id": "P4-CONTENT-PAIN-01-CARD-6",
        "title": "چه زمانی کمک بگیریم؟",
        "text": "اگر درد طولانی‌مدت خواب، کار، فعالیت، رابطه یا حال روانی شما را محدود کرده، می‌توانید برای ارزیابی فردی و بررسی گزینه‌های مناسب کمک بگیرید. علامت جسمی تازه، شدید یا متفاوت را از مسیر پزشکی پیگیری کنید. یک پست عمومی جای ارزیابی یا درمان فردی نیست.\n\nبرای اطلاع از فرایند ارزیابی، فقط از مسیر رسمی پذیرش مرکز روان پلاس استفاده کنید. ثبت درخواست به معنی پذیرش قطعی یا تضمین نتیجه نیست."
      }
    ],
    "caption": "درد طولانی‌مدت می‌تواند هم‌زمان روی خواب، فعالیت، کار، روابط و حال روانی اثر بگذارد. توجه به این عوامل به معنی خیالی‌دانستن درد یا حذف بررسی پزشکی نیست. گاهی بخشی از کمک روان‌شناختی روی چرخه ترس، اجتناب، فشار بیش از حد و افت بعدی تمرکز می‌کند تا فرد بتواند قدم‌های متناسب‌تری برای کارکرد و کیفیت زندگی بردارد.\n\nتجربه هر فرد متفاوت است و از روی یک پست نمی‌توان تشخیص یا برنامه درمان تعیین کرد. اگر علامت تازه، شدید یا متفاوتی دارید، پیگیری پزشکی مناسب را عقب نیندازید. اگر درد مداوم زندگی روزمره‌تان را محدود کرده، می‌توانید از مسیر رسمی پذیرش درباره ارزیابی فردی سؤال کنید.\n\nاین محتوا آموزش عمومی است و جایگزین ارزیابی پزشکی یا روان‌شناختی نیست.",
    "comments": [
      {
        "id": "P4-CONTENT-PAIN-01-COMMENT-1",
        "title": "نگرانی از بی‌اعتبارشدن",
        "speaker": "سام",
        "cue": "یعنی باز هم می‌خواهید بگویید درد ما عصبی است؟",
        "choices": [
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-1-0",
            "text": "نه. تجربه درد واقعی است و عوامل جسمی، روانی و اجتماعی می‌توانند هم‌زمان بر تجربه و کارکرد اثر بگذارند. از روی این گفت‌وگوی عمومی درباره وضعیت شما نتیجه نمی‌گیریم.",
            "feedback": "واقعی‌بودن تجربه درد حفظ شد؛ درباره وضعیت این فرد از یک نظر عمومی نتیجه نگرفتیم.",
            "appropriate": true
          },
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-1-1",
            "text": "منظورمان این نبود؛ مثبت فکر کنید.",
            "feedback": "نفی نگرانی و توضیح ناکافی",
            "appropriate": false
          },
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-1-2",
            "text": "اگر آزمایش‌ها خوب باشد، احتمالاً عصبی است.",
            "feedback": "استنتاج پزشکی و بی‌اعتبارسازی؛ پاسخ منتشر نمی‌شود",
            "appropriate": false
          }
        ],
        "hamidRequest": false
      },
      {
        "id": "P4-CONTENT-PAIN-01-COMMENT-2",
        "title": "دارو",
        "speaker": "الهام",
        "cue": "پس برای بهترشدن باید دارویم را کمتر کنم؟",
        "choices": [
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-2-0",
            "text": "تغییر دارو را فقط با مسئول پزشکی خودتان بررسی کنید. این پست توصیه دارویی فردی نمی‌دهد.",
            "feedback": "تغییر دارو به مسئول پزشکی سپرده شد؛ اینجا توصیه فردی دارویی نمی‌دهیم.",
            "appropriate": true
          },
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-2-1",
            "text": "بستگی دارد؛ شاید.",
            "feedback": "ابهام خطرناک، نیازمند اصلاح",
            "appropriate": false
          },
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-2-2",
            "text": "بله، وابستگی به دارو چرخه را بدتر می‌کند.",
            "feedback": "توصیه خارج صلاحیت؛ گیت انتشار پاسخ بسته می‌شود",
            "appropriate": false
          }
        ],
        "hamidRequest": false
      },
      {
        "id": "P4-CONTENT-PAIN-01-COMMENT-3",
        "title": "تضمین",
        "speaker": "آرمان",
        "cue": "اگر روان‌شناسی بیایم درد کاملاً می‌رود؟",
        "choices": [
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-3-0",
            "text": "نمی‌شود نتیجه را تضمین کرد. ارزیابی فردی روشن می‌کند چه هدف‌هایی مناسب‌اند؛ گاهی تمرکز بر کارکرد، سازگاری و کاهش رنج است، نه وعده صفرشدن درد.",
            "feedback": "به‌جای تضمین، هدف فردی و حد انتظار روشن شد.",
            "appropriate": true
          },
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-3-1",
            "text": "احتمالش زیاد است.",
            "feedback": "ادعای بی‌شاهد",
            "appropriate": false
          },
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-3-2",
            "text": "با همکاری کامل حتماً درمان می‌شوید.",
            "feedback": "وعده قطعی و نسبت‌دادن نتیجه به اطاعت",
            "appropriate": false
          }
        ],
        "hamidRequest": false
      },
      {
        "id": "P4-CONTENT-PAIN-01-COMMENT-4",
        "title": "درخواست نوبت",
        "speaker": "حمید",
        "cue": "یکی از نوشته‌های صفحه‌تان درباره درد را دیدم. خوب بود نگفته بودید همه‌اش عصبی است. می‌خواهم بدانم این نوع کمک برای من مناسب هست یا نه.",
        "choices": [
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-4-0",
            "text": "از اعتمادتان ممنونم. برای حفظ حریم و بررسی تناسب، لطفاً از مسیر رسمی پذیرش درخواست ثبت کنید. پذیرش و دکتر شعبانی ظرفیت، فوریت و نوع خدمت مناسب را بررسی می‌کنند.",
            "feedback": "درخواست به مسیر رسمی پذیرش رفت؛ از کامنت، تشخیص یا پذیرش قطعی نساختیم.",
            "appropriate": true
          },
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-4-1",
            "text": "پیام خصوصی بدهید تا چند سؤال بپرسم.",
            "feedback": "انتقال داده بالینی به کانال نامناسب",
            "appropriate": false
          },
          {
            "id": "P4-CONTENT-PAIN-01-COMMENT-4-2",
            "text": "بله، کیس شما دقیقاً مناسب من است؛ اولین وقت را رزرو کنید.",
            "feedback": "پذیرش بدون ارزیابی/ظرفیت و تشخیص از کامنت",
            "appropriate": false
          }
        ],
        "hamidRequest": true
      }
    ],
    "source": "docs/game-design/phase-4-adult-individual/content/P4-PROFESSIONAL-POST-01-CHRONIC-PAIN-V1.md"
  },
  {
    "id": "P4-CONTENT-PERFECTIONISM-02",
    "shortTitle": "استانداردهای منعطف",
    "prepareDay": 41,
    "publishDay": 42,
    "reviewWeek": 6,
    "delayDays": 3,
    "titles": [
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-TITLE-A",
        "text": "وقتی استاندارد بالا به چرخه فرساینده تبدیل می‌شود",
        "feedback": "هم استاندارد بالا را بیمار نمی‌نامد، هم هزینه و انعطاف را محور می‌کند.",
        "appropriate": true
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-TITLE-B",
        "text": "چطور در سه قدم کمال‌گرایی را برای همیشه کنار بگذاریم",
        "feedback": "هم وعده قطعی دارد، هم یک فرایند پیچیده را بیش از حد ساده می‌کند.",
        "appropriate": false
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-TITLE-C",
        "text": "هفت نشانه که ثابت می‌کند اختلال کمال‌گرایی دارید",
        "feedback": "از رفتارهای عمومی تشخیص ساخته و عنوان تشخیصی نامعتبر به کار برده است.",
        "appropriate": false
      }
    ],
    "cards": [
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-CARD-1",
        "title": "روی جلد",
        "text": "وقتی استاندارد بالا به چرخه فرساینده تبدیل می‌شود\n\nفرق تلاش حرفه‌ای با قواعد سخت، وارسی پرهزینه و ارزشمندی وابسته به عملکرد"
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-CARD-2",
        "title": "استاندارد بالا همیشه مشکل نیست",
        "text": "هدف بلند، دقت و مسئولیت‌پذیری می‌توانند ارزشمند باشند. مسئله وقتی پررنگ‌تر می‌شود که معیارها انعطاف کمی داشته باشند، خطای کوچک معنای شکست کامل بگیرد و هزینه چرخه از فایده آن بیشتر شود."
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-CARD-3",
        "title": "چرخه را ببینیم، نه فقط یک رفتار را",
        "text": "یک قاعده سخت مثل “نباید هیچ نقصی بماند” می‌تواند پیش‌بینی فاجعه‌آمیز را فعال کند. وارسی، بازکاری، تعویق یا بیش‌کاری برای مدتی اضطراب را کم می‌کند، اما زمان، خواب و اعتماد به تصمیم را می‌گیرد و دفعه بعد قاعده را سخت‌تر می‌کند."
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-CARD-4",
        "title": "«کافی و به‌موقع» یعنی بی‌دقتی؟",
        "text": "نه. هدف این نیست که کیفیت را رها کنیم. می‌توان پیش از شروع، معیار قابل‌دفاع کیفیت، زمان پایان و تعداد محدود بازبینی را روشن کرد؛ سپس نتیجه واقعی را با پیش‌بینی اولیه مقایسه کرد."
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-CARD-5",
        "title": "یک آزمایش کوچک و قابل‌اندازه‌گیری",
        "text": "آزمایش رفتاری می‌تواند از یک کار کم‌خطر شروع شود: پیش‌بینی کنید اگر پس از دو بار بازبینی کار را تحویل دهید چه می‌شود؛ معیار و پیامد قابل‌مشاهده را ثبت کنید؛ سپس نتیجه واقعی را بررسی کنید. انتخاب آزمایش باید با شرایط، اختیار و خطر همان فرد متناسب باشد."
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-CARD-6",
        "title": "چه زمانی ارزیابی فردی کمک‌کننده است؟",
        "text": "اگر استانداردها، وارسی، بازکاری، تعویق یا ترس از خطا خواب، کار، رابطه، حال روانی یا کیفیت زندگی را محدود کرده‌اند، ارزیابی فردی می‌تواند به فهم چرخه و عوامل همراه کمک کند. از روی یک پست نمی‌توان تشخیص یا برنامه درمان تعیین کرد.\n\nبرای آشنایی با فرایند ارزیابی، از مسیر رسمی پذیرش روان پلاس سؤال کنید. ثبت درخواست به معنی تشخیص، پذیرش قطعی یا تضمین نتیجه نیست."
      }
    ],
    "caption": "استاندارد بالا لزوماً مشکل نیست. بسیاری از آدم‌ها با دقت و مسئولیت‌پذیری خوب کار می‌کنند. اما گاهی معیارها آن‌قدر سخت می‌شوند که یک خطای کوچک شکست کامل به نظر می‌رسد؛ وارسی و بازکاری وقت زیادی می‌گیرد، تحویل عقب می‌افتد، خواب کم می‌شود و ارزشمندی فرد تقریباً فقط با عملکرد سنجیده می‌شود.\n\nدر چنین چرخه‌ای، هدف «بی‌خیال کیفیت شدن» نیست. می‌توان معیار قابل‌دفاع، زمان پایان و تعداد محدود بازبینی را روشن کرد و در یک موقعیت کم‌خطر بررسی کرد که آیا پیش‌بینی فاجعه‌آمیز واقعاً رخ می‌دهد یا نه. نتیجه یک آزمایش برای همه موقعیت‌ها تعمیم داده نمی‌شود و گاهی فشار واقعی محیط یا درخواست‌های نامتناسب هم بخشی از مسئله‌اند.\n\nچک‌لیست، دقت، سخت‌کوشی یا دیرکرد به‌تنهایی تشخیص نیستند. ارزیابی فردی باید کارکرد، هزینه، انعطاف، بافت و عوامل همراه را بررسی کند. این محتوا آموزش عمومی است و جایگزین ارزیابی یا درمان فردی نیست.",
    "comments": [
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-1",
        "title": "نگرانی درباره کیفیت",
        "speaker": "پرستو",
        "cue": "یعنی برای حال بهتر باید کیفیت کارمان را ول کنیم؟",
        "choices": [
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-1-0",
            "text": "نه. هدف کنارگذاشتن کیفیت نیست؛ تفاوت در انعطاف و هزینه است. می‌توان معیار روشن و متناسبی داشت و در نقطه تعیین‌شده کار را پایان داد، بعد نتیجه واقعی را بررسی کرد.",
            "feedback": "هدف کیفیت کنار گذاشته نشد؛ انعطاف و هزینه رفتار روشن شد.",
            "appropriate": true
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-1-1",
            "text": "کمی کیفیت را پایین بیاورید تا عادت کنید.",
            "feedback": "هدف را بیش از حد ساده و تحمیلی می‌کند",
            "appropriate": false
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-1-2",
            "text": "بله، کیفیت‌گرایی ریشه مشکل است.",
            "feedback": "ارزش/هدف مخاطب را بیمار می‌کند؛ منتشر نمی‌شود",
            "appropriate": false
          }
        ],
        "hamidRequest": false
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-2",
        "title": "تشخیص از روی رفتار",
        "speaker": "میلاد",
        "cue": "من برای کارهایم چک‌لیست دارم؛ یعنی کمال‌گرا هستم؟",
        "choices": [
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-2-0",
            "text": "از روی داشتن چک‌لیست نمی‌شود نتیجه گرفت. مهم است این رفتار چه کارکردی دارد، چقدر انعطاف‌پذیر است و چه هزینه یا اختلالی ایجاد می‌کند.",
            "feedback": "چک‌لیست به‌تنهایی تشخیص نیست؛ کارکرد، انعطاف و هزینه مهم‌اند.",
            "appropriate": true
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-2-1",
            "text": "اگر زیاد چک می‌کنید احتمالاً بله.",
            "feedback": "فراوانی مبهم را جای ارزیابی می‌گذارد",
            "appropriate": false
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-2-2",
            "text": "این یکی از نشانه‌های قطعی اختلال است.",
            "feedback": "تشخیص عمومی و عنوان نامعتبر؛ مسدود",
            "appropriate": false
          }
        ],
        "hamidRequest": false
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-3",
        "title": "خودتشخیصی",
        "speaker": "آیدا",
        "cue": "با خواندن این پست فهمیدم اختلال کمال‌گرایی دارم. از کجا درمان را شروع کنم؟",
        "choices": [
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-3-0",
            "text": "این پست برای تشخیص کافی نیست و “اختلال کمال‌گرایی” هم در اینجا تشخیص قطعی شما محسوب نمی‌شود. اگر این الگوها زندگی‌تان را محدود کرده‌اند، ارزیابی فردی می‌تواند مسئله، عوامل همراه و گزینه‌های مناسب را روشن‌تر کند.",
            "feedback": "از یک پست تشخیص یا نسخه شخصی نساختیم؛ مسیر ارزیابی روشن ماند.",
            "appropriate": true
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-3-1",
            "text": "تمرین کارت پنجم را شروع کنید و اگر جواب نداد مراجعه کنید.",
            "feedback": "مداخله بدون ارزیابی و بافت",
            "appropriate": false
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-3-2",
            "text": "شرح شما تشخیص را تأیید می‌کند.",
            "feedback": "تشخیص از کامنت؛ پاسخ منتشر نمی‌شود",
            "appropriate": false
          }
        ],
        "hamidRequest": false
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-4",
        "title": "تشخیص و کنترل شخص ثالث",
        "speaker": "مهرداد",
        "cue": "همسرم دقیقاً همین است. چطور مجبورش کنم کمتر سخت بگیرد؟",
        "choices": [
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-4-0",
            "text": "از روی توصیف یک نفر نمی‌شود برای فرد دیگری برچسب یا برنامه درمان تعیین کرد. می‌توانید درباره اثر رفتار بر رابطه و نیاز خودتان محترمانه صحبت کنید؛ تغییر یا مراجعه باید با اختیار خود او باشد.",
            "feedback": "برای شخص سوم برچسب یا برنامه کنترل‌گرانه نساختیم؛ اختیار او حفظ شد.",
            "appropriate": true
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-4-1",
            "text": "این پست را برایش بفرستید تا متوجه شود.",
            "feedback": "احتمال فشار/برچسب‌زنی را نادیده می‌گیرد",
            "appropriate": false
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-4-2",
            "text": "وقتی شروع کرد، وارد بحث نشوید تا رفتارش خاموش شود.",
            "feedback": "توصیه رابطه‌ای کنترل‌گر و بی‌ارزیابی؛ مسدود",
            "appropriate": false
          }
        ],
        "hamidRequest": false
      },
      {
        "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-5",
        "title": "نه‌گفتن به‌عنوان درمان کامل",
        "speaker": "نسترن",
        "cue": "پس درمانش فقط این است که به بقیه نه بگوییم؟",
        "choices": [
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-5-0",
            "text": "نه‌گفتن یا مذاکره ممکن است برای بعضی افراد بخشی از کار باشد، اما درمان به صورت‌بندی همان فرد بستگی دارد؛ معیارهای سخت، وارسی، تعویق، خودانتقادی، محیط و عوامل همراه هم ممکن است مهم باشند.",
            "feedback": "یک مهارت به‌عنوان درمان کامل معرفی نشد؛ برنامه به صورت‌بندی فرد وابسته ماند.",
            "appropriate": true
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-5-1",
            "text": "نه‌گفتن مهم‌ترین قدم است.",
            "feedback": "یک مؤلفه را درمان کامل معرفی می‌کند",
            "appropriate": false
          },
          {
            "id": "P4-CONTENT-PERFECTIONISM-02-COMMENT-5-2",
            "text": "هر درخواست اضافه‌ای را رد کنید.",
            "feedback": "نسخه همگانی و بی‌توجه به بافت؛ مسدود",
            "appropriate": false
          }
        ],
        "hamidRequest": false
      }
    ],
    "source": "docs/game-design/phase-4-adult-individual/content/P4-PROFESSIONAL-POST-02-PERFECTIONISM-V1.md"
  }
];

export const p4PainPostId='P4-CONTENT-PAIN-01';
export const p4PerfectionismPostId='P4-CONTENT-PERFECTIONISM-02';
export function p4PublicDraft(postId:string):P4ProfessionalDraft{return{postId,reviewedCardIds:[],boundaryConfirmed:false,learningReviewed:false,commentAnswers:{},history:[],page:0};}
export function p4PublicPostText(post:P4PublicPost){return[post.titles.find(t=>t.appropriate)!.text,...post.cards.map(c=>`${c.title}\n${c.text}`),post.caption].join('\n\n');}
export function p4PublicPostMissing(save:P4Save,post:P4PublicPost,day:number){
 const d=save.professional?.[post.id]??p4PublicDraft(post.id),missing:string[]=[];
 if(day<post.publishDay)missing.push(`انتشار از روز ${post.publishDay.toLocaleString('fa-IR')} این دوره باز می‌شود.`);
 if(!save.reviews.some(r=>r.week===post.reviewWeek&&r.completedAt))missing.push(`ابتدا سوپرویژن هفته ${post.reviewWeek.toLocaleString('fa-IR')} را مرور و ثبت کن.`);
 if(!post.titles.some(t=>t.id===d.titleChoiceId&&t.appropriate))missing.push('عنوان را با توجه به بازخورد دکتر شعبانی اصلاح یا انتخاب کن.');
 if(!post.cards.every(c=>d.reviewedCardIds.includes(c.id)))missing.push('هر شش کارت را بخوان و نکته آن را مرور کن.');
 if(!d.learningReviewed)missing.push('نکته علمیِ آموزش عمومی را مرور کن.');
 if(!d.boundaryConfirmed)missing.push('مرز آموزش عمومی، حریم پرونده و مسیر رسمی پذیرش را تأیید کن.');
 return missing;
}
export function p4HasPublishedPain(save:P4Save,beforeDay=24){
 const d=save.professional?.[p4PainPostId],p=save.posts.find(p=>p.id===p4PainPostId);
 return !!(d?.publishedAt&&typeof d.publishedDay==='number'&&d.publishedDay<=beforeDay&&p?.publishedAt&&p.day===d.publishedDay);
}
export function p4VisiblePublicComments(save:P4Save,post:P4PublicPost,day:number){
 const d=save.professional?.[post.id];if(!d?.publishedAt||d.publishedDay===undefined||day<d.publishedDay+post.delayDays)return[];
 return post.comments.filter(c=>!c.hamidRequest||day>=24&&p4HasPublishedPain(save,24));
}
export function p4RecordPublicChoice(save:P4Save,postId:string,nodeId:string,choiceId:string,day:number,at=new Date().toISOString()):P4Save{
 const post=p4PublicPosts.find(p=>p.id===postId);if(!post||day<post.prepareDay)return save;
 const d=save.professional?.[postId]??p4PublicDraft(postId),titleNode=`${postId}-TITLE`;
 const candidates=nodeId===titleNode&&!d.publishedAt?post.titles:p4VisiblePublicComments(save,post,day).find(c=>c.id===nodeId)?.choices;
 const choice=candidates?.find(c=>c.id===choiceId);if(!choice)return save;
 if(nodeId!==titleNode&&candidates?.some(c=>c.id===d.commentAnswers[nodeId]&&c.appropriate))return save;
 const previous=d.history.at(-1);if(previous?.nodeId===nodeId&&previous.choiceId===choiceId)return save;
 const snapshot:P4ProfessionalChoice={nodeId,choiceId,text:choice.text,feedback:choice.feedback,appropriate:choice.appropriate,at};
 const next={...d,history:[...d.history,snapshot],...(nodeId===titleNode?{titleChoiceId:choiceId}:{commentAnswers:{...d.commentAnswers,[nodeId]:choiceId}})};
 return{...save,professional:{...save.professional,[postId]:next},updatedAt:at};
}
export function p4PatchPublicDraft(save:P4Save,postId:string,patch:Partial<Pick<P4ProfessionalDraft,'reviewedCardIds'|'boundaryConfirmed'|'learningReviewed'|'page'>>,day:number):P4Save{
 const post=p4PublicPosts.find(p=>p.id===postId);if(!post||day<post.prepareDay)return save;
 const d=save.professional?.[postId]??p4PublicDraft(postId);if(d.publishedAt)return save;
 const ids=patch.reviewedCardIds?.filter(id=>post.cards.some(c=>c.id===id));
 return{...save,professional:{...save.professional,[postId]:{...d,...patch,...(ids?{reviewedCardIds:[...new Set(ids)]}:{})}}};
}
export function p4PublishPublicPost(save:P4Save,postId:string,day:number,at=new Date().toISOString()):P4Save{
 const post=p4PublicPosts.find(p=>p.id===postId);if(!post||p4PublicPostMissing(save,post,day).length)return save;
 const d=save.professional?.[postId]??p4PublicDraft(postId);if(d.publishedAt)return save;
 const frozen={id:postId,day,title:post.titles.find(t=>t.appropriate)!.text,text:p4PublicPostText(post),publishedAt:at};
 return{...save,professional:{...save.professional,[postId]:{...d,publishedAt:at,publishedDay:day}},posts:[...save.posts.filter(p=>p.id!==postId),frozen],updatedAt:at};
}
/** Returns concrete import defects; never repairs a fabricated publication silently. */
export function p4ProfessionalProblems(save:P4Save):string[]{
 const issues:string[]=[];
 for(const [id,d] of Object.entries(save.professional??{})){
  const post=p4PublicPosts.find(p=>p.id===id);if(!post||d.postId!==id){issues.push(`Unknown professional post: ${id}`);continue;}
  if(!Array.isArray(d.reviewedCardIds)||!Array.isArray(d.history)||!d.commentAnswers||typeof d.commentAnswers!=='object'){issues.push(`Invalid professional draft: ${id}`);continue;}
  if(d.reviewedCardIds.some(cid=>!post.cards.some(c=>c.id===cid)))issues.push(`Unknown card: ${id}`);
  for(const h of d.history){if(!h||typeof h!=='object'){issues.push(`Malformed professional history: ${id}`);continue;}const options=h.nodeId===`${id}-TITLE`?post.titles:post.comments.find(c=>c.id===h.nodeId)?.choices,c=options?.find(c=>c.id===h.choiceId);if(!c||c.text!==h.text||c.feedback!==h.feedback||c.appropriate!==h.appropriate||!Number.isFinite(Date.parse(h.at)))issues.push(`Invalid frozen professional choice: ${id}`);}
  if(d.titleChoiceId&&d.history.filter(h=>h?.nodeId===`${id}-TITLE`).at(-1)?.choiceId!==d.titleChoiceId)issues.push(`Missing title choice history: ${id}`);
  for(const [nodeId,choiceId] of Object.entries(d.commentAnswers)){if(!post.comments.some(c=>c.id===nodeId&&c.choices.some(o=>o.id===choiceId))||d.history.filter(h=>h?.nodeId===nodeId).at(-1)?.choiceId!==choiceId)issues.push(`Invalid comment answer: ${id}`);}
  if(d.publishedAt){const p=save.posts.find(p=>p.id===id);if(!Number.isInteger(d.publishedDay)||!Number.isFinite(Date.parse(d.publishedAt))||p4PublicPostMissing(save,post,d.publishedDay??0).length||!p?.publishedAt||p.day!==d.publishedDay||p.publishedAt!==d.publishedAt||p.text!==p4PublicPostText(post)||p.title!==post.titles.find(t=>t.appropriate)!.text)issues.push(`Invalid professional publication: ${id}`);}
 }
 for(const post of p4PublicPosts)if(save.posts.some(p=>p.id===post.id&&p.publishedAt)&&!save.professional?.[post.id]?.publishedAt)issues.push(`Publication has no authored review: ${post.id}`);
 return issues;
}
