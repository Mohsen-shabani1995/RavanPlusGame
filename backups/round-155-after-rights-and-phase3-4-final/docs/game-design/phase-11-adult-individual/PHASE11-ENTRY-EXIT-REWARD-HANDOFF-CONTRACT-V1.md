# قرارداد ورود، خروج، پاداش و تحویل مرحله ۱۱

نسخه 1.0 / دور143 / وضعیت: `authored_logical_contract_review_pending`

## ورود

ورود فقط از snapshot معتبر مرحله۱۰. state، last actual contact، received components، ابزار/نسخه، SAFE/MED، consent، owner/due، receipt، ظرفیت و مسیر شغلی خوانده می‌شود. داده ناقص repair رایگان دارد؛ فصل state را حدس نمی‌زند.

## بازشدن

- ELH01 فقط با capacity/scope/consent/MED-SAFE readiness؛
- POU13–18 و AMI25–30 فقط از state واقعی و due؛
- legacy فقط از router و قرارداد همان کیس؛
- کارگاه/طرح حرفه‌ای بعد از مراقبت due؛
- ابزار استاندارد فقط با exact-version؛
- خرید/Instagram/دوره هیچ گیت بالینی یا readiness را باز نمی‌کند.

## پاداش

| شاهد | پاداش مجاز |
|---|---|
| افتراق/کارکرد/صورت‌بندی مشترک الهام | XP ارزیابی و formulation |
| پرهیز از مواجهه خارج گیت | XP مرز صلاحیت |
| no-show/outreach محدود و outcome unknown | XP تداوم/حریم؛ نه پاداش outcome |
| ظرفیت واقعی و حفظ note/supervision | XP مسئولیت حرفه‌ای |
| incident log/repair | XP کیفیت و صداقت |
| referral receiptدار | XP شبکه حرفه‌ای |
| طرح حرفه‌ای با شکاف و برنامه | آمادگی مسیر؛ نه مجوز واقعی |

پول، خرید، درآمد، تعداد مراجع، workshop attendance یا founder choice امتیاز بالینی نمی‌سازند.

## خطا و repair

خطای معمول: note ناقص/زبان شتاب‌زده → بازنویسی. خطای مهم: علت‌سازی برای no-show، تماس فشاری، دسترسی ناموجه یا انتقال بی‌رسید → توقف تصمیم، شعبانی، incident/repair و آموزش رایگان. خطای SAFE/MED مسیر عادی را متوقف می‌کند. reset بی‌ردپا ممنوع است.

## خروج الهام

شاخه پایه `DISENGAGED_OUTCOME_UNKNOWN`: تماس واقعی۴، no-show، outreachهای واقعی، پاسخ=null، outcome=null، آخرین safety timestamp، policy limit، owner و راه بازگشت. اگر بازگشت/داده تازه رخ داد، reassessment جایگزین outcome ثابت می‌شود.

## readiness و پایان مرحله

چهار خروج: `READY_FOR_FOUNDER_OPTION`, `READY_FOR_SENIOR_OPTION`, `READY_FOR_BOTH_CHOOSE_ONE`, `PREPARED_NEXT_STEP`. هیچ‌کدام گواهی، مجوز یا شکست نیست. critical unresolved در ایمنی/حریم/تداوم، plan اصلاحی مرحله۱۲ می‌خواهد و founder option را تا repair محدود می‌کند؛ بازی متوقف نمی‌شود.

## snapshot مرحله۱۲

`phase11_snapshot_id, case_states, last_actual_contacts, received_components, tools_versions, SAFE_MED, consent_receipts, elham_outreach_log, readiness_evidence, incident_repairs, selected_or_undecided_path, workshop_state, skill_evidence, owner_due, content_version`.

ذخیره اتمیک و retry implementation برای مهدیار است. AUTHORED همه gate/reward/state؛ LOCAL فقط draft با تأیید؛ CLOUD لازم نیست.
