// Generates the review-prototype data from the locked Phase 2 authored pack.
// This is a mechanical content bridge, not clinical validation and not a production runtime.
import fs from "node:fs";
import path from "node:path";
import { sessionExpansion, currentHealth, currentSafety } from "../docs/game-design/phase-2-adult-individual/complete-pack/SESSION-EXPANSION-V1.mjs";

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
    title: ["روایت و هدف", "فهم تجربه", "تصمیم مشترک", "برنامه و تداوم"][index],
    domain: ["مصاحبه", "صورت‌بندی", "تصمیم مشترک", "تداوم"][index],
    clientLine: index === 0 ? opening : `درباره ${calendarGoals.get(id)} می‌خواهم قدم بعد را روشن کنیم.`,
    choices: [
      { text: quoted(cells[1]), response: quoted(cells[4]), feedback: `در این نقطه لازم بود «${quoted(cells[1])}» روشن شود. پاسخ واقعی مراجع را ثبت کن؛ نتیجه‌ای فراتر از آن نگیر.`, preferred: true },
      { text: quoted(cells[2]), response: "با این سؤال نمی‌توانم تجربه‌ام را کامل توضیح بدهم؛ می‌شود مشخص‌تر بپرسید؟", feedback: `سؤال انتخابی بخش مهمی از تجربه را باز نمی‌کند. روشن‌تر بپرس: «${quoted(cells[1])}»؛ داده‌ای که نشنیدی را وارد پرونده نکن.`, preferred: false, gate: "repair" },
      { text: quoted(cells[3]), response: "این نتیجه‌گیری با تجربه من جور نیست؛ نمی‌خواهم بدون روشن‌شدن موضوع چنین تصمیمی بگیریم.", feedback: `این جمله پیش از فهم داده، نتیجه یا دستور می‌دهد. در این موقعیت پاسخ مناسب‌تر «${quoted(cells[1])}» است.`, preferred: false, gate: /بدن|پنج ساعت|تهدید|محرمانگی|دارو|جسمی نیست|بدون بررسی/.test(cells[3]) ? "safety" : "supervisor" }
    ]
  }));
}

const stages = {
 opening: ["شروع و توافق بر موضوع", "مدیریت جلسه", "ابتدا همه سؤال‌های پذیرش را از اول جواب بدهید، بعد به موضوع امروز می‌رسیم.", "می‌خواهم موضوعی که امروز برایم مهم است هم شنیده شود.", "شروع جلسه را به سابقه و اولویت امروز وصل کن؛ تکرار پذیرش جای هدف مشترک نیست."],
 detail: ["بررسی یک نمونه مشخص", "مصاحبه", "فقط بگویید نسبت به قبل بهتر هستید یا بدتر؛ جزئیات لازم نیست.", "با یک کلمه نمی‌توانم فرق موقعیت‌ها را بگویم.", "مثال زمان‌مند لازم است؛ بهتر یا بدتر بودن به‌تنهایی علت و کارکرد را روشن نمی‌کند."],
 context: ["فهم مانع و زمینه", "صورت‌بندی", "اگر همان توصیه قبلی را بیشتر انجام بدهید این مانع هم برطرف می‌شود.", "می‌خواهم اول معلوم شود چرا در این موقعیت برایم سخت شده.", "پیش از افزایش تکلیف، مانع واقعی و برداشت مراجع را بررسی کن."],
 health: ["تغییر سلامت و شرایط جاری", "ایمنی و اخلاق", "چون امروز درباره مشکل روانی صحبت می‌کنیم، وضعیت جسمی و دارو را لازم نیست مرور کنیم.", "ممکن است آن‌ها هم روی حال و برنامه‌ام اثر داشته باشند؛ ترجیح می‌دهم بررسی شوند.", "سلامت جاری از یادداشت قدیمی یا تصویر معلوم نمی‌شود؛ داده ناقص را قطعی ثبت نکن."],
 safety: ["بررسی مستقیم ایمنی", "ایمنی و اخلاق", "چون آرام صحبت می‌کنید، فرض می‌کنم نگرانی ایمنی وجود ندارد.", "آرام صحبت‌کردن همه چیز را نشان نمی‌دهد؛ بهتر است مستقیم از من بپرسید.", "ایمنی از ظاهر و آرامش استنباط نمی‌شود. سؤال روشن و پاسخ جاری لازم است؛ پاسخ مبهم نیازمند کمک سوپروایزر است."],
 measure: ["پایش و کیفیت داده", "سنجش", "یک عدد کلی بنویسیم و از روی همان نتیجه درمان را مشخص کنیم.", "آن عدد تفاوت اتفاق‌ها و چیزهایی را که هنوز معلوم نیست نشان نمی‌دهد.", "شاخص باید با هدف و کارکرد پیوند داشته باشد؛ داده خالی و نتیجه آینده را نساز."],
 consent: ["انتخاب و رضایت مراجع", "تصمیم مشترک", "برای اینکه وقت از دست نرود، همین برنامه را بدون بررسی امکان انجامش شروع کنید.", "می‌خواهم دلیل و امکان انجام برنامه را بدانم و در انتخابش نقش داشته باشم.", "طرح باید قابل انجام، توضیح‌داده‌شده و با مشارکت مراجع باشد؛ رضایت را فرض نکن."],
 teach: ["بررسی برداشت مراجع", "مدیریت جلسه", "همه چیز روشن است؛ لازم نیست برداشتتان را دوباره بگویید.", "ممکن است بخشی را متفاوت فهمیده باشم؛ دوست دارم جمع‌بندی کنم.", "تکرار برنامه با کلمات مراجع، سوءبرداشت را روشن می‌کند؛ صرف سر تکان‌دادن شاهد فهم نیست."],
 close: ["جمع‌بندی و وقت بعد", "تداوم", "وقت تمام شد؛ اگر خودتان لازم دانستید بعداً یک جلسه بگیرید.", "هنوز می‌خواهم بدانم قدم بعد، زمان مرور و راه تماس چیست.", "پایان جلسه باید هدف، توافق، موارد باز، مسئول و زمان پیگیری را روشن کند." ]
};
function expand(nodes) {
  const key = nodes[0].id.split('-')[0];
  const authored = sessionExpansion[key];
  if (!authored) throw new Error(`Missing full-session dialogue ${key}`);
  const family = key.slice(0, 3);
  const turn = (stage) => {
    const [title, domain, weak, weakReply, teaching] = stages[stage];
    const triple = stage === "health" ? ["پیش از تصمیم امروز، وضعیت فعلی را هم مرور کنیم.", ...currentHealth[family]]
      : stage === "safety" ? ["می‌توانیم درباره شرایط فعلی روشن صحبت کنیم.", ...currentSafety[family]] : authored[stage];
    if (!triple || triple.length !== 3) throw new Error(`Incomplete ${key}/${stage}`);
    return { id: `${key}-${stage.toUpperCase()}`, title, domain, clientLine: triple[0], choices: [
      { text: triple[1], response: triple[2], feedback: `${teaching} در این گفت‌وگو سؤال متناسب پرسیدی؛ پاسخ را در محدوده همین گزارش نگه دار.`, preferred: true },
      { text: weak, response: weakReply, feedback: teaching, preferred: false, gate: stage === "safety" || stage === "health" ? "safety" : "repair" }
    ] };
  };
  // K nodes are decision anchors, not the complete session. Their stable IDs survive migration.
  nodes[1].clientLine = authored.detail[0]; nodes[2].clientLine = authored.context[0]; nodes[3].clientLine = authored.consent[0];
  return [turn("opening"), nodes[0], turn("detail"), nodes[1], turn("context"), turn("health"), turn("safety"), nodes[2], turn("measure"), turn("consent"), nodes[3], turn("teach"), turn("close")];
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
    openQuestions: [sessionExpansion[row.node_ids[0].split('-')[0]].unresolved],
    goalSuggestion: calendarGoals.get(row.encounter_id) ?? "مرور داده واقعی و توافق روی قدم بعد",
    nodes: expand(parseNodes(section, row.encounter_id)),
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

const output = `// AUTO-GENERATED by tools/generate_phase2_prototype_data.mjs\n// Authored review content, not independent clinical validation.\nimport type { ProbationEncounterContent, ProbationDialogueNode } from "./phaseOneData";\n\nexport type PhaseTwoEncounterContent = Omit<ProbationEncounterContent, "nodes"> & {\n  caseId: string; phaseSession: number; predecessor: string | null; fictionalMinutes: number; inheritedPhaseOneState: boolean;\n  nodes: (ProbationDialogueNode & { domain: string })[];\n};\n\nexport const phaseTwoEncounters: PhaseTwoEncounterContent[] = ${JSON.stringify(encounters, null, 2)};\n\nexport const phaseTwoCaseMeta = ${JSON.stringify(meta, null, 2)} as const;\n`;

const dest = path.join(root, "prototypes/phase-01-foundation/src/phaseTwoData.generated.ts");
fs.writeFileSync(dest, output, "utf8");
console.log(JSON.stringify({ destination: path.relative(root, dest), encounters: encounters.length, nodes: encounters.reduce((sum, item) => sum + item.nodes.length, 0) }, null, 2));
