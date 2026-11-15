# فهرست حالت‌های رابط نسخه اول

وضعیت: قرارداد تجربه؛ widget architecture و اندازه/کنترل نهایی منتظر مهدیار و prototype است.

## پوسته مشترک

مرجع هویت ثابت همه سطوح متعلق به مرکز: [نشان رسمی روان پلاس](../../visual-design/brand/RAVANPLUS-BRAND-MARK-V1.md). لوگو در نقاط طبیعی محیط و اسناد حضور دارد، اما واترمارک دائمی روی مرکز صفحه نیست.

| ID | حالت | بازشدن | داده اصلی | خروج امن | خطا/بازیابی |
|---|---|---|---|---|---|
| UI-SHELL-01 | ریل عمومی | خارج جلسه فعال | مقصدهای بازشده، آواتار و وضعیت | حرکت به فضای مجاز | مقصد قفل‌شده دلیل داستانی نشان دهد |
| UI-SHELL-02 | نوار بالا | همه صحنه‌های کاری | روز/ساعت داستانی، رویداد و اعلان | بدون خروج مستقل | اتصال/ذخیره فقط هنگام نیاز برجسته شود |
| UI-SHELL-03 | مکث/تنظیمات | خارج گیت فوری | تنظیمات، ادامه و خروج | checkpoint معتبر | خروج فعال درباره ثبت‌نشده هشدار دهد |
| UI-SHELL-04 | پیام کاری | تلفن/رایانه درون‌جهانی | فرستنده، زمان، متن و اقدام | خوانده/اقدام‌شده | پیام حساس جزئیات را روی نمای عمومی ندهد |

## پیش‌درآمد شغلی

| ID | رابط | stateهای لازم | قاعده |
|---|---|---|---|
| UI-CHAR-01 | ساخت شخصیت | category/select/preview/confirm/reopen | بدن یا حجاب امتیاز حرفه‌ای ندارد |
| UI-WARD-01 | کمد لباس | casual/interview/clinical/unsuitable/warning | تذکر شفاف و فرصت اصلاح؛ امتیاز پنهان ندارد |
| UI-RES-01 | رزومه | draft/invalid/preview/published/versioned | نسخه ارسال‌شده تغییرناپذیر است |
| UI-MAP-01 | نقشه مراکز | locked/viewed/eligible/sent/replied/no-response | همان ResumeVersion برای همه ارسال می‌شود |
| UI-INT-01 | مصاحبه | prompt/3-4 choices/free-text allowed/player-question/feedback | پاسخ آزاد فقط در نقاط مصوب و fallback روشن |
| UI-OFF-01 | پیشنهاد/قرارداد | unread/read/accept/time/request-decline/return | رد و زمان‌خواستن بن‌بست دائمی نمی‌سازند |

## پوسته و منوهای مرحله دوم

مرجع یکپارچه: [ممیزی امکانات و منوهای مرحله دوم](../../handoff/PHASE-2-FEATURE-AND-MENU-AUDIT-ROUND-097.md). این بخش قفل کیس‌ها را تغییر نمی‌دهد؛ مقصدها و stateهای رابط را به امکانات مصوب وصل می‌کند.

| ID | مقصد/ابزار | بازشدن مرحله دوم | stateهای لازم | قاعده |
|---|---|---|---|---|
| UI-P2-HOME | خانه/خلاصه روز | از نامه ورود | letter، daily-summary، phone، work-computer، archive | صحنه غالب؛ صفحه انتخاب مرحله نیست |
| UI-P2-REF | صندوق ارجاع | اعلان پایان روز اول؛ review صبح بعد | empty، unread، reviewed، question-sent، accepted، scheduled، referred، pending-receipt | دلیل ارجاع خصوصی؛ قطع اتصال ارسال جعلی نسازد |
| UI-P2-TEAM | تالار تیم | روز اول مرکز | unread، thread، reply-options، private-route، privacy-hold، cached | اطلاعات مراجع عمومی نمی‌شود |
| UI-P2-NEWS | خبرنامه علمی | هفته اول | daily-card، article-unread/read، archive، cached | اختیاری؛ نبود CMS مانع بازی نیست |
| UI-P2-AST | جعبه‌ابزار سنجش | P2-STG-04 | question، candidate، consent، assigned، incomplete، declined، scored-verified، interpreted، unavailable | ابزار تشخیص خودکار نیست؛ نسخه غیرفعال fallback دارد |
| UI-P2-EDU | آموزش/کتابخانه | LABهای اولیه از سوپرویژن؛ کتابخانه هفته سوم | free-lab، in-progress، complete، replay، catalog-empty، course-locked، history | خرید شرط پیشرفت نیست؛ replay امتیاز تکراری ندارد |
| UI-P2-FIN | مالی | روز اول همکار | contract-summary، pending-note، eligible، settled، config-missing | نتیجه مراجع/نمره درآمد مستقیم نیست |
| UI-P2-NET | شبکه حرفه‌ای | هفته دوم | role-card، contact-route، supervision-request، referral-route | شبکه داخل مرکز؛ گسترش بیرونی بعداً |
| UI-P2-CV | رزومه V3 | پایان ماه | suggested، evidence-opened، edited، accepted، declined، versioned | فقط ادعای دارای شاهد و سطح واقعی |

ریل ثابت: خانه، تقویم، مراجعان، سوپرویژن، آموزش، شهر، مالی، شبکه حرفه‌ای و تنظیمات. صندوق ارجاع/تالار/خبرنامه/سنجش از تلفن یا رایانه کاری و در زمینه صحنه باز می‌شوند؛ تب‌های مرحله نیستند. اعلان هم‌زمان به حداکثر سه مقصد مهم روز محدود شود.

## کار بالینی

| ID | رابط | stateهای لازم | قاعده |
|---|---|---|---|
| UI-CAL-01 | تقویم | scheduled/preparation/ready/in-progress/documentation/supervision/completed/safety-hold | ابزار درون‌جهانی است، نه انتخاب آزاد مرحله |
| UI-BRF-01 | خلاصه محدود | available/unknown/restricted/reviewed | «نامشخص» با «منتفی» یکی نیست |
| UI-SES-01 | پنل گفت‌وگو | current/history/choice/free-text/pause | متن و صحنه مرکز توجه‌اند؛ timer پنهان ندارد |
| UI-SES-02 | یادداشت سریع | empty/draft/review | خودکار وارد پرونده نمی‌شود |
| UI-SES-03 | ارزیابی | unavailable/suggested/consent-ready/completed/declined | ابزار تشخیص خودکار نیست و refusal جریمه ندارد |
| UI-SES-04 | ابزارها | contextual/locked/help-requested | فقط ابزار مرتبط همان برخورد |
| UI-SES-05 | toolbar پایین | pause/quick-note/assessment/client-info/end | پایان زودهنگام هشدار و مسیر معتبر داشته باشد |
| UI-REC-01 | پرونده پیوسته | draft/validation/submitted/feedback/revised/signed | wizard مرحله‌ای نیست؛ نسخه قبلی overwrite نمی‌شود |
| UI-LRN-01 | یادگیری من | self-review/feedback/evidence/next-goal | از پرونده مراجع جدا است |
| UI-SUP-01 | سوپرویژن | routine/correction/safety/month-end | بازخورد مهم فقط notification نیست |

## پایان ماه و گذار

| ID | رابط | stateهای لازم | قاعده |
|---|---|---|---|
| UI-MON-01 | مرور «از روز اول» | self-review/memory-cards/skill-detail/question/result | فقط رویداد واقعی همان اجرا |
| UI-RES-02 | رزومه پایان ماه | suggested/selected/edited/published | ادعا به نمونه عملکرد متصل باشد |
| UI-FOC-01 | برنامه ادامه فردی | adult/details/continue/remediation | کودک/زوج فعال نیستند؛ برنامه ادامه گواهی تخصص نیست |
| UI-ALC-01 | تخصیص/انتقال | eligible/continue/transfer/new-referral/support-plan | ترجیح و تداوم پرونده حفظ شود |

## stateهای خطای مشترک

`network_unavailable`، `license_unverified`، `save_pending`، `save_conflict`، `content_version_mismatch`، `validation_required`، `clinical_gate_hold` و `recovery_available` باید متن انسانی، اقدام بعد و عدم ازبین‌رفتن پیشرفت داشته باشند. معنای فنی و authority آن‌ها هنوز مصوب نیست.
