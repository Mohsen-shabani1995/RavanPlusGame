"""Exercise the distributed ZIP from a new Windows path and an isolated settings folder."""
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
import zipfile

project = Path(__file__).resolve().parents[2]
archive = project / "deliverables" / "RavanPlus-Game.zip"
scratch = project / "tmp" / "portable-game-257"
scratch.mkdir(exist_ok=True, parents=True)
request = urllib.request.build_opener(urllib.request.ProxyHandler({})).open
with tempfile.TemporaryDirectory(prefix="آزمون انتقال ", dir=scratch) as folder:
    destination = Path(folder)
    with zipfile.ZipFile(archive) as source:
        assert all(p.startswith("RavanPlus-Game/") and ".." not in p.split("/") for p in source.namelist())
        assert not any("expert-review" in p or "expert-dialogue" in p for p in source.namelist())
        source.extractall(destination)
    game = destination / "RavanPlus-Game"
    env = dict(os.environ, LOCALAPPDATA=str(destination), TEMP=str(destination), TMP=str(destination))
    shell = str(Path(os.environ["SystemRoot"]) / "System32/WindowsPowerShell/v1.0/powershell.exe")
    cmd = [shell, "-NoLogo", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(game / "Open-Game.ps1"), "-NoBrowser"]
    proc = subprocess.Popen(cmd, cwd=game, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, creationflags=subprocess.CREATE_NO_WINDOW)
    try:
        port_file = destination / "RavanPlusGamePortable" / "port.txt"
        for i in range(240):
            if proc.poll() is not None:
                raise RuntimeError(proc.stdout.read().decode(errors="replace"))
            if port_file.exists():
                break
            time.sleep(.5)
        origin = "http://127.0.0.1:" + port_file.read_text().strip()
        with request(origin + "/", timeout=20) as resp:
            assert b'id="root"' in resp.read() and resp.headers.get("X-RavanPlus-Game")
        files = [p for p in (game / "web").rglob("*") if p.is_file()]
        def check_file(path):
            relative = urllib.parse.quote(path.relative_to(game / "web").as_posix())
            with request(urllib.request.Request(origin+"/"+relative, method="HEAD"), timeout=30) as resp:
                assert int(resp.headers["Content-Length"]) == path.stat().st_size, relative
                if path.suffix in (".js", ".mjs"):
                    assert "javascript" in resp.headers["Content-Type"], relative
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
            list(pool.map(check_file, files))
        repeated = subprocess.run(cmd, cwd=destination, env=env, capture_output=True, timeout=60, creationflags=subprocess.CREATE_NO_WINDOW)
        assert repeated.returncode == 0 and (origin+"/index.html").encode() in repeated.stdout, repeated.stderr
        subprocess.run(["node",str(project/"scripts/portable-game/verify.mjs"),str(game/"web")], cwd=destination, check=True)
        entry_rendered = False
        if "--entry-browser" in sys.argv:
            # Exercise the extracted application's real JS/CSS entry with a new profile.
            # Do not open, clear or close a normal browser or the shared QA instance.
            installed = [Path(os.environ[key])/relative for key in ("ProgramFiles","ProgramFiles(x86)")
                         for relative in ("Google/Chrome/Application/chrome.exe","Microsoft/Edge/Application/msedge.exe")]
            browser = next(path for path in installed if path.is_file())
            render = subprocess.run([str(browser),"--headless","--no-first-run","--disable-background-networking",
                "--disable-extensions","--disable-sync","--disable-gpu","--user-data-dir="+str(destination/"entry-profile"),
                "--virtual-time-budget=8000","--dump-dom",origin+"/index.html"], cwd=destination,
                capture_output=True, timeout=90, creationflags=subprocess.CREATE_NO_WINDOW)
            html = render.stdout.decode("utf-8",errors="replace")
            assert render.returncode==0 and '<button' in html and ('شروع' in html or 'داستان' in html), \
                f"Start screen unavailable (exit {render.returncode}, {len(html)} rendered characters): "+render.stderr.decode(errors="replace")[-600:]
            entry_rendered = True
        if "--browser" in sys.argv:
            qa = project / "prototypes/phase-01-foundation/qa/round-241"
            for test in ([str(qa/"onboarding.mjs"), "--game-from-start"], [str(qa/"chapter-reports.mjs")]):
                subprocess.run(["node", *test], cwd=destination, env=dict(os.environ, REVIEW_ORIGIN=origin), check=True)
        with archive.open("rb") as binary:
            digest = hashlib.file_digest(binary,"sha256").hexdigest()
        print(json.dumps({"zipBytes":archive.stat().st_size,"sha256":digest,"verifiedHttpFiles":len(files),
                          "relaunch":"same address","startScreenRendered":entry_rendered}))
    finally:
        proc.terminate()
        proc.communicate(timeout=20)
