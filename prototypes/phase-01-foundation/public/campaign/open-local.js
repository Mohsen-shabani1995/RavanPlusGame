// A classic script can run from disk before the game has an HTTP origin.
(() => {
  if (location.protocol !== "file:") return;
  const current = new URL(location.href);
  const destination = new URL("http://127.0.0.1:5174/");
  if (current.pathname.endsWith("/campaign/index.html") &&
      (current.searchParams.has("track") || current.searchParams.has("preview"))) {
    destination.pathname = "/campaign/index.html";
  }
  destination.search = current.search;
  destination.hash = current.hash;

  function openGame() {
    const panel = document.createElement("main");
    panel.lang = "fa";
    panel.dir = "rtl";
    panel.style.cssText = "margin:12vh auto;max-width:34rem;padding:2rem;font:1.1rem/1.9 Tahoma,sans-serif;background:#fff;color:#173931;border-radius:.8rem";
    const title = document.createElement("h1");
    title.textContent = "ورود به روان‌پلاس";
    const link = document.createElement("a");
    link.href = destination.href;
    link.textContent = "باز کردن بازی";
    const help = document.createElement("p");
    help.textContent = "اگر بازی هنوز اجرا نشده، در پوشهٔ پروژه روی OPEN-GAME.cmd دوبار کلیک کن. بعد با دکمهٔ بالا وارد شو.";
    panel.append(title, link, help);
    document.body.replaceChildren(panel);
    const probe = new Image();
    probe.onload = () => location.replace(destination.href);
    probe.src = new URL("/brand/ravanplus-logo-official-v1.png?launch=" + Date.now(), destination).href;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", openGame, {once:true});
  else openGame();
})();
