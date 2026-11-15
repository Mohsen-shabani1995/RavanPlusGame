from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
archive=root/'src/phaseThreeR223'
for p in archive.glob('*'):
 if p.suffix not in ['.ts','.tsx']:continue
 s=p.read_text(encoding='utf-8-sig')
 def fix(m):
  target=m.group(1)
  exists=any((archive/(target[2:]+ext)).exists() for ext in ['', '.ts','.tsx'])
  return m.group(0) if exists else m.group(0).replace(target,'../'+target[2:])
 s=re.sub(r"(?:from\s+|import\s*)['\"](\./[^'\"]+)['\"]",fix,s)
 if p.name=='phaseThreeStorage.ts':s=s.replace('/?chapter=3&saved=', '/?chapter=3&revision=223&saved=')
 p.write_text(s,encoding='utf-8')
for name in ['phaseThreeRuntime.ts','phaseThreeStorage.ts']:
 p=root/'src'/name;s=p.read_text(encoding='utf-8-sig');s=s.replace('p3-r223','p3-r224');p.write_text(s,encoding='utf-8')
p=root/'src/App.tsx';s=p.read_text(encoding='utf-8-sig')
s=s.replace('const PhaseThreeGame = lazy', 'const LegacyPhaseThreeGame = lazy(() => import("./phaseThreeR223/PhaseThreeGame").then(m => ({ default: m.PhaseThreeGame })));\nconst PhaseThreeGame = lazy')
s=s.replace('return <Suspense fallback={<p dir="rtl">در حال آماده‌سازی فصل سوم…</p>}><PhaseThreeGame /></Suspense>;', 'return <Suspense fallback={<p dir="rtl">در حال آماده‌سازی فصل سوم…</p>}>{new URLSearchParams(window.location.search).get("revision")==="223"?<LegacyPhaseThreeGame/>:<PhaseThreeGame />}</Suspense>;')
p.write_text(s,encoding='utf-8')
p=root/'src/phaseThreeData.ts';s=p.read_text(encoding='utf-8-sig')
for before,after in [('نیما بهرامی','نیما'),('پریسا کاویانی','پریسا'),('سامان فرهمند','سامان'),('نگار امینی','نگار'),('phase3-parisa-therapy-room-v1.png','phase3-parisa-therapy-room-v2.png')]:s=s.replace(before,after)
s=s.replace('fictionalMinutes:minutes','fictionalMinutes:45')
p.write_text(s,encoding='utf-8')
p=root/'src/PhaseThreeIntake.tsx';s=p.read_text(encoding='utf-8-sig')
for before,after in [('نیما بهرامی','نیما'),('پریسا کاویانی','پریسا'),('سامان فرهمند','سامان'),('نگار امینی','نگار'),('نام و نام خانوادگی','نام')]:s=s.replace(before,after)
p.write_text(s,encoding='utf-8')
