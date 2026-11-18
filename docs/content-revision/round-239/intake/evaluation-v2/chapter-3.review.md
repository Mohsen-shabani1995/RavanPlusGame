# DeepSeek draft review — chapter 3

Sampled static review only. Not clinical validation or a playtest. No fixes applied.

## در p3EncounterFor، overlay نسخه r233 روی هر فراخوانی دوباره اعمال می‌شود و شناسه‌ها پسوند '-R233' می‌گیرند. اگر ورودی از قبل r233 باشد (مثلاً از مسیرهایی که خروجی r233 را دوباره به این تابع بدهند)، شناسه‌ها دوباره پسوند می‌گیرند و تطبیق پاسخ‌های ذخیره‌شده با turnId/choiceId اصلی می‌شکند.
Source: prototypes/phase-01-foundation/src/phaseThreeClinicalVersions.ts — L21-L28
Severity: medium; verification: needs_test; exact quote present: True
> if(encounter&&revision==='r233')return phaseThreeDialogueR233(encounter);
در همین فایل p3EncounterForSave فقط نسخه ذخیره‌شده را می‌فرستد و ممکن است هیچ مسیری خروجی r233 را دوباره وارد نکند؛ بدون تست فراخوانی مضاعف نمی‌توان قطعی گفت.
برای بازبینی انسانی: بررسی شود که overlay r233 idempotent باشد (مثلاً اگر شناسه از قبل پسوند دارد، دوباره اعمال نشود) و تست تطبیق پاسخ ذخیره‌شده پس از بارگذاری مجدد افزوده شود.

## p3PriorAgreement فقط از attempts پیشین توافق را می‌خواند و drafts را نادیده می‌گیرد؛ اگر جلسه پیشین در draft ذخیره شده باشد، توافق بین‌جلسه‌ای نادیده گرفته می‌شود و شاخه withoutPriorPlan فعال می‌شود، در حالی که کاربر واقعاً توافق ثبت کرده است.
Source: prototypes/phase-01-foundation/src/phaseThreeRuntime.ts — L49-L52
Severity: medium; verification: needs_test; exact quote present: True
> if(e.predecessor) return agreedBetweenSessions(save.attempts.find(a=>a.encounter===e.predecessor)?.answers??[]);
ممکن است طراحی عمدی باشد که فقط attempts نهایی‌شده مبنای توافق باشند و draft پیشین هرگز به این مرحله نرسد؛ اما در کد محدودیتی برای این حالت دیده نمی‌شود.
برای بازبینی انسانی: تصمیم صریح ثبت شود که آیا draft پیشین می‌تواند مبنای priorAgreement باشد؛ در صورت بله، fallback به save.drafts افزوده شود.

## backupBeforeClinicalR230 فقط وقتی نسخه r230/r233 در attempts یا drafts وجود ندارد پشتیبان می‌گیرد؛ اگر کاربر ابتدا r230 را دیده و سپس r233 اعمال شود، پشتیبان before-clinical-r233 گرفته می‌شود اما پشتیبان before-clinical-r230 ممکن است هرگز ساخته نشود و مسیر بازگشت به r226 ناقص بماند.
Source: prototypes/phase-01-foundation/src/phaseThreeStorage.ts — L7-L13
Severity: low; verification: needs_test; exact quote present: True
> if(rows.length&&!rows.some(row=>row.clinicalRevision==='r230'||row.clinicalRevision==='r233')&&!localStorage.getItem(backupKey))localStorage.setItem(backupKey,raw);
ممکن است این رفتار عمدی باشد تا فقط یک پشتیبان از نسخه اصلی حفظ شود؛ اما شرط rows.some در دو بلوک مستقل است و سناریوی گذار r230→r233 پوشش داده نمی‌شود.
برای بازبینی انسانی: بررسی شود که در گذار r230→r233 پشتیبان نسخه پیش از r230 نیز در دسترس باشد یا مستند شود که فقط یک پشتیبان کافی است.

این بررسی فقط بر فایل‌های ارائه‌شده و بخش‌های غیرحذف‌شده استوار است؛ بخش‌های OMITTED (از جمله L95-L154 در phaseThreeRuntime، L45-L92 در clinicalDialogueR233، L54-L101 در phaseThreeDialogueR230Shiva، L88-L299 در phaseThreeDialogueR230Negar و L57-L215 در phaseThreeDialogueR230Depth) و همچنین فایل‌های phaseThreeTypes، phaseThreeData، phaseThreeSafetyContent، phaseThreeRoutineSupport، phaseThreeBriefAssessment، phaseThreeSource و phaseThreeFinance بررسی نشده‌اند. هیچ کد اجرا نشده و هیچ آزمون یا اعتبارسنجی بالینی انجام نشده است. یافته‌ها فرضیه‌های نیازمند تست یا بازبینی انسانی‌اند، نه نقص اثبات‌شده در زمان اجرا.