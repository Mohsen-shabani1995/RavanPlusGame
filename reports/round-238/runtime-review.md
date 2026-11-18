# تطبیق ۱۲ پیشنهاد دقیق فصل‌های ۱ تا ۴

**وضعیت: فقط بازبینی؛ هیچ تغییری اعمال نشده و منتظر تأیید محسن است.**

مبنا: `6e1eed4067b2ba26e0038a8a7b73316415538ff5`، نسخه جاری فصل۴ R237. متن قبل هر ۱۲ پیشنهاد در منبع فعلی پیدا شد. ۱۰ متن برای تأیید محتوایی مناسب‌اند؛ یک مورد به روشن‌ترشدن عبارت و یک مورد به اصلاح محل اعمال نیاز دارد. روش، مدت، ایمنی، پاسخ مراجع و پیامد انتخاب تغییر نمی‌کنند.

## دو مورد نیازمند اصلاح پیشنهاد

- **RUNTIME-003، آرش۱:** «این کمک» پس از صحبت درباره همسر مبهم است. پیشنهاد روشن‌تر: «دوست دارید این جلسات چه کمکی به روزمره‌تان بکند؟ در کنار آن، چه کسانی را دارید که حمایتشان برایتان مفید باشد؟»
- **RUNTIME-012، نگار۳:** جمله برای شاخه سابقه نامطمئن مناسب است؛ اما تغییر متن پایه تنها کافی نیست. اجرای واقعی از `dialogueVariants.unknown` می‌خواند. نسخه جدید باید متن این شاخه و fallback/entryVariant متناظر همین جلسه را یکسان کند؛ چهار شاخه دیگر تغییر نکنند.

## تطبیق موردبه‌مورد

### RUNTIME-001 — نیلوفر / P1-NIL-02

- نتیجه: `ready_for_content_approval`
- دلیل: پیشنهاد به‌جای فرض موافقت، شدنی‌بودن مثال را می‌پرسد و پاسخ «یک نمونه کوتاه برایم شدنی است» به آن می‌خورد. پرسش آخر امکان اصلاح جمع‌بندی را حفظ می‌کند.
- شرط ورود/پاسخ: P1-NIL-02؛ گره پایانی R233-N2-08، انتخاب مناسب. مرور نگرانی/خواب/دیرشدن در همان جلسه پیش از پایان است. نبود توافق قبلی با توافق تازه این گره یکی نشود.
- الزامات اعمال بعد از تأیید: New version overlay after currentPhaseOneEncounter; do not edit shared historical clinicalConversation207.
- منبع نخست: `prototypes/phase-01-foundation/src/clinicalConversation207.ts:23`

### RUNTIME-002 — مهتاب / P1-MAH-01

- نتیجه: `ready_for_content_approval`
- دلیل: پرسش به انرژی و حال فعلی مهتاب وصل و با پاسخ کم‌فشار/تماس با خواهر سازگار است. از پاسخ، اجرای فعالیت یا بهبود استنتاج نمی‌شود.
- شرط ورود/پاسخ: P1-MAH-01 M08 پس از بررسی وضعیت جاری؛ پاسخ و مسیر بررسی ایمنی موجود دست‌نخورده بمانند.
- الزامات اعمال بعد از تأیید: Version-specific content overlay; phaseOneData is also historical input.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseOneData.ts:322`

### RUNTIME-003 — آرش / P1-ARA-01

- نتیجه: `revise_then_content_approval`
- دلیل: عبارت «این کمک» بعد از سخن آرش درباره همسر می‌تواند فقط کمک همسر فهمیده شود؛ هدف مراجعه در متن قبلی صریح‌تر بود. پیشنهاد مفید است اما تمایز هدف جلسات و حمایت اطرافیان را روشن‌تر کنیم.
- شرط ورود/پاسخ: P1-ARA-01 R233-A09؛ cue درباره همسر و نخواستن سرگرم‌سازی است؛ پاسخ همسر/خواهر/دوست و بازگشت تدریجی کارکرد را حفظ کند.
- الزامات اعمال بعد از تأیید: Overlay only current R233-derived encounter; keep A09 historical base.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseOneData.ts:223`

### RUNTIME-004 — کیان / P1-KIA-01

- نتیجه: `ready_for_content_approval`
- دلیل: روان‌ترشدن صورت‌بندی مقدماتی بدون رد علت جسمی؛ توصیه پزشک حفظ و برداشت قابل‌اصلاح می‌ماند. پاسخ «همین دو بخش...» با دو بخش پزشکی/چرخه ترس سازگار است.
- شرط ورود/پاسخ: P1-KIA-01 R233-K09؛ توصیه پزشکی و رفتار نبض/مسیر قبلاً در همین مصاحبه آمده است.
- الزامات اعمال بعد از تأیید: Fresh revision overlay; clinicalDialogueR233 currently reproduces R233 history.
- منبع نخست: `prototypes/phase-01-foundation/src/clinicalDialogueR233.ts:21`

### RUNTIME-005 — آرش / P2-W1-ARA-01

- نتیجه: `ready_for_content_approval`
- دلیل: در شاخه نبود توافقِ فعلی، پیشنهاد با cue و پاسخ مراجع منطبق است. پذیرش یا اجرا جعل نمی‌شود و دسترسی به ادامه کمک حفظ می‌شود.
- شرط ورود/پاسخ: P2-W1-ARA-01 R233-ARA3-CLOSE ONLY when agreed=false from the earlier plan choice; never use in agreed=true branch. This is current-session agreement, not merely prior entry status.
- الزامات اعمال بعد از تأیید: The source is a shared CLOSE template in phaseTwoBranches.round223.ts. Scope new overlay to encounter+node+non-agreed text; global replacement would affect other clients and old versions.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseTwoBranches.round223.ts:169`

### RUNTIME-006 — فرهاد / P2-W2-FAR-01

- نتیجه: `ready_for_content_approval`
- دلیل: همان زنجیره حس، اوج، اقدام و تغییر حال را طبیعی‌تر می‌پرسد؛ پاسخ ناگهانی‌بودن و خروج از واگن به آن مرتبط است. هیچ سابقه تروما یا تشخیص تازه نمی‌سازد.
- شرط ورود/پاسخ: P2-W2-FAR-01 R233-FAR1-K1 follows first episode/onset in INTRO; do not move this to before reason-for-visit/onset.
- الزامات اعمال بعد از تأیید: Fresh overlay after current phaseTwoEncounterForAnswers; do not mutate round224 historical renderer.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseTwoFarhad.round224.ts:15`

### RUNTIME-007 — کامران / P2-W3-KAM-01

- نتیجه: `ready_for_content_approval`
- دلیل: بهتر روشن می‌کند نشانه آغاز واکنش چیست؛ پاسخ سفت‌شدن فک پیش از دادزدن و نخواستن پیام تند سازگار است.
- شرط ورود/پاسخ: P2-W3-KAM-01 R233-KAM1-K4 after client says he does not want disagreements ending in harsh messages.
- الزامات اعمال بعد از تأیید: Do not replace all source_hits: four round215-218 files are history, generated base also feeds history. Apply a current-revision scoped overlay only.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseTwoData.generated.ts:5457`

### RUNTIME-008 — روژان / ROZ4

- نتیجه: `ready_for_content_approval`
- دلیل: بازتاب هدف و پیشنهاد بررسی موقعیت به زبان مشارکتی؛ پاسخ «بله...حرفم را بزنم و به کارم برگردم» سازگار است. تفاوت با متن فعلی کوچک اما قابل‌قبول است.
- شرط ورود/پاسخ: ROZ4 / ROZ4-03 (choice ROZ4-3-p), current r233; after patient describes pre/post social rumination.
- الزامات اعمال بعد از تأیید: Version-specific overlay through phaseThreeClinicalVersions; do not edit p3ClinicalR226 which serves old saves.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseThreeClinicalR226.ts:99`

### RUNTIME-009 — شیوا / SHI3

- نتیجه: `ready_for_content_approval`
- دلیل: توصیه مستقیم را به بررسی امکان تبدیل می‌کند و پاسخ میز کوچک با آن جور است. منظور استثنا، پیام کاری واقعاً ضروری است که مراجع همین‌جا مطرح کرده؛ مجوز کار بی‌حد در شب نیست.
- شرط ورود/پاسخ: SHI3 / SHI3-08, choice SHI3-8-p after patient states she can have a place away from bed for unavoidable reply.
- الزامات اعمال بعد از تأیید: Version-specific overlay; preserve sleep protocol, response, reason and existing historical r226.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseThreeClinicalR226.ts:1569`

### RUNTIME-010 — سامان / SAM1

- نتیجه: `ready_for_content_approval`
- دلیل: بازنویسی معنای متن را نگه می‌دارد: کمک/ارزیابی جاری با تشخیص قطعی یکی نیست. حمایت همان روز و اطلاعات جسمی/دارویی نامعلوم باقی‌اند.
- شرط ورود/پاسخ: SAM1 / SAM1-11, choice SAM1-11-a after existing risk-related conversation/support path. Do not lift this text out of that context or change safety dispatch.
- الزامات اعمال بعد از تأیید: Text-only current revision overlay; no changes to earlier support questions/required steps/conditional paths.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseThreeClinicalR226.ts:4455`

### RUNTIME-011 — مهین / P4-W1-MAH-05

- نتیجه: `ready_for_content_approval`
- دلیل: هدف جلسه را پس از شنیدن حال و موانع حضور مهین بیان می‌کند؛ تکرار «امروز اول ببینیم در این مدت...» کمتر می‌شود و پاسخ فعلی متناسب است.
- شرط ورود/پاسخ: P4-W1-MAH-05-AGENDA-R237 after E01 and E02. Mahin is returning after gap, not first intake; eligibility actualReturn preserved.
- الزامات اعمال بعد از تأیید: New canonical authored version and generated runtime together; do not patch generated JSON alone or mutate active R237 historical replay.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseFourAuthored/MAH.json:63`

### RUNTIME-012 — نگار / P4-W3-NEG-03

- نتیجه: `revise_integration_then_content_approval`
- دلیل: متن پیشنهادی برای سابقه نامطمئن بهتر است و با پاسخ «مطمئن نیستم کدام را قطعی کردیم» جور است. اما pointer بسته فقط متن پایه را هدف می‌گیرد؛ runtime آن را با dialogueVariants[entry] جایگزین می‌کند. تغییر پایه به‌تنهایی در نمایش عادی اثری ندارد.
- شرط ورود/پاسخ: P4-W3-NEG-03-E02 ONLY entryStatus=unknown; other four variant responses must stay paired with their own therapist text.
- الزامات اعمال بعد از تأیید: For new canonical version change same-session entryVariants.unknown.therapistText, turns[E02].dialogueVariants.unknown.therapistText and matching fallback therapistText. Keep completed/partial/notDone/notAgreed unchanged; generated runtime follows canonical.
- منبع نخست: `prototypes/phase-01-foundation/src/phaseFourAuthored/NEG.json:58`

## حدود بررسی

این بررسی مقایسه متن، زمینه و اتصال نسخه‌های اجرایی است؛ آزمون همه شاخه‌ها در مرورگر یا تأیید بالینی نیست. خروجی موقت `exports` منبع اصلی اعمال نیست. هش‌های projection بسته دوباره تولید نشدند؛ انطباق دقیق متن قبل با کد و نحوه dispatch بررسی شد.

**حفظ تاریخچه:** تغییر مستقیم sourceهای مشترک ۲۰۷/۲۲۳/۲۲۴/۲۲۶ و R237 می‌تواند متن ذخیره‌های قبلی را عوض کند. همه موارد پذیرفته‌شده باید بعداً با نسخه تازه و مسیر بازپخش قبلی حفظ‌شده اعمال شوند. مخصوصاً RUNTIME-005 یک CLOSE مشترک است و RUNTIME-007 چند source_hit تاریخی دارد؛ جایگزینی سراسری مجاز نیست.
