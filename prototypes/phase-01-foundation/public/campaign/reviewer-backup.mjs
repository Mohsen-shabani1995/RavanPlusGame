import { PREFIX } from "./model.mjs";

const edition = 268;
const format = "ravanplus-review-backup-v1";
const invalid = "ساختار فایل پشتیبان معتبر نیست. فایل اصلی پشتیبان بازی را انتخاب کنید.";
const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
const text = value => typeof value === "string";
const count = value => Number.isSafeInteger(value) && value >= 0;
const has = (value, key) => Object.hasOwn(value, key);
function check(condition, message = invalid) { if (!condition) throw new Error(message); }

// Frozen session counts from edition 268's campaign-data/index.json. The
// test compares these scopes with that release's source manifest.
const tracks = {
  adult: ["AD", [7,8,12,8,6,12,14,13,2,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12]],
  child: ["CH", [4,5,5,6,8,12,10,8,10,8,8,10,10,10,12,8,10,8,10,12,12,12,5,6,12,6,10,12]],
  couples: ["CP", [3,4,5,6,8,8,10,10,10,8,12,10,12,12,8,8,14,16,10,10,15,12,15,5,5,8,10,4,6,12,8,6]]
};
function scopeFor(track) {
  check(has(tracks, track));
  const [family, counts] = tracks[track];
  const sessions = id => text(id) && new RegExp("^" + family + "-[0-9]{2}$").test(id) && counts[Number(id.slice(3)) - 1];
  const desk = PREFIX + ":review-desk:" + edition + ":" + track + ":";
  const bookmark = PREFIX + ":review-location:" + edition + ":" + track;
  const direct = new RegExp("^" + PREFIX + ":case-preview:(" + family + "-[0-9]{2}):([1-9][0-9]*):" + edition + ":" + track + ":([^:]+)$");
  function kind(key) {
    if (!text(key)) return null;
    if (key === bookmark) return "bookmark";
    let name;
    if (key.startsWith(desk)) name = key.slice(desk.length);
    else {
      const match = key.match(direct);
      if (!match || !sessions(match[1]) || Number(match[2]) > sessions(match[1])) return null;
      name = match[3];
      if (sessions(name) && name !== match[1]) return null;
    }
    return ["view", "office", "scheduleEdition"].includes(name) || sessions(name) ? name : null;
  }
  return { kind, sessions };
}

function parse(raw) {
  check(text(raw));
  try {
    return JSON.parse(raw, (name, value) => {
      // An export contains progress and notes. Authored scripts are loaded
      // from the installed game and cannot be supplied by a backup.
      check(!["__proto__", "prototype", "constructor", "sessions", "turns", "options", "previousScript"].includes(name));
      if (typeof value === "number") check(Number.isFinite(value));
      return value;
    });
  } catch { throw new Error(invalid); }
}
function fields(value, names, test) {
  for (const name of names) if (has(value, name)) check(test(value[name]));
}
function dictionary(value, test) {
  return record(value) && Object.entries(value).every(([key, item]) => test(item, key));
}
const listOf = test => value => Array.isArray(value) && value.every(test);
const indexed = key => /^(0|[1-9][0-9]*)$/.test(key);
function visitOK(v) {
  if (!record(v) || !count(v.seed) || !count(v.cursor) || !dictionary(v.picks, text) || !listOf(text)(v.priorities)) return false;
  fields(v, ["plan","note","openQuestion264","growthNote","supervisionNote","supervisionConsultation","priorAgreement","interval"], text);
  fields(v, ["complete","started","supervisionReviewed","simulated"], value => typeof value === "boolean");
  fields(v, ["reviewVersion"], value => count(value) && value <= edition);
  fields(v, ["priorChart","clinicalEntries"], listOf(text));
  fields(v, ["priorityLinks","revisions"], listOf(record));
  fields(v, ["homework","finance","repairs","supervisionRead","reviewedPicks","copy243"], record);
  return true;
}
function validate(scope, key, value) {
  const name = scope.kind(key);
  check(name);
  if (name === "scheduleEdition") { check(count(value) && value > 0 && value <= edition); return; }
  check(record(value));
  if (name === "bookmark") {
    check(scope.sessions(value.id) && count(value.session) && value.session > 0 && value.session <= scope.sessions(value.id));
  } else if (name === "view") {
    check(["desk","dossier","file","room","learn"].includes(value.screen));
    if (value.screen !== "desk") check(scope.sessions(value.id) && count(value.v) && value.v < scope.sessions(value.id));
    if (value.id && key.startsWith(PREFIX + ":case-preview:")) check(key.split(":")[2] === value.id);
    fields(value, ["reviewQuestion","reviewCursor","calendarWeek","monthly","monthlyStage","noteAt","report"], count);
    fields(value, ["reading"], item => record(item) && text(item.turn) && text(item.option));
  } else if (name === "office") {
    fields(value, ["expenses"], listOf(item => record(item) && text(item.label) && count(item.amount) && count(item.week)));
    fields(value, ["growth"], item => dictionary(item, text));
    fields(value, ["monthlyStart"], count);
    fields(value, ["monthlyReviews"], item => dictionary(item, (review, k) => indexed(k) && record(review)));
  } else {
    check(dictionary(value.visits, (v, k) => indexed(k) && Number(k) < scope.sessions(name) && visitOK(v)));
    fields(value, ["journal"], text);
    fields(value, ["consultation"], item => record(item) && text(item.text));
    fields(value, ["appointments"], item => dictionary(item, (slot, k) => indexed(k) && record(slot) && count(slot.day) && count(slot.time)));
  }
}
function collect(storage, scope) {
  const entries = new Map();
  if (storage) {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (scope.kind(key)) entries.set(key, storage.getItem(key));
    }
  }
  return entries;
}

function verifyLocations(entries, scope, track) {
  const byKey = new Map(entries);
  for (const [key, value] of byKey) {
    const name = scope.kind(key);
    if (name === "bookmark") {
      const target = PREFIX + ":case-preview:" + value.id + ":" + value.session + ":" + edition + ":" + track + ":";
      check(byKey.has(target + value.id), "پروندهٔ محل ادامهٔ بازبینی در این پشتیبان موجود نیست.");
    } else if (name === "view" && ["room","learn"].includes(value.screen)) {
      const file = byKey.get(key.slice(0, -"view".length) + value.id);
      check(file?.visits?.[value.v], "جلسه‌ای که باید باز شود در این پشتیبان موجود نیست.");
    }
  }
}

export function exportReviewerBackup(storage, track, overrides = new Map()) {
  const scope = scopeFor(track), current = collect(storage, scope);
  for (const [key, raw] of overrides) {
    if (!scope.kind(key)) continue;
    if (raw === null) current.delete(key);
    else current.set(key, raw);
  }
  const entries = [];
  for (const [key, raw] of current) {
    const value = parse(raw);
    validate(scope, key, value);
    entries.push([key, value]);
  }
  check(entries.length, "هنوز پیشرفتی برای پشتیبان‌گیری در این مسیر ثبت نشده است.");
  verifyLocations(entries, scope, track);
  return JSON.stringify({format, edition, track, entries});
}

export function importReviewerBackup(storage, track, jsonText) {
  const scope = scopeFor(track), data = parse(jsonText);
  check(record(data) && data.format === format);
  check(data.edition === edition && data.track === track, "این پشتیبان برای نسخه یا مسیر دیگری از بازی است.");
  check(Array.isArray(data.entries) && data.entries.length > 0);
  const target = new Map();
  for (const pair of data.entries) {
    check(Array.isArray(pair) && pair.length === 2 && !target.has(pair[0]));
    validate(scope, pair[0], pair[1]);
    target.set(pair[0], JSON.stringify(pair[1]));
  }
  verifyLocations(data.entries, scope, track);
  check(storage, "مرورگر به فضای ذخیره دسترسی ندارد.");
  const current = collect(storage, scope);
  const touched = [];
  try {
    // Release obsolete keys and apply shrinking replacements first. This
    // permits replacement even when the browser is at its quota.
    for (const key of current.keys()) {
      if (!target.has(key)) { storage.removeItem(key); touched.push(key); }
    }
    const growth = ([key, raw]) => raw.length - (current.get(key)?.length ?? 0);
    const changes = [...target].filter(([key, raw]) => current.get(key) !== raw).sort((a,b) => growth(a) - growth(b));
    for (const [key, raw] of changes) { storage.setItem(key, raw); touched.push(key); }
  } catch {
    // Each Web Storage operation is atomic. Undo only successful operations
    // in reverse order so each intermediate state fits the original quota.
    for (const key of touched.reverse()) {
      if (current.has(key)) storage.setItem(key, current.get(key));
      else storage.removeItem(key);
    }
    throw new Error("مرورگر بازیابی را نپذیرفت. فضای ذخیره و اجازهٔ ذخیره‌سازی مرورگر را بررسی کنید.");
  }
}
