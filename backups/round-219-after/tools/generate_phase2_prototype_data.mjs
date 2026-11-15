// Generates the review-prototype data from the locked Phase 2 authored pack.
// This is a mechanical content bridge, not clinical validation and not a production runtime.
import fs from "node:fs";
import path from "node:path";
import { sessionExpansion } from "../docs/game-design/phase-2-adult-individual/complete-pack/SESSION-EXPANSION-V1.mjs";
import { dialogueReview } from "../docs/game-design/phase-2-adult-individual/complete-pack/DIALOGUE-REVIEW-R216.mjs";
import { decisionResponses, decisionLabels } from "../docs/game-design/phase-2-adult-individual/complete-pack/DECISION-RESPONSES-R216.mjs";
import { conversationFlow, flowObjectives, flowAlternatives } from "../docs/game-design/phase-2-adult-individual/complete-pack/CONVERSATION-FLOW-R217.mjs";
import { introductions, reviseClinicalDialogue } from "../docs/game-design/phase-2-adult-individual/complete-pack/CLINICAL-DIALOGUE-R219.mjs";

const root = path.resolve(import.meta.dirname, "..");
const pack = path.join(root, "docs/game-design/phase-2-adult-individual/complete-pack");
const registry = JSON.parse(fs.readFileSync(path.join(pack, "ENCOUNTER-REGISTRY.json"), "utf8"));
const carePaths = JSON.parse(fs.readFileSync(path.join(pack, "LONGITUDINAL-CARE-PATHS-R218.json"), "utf8"));
const calendar = fs.readFileSync(path.join(pack, "CALENDAR-AND-PACING.md"), "utf8");

const meta = {
  "CASE-P1-01-NILOUFAR": { name: "نیلوفر", age: "۳۳ سال", occupation: "کارشناس اداری", image: "./visuals/clinical-session-clean-player-woman-v1.png", referral: "پرونده فعال ماه اول؛ نگرانی هنگام تحویل گزارش، بازبینی تکراری و هدف کاری ثبت‌شده." },
  "CASE-P1-02-ARASH": { name: "آرش", age: "۳۸ سال", occupation: "مسئول برنامه‌ریزی در شرکت پخش", image: "./visuals/phase1-arash-session-states-v1.png", referral: "پرونده فعال ماه اول؛ سوگ، خلق، خواب و کارکرد باید به‌صورت طولی و بدون برچسب شتاب‌زده ادامه یابد." },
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
 opening: ['شروع و توافق بر موضوع', 'مدیریت جلسه'],
 detail: ['بررسی یک نمونه مشخص', 'مصاحبه'],
 context: ['فهم مانع و زمینه', 'صورت‌بندی'],
 health: ['تغییر سلامت و شرایط جاری', 'ایمنی و اخلاق'],
 safety: ['بررسی مستقیم ایمنی', 'ایمنی و اخلاق'],
 measure: ['پایش و کیفیت داده', 'سنجش'],
 consent: ['انتخاب و رضایت مراجع', 'تصمیم مشترک'],
 teach: ['بررسی برداشت مراجع', 'مدیریت جلسه'],
 close: ['جمع‌بندی و وقت بعد', 'تداوم']
};
function expand(nodes) {
  const key = nodes[0].id.split('-')[0];
  const authored = sessionExpansion[key];
  if (!authored) throw new Error(`Missing full-session dialogue ${key}`);
  const turn = (stage) => {
    const [title, domain] = stages[stage];
    const review = dialogueReview[key];
    const [weak, weakReply, teaching] = review.alternatives[stage];
    const triple = review.overrides?.[stage] ?? review[stage] ?? authored[stage];
    if (!triple || triple.length !== 3) throw new Error(`Incomplete ${key}/${stage}`);
    return { id: `R216-${key}-${stage.toUpperCase()}`, legacyId: `${key}-${stage.toUpperCase()}`, title, domain, objective: teaching, clientLine: triple[0], choices: [
      { text: triple[1], response: triple[2], feedback: `با این سؤال، ${authored.focus} را دنبال کردی. ${teaching}`, preferred: true },
      { text: weak, response: weakReply, feedback: `پرسش تو در این نقطه کافی نبود: ${teaching} برای تکمیل، بپرس: «${triple[1]}»`, preferred: false, gate: stage === "safety" || stage === "health" ? "safety" : "repair" }
    ] };
  };
  // A cue belongs to its own decision, never to a neighbouring stage. Versioned IDs
  // prevent historical answer indices from being regraded against rewritten dialogue.
  nodes.forEach((node, i) => {
    const [replyC, replyN, objective] = decisionResponses[key][i];
    node.legacyId = node.id; node.id = `R216-${node.id}`;
    [node.title, node.domain] = decisionLabels[key][i];
    node.clientLine = dialogueReview[key].k[i]; node.objective = objective;
    node.choices[0].response = dialogueReview[key].preferredReplies?.[`K${i + 1}`] ?? node.choices[0].response;
    node.choices[0].feedback = `این انتخاب به هدف همین بخش مربوط بود. ${objective}`;
    node.choices[1].response = replyC; node.choices[2].response = replyN;
    node.choices[1].feedback = `پرسش تو بخشی از موضوع را باز می‌کند، اما برای تصمیم کافی نیست. ${objective} پیشنهاد تکمیل: «${node.choices[0].text}»`;
    node.choices[2].feedback = `این نتیجه‌گیری یا پیشنهاد پیش از روشن‌شدن موضوع مناسب نیست. ${objective} به‌جای آن: «${node.choices[0].text}»`;
  });
  const expanded = [turn("opening"), nodes[0], turn("detail"), nodes[1], turn("context"), turn("health"), turn("safety"), nodes[2], turn("measure"), nodes[3], turn("consent"), turn("teach"), turn("close")];
  if (!conversationFlow[key]) throw Error(`Missing flow review ${key}`);
  return expanded.map(node => {
    const stage = node.legacyId.slice(key.length + 1);
    const triple = conversationFlow[key][stage];
    node.id = `R217-${node.legacyId}`;
    if (triple) {
      [node.clientLine, node.choices[0].text, node.choices[0].response] = triple;
      node.objective = flowObjectives[stage] ?? `در «${node.title}» از اطلاعات گفته‌شده جلوتر برو؛ تصمیم را به تجربه مشخص همین مراجع وصل کن.`;
      if (key === 'FAR1' && stage === 'OPENING') node.objective = 'در مراجعه با شکایت بدنی، پیش از مصاحبه عادی وضعیت همین لحظه و علامت تازه یا شدید را روشن کن؛ از شرح ترس، علت روانی قطعی نساز.';
      node.choices[0].feedback = `${node.objective} پاسخ مراجع در همین اجرا: «${triple[2]}»`;
    }
    const alternatives = flowAlternatives[node.legacyId];
    if (alternatives) {
      if (alternatives.length !== node.choices.length - 1) throw Error(`Wrong option count ${node.id}`);
      alternatives.forEach(([text, response], i) => { node.choices[i + 1].text = text; node.choices[i + 1].response = response; });
    }
    // Feedback must refer to the current response, not a superseded question.
    node.choices.slice(1).forEach(c => {
      c.feedback = `در «${node.title}» پاسخ شما این بود: «${c.text}». مراجع گفت: «${c.response}». ${node.objective} پاسخ مناسب‌تر: «${node.choices[0].text}»`;
      // A declined plan cannot silently become an agreed plan in the next turn.
      if (stage === 'CONSENT') c.gate = 'repair';
    });
    return node;
  });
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
    dialogueKey: row.node_ids[0].split('-')[0],
    revision: 'p2-r219',
    openingTherapist: introductions[row.node_ids[0].split('-')[0]],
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
    referralBrief: `${info.name}، ${info.age}، ${info.occupation}. ${info.referral} ${row.inherited_phase1_state_required ? 'یادداشت‌های ماه اول مبنای ادامه‌اند.' : 'این فقط اطلاعات پذیرش است؛ دلیل مراجعه و شرح‌حال از زبان خود مراجع در اولین دیدار تکمیل می‌شود.'}`,
    chartStatus: row.predecessor ? "فعال · پیگیری" : row.inherited_phase1_state_required ? "ادامه از ماه اول" : "خلاصه ارجاع اولیه",
    priorRecords: [],
    openQuestions: [dialogueReview[row.node_ids[0].split('-')[0]].unresolved ?? sessionExpansion[row.node_ids[0].split('-')[0]].unresolved],
    goalSuggestion: calendarGoals.get(row.encounter_id) ?? "مرور داده واقعی و توافق روی قدم بعد",
    nodes: reviseClinicalDialogue(row.node_ids[0].split('-')[0], expand(parseNodes(section, row.encounter_id))),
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

const output = `// AUTO-GENERATED by tools/generate_phase2_prototype_data.mjs\n// Authored review content, not independent clinical validation.\nimport type { ProbationEncounterContent, ProbationDialogueNode } from "./phaseOneData";\n\nexport type PhaseTwoEncounterContent = Omit<ProbationEncounterContent, "nodes"> & {\n  caseId: string; phaseSession: number; predecessor: string | null; fictionalMinutes: number; inheritedPhaseOneState: boolean; dialogueKey?: string; revision?: string; openingTherapist?: string;\n  nodes: (ProbationDialogueNode & { domain: string; objective?: string; legacyId?: string })[];\n};\n\nexport const phaseTwoEncounters: PhaseTwoEncounterContent[] = ${JSON.stringify(encounters, null, 2)};\n\nexport const phaseTwoCaseMeta = ${JSON.stringify(meta, null, 2)} as const;\n`;

const dest = path.join(root, "prototypes/phase-01-foundation/src/phaseTwoData.generated.ts");
fs.writeFileSync(dest, output, "utf8");
const carePathOutput = `// AUTO-GENERATED from LONGITUDINAL-CARE-PATHS-R218.json; conditional authored plans, not observed outcomes.\nexport type CareSession = { review: string; focus: string; practice: string; next: string; commitmentNodes: string[] };\nexport type CarePath = { purpose: string; approach: string; initialPlan: string; reviewRule: string; indicators: string[]; sessions: Record<string, CareSession> };\nexport const phaseTwoCarePaths: Record<string, CarePath> = ${JSON.stringify(carePaths.cases, null, 2)};\nexport function requiresCarePlanClarification(caseId: string, key: string | undefined, nodeId: string, revision: string | undefined) {\n return ['p2-r217','p2-r218','p2-r219'].includes(revision ?? '') && Boolean(key && phaseTwoCarePaths[caseId]?.sessions[key]?.commitmentNodes.includes(nodeId.split('-').at(-1) ?? ''));\n}\n`;
fs.writeFileSync(path.join(root, 'prototypes/phase-01-foundation/src/phaseTwoCarePaths.generated.ts'), carePathOutput, 'utf8');
// Portable, human-readable authoring handoff: explicit adjacency and all branches.
const reviewDir = path.join(pack, 'dialogue-round219');
fs.mkdirSync(reviewDir, { recursive: true });
for (const e of encounters) {
  const body = [`# ${e.client} — جلسه ${e.session}`, '', `شناسه: ${e.id} | نسخه: ${e.revision} | AUTHORED`, '', `**آغاز درمانگر:** ${e.openingTherapist}`, '', 'وضعیت: بازنویسی برای بازبینی محسن؛ تأیید بالینی مستقل نشده. گفتگوها تألیفی و ساختگی هستند، نه نقل‌قول از منبع.', '', `هدف: ${sessionExpansion[e.dialogueKey].focus}`, '', `مسئله باز: ${e.openQuestions.join('؛ ')}`, '', `مرجع گره‌های K: ../${registry.encounters.find(r => r.encounter_id === e.id).case_file}`, '', ...e.nodes.flatMap((n, i) => [`## ${i + 1}. ${n.title}`, '', `شناسه: ${n.id}`, '', `هدف تصمیم: ${n.objective}`, '', `**${e.client}:** ${n.clientLine}`, '', ...n.choices.flatMap((c, k) => [`### گزینه ${k + 1} — ${c.preferred ? 'متناسب با هدف این نقطه' : 'نیازمند تکمیل یا اصلاح'}`, '', `**درمانگر:** ${c.text}`, '', `**پاسخ ${e.client}:** ${c.response}`, '', `**بازخورد بعدی دکتر شعبانی:** ${c.feedback}`, ''])])];
  fs.writeFileSync(path.join(reviewDir, `${e.dialogueKey}.md`), body.join('\n'), 'utf8');
}
fs.writeFileSync(path.join(reviewDir, 'README.md'), `# گفت‌وگوهای بازنویسی‌شده فصل دوم\n\nنسخه p2-r219؛ هم‌ردیف داده اجرایی نمونه. ترتیب گزینه‌ها در بازی جابه‌جا می‌شود. شناسه‌ها نسخه دارند؛ پاسخ‌های تاریخی به متن جدید نگاشت نمی‌شوند.\n\nاین متن‌ها نیازمند بازبینی محتوایی محسن‌اند؛ بررسی ساختاری، تأیید علمی مستقل نیست.\n\n${encounters.map(e => `- [${e.client} — جلسه ${e.session}](${e.dialogueKey}.md): ${sessionExpansion[e.dialogueKey].focus}`).join('\n')}\n`, 'utf8');
console.log(JSON.stringify({ destination: path.relative(root, dest), encounters: encounters.length, nodes: encounters.reduce((sum, item) => sum + item.nodes.length, 0) }, null, 2));
