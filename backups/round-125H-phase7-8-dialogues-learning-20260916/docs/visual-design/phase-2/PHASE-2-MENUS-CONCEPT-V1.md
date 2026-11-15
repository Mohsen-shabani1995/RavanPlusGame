# کانسپت تصویری منوهای مرحله دوم — نسخه ۱

تاریخ: 2026-09-15  
وضعیت: `layout_reference_brand_mark_superseded` / مرجع تجربه و چیدمان / نه رابط نهایی Unreal

## خروجی

- تصویر: [`RAVANPLUS-PHASE2-MENUS-CONCEPT-V1.png`](../../../assets/concepts/phase-2/RAVANPLUS-PHASE2-MENUS-CONCEPT-V1.png)
- کاربرد: نمایش یک قاب واحد از فضای کاری مرحله دوم و محل منوهای افزوده‌شده؛
- مرجع بصری: تصویر توافقی قبلی پروژه فقط برای سلسله‌مراتب صحنه، فضای گرم کلینیک، رابط تیره شفاف و متن راست‌به‌چپ استفاده شد؛ ترکیب‌بندی تازه است؛
- روش تولید: ابزار داخلی تولید تصویر، حالت `ui-mockup`، با تصویر مرجع محلی؛
- محدودیت: متن‌ها، اندازه‌ها، کنترل‌پذیری، stateها و دسترس‌پذیری باید در prototype/Unreal جداگانه تست شوند. این تصویر اثبات پیاده‌سازی نیست.

## تصمیم تصویری ثبت‌شده

- ۶۵ تا ۷۵ درصد قاب برای فضای سه‌بعدی مرکز روان پلاس می‌ماند؛
- ریل باریک چپ فقط مقصدهای اصلی را نشان می‌دهد؛
- پنل راست contextual و متعلق به رایانه/ابزار کاری داخل صحنه است؛
- منوها «انتخاب مرحله» نیستند و بازی به داشبورد تب‌بندی‌شده تبدیل نمی‌شود؛
- آموزش، خبرنامه، تالار تیم و صندوق ارجاع به‌صورت ابزارهای کاری نمایش داده می‌شوند؛
- صدا، میکروفن، لب‌خوانی و کنترل انیمیشن صورت در این مرجع وجود ندارد؛
- تصویر کاراکتر نمونه است و پوشش اجباری تعریف نمی‌کند؛ بازیکن آواتار و لباس خود را می‌سازد و فقط در موقعیت حرفه‌ای قواعد تناسب لباس اعمال می‌شوند.

## متن نهایی پرامپت

```text
Use case: ui-mockup. Create one cohesive 16:9 high-fidelity concept screenshot for Stage 2 of the independent installable Windows 3D game «روان پلاس». Use the supplied project image only as a visual reference for hierarchy, warm photorealistic clinic atmosphere, dark translucent UI, blue accent and Persian RTL. Create a new composition and do not reproduce the MindLife brand.

Scene: a modern psychology clinic in Iran branded «مرکز روان پلاس». Keep 65–75% of the frame as an explorable-looking 3D reception/lounge/corridor environment with warm wood, indoor plants, daylight and books. Show a customizable young female therapist from a three-quarter rear view at an in-world work computer, in professional modern clothing with natural visible hair; a receptionist may remain in the background. Static natural poses only.

This must look like one game screenshot, not a collage and not a web dashboard. Put a narrow persistent navigation rail on the LEFT, a contextual translucent work panel on the RIGHT opened from the in-world computer, the 3D scene in the center, a small top bar and compact bottom controls.

Use these exact Persian labels once:
Top: «مرکز روان پلاس» and «مرحله دوم: تثبیت حرفه‌ای».
Left rail: «خانه»، «تقویم»، «مراجعان»، «سوپرویژن»، «آموزش»، «شهر»، «مالی»، «شبکه حرفه‌ای»، «تنظیمات».
Right panel heading: «برنامه امروز».
Schedule: «۱۰:۰۰  مرور پرونده نیلوفر» and «۱۴:۰۰  سوپرویژن».
Right actions: «صندوق ارجاع»، «تالار تیم»، «خبرنامه علمی»، «آموزش‌های من» and one small badge «۱ جدید».
Bottom contextual controls: «پرونده‌ها»، «تقویم کاری»، «رایانه کاری».

Visual style: next-generation Unreal Engine realism, cinematic but practical, crisp legible Persian RTL typography, dark navy/slate glass panels, restrained blue outlines and warm amber environmental light. Use calm professional psychology-clinic atmosphere.

Do not include stage-selection tabs, a card-grid dashboard, audio or microphone controls, waveforms, speakers, lip-sync indicators, facial-animation controls, health bars, fantasy HUD, a mobile-phone frame, English interface text, sales popups, course prices, watermarks, extra brands or a therapy-session scene. Avoid clutter, cyberpunk styling, hospital styling, cartoons, duplicated labels, garbled Persian, forced hijab and exaggerated facial expressions.
```

## برداشت از خروجی

خروجی با هدف اصلی منطبق است: صحنه مرکز غالب است، هویت «مرکز روان پلاس» جای برند قبلی را گرفته، ریل اصلی و ابزارهای مرحله دوم خوانا هستند و حس پنل مدیریتی تمام‌صفحه ایجاد نشده است. نوشته‌های تزئینی ریز داخل محیط (مانند جلد کتاب و پوستر) مرجع محتوایی نیستند و در asset نهایی باید با بافت‌های کنترل‌شده جایگزین شوند.

> اصلاح برند دور بعد: نماد برگ داخل این کانسپت موقت است و پس از ثبت [نشان رسمی روان پلاس](../brand/RAVANPLUS-BRAND-MARK-V1.md) دیگر مرجع معتبر برند نیست. نسخه بعدی تصویر باید همان نشان رسمی سرمه‌ای/طلایی را در دیوار مرکز و رابط جایگزین کند؛ چیدمان منو و غلبه صحنه سه‌بعدی همچنان معتبر است.
