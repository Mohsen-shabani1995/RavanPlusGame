# سنجش مرحله۷ — خط زمانی، نه تشخیص از یک امتیاز

تألیف 125-H با تطبیق دور۱۵۷؛ `authored_exact_version_review_pending`. [سروش](../cases/P7-NEW-01-SOROUSH-CASE-BIBLE-V1.md)، [منابع](../../roadmap/adult-career/research/SOURCE-AUDIT-ROUND-125G-PHASE7-10.md)، [سنجش مرحله۶](../../phase-6-adult-individual/assessments/ASSESSMENT-AND-TOOL-PLAN-V1.md). طبق اعلام مالک حق انتشار همه آزمون‌ها اخذ شده، اما هیچ نسخه استاندارد تازه‌ای در این سند بدون manifest دقیق release-enabled نشده است.

## معرفی قبل انتخاب ابزار

متن پنل: «می‌خواهم چه سؤالی را روشن کنم و پاسخ آن کدام تصمیم را تغییر می‌دهد؟» کارت هر ابزار: هدف، نسخه/زبان/جمعیت، بازه زمانی، شرایط و محدودیت، حقوق/کلید/manifest، دلیل انتخاب یا عدمانتخاب. ظاهر بازشده ابزار بهمعنی صلاحیت/مجوز اجرا نیست. کاربر ابزار قفل را نمی‌تواند باپول بازکند؛ مسیر ارزیابی مناسب بدونآن باقی است.

|ابزار/شناسه|وضعیت و سؤال|محدودیت و fallback|
|---|---|---|
|P7-TIMELINE-01|تألیفی؛ تمایز دوره‌های خواب/انرژی/کارکرد و علل/درمان هم‌زمان|بدونcutoff؛ تاریخنامطمئن برچسب‌دار؛ تشخیص یا خطر تولیدنمی‌کند|
|P7-CHANGE-TRACK-01|تألیفی؛ تغییر نسبت به معمول و بار پایش برای طرح مشترک|ثبت عدد یا توصیف انتخابی؛ نبود ثبت مساویعدمهمکاری نیست|
|P7-REFERRAL-STATE-01|کاربرگ گردشcare، نه آزمون؛ وضعیتارسال/پذیرش/پاسخ|receiptواقعی رویداد لازم؛پاسخمتخصص ساختهنشود|
|PHQ-9یاBDI-IIنسخه موجودپروژه|فقط درصورتmanifestمعتبر و سؤال خلق/پایش متناسب|یکی یاعدم‌استفاده موجه؛ نهتشخیص دوقطبی و نهجایارزیابیایمنی|
|پرسشنامه غربال دوقطبی|دراین بسته ابزار تشخیص خودکار بازنمی‌شود|تاریخچه/افتراق و ارزیابی تخصصی پایه؛ ازscoreگیتتشخیص/ارجاع ساختهنشود|
|ابزار پرونده‌های ادامه|نسخه معتبر/موعد/سؤال قبلی حفظشود|بدونresetازشروعفصل؛ تغییرنسخه مستند و مقایسه باحدود|

## فرم‌های تألیفی قابل انتقال به تیم فنی

TIMELINE: `{period_id, start_date_or_estimate, date_precision, duration_description, sleep_and_tiredness, energy_change, activity_change, usual_baseline, function_and_consequences, medication_or_substance_context_if_disclosed, medical_context, information_source, collateral_consent_id, uncertainty, next_assessment_question}`.

CHANGE: `{date, format_numeric_or_descriptive, client_words, sleep, energy, meaningful_function, context, comparison_to_usual, tracking_burden, current_concern, agreed_contact_route}`. مقیاس عددی تألیفی اگرانتخابشد anchorشخصی است، نهحدتشخیص. متننامه/کارکرد ازscoreپرنشود.

REFERRAL: `{request_id, purpose, consent_id, minimum_data_scope, sent_at, recipient, acceptance_receipt_or_null, response_version_or_null, barrier, interim_owner, next_due}`. statusمجاز=`not_sent/sent_pending/accepted_awaiting_reply/reply_received/alternative_needed`؛ activecareازاینفیلد بهتنهاییپاکنمی‌شود.

## نقاط مرور

SOU01–02: مصاحبه/کارکرد/ایمنی وtimeline؛SOU03:پاسخ/مانعدسترسی؛SOU04:انتخابپایش باهدف؛SOU06:روند/نیاز/بار؛SOU08:مرورکل/تداوم. رویدادتازه می‌تواند مرورزودتر بخواهد؛ تاW8صبر اجباری نیست. ادامهنازنین و دیگرپرونده‌ها تقویم/روشخودرا دارند، نهکپی تقویمسروش.

## خطاها و rubric

- missing/declined/version_locked→result=null، دلیل وراهجایگزین؛ نمرهتخمینی ممنوع.
- تناقضروایت/فرم→پرسش/زمینه/منبعبا رضایت؛ انتخابخودکار «فرم درست‌تر است» ممنوع.
- نگرانیفوری→ارزیابی/کمک طبقمسیرایمن، نهانتظارنتیجهفرم.
- شاهد مثبت: انتخاب متناسب یاعدمآزمون مستدل، حفظنسخه/مجهول، تغییرتصمیم بامبنایواضح. تعدادآزمون/بالابودننمره پاداشبالینی نیست.

ثبت: `question_id, tool_version_or_authored_form_version, consent, administration_context, result_source, missing, valid_result_or_null, interpretation_limits, decision_link, reviewer, next_due`. تکمیل این سند clinical validation یا instrument scoringvalidationنیست.
