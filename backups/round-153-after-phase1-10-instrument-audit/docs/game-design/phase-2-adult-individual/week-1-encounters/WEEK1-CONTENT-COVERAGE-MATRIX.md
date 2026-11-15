# ماتریس پوشش محتوایی چهار برخورد هفته اول

وضعیت: `six_by_four_content_layers_complete_round_089`؛ کامل‌بودن ساختاری این ماتریس به معنی clinical sign-off، آماده‌بودن dialogue یا gameplay validation نیست.

## ماتریس ۲۴ جزء

| برخورد | Overview | Disclosure | Record | Rubric | Node plan | Walkthrough | گیت علمی |
|---|---|---|---|---|---|---|---|
| نیلوفر `P2-W1-NIL-01` | [موجود](P2-W1-NILOUFAR-01-OVERVIEW.md) | [موجود](P2-W1-NILOUFAR-01-DISCLOSURE-MAP.md) | [موجود](P2-W1-NILOUFAR-01-RECORD-SPEC.md) | [موجود](P2-W1-NILOUFAR-01-SUPERVISOR-RUBRIC.md) | [موجود](P2-W1-NILOUFAR-01-NODE-PLAN.md) | [۳ مسیر](P2-W1-NILOUFAR-01-WALKTHROUGHS.md) | باز |
| آرش `P2-W1-ARA-01` | [موجود](P2-W1-ARASH-01-OVERVIEW.md) | [موجود](P2-W1-ARASH-01-DISCLOSURE-MAP.md) | [موجود](P2-W1-ARASH-01-RECORD-SPEC.md) | [موجود](P2-W1-ARASH-01-SUPERVISOR-RUBRIC.md) | [موجود](P2-W1-ARASH-01-NODE-PLAN.md) | [۳ مسیر](P2-W1-ARASH-01-WALKTHROUGHS.md) | باز |
| روژان `P2-W1-ROZ-01` | [موجود](P2-W1-ROZHAN-01-OVERVIEW.md) | [موجود](P2-W1-ROZHAN-01-DISCLOSURE-MAP.md) | [موجود](P2-W1-ROZHAN-01-RECORD-SPEC.md) | [موجود](P2-W1-ROZHAN-01-SUPERVISOR-RUBRIC.md) | [موجود](P2-W1-ROZHAN-01-NODE-PLAN.md) | [۳ مسیر](P2-W1-ROZHAN-01-WALKTHROUGHS.md) | باز |
| مهین `P2-W1-MAH-01` | [موجود](P2-W1-MAHIN-01-OVERVIEW.md) | [موجود](P2-W1-MAHIN-01-DISCLOSURE-MAP.md) | [موجود](P2-W1-MAHIN-01-RECORD-SPEC.md) | [موجود](P2-W1-MAHIN-01-SUPERVISOR-RUBRIC.md) | [موجود](P2-W1-MAHIN-01-NODE-PLAN.md) | [۳ مسیر](P2-W1-MAHIN-01-WALKTHROUGHS.md) | باز |

## کنترل‌های بین‌سندی اجباری

| کنترل | نیلوفر | آرش | روژان | مهین |
|---|---|---|---|---|
| state ورودی روشن | state ماه اول | state ماه اول | intake محدود | intake محدود |
| reset ممنوع/Case Bible prefill ممنوع | بله | بله | بله | بله |
| منشأ و وضعیت دانسته‌شدن | بله | بله | بله | بله |
| ایمنی زمان‌مند و مستقل از ابزار | بله | بله | بله | بله |
| رضایت/ترجیح و مرز خانواده | متناسب | متناسب | متناسب | متناسب |
| formulation موقت و قابل اصلاح | بله | بله | آماده‌سازی جلسه دوم | عناصر موقت/جلسه دوم |
| مسیر بدون ابزار معتبر | بله | بله | بله | بله |
| outcome مراجع جدا از ارزیابی بازیکن | بله | بله | بله | بله |
| ثبت نسخه‌دار بدون overwrite | بله | بله | بله | بله |
| AUTHORED fallback کامل | بله | بله | بله | بله |

## گیت پیش از dialogue

Dialogue هر برخورد فقط وقتی نوشته می‌شود که این موارد در node plan آن encounter مشخص شوند:

1. هر اطلاعات disclosure به حداقل یک trigger و یک `knowledge_status` نگاشت شود؛ انجام‌شده در node plan، نیازمند تست walkthrough؛
2. هر پاسخ بازیکن فقط داده‌ای را در record بنویسد که واقعاً افشا/مشاهده شده است؛ writeها مشخص، نیازمند تست عدم نشت؛
3. هر rubric dimension حداقل یک opportunity واقعی و fallback منصفانه داشته باشد؛ ۴۰/۴۰ نگاشت، وزن/عدالت نیازمند review؛
4. گره‌های رضایت، ابزار و ایمنی authored و خارج از پاسخ آزاد باشند؛
5. شاخه ارجاع پیش از پذیرش encounter را حذف و state انتقال را ثبت کند؛
6. بازخورد دکتر شعبانی به اقدام بازیکن و نسخه note اشاره کند؛
7. زمان مرور، جلسه، ثبت و بازخورد با بودجه مرحله سازگار باشد؛
8. هر ادعای بالینی/ابزار دارای source locator، reviewer و status روشن باشد.

## موارد عمداً باقی‌مانده

- copy متن گره‌به‌گره و واکنش‌های کامل؛ node mapping ساخته شده است؛
- نسخه نهایی فرم پرونده و walkthrough یک شاخه نمونه برای هر برخورد؛
- وزن/آستانه rubric و قواعد تجمیع ماه؛
- متن دقیق مداخله، ابزار و adapter ایمنی پس از متخصص؛
- playtest زمان، فهم بازیکن، خستگی و عدالت شاخه‌ها؛
- جزئیات runtime، ذخیره و telemetry نزد مهدیار.

این موارد «فراموش‌شده» نیستند؛ backlog گیت‌دار مرحله بعد هستند و نباید با placeholder بی‌علامت پر شوند.
