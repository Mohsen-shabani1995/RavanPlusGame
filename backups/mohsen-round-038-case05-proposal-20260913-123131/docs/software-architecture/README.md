# معماری نرم‌افزار

وضعیت: ساختار مستندسازی ایجاد شده؛ جز Windows، Unreal و نیازهای آنلاینِ ثبت‌شده، انتخاب اجرایی قطعی نیست.

## زیرسیستم‌ها و مسیر مطالعه

- [system-design](system-design/BOUNDARIES.md): مرزها، مسئولیت‌ها و جریان‌های کلان.
- [client/unreal](client/unreal/CLIENT-DESIGN.md): کلاینت، صحنه، رابط، ذخیره و خطا.
- [services/access](services/access/ONLINE-ENTRY.md): ورود آنلاین.
- [services/licensing](services/licensing/LICENSE-LIFECYCLE.md): چرخه لایسنس.
- [services/telemetry](services/telemetry/RESULTS-AND-TRACKING.md): نتیجه و رهگیری.
- [services/training](services/training/TRAINING-PLATFORM-BOUNDARY.md): کاتالوگ دوره، دسترسی، پیشرفت، خرید و اتصال سایت روان پلاس؛ تصمیم‌های اجرایی بازند.
- [data/domain](data/domain/DOMAIN-MODELS.md): مدل مفهومی.
- [data/database](data/database/DATABASE-DESIGN.md): ذخیره، مالکیت داده و مهاجرت.
- [interfaces](interfaces/CONTRACT-RULES.md): قواعد قراردادهای ارتباطی.
- [security](security/SECURITY-AND-DATA-BOUNDARIES.md): اعتماد، دسترسی و داده.
- [operations](operations/DELIVERY-AND-OPERATIONS.md): استقرار، نسخه و بهره‌برداری.

هر زیرسیستم در ادامه به فایل‌های اختصاصی مسئولیت، مدل، حالت‌ها، API، خطا، امنیت و پذیرش تقسیم می‌شود؛ فقط وقتی اطلاعات واقعی برای نوشتن آن‌ها داریم. نباید تولید تعداد زیادی فایل خالی به‌عنوان معماری کامل گزارش شود.

صف انتخاب‌های اجرایی: [مهدیار](../technical-decisions-mahdiar/README.md). تصویب موتور مجوز نهایی‌کردن کل معماری نیست.
