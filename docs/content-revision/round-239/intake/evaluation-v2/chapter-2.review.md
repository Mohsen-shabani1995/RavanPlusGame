# DeepSeek draft review — chapter 2

Sampled static review only. Not clinical validation or a playtest. No fixes applied.

## برای پاسخ‌های ذخیره‌شده با شناسه‌های R233، مسیر بازسازی همیشه از نو R233 را روی خروجی R226/R223 اعمال می‌کند. اما phaseTwoChoices شناسه‌های R233 را در nodes بازسازی‌شده می‌جوید؛ اگر شناسه‌های نهایی با پیشوند R233 دوباره پیشوند بگیرند یا با legacyId هم‌خوان نباشند، نگاشت پاسخ‌ها به گزینه‌ها جابه‌جا یا -1 می‌شود و شواهد/توافق تاریخی تغییر می‌کند. این یک ریسک نسخه/ذخیره است، نه صرفاً سبک کد.
Source: prototypes/phase-01-foundation/src/phaseTwoClinicalRuntime.ts — L20-L25, L51-L55
Severity: high; verification: needs_test; exact quote present: True
> if(nodeIds?.some(id=>id.startsWith('R233-'))||(!nodeIds?.length&&!choices?.some(i=>i>=0))){
کد repairNode در clinicalDialogueR233 شناسه را با replace(/^R\d+-/,'R233-') بازنویسی می‌کند و ممکن است در عمل idempotent باشد؛ بدون اجرای آزمون نگاشت R233→R233 قابل اثبات نیست.
برای بازبینی انسانی: یک آزمون ثابت اضافه شود که پاسخ‌های ذخیره‌شده R233 پس از بازسازی، همان گزینه‌ها و همان توافق قبلی را برگردانند و شناسه‌های تکراری/جابه‌جا را رد کنند.

## در پیش‌نویس یادداشت، برای نسخه‌های قدیمی وضعیت توافق به‌صورت ثابت 'unknown' نوشته می‌شود، در حالی که متن برنامه از agreement.plan گرفته می‌شود. اگر agreement برای نسخه قدیمی 'agreed' باشد، یادداشت هم‌زمان برنامه توافق‌شده را نشان می‌دهد و وضعیت را نامعلوم می‌نامد؛ این بازخورد آموزشی/پرونده را متناقض می‌کند.
Source: prototypes/phase-01-foundation/src/phaseTwoClinicalRuntime.ts — L13-L14, L74-L77
Severity: medium; verification: demonstrated; exact quote present: True
> plan:{status:isCurrentPhaseTwoEncounter(encounter)?agreement.status:'unknown',text:agreement.plan}
ممکن است طراحی عمدی باشد تا نسخه قدیمی هرگز «توافق‌شده» ثبت نکند؛ اما در آن صورت نمایش متن برنامه در کنار unknown نیاز به توضیح صریح دارد.
برای بازبینی انسانی: یا متن برنامه در حالت unknown خالی/برچسب‌دار شود، یا دلیل نگه‌داشتن متن همراه وضعیت unknown در یادداشت صریح ثبت شود.

## اگر گره TEACH پاسخ داده نشود، توافق از consentAccepted ارث می‌رسد و در CLOSE ممکن است جمع‌بندی «همین توافق را ثبت می‌کنیم» با وجود نبود پاسخ صریح به TEACH ساخته شود. این با قاعده سند مبنی بر تأیید/تصحیح بازیکن و پرهیز از فرض توافق ناسازگار است.
Source: prototypes/phase-01-foundation/src/phaseTwoBranches.round223.ts — L143-L171
Severity: medium; verification: needs_test; exact quote present: True
> const agreed = teachAnswered ? choices[e.nodes.indexOf(teach)] === 0 || repairs.includes(teach.id) : consentAccepted;
شرط needsExplicitOffer و بازنویسی CLOSE ممکن است در بسیاری از مسیرها جلوی این حالت را بگیرد؛ اثبات نیازمند آزمون سناریوی «CONSENT پذیرفته، TEACH بی‌پاسخ» است.
برای بازبینی انسانی: در نبود پاسخ TEACH، agreed نباید از consentAccepted ارث ببرد؛ CLOSE باید صریحاً «توافق TEACH ثبت نشده» را نشان دهد.

این بررسی فقط نمونه‌ای ایستا از فایل‌های ارائه‌شده است؛ نه اجرای کد، نه playtest و نه اعتبارسنجی بالینی. بخش‌های حذف‌شده (از جمله L70-L134 و L45-L92 و L132-L7391) بررسی نشدند. نسخه‌های آرشیوی با runtime فعلی اشتباه گرفته نشدند. نبود فایل شاهد نقص نیست. مسائل نیازمند آزمون و نیازمند بازبینی مستقل بالینی به‌صورت فرضیه علامت‌گذاری شدند.