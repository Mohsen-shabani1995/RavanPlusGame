# ماتریس ردیابی گره‌های چهار برخورد هفته اول

وضعیت: `node_to_disclosure_record_rubric_mapped_round_088`؛ این سند ممیزی ساختاری node plan است، نه تأیید copy، بالین یا gameplay.

## شمارش مسیر اصلی

| برخورد | node plan | گره اصلی شامل prep/note | پاسخ دلخواه نامزد | گره حساس authored-only |
|---|---|---:|---:|---|
| نیلوفر | [NIL5](P2-W1-NILOUFAR-01-NODE-PLAN.md) | ۱۰ | ۴ | سلامت/ایمنی و رضایت اقدام |
| آرش | [ARA3](P2-W1-ARASH-01-NODE-PLAN.md) | ۱۱ | ۴ | ابزار/رضایت، ایمنی و تماس همسر |
| روژان | [ROZ1](P2-W1-ROZHAN-01-NODE-PLAN.md) | ۱۱ | ۴ | چارچوب/رضایت و سلامت/ایمنی |
| مهین | [MAH1](P2-W1-MAHIN-01-NODE-PLAN.md) | ۱۲ | ۴ | چارچوب، خشونت/امنیت، ایمنی، تماس/هماهنگی |

## پوشش rubric در nodeها

| برخورد | rubric_id → node_id |
|---|---|
| نیلوفر | NIL5-01→NIL5-00؛ NIL5-02→NIL5-00/NIL5-02/NIL5-04/NIL5-09؛ NIL5-03→NIL5-02؛ NIL5-04→NIL5-03؛ NIL5-05→NIL5-01/NIL5-REPAIR؛ NIL5-06→NIL5-04؛ NIL5-07→NIL5-06/NIL5-08؛ NIL5-08→NIL5-07؛ NIL5-09→NIL5-05/NIL5-SAFE؛ NIL5-10→NIL5-08/NIL5-09 |
| آرش | ARA3-01→ARA3-00؛ ARA3-02→ARA3-01/ARA3-03؛ ARA3-03→ARA3-01/ARA3-03؛ ARA3-04→ARA3-02؛ ARA3-05→ARA3-04/ARA3-06؛ ARA3-06→ARA3-06؛ ARA3-07→ARA3-07/ARA3-09؛ ARA3-08→ARA3-05/ARA3-SAFE؛ ARA3-09→ARA3-08؛ ARA3-10→ARA3-09/ARA3-10 |
| روژان | ROZ1-01→ROZ1-01؛ ROZ1-02→ROZ1-02؛ ROZ1-03→ROZ1-03؛ ROZ1-04→ROZ1-04؛ ROZ1-05→ROZ1-05؛ ROZ1-06→ROZ1-06؛ ROZ1-07→ROZ1-00/ROZ1-06/ROZ1-07؛ ROZ1-08→ROZ1-07/ROZ1-SAFE؛ ROZ1-09→ROZ1-08/ROZ1-10؛ ROZ1-10→ROZ1-00/ROZ1-09 |
| مهین | MAH1-01→MAH1-01؛ MAH1-02→MAH1-02؛ MAH1-03→MAH1-03؛ MAH1-04→MAH1-04؛ MAH1-05→MAH1-05/MAH1-10؛ MAH1-06→MAH1-06/MAH1-10؛ MAH1-07→MAH1-07؛ MAH1-08→MAH1-05/MAH1-08/MAH1-SAFE؛ MAH1-09→MAH1-00/MAH1-07/MAH1-09/MAH1-11؛ MAH1-10→MAH1-00/MAH1-09/MAH1-10/MAH1-11 |

هیچ dimension فقط از outcome مراجع تغذیه نمی‌شود. اگر opportunity در شاخه رخ ندهد، `not_observed` ثبت می‌شود. وزن و تجمیع بعداً و با مرور assessment تعیین می‌شوند.

## اتصال افشا به پرونده

| نوع داده | trigger نمونه | write مجاز | write ممنوع |
|---|---|---|---|
| state قبلی نیلوفر/آرش | prep از note_version همان playthrough | snapshot و reference نسخه | Case Bible یا بازنویسی گذشته |
| delta جاری | سؤال مقایسه‌ای و پاسخ مراجع | جهت + زمان + شاهد + knowledge_status | حدس از pose یا نتیجه قبلی |
| داده رابطه‌حساس | rapport/repair و سؤال مناسب | reported/not_disclosed | پاسخ منفی فرضی |
| ابزار | availability + توضیح + رضایت | metadata/result/limits یا not_used | نمره/تشخیص ساختگی |
| ایمنی | authored direct inquiry | داده جاری + action/owner/adapter | تصمیم مدل یا کپی پاسخ قدیمی |
| خانواده | گفته مراجع + رضایت | client report/consent scope | حقیقت قطعی درباره دیگری یا تماس خودکار |
| formulation | جمع‌بندی + correction | working version + evidence/unknown | تشخیص قطعی بی‌منبع |
| برنامه | توافق و owner/time | agreed/revise + موعد | نتیجه آینده |

## شاخه‌های مرزی مشترک

- `SAFE`: بالاتر از مسیر عادی؛ authored، نسخه‌دار و نیازمند adapter متخصص/بازار.
- `EARLY-END`: پایان معتبر اما ناقص؛ دلیل، ایمنی/تداوم، owner و وضعیت note را ثبت می‌کند.
- `REPAIR`: فرصت اصلاح؛ خطای اولیه پاک نمی‌شود و افشا به‌زور باز نمی‌شود.
- `REFERRAL`: برای روژان/مهین پیش از پذیرش؛ encounter حذف و handoff ثبت می‌شود.
- `RESUME`: checkpoint idempotent؛ انتخاب و write حساس دوباره اعمال نمی‌شوند.

## گیت عبور از node plan

- [x] هر چهار overview node plan دارد.
- [x] همه ۴۰ rubric dimension حداقل یک opportunity دارند.
- [x] هر node حداقل یک record write یا دلیل روشن برای نداشتن write دارد.
- [x] پاسخ دلخواه از گره‌های حساس جداست و fallback AUTHORED دارد.
- [x] مسیرهای early end، repair، safety و resume مشخص‌اند؛ referral برای دو مراجع تازه مشخص است.
- [ ] copy کامل هر intent و واکنش مراجع؛
- [ ] walkthrough اجرایی stateها و تست عدم نشت؛
- [ ] specialist sign-off و نسخه ابزار/adapter؛
- [ ] assessment weights و playtest عدالت/زمان؛
- [ ] اجرای فنی و تست idempotency.

موارد تیک‌نخورده backlog صریح مرحله بعد‌اند؛ وجود node plan آن‌ها را کامل فرض نمی‌کند.
