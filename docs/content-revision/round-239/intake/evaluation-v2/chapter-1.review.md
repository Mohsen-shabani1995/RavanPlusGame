# DeepSeek draft review — chapter 1

Sampled static review only. Not clinical validation or a playtest. No fixes applied.

## شرط ساخت خلاصه تحویل فقط وجودِ هر انتخاب را می‌سنجد، نه preferred بودن آن. اگر بازیکن در این سه گره گزینه‌های غیرترجیحی (از جمله گزینه‌های gate:'supervisor' مثل «کار من تمام است» یا «وضعیت حل شده») را برگزیند، خلاصه‌ای ساخته می‌شود که می‌گوید شعبانی مسئولیت را پذیرفت و «حضور یا تماس انجام‌شده خواهر تأیید نشد» — متنی که با انتخاب‌های ثبت‌شده هم‌خوان نیست و در draftFromConversation وارد therapistObservation/nextPlan می‌شود.
Source: prototypes/phase-01-foundation/src/phaseOneClinical.round226.ts — L138-L145
Severity: medium; verification: demonstrated; exact quote present: True
> if(e.id==='P1-MAH-02'&&['M2-R226-RECEIVE','M2-R226-NOW','M2-08'].every(id=>{const i=e.nodes.findIndex(n=>n.id===`R226-${id}`);return i>=0&&e.nodes[i].choices[choices[i]];}))
متن پاسخ گزینه‌های غیرترجیحی در همان گره‌ها اصلاح سوپروایزر را نشان می‌دهد و ممکن است طراح عمداً خواسته باشد رویداد واقعی صحنه در خلاصه منعکس شود؛ اما خلاصه به انتخاب بازیکن نسبت داده نمی‌شود و ادعای «مهتاب ادامه گفت‌وگو و نیاز به حمایت را مطرح کرد» مستقل از انتخاب است. رفتار واقعی UI در انتخاب گزینه‌ها و ذخیره‌سازی بررسی نشده است.
برای بازبینی انسانی: شرط ساخت خلاصه را به preferred بودن انتخاب‌های کلیدی محدود کنید یا متن خلاصه را بر اساس همان انتخاب‌ها بسازید تا ادعای پذیرش مسئولیت/مشارکت مراجع فقط با شاهد ترجیحی ثبت شود.

## phaseOneExplicitPlan هر انتخاب preferred را به «agreed» تبدیل می‌کند، در حالی که برخی پاسخ‌های preferred در همین فایل صرفاً «توافق محدود» یا «قرارِ ماندن» را بیان می‌کنند (مثلاً E3-07: «همین حد رضایت را ثبت کردم»). این وضعیت در phaseOneContextAtEntry به‌عنوان previousPlan='agreed' به جلسه بعد منتقل می‌شود؛ یعنی رضایت محدود به یک قدم کوچک ممکن است در جلسه بعد به‌صورت برنامه توافق‌شده تلقی شود.
Source: prototypes/phase-01-foundation/src/phaseOneClinical.round226.ts — L146-L153
Severity: medium; verification: needs_test; exact quote present: True
> return choice.preferred?{status:'agreed' as const,text:`${choice.text}\nپاسخ مراجع: «${choice.response}»`}:{status:'unknown' as const};
کامنت L151-152 صریحاً می‌گوید فقط قدم بعدی محدود پذیرفته می‌شود و مدت/نتیجه استنتاج نمی‌شود؛ همچنین مصرف‌کننده previousPlan در فایل‌های عرضه‌شده دیده نمی‌شود و ممکن است UI آن را به‌عنوان «توافق محدود» نمایش دهد.
برای بازبینی انسانی: یا وضعیت را به «agreed_limited» با دامنه صریح تفکیک کنید، یا در جلسه بعد متن agreed را همراه با دامنه همان گره نمایش دهید تا رضایت محدود به توافق کامل برنامه تبدیل نشود.

## phaseOneDialogueR233 شناسه همه گره‌های یک برخورد را به R233- تغییر می‌دهد، حتی گره‌هایی که patch ندارند. در phaseOneEncounterForAnswers (round226 L115-L117) مسیر بر اساس پیشوند R233-/R226- انتخاب می‌شود و در recordedSessionEvidence (clinicalRuntime L37-L42) تطبیق با ids ذخیره‌شده انجام می‌شود؛ اگر تلاش قدیمی با nodeIds دارای R226- ذخیره شده باشد، ممکن است گره‌های بدون patch در بازخوانی پیدا نشوند و شواهد جلسه ناقص بازسازی شود.
Source: prototypes/phase-01-foundation/src/clinicalDialogueR233.ts — L29-L36
Severity: low; verification: needs_test; exact quote present: True
> return {...repairNode(n,patch),id:n.id.replace(/^(R226-)?/,'R233-')};
phaseOneEncounterForAnswers وقتی nodeIds شامل R226- است مسیر R226 را برمی‌گرداند و ممکن است شناسه‌ها پیش از رسیدن به R233 هم‌تراز شوند؛ همچنین legacyClinicalOrder ممکن است شناسه‌های قدیمی را پوشش دهد. رفتار واقعی بارگذاری ذخیره‌های قدیمی آزمایش نشده است.
برای بازبینی انسانی: یک آزمون بازخوانی ذخیره R226 با گره‌های بدون patch اضافه کنید و در صورت شکست، تغییر شناسه را فقط به گره‌های patch‌شده محدود کنید یا نقشه تبدیل صریح نسخه‌دار اضافه کنید.

این بررسی فقط نمونه‌ای ایستا از فایل‌های عرضه‌شده است؛ نه playtest، نه اعتبارسنجی بالینی و نه اجرای کد. بخش‌های حذف‌شده (مثلاً round226 L48-L110 و clinicalDialogueR233 L45-L92 و phaseOneData L120-L417) بررسی نشدند. رفتار واقعی UI، ذخیره/بارگذاری، انتخاب‌گر نسخه و overlayها آزمایش نشده‌اند؛ نبود فایل شاهد نبود قابلیت نیست. محتوای AUTHORED و قواعد قطعی ایمنی/امتیازدهی عمدی‌اند و پیشنهاد جایگزینی با AI زنده یا فعال‌سازی قابلیت‌های معوق داده نشده است. هیچ تشخیص، پروتکل یا دستور درمانی جدیدی مطرح نشده و موارد بالینی نیازمند بازبینی مستقل clinician هستند.