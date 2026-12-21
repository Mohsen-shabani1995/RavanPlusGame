const address = new URL(location.href);
const tracks = { adult: "درمان فردی بزرگسال", couples: "زوج‌درمانی", child: "درمان کودک و نوجوان" };
const requested = address.searchParams.get("track");
const track = Object.hasOwn(tracks, requested) ? requested : "adult";
let ready = false;
let previousReview = false;
try {
  const profile = JSON.parse(localStorage.getItem("ravanplus-phase-01-prototype"))?.state;
  ready = Boolean(profile?.readinessCompleted && profile.campaignProfileId);
  previousReview = !!localStorage.getItem("ravanplus-campaign-review-v1:standalone-preview:" + track + ":view");
} catch { /* Show the introduction when storage is unavailable. */ }

if (ready || previousReview || address.searchParams.get("preview") === "1") {
  import("./campaign.js?priority=2");
} else {
  const section = document.createElement("section");
  section.className = "campaign-arrival";
  const scene = document.createElement("img");
  scene.src = "../visuals/orientation-reception-v1.png";
  scene.alt = "ورودی مرکز روان‌پلاس";
  const card = document.createElement("div");
  const title = document.createElement("h1");
  title.textContent = "ورود به مسیر " + tracks[track];
  const description = document.createElement("p");
  description.textContent = "از انتخاب چهره و ساخت رزومه شروع کن. وقتی برای همکاری پذیرفته شدی، سارا همکاران را به تو معرفی می‌کند و برنامهٔ اولین هفته‌ات را می‌بینی.";
  const start = document.createElement("a");
  start.className = "arrival-start";
  start.href = "../index.html?track=" + track;
  start.textContent = "شروع داستان در این مسیر";
  const preview = document.createElement("a");
  address.searchParams.set("preview", "1");
  preview.href = address.href;
  preview.textContent = "بازبینی مستقیم پنل و جلسه‌ها";
  card.append(title, description, start, preview);
  section.append(scene, card);
  const app = document.getElementById("app");
  app.replaceChildren(section);
  app.setAttribute("aria-busy", "false");
}
