from pathlib import Path
p=Path('src/PhaseThreeGame.tsx');s=p.read_text(encoding='utf-8-sig')
s=s.replace('blankP3Note, freshP3,','blankP3Note,').replace(', validateP3 }', ' }')
s=s.replace("import { canEnterP3, makeP3Source } from './phaseThreeSource';", "import { canEnterP3 } from './phaseThreeSource';\nimport { loadP3, restoreP3File } from './phaseThreeStorage';")
start=s.index(' const fixture=new URLSearchParams')
end=s.index(' const [save,setSave]',start)
s=s[:start]+''' const standalone=new URLSearchParams(location.search).get('review')==='phase-three-opening';
 const [initial]=useState(()=>loadP3(standalone,new URLSearchParams(location.search).get('saved')));
'''+s[end:]
s=s.replace(' const update:Update=fn=>setSave(s=>fn(s));',''' const fixture=save.fixture;
 const update:Update=fn=>setSave(s=>fn(s));
 const restore=async(file:File|undefined)=>{if(!file)return;try{const target=restoreP3File(await file.text());location.assign(target);}catch(e){setError((e as Error).message);}};
 const restoreInput=<label>بازیابی فصل سوم از فایل ذخیره<input aria-label="فایل ذخیره فصل سوم" type="file" accept="application/json" onChange={ev=>restore(ev.target.files?.[0])}/></label>;
''')
s=s.replace('<p role="alert">{initial.error}</p>', '<p role="alert">{error||initial.error}</p>{restoreInput}')
s=s.replace('if(!fixture&&!canEnterP3())', 'if(!standalone&&!initial.restored&&!canEnterP3())')
s=s.replace('فصل اول و دوم پاک نمی‌شوند.</p><a', 'فصل اول و دوم پاک نمی‌شوند.</p><p>اگر فایل فصل سوم را از قبل داری، می‌توانی همین‌جا ادامه‌اش را بازیابی کنی.</p>{error&&<p role="alert">{error}</p>}{restoreInput}<a')
start=s.index('<label>بازیابی فایل فصل سوم<input')
end=s.index('</label>',start)+len('</label>')
s=s[:start]+'{restoreInput}'+s[end:]
p.write_text(s,encoding='utf-8')
