# تحویل فصل دوم — دور۲۱۷

۲۰۲۶-۱۱-۰۹، نمونه محلی وب؛ بدون استقرار، نصب وابستگی یا انتخاب معماری production.

ابتدا [درخواست و وضعیت تأیید](../discovery/mohsen/sessions/2026-11-09-ROUND-217-PHASE2-COMPLETE-REVIEW.md)، [محتوا و منابع](../game-design/phase-2-adult-individual/complete-pack/CONVERSATION-FLOW-ROUND-217.md) و [ممیزی/مرز دامنه](../quality/campaign-audit/ROUND217-PHASE2-INTEGRITY-AND-CAMPAIGN-BOUNDARIES.md) را بخوانید. متن‌های تازه تألیف دستیارند؛ تأیید قدیمی جای signoff تازه جمله‌ها نیست.

## محل تغییرها

- تکمله محسن درباره سیر درمان: `LONGITUDINAL-CARE-PATHS-R217.json` در بسته فصل، منبع۷نقشه/۲۰مرحله است؛ مولد `phaseTwoCarePaths.generated.ts` را تولید می‌کند. برگه مسیر در پرونده است و `requiresCarePlanClarification` از عبور با برنامه مبهم در نسخه تازه جلوگیری می‌کند. این متن، برنامه مشروط است و نتیجه واقعی را جعل نمی‌کند.

- `docs/game-design/phase-2-adult-individual/complete-pack/CONVERSATION-FLOW-R217.mjs`: لایه پیوستگی گفت‌وگو، پاسخ شنیداری شروع، هدف‌های اختصاصی و گزینه‌های جایگزین؛ منابع/حقیقت در اسناد فصل باقی‌اند.
- `tools/generate_phase2_prototype_data.mjs`: متن فعالR217، طرح قبل از توافق، تولید۲۰سند خواندنی و داده نمونه. خروجی را دستی اصلاح نکنید.
- `prototypes/phase-01-foundation/src/phaseTwoData.generated.ts`:۲۰جلسه/۲۶۰گره/۶۰۰گزینه. `phaseTwoData.round215.ts` و `phaseTwoData.round216.ts` برای ذخیره‌های قبلی حذف نشوند.
- `phaseTwoClinicalRuntime.ts`: انتخاب آرشیو متن؛ یادداشت گفته/پاسخ/روشن‌سازی؛ معیار پایان با نسخه واقعی پاسخ‌ها؛ وضعیت نیلوفر/کامران مشروط به شواهد و سوپرویژن.
- `PhaseTwoSession.tsx`: آخرین پاسخ واقعی، مرور قبلی، پاسخ خواندم، توافق/ایمنی پیش از ادامه، مکث امن.
- `PhaseTwoEncounter.tsx`: تداوم هدف شروع ماه، تاریخچه طولی و نسخه یادداشت.
- `PhaseTwoOpening.tsx`: آخرین نسخه پرونده؛ ساعت آماده‌سازی پیش از جلسه؛ متن جاری ورود به میز کار.
- `PhaseTwoWorkspace.tsx` و `phaseTwoCalendar.ts`: هفته جاری بدون پرش، مرور هفته گذشته، نام روز، ورود تدریجی و وضعیت واقعی پرونده.
- `PhaseTwoProfile.tsx`: رزومه قابل ویرایش و پیشنهاد سابقه محدود/تحت سوپرویژن پس از ماه. تغییر رزومه داده خوداظهاری است و امتیاز بالینی نمی‌سازد.
- `PhaseTwoSupervision.tsx`: بازخورد و کارنامه واقعی؛ تفکیک تماس۶ آرش از موعدreview8. `phaseOneData.ts`: فقط تصحیح فراداده شغل آرش/کیان در این دور.
- `saveSupport.ts`: نسخه محتواR217؛ شروع مستقیم بازبینی، ذخیره پیشین را در آرشیو حفظ می‌کند.

## بازتولید

از ریشه پروژه: `node tools/generate_phase2_prototype_data.mjs`.

از پوشه نمونه: `node scripts/phase-two-regression.cjs`، `node scripts/phase-two-coherence.cjs`، `npm run build`.

آزمون مرورگر از `qa/round-217/playthrough.mjs` و `panels.mjs` با Chrome ایزوله CDP۹۲۲۹ و Vite۵۱۷۶ انجام شده است. helper فقط با مرورگر متعلق به QA کار کند؛ به پروفایل واقعی کاربر وصل نشود. آدرس/پورت فرض ابزار تست است، نه قرارداد معماری محصول.

شواهد در `qa/round-217`: `playthrough-results.json`، `panels-results.json`، تصویرهای نیلوفر/بازخورد/سوپرویژن/کارنامه/رزومه/پرونده/تقویم و `completed-fictional-playthrough.json`. آزمون داده شامل اتصال هر۶۰۰انتخاب، آرشیوR215/R216، رد ذخیره مخلوط، تاریخچه اصلاح، برنامه/مجهول‌ها و شروط پایان است. build با هشدار اندازه chunk موفق شد؛ بهینه‌سازی تولیدی اثبات نشده.

اسکن ساختاری۱۲فصل در `docs/quality/campaign-audit/ROUND217-STRUCTURAL-AUDIT.json` است. ابزار قدیمی `audit_full_campaign.mjs --write` فایل تاریخیROUND145 را هدف می‌گیرد؛ در این دور استفاده نشد. stdout ابزار در فایل تازه نگهداری می‌شود؛ این خروجی را به معنی ممیزی بالینی همه جمله‌ها نخوانید.

## بازبینی و ادامه

مسیر شروع تازه فصل۲: `http://127.0.0.1:5176/?review=phase-two-opening`. مسیر میز کار برای QA: `?review=phase-two-workspace`. ادامه ذخیره قدیمی عمداً گفت‌وگوی همان نسخه را نگه می‌دارد. روی ذخیره کاربر بی‌صدا محتوای تازه ننویسید.

فصل۳ هنوز اجرایی نیست؛ خروجی ماه۲، پرونده‌ها و هدف رشد را برای آن نگه می‌دارد. اجرای کتابخانه/آزمون دقیق/ظرفیت/رشد قرارداد/فروش و خبر به‌علت تعویق قبلی خودکار به این کار افزوده نشد. این موارد در گزارش ممیزی صریح‌اند، نه دکمه‌های ظاهراً فعال.

پشتیبان‌های پیش/پس در `backups/round-217-before/` و `backups/round-217-after/` هستند. manifest نهایی شامل SHA-256 فایل‌های منتخب اجرا/محتوا/شاهد است؛ کپی کامل تمام کتاب‌ها،node_modules یا پروفایلChrome نیست. هیچ کتابی داخل دانش‌پایه تغییر نکرده است.
