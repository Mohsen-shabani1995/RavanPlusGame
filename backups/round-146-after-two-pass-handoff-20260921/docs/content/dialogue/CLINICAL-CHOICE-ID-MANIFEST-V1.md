# manifest شناسه انتخاب‌های بالینی مرحله اول

وضعیت: `structural_choice_registry_complete_round_078`؛ متن دقیق در فایل منبع canonical می‌ماند. محتوای حساس تا sign-off، `release_allowed=false` است.

## قرارداد شناسه

- گره: `DLG-P1-<CASE>-E<NN>-N<NN>` مطابق `TEXT-KEY-REGISTRY-V1.md`.
- انتخاب A/B/C/D به‌ترتیب: `-C01/-C02/-C03/-C04`.
- پاسخ/پیامد متناظر همان انتخاب: `-R01/-R02/-R03/-R04`.
- نبود گزینه A-D به معنی خطا یا متن گم‌شده نیست؛ گره می‌تواند system/guided باشد.
- متن و consequence از بخش همان گره در فایل منبع خوانده می‌شوند؛ این manifest متن را کپی نمی‌کند تا دو نسخه ناسازگار ساخته نشود.

## شمارش تأییدشده ساختاری

| Case/Encounter | گره | انتخاب A-D | مسیر هدایت‌شده | منبع canonical |
|---|---:|---:|---:|---|
| NIL E01 | ۱۱ | ۳۴ | ۰ | `CASE-P1-01-NILOUFAR/ENCOUNTER-01-DIALOGUE.md` |
| NIL E02 | ۹ | ۲۴ | ۰ | `CASE-P1-01-NILOUFAR/ENCOUNTER-02-DIALOGUE.md` |
| NIL E03 | ۸ | ۱۶ | ۰ | `CASE-P1-01-NILOUFAR/ENCOUNTER-03-DIALOGUE.md` |
| NIL E04 | ۸ | ۱۳ | ۰ | `CASE-P1-01-NILOUFAR/ENCOUNTER-04-DIALOGUE.md` |
| ARA E01 | ۱۱ | ۳۵ | ۰ | `CASE-P1-02-ARASH/ENCOUNTER-01-DIALOGUE.md` |
| ARA E02 | ۱۰ | ۲۸ | ۰ | `CASE-P1-02-ARASH/ENCOUNTER-02-DIALOGUE.md` |
| RAH E01 | ۱۰ | ۳۹ | ۰ | `CASE-P1-03-RAHA/ENCOUNTER-01-DIALOGUE.md` |
| KIA E01 | ۱۰ | ۳۷ | ۰ | `CASE-P1-04-KIAN/ENCOUNTER-01-DIALOGUE.md` |
| KIA E02 | ۸ | ۳۰ | ۰ | `CASE-P1-04-KIAN/ENCOUNTER-02-DIALOGUE.md` |
| MAH E01 | ۹ | ۲۹ | ۰ | `CASE-P1-05-MAHTAB/ENCOUNTER-01-DIALOGUE.md` |
| MAH E02 | ۸ | ۲۸ | ۰ | `CASE-P1-05-MAHTAB/ENCOUNTER-02-DIALOGUE.md` |
| MAH E03 | ۸ | ۰ | ۸ | `CASE-P1-05-MAHTAB/ENCOUNTER-03-DIALOGUE.md` |
| **جمع** | **۱۱۰** | **۳۱۳** | **۸** | — |

همه مسیرهای منبع نسبت به `docs/game-design/cases/` هستند.

## مسیرهای هدایت‌شده مهتاب ۳

- E3-01: نقش مطلوب و مسیر نامناسب؛ `C01/C02`.
- E3-02: پرسش مستقیم، سؤال جهت‌دار/پرهیز و تلاش برای رتبه‌بندی؛ `C01..C03`.
- E3-05: مسیر مطلوب، تماس خودکار بدون توضیح و اتکا به حضور خواهر؛ `C01..C03`.
- E3-03، E3-04، E3-06، E3-07 و E3-08 گره هدایت‌شده/سیستمی‌اند؛ فهرست‌های داخل آن‌ها گزینه آزاد بازیکن محسوب نمی‌شوند.

## کنترل export آینده

برای هر انتخاب exportشده باید `node_key`، `choice_key`، `text_fa`، `visible_condition`، `consequence_ref`، `next_node`، `sensitivity`، `content_version` و `release_allowed` وجود داشته باشد. `next_node` و شرط‌های runtime پس از تصمیم معماری از منطق محتوا استخراج می‌شوند؛ سازنده حق ندارد از ترتیب ظاهری فایل، پیامد بالینی تازه حدس بزند.

## دامنه این مدرک

این manifest نشان می‌دهد گزینه‌های نوشته‌شده گم نشده و شناسه‌پذیرند. متن ابزار، ایمنی و ارجاع هنوز گیت تخصصی دارد؛ شمارش صحیح به معنی تأیید علمی نیست.

