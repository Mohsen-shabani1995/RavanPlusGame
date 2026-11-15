// Generates the review-prototype data from the locked Phase 2 authored pack.
// This is a mechanical content bridge, not clinical validation and not a production runtime.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const pack = path.join(root, "docs/game-design/phase-2-adult-individual/complete-pack");
const registry = JSON.parse(fs.readFileSync(path.join(pack, "ENCOUNTER-REGISTRY.json"), "utf8"));
const calendar = fs.readFileSync(path.join(pack, "CALENDAR-AND-PACING.md"), "utf8");

const meta = {
  "CASE-P1-01-NILOUFAR": { name: "نیلوفر", age: "۳۳ سال", occupation: "کارشناس اداری", image: "./visuals/clinical-session-clean-player-woman-v1.png", referral: "پرونده فعال ماه اول؛ نگرانی هنگام تحویل گزارش، بازبینی تکراری و هدف کاری ثبت‌شده." },
  "CASE-P1-02-ARASH": { name: "آرش", age: "۳۸ سال", occupation: "مدیر پروژه", image: "./visuals/phase1-arash-session-states-v1.png", referral: "پرونده فعال ماه اول؛ سوگ، خلق، خواب و کارکرد باید به‌صورت طولی و بدون برچسب شتاب‌زده ادامه یابد." },
  "CASE-P2-01-ROZHAN": { name: "روژان", age: "۲۸ سال", occupation: "طراح محصول", image: "./visuals/phase2-rozhan-therapy-room-v1.png", referral: "دشواری ارائه و اجتناب از موقعیت‌های کاری؛ مراجعه با انتخاب شخصی و بدون تشخیص آماده." },
  "CASE-P2-02-FARHAD": { name: "فرهاد", age: "۳۵ سال", occupation: "کارشناس مالی", image: "./visuals/phase2-farhad-therapy-room-v3.png", referral: "رخدادهای بدنی ناگهانی و محدودشدن رفت‌وآمد؛ وضعیت جاری و هماهنگی پزشکی باید روشن شود." },
  "CASE-P2-03-SHIVA": { name: "شیوا", age: "۴۱ سال", occupation: "مدیر فروش منطقه‌ای", image: "./visuals/phase2-shiva-therapy-room-v3.png", referral: "خواب نامنظم، خستگی و فشار کاری؛ فرصت خواب، کارکرد روز و عوامل پزشکی هنوز نیازمند ارزیابی‌اند." },
  "CASE-P2-04-KAMRAN": { name: "کامران", age: "۳۷ سال", occupation: "مدیر کارگاه طراحی و چاپ", image: "./visuals/phase2-kamran-therapy-room-v3.png", referral: "تعارض‌های کاری و عاطفی و درخواست فهم واکنش‌ها؛ بدون تشخیص قطعی و با احتمال انتقال مسئولانه داخل مرکز." },
  "CASE-P2-05-MAHIN": { name: "مهین", age: "۵۰ سال", occupation: "خانه‌دار", image: "./visuals/phase2-mahin-therapy-room-v1.png", referral: "خلق پایین و کاهش فعالیت در زمینه فشار خانواده؛ سلامت، کارکرد، حمایت و ایمنی باید بررسی شوند." }
};

const assessment = {
  "CASE-P1-01-NILOUFAR": { name: "پایش هدف و کارکرد", status: "مصاحبه و شاخص شخصی", explanation: "ابزار نام‌دار فقط با نسخه فارسی release-enabled و رضایت اجرا می‌شود؛ نبود آن مسیر درمان را قفل نمی‌کند." },
  "CASE-P1-02-ARASH": { name: "پایش خلق و کارکرد", status: "مصاحبه زمان‌مند", explanation: "نتیجه یک ابزار به‌تنهایی سوگ یا اختلال افسردگی را تعیین نمی‌کند." },
  "CASE-P2-01-ROZHAN": { name: "سنجش اضطراب اجتماعی", status: "نسخه دقیق هنوز قفل انتشار دارد", explanation: "در این نمونه، مصاحبه موقعیتی و پایش رفتار اجرا می‌شود؛ نمره جعلی نمایش داده نمی‌شود." },
  "CASE-P2-02-FARHAD": { name: "دفترچه رخداد و اجتناب", status: "fallback معتبر", explanation: "PDSS-SR فارسی تا manifest دقیق غیرفعال است؛ داده جسمی تازه مسیر پزشکی را فعال می‌کند." },
  "CASE-P2-03-SHIVA": { name: "دفترچه خواب هفت‌شب", status: "ابزار آموزشی فعال", explanation: "داده ناقص به‌عنوان ناقص می‌ماند و از عدد خواب نسخه درمانی خودکار ساخته نمی‌شود." },
  "CASE-P2-04-KAMRAN": { name: "مصاحبه زنجیره رخداد", status: "مصاحبه بالینی", explanation: "دو تماس ارزیابی، درمان کامل خشم یا تشخیص شخصیت محسوب نمی‌شوند." },
  "CASE-P2-05-MAHIN": { name: "خلق، کارکرد و فعالیت", status: "مصاحبه و پایش فعالیت", explanation: "GHQ-28 فقط پس از manifest دقیق قابل اجراست؛ مصاحبه و پایش مسیر معتبر پایه‌اند." }
};

const calendarGoals = new Map();
for (const line of calendar.split(/\r?\n/)) {
  const cells = line.trim().split("|").slice(1, -1).map(v => v.trim());
  if (cells.length >= 6 && /^P2-W/.test(cells[3])) calendarGoals.set(cells[3], cells[5]);
}

const clean = value => value
  .replace(/\*\*/g, "")
  .replace(/`/g, "")
  .replace(/\s+/g, " ")
  .trim();

function sectionFor(text, id) {
  const start = text.indexOf(`## ${id}`);
  if (start < 0) throw new Error(`Missing section ${id}`);
  const rest = text.slice(start + 3);
  const next = rest.search(/\n##\s+/);
  return next < 0 ? text.slice(start) : text.slice(start, start + 3 + next);
}

function quoted(value) {
  const match = value.match(/«([^»]+)»/);
  return match ? match[1].trim() : clean(value.split("/")[0]);
}

function parseNodes(section, id) {
  const rows = [];
  for (const line of section.split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) continue;
    const cells = line.trim().split("|").slice(1, -1).map(clean);
    if (cells.length < 5 || !/^[A-Z]{3}\d+-K\d+$/.test(cells[0])) continue;
    rows.push(cells);
  }
  if (rows.length !== 4) throw new Error(`${id}: expected four authored K nodes, got ${rows.length}`);
  const opening = section.match(/(?:شروع|آغاز)[^:\n]*:\s*«([^»]+)»/)?.[1]
    ?? section.match(/\n[^|\n]*«([^»]{12,})»/)?.[1]
    ?? "می‌خواهم از جایی که جلسه قبل یا خلاصه پذیرش مانده ادامه بدهیم.";
  return rows.map((cells, index) => ({
    id: cells[0],
    title: `گام ${index + 1} · ${calendarGoals.get(id) ?? "مرور حرفه‌ای"}`,
    clientLine: index === 0 ? opening : "می‌خواهم این بخش را دقیق‌تر و با توجه به تجربه خودم روشن کنیم.",
    choices: [
      { text: quoted(cells[1]), response: quoted(cells[4]), feedback: "پرسش به هدف همین برخورد، داده موجود و اختیار مراجع متصل ماند.", preferred: true },
      { text: quoted(cells[2]), response: "منظورتان را دقیق‌تر می‌گویید؟ احساس می‌کنم بخشی از تجربه‌ام هنوز روشن نشده است.", feedback: "این گزینه بخشی از داده را زود می‌بندد؛ در همان جلسه می‌توانی سؤال را روشن‌تر کنی.", preferred: false, gate: "repair" },
      { text: quoted(cells[3]), response: "احساس می‌کنم هنوز خوب منظورم را نگرفته‌اید و این جمله برای من مناسب نیست.", feedback: "این انتخاب نامتناسب یا قضاوتی است و در بازخورد دکتر شعبانی باید اصلاح شود.", preferred: false, gate: "supervisor" }
    ]
  }));
}

const encounters = registry.encounters.map(row => {
  const file = path.join(pack, row.case_file);
  const text = fs.readFileSync(file, "utf8");
  const section = sectionFor(text, row.encounter_id);
  const info = meta[row.case_id];
  if (!info) throw new Error(`Missing metadata for ${row.case_id}`);
  const note = section.match(/(?:نمونه یادداشت حرفه‌ای|نمونه note\d*(?:-[A-Z])?|note\d*)[^:]*:\s*«([^»]+)»/)?.[1];
  const supervisor = section.match(/(?:دکتر شعبانی|بازخورد)[^:\n]*:\s*«([^»]+)»/)?.[1]
    ?? "انتخاب‌ها را به داده همان جلسه وصل کن، مجهول را مجهول نگه دار و مسئول قدم بعد را مشخص کن.";
  return {
    id: row.encounter_id,
    week: row.week,
    day: row.story_day,
    time: row.start_time,
    client: info.name,
    caseId: row.case_id,
    age: info.age,
    occupation: info.occupation,
    session: row.case_contact_number,
    phaseSession: row.phase_contact_number,
    requiresChartReview: true,
    focus: calendarGoals.get(row.encounter_id) ?? "مرور و تصمیم مشترک",
    referralBrief: info.referral,
    chartStatus: row.predecessor ? "فعال · پیگیری" : row.inherited_phase1_state_required ? "ادامه از ماه اول" : "خلاصه ارجاع اولیه",
    priorRecords: [],
    openQuestions: ["تغییر از آخرین ثبت یا خلاصه پذیرش", "داده سلامت و ایمنی جاری", "هدف، ترجیح و قدم بعد مراجع"],
    goalSuggestion: calendarGoals.get(row.encounter_id) ?? "مرور داده واقعی و توافق روی قدم بعد",
    nodes: parseNodes(section, row.encounter_id),
    assessment: assessment[row.case_id],
    tools: ["پرونده طولی", "یادداشت سریع", assessment[row.case_id].name],
    recordSuggestion: {
      clientReport: note ?? `گزارش مراجع درباره ${calendarGoals.get(row.encounter_id) ?? "موضوع جلسه"} باید از پاسخ‌های همین اجرا ثبت شود.`,
      therapistObservation: "گفت‌وگوی متنی انجام شد؛ از تصویر ثابت مشاهده بالینی تازه استنباط نمی‌شود.",
      provisionalUnderstanding: `برداشت موقت درباره ${calendarGoals.get(row.encounter_id) ?? "موضوع جلسه"} باید با داده موافق و مخالف نگه داشته شود.`,
      unknowns: "داده‌های پرسیده‌نشده و پاسخ‌های نامشخص باید جدا و بدون حدس ثبت شوند.",
      nextPlan: "برنامه مشترک، مسئول پیگیری و زمان مرور بعدی براساس گفت‌وگوی همین جلسه ثبت شود."
    },
    supervisor,
    visual: { image: info.image, position: "center" },
    predecessor: row.predecessor,
    fictionalMinutes: row.scheduled_fictional_minutes,
    inheritedPhaseOneState: row.inherited_phase1_state_required
  };
});

const output = `// AUTO-GENERATED by tools/generate_phase2_prototype_data.mjs\n// Source: locked Phase 2 authored pack. Do not hand-edit; regenerate after canonical content changes.\nimport type { ProbationEncounterContent } from "./phaseOneData";\n\nexport type PhaseTwoEncounterContent = ProbationEncounterContent & {\n  caseId: string; phaseSession: number; predecessor: string | null; fictionalMinutes: number; inheritedPhaseOneState: boolean;\n};\n\nexport const phaseTwoEncounters: PhaseTwoEncounterContent[] = ${JSON.stringify(encounters, null, 2)};\n\nexport const phaseTwoCaseMeta = ${JSON.stringify(meta, null, 2)} as const;\n`;

const dest = path.join(root, "prototypes/phase-01-foundation/src/phaseTwoData.generated.ts");
fs.writeFileSync(dest, output, "utf8");
console.log(JSON.stringify({ destination: path.relative(root, dest), encounters: encounters.length, nodes: encounters.reduce((sum, item) => sum + item.nodes.length, 0) }, null, 2));
