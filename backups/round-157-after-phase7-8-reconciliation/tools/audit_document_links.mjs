// Read-only Markdown file-target audit; does not validate clinical content or execute gameplay.
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const docs=path.join(root,'docs');
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.isFile()&&e.name.endsWith('.md')?[path.join(dir,e.name)]:[]);
const files=walk(docs),missing=[],absoluteReferences=[],outsideWorkspace=[],parseWarnings=[];
let localTargets=0,externalUrls=0,anchorOnly=0;
for(const file of files){
  const text=fs.readFileSync(file,'utf8');let fence=null;
  for(const [i,line] of text.split(/\r?\n/).entries()){
    const f=line.match(/^\s*(`{3,}|~{3,})/);
    if(f){if(!fence)fence=f[1][0];else if(fence===f[1][0])fence=null;continue;}
    if(fence)continue;
    for(const m of line.matchAll(/!?\[[^\]\r\n]*\]\((<[^>]+>|[^)\r\n]+)\)/g)){
      let target=m[1];
      if(target.startsWith('<'))target=target.slice(1,-1);
      else target=target.replace(/\s+"[^"]*"\s*$/,'').trim();
      const location={file:path.relative(root,file).split(path.sep).join('/'),line:i+1,target};
      if(/^(https?:|mailto:|codex:|data:)/i.test(target)){externalUrls++;continue;}
      if(target.startsWith('#')){anchorOnly++;continue;}
      if(!target||target.includes('(')){parseWarnings.push(location);continue;}
      try{target=decodeURIComponent(target);}catch{parseWarnings.push(location);continue;}
      target=target.split('#')[0];
      const isAbsolute=/^[A-Za-z]:[\\/]/.test(target)||target.startsWith('/')||target.startsWith('\\');
      if(isAbsolute){absoluteReferences.push(location);continue;}
      const resolved=path.resolve(path.dirname(file),target);
      const rel=path.relative(root,resolved);
      if(rel.startsWith('..'+path.sep)||path.isAbsolute(rel)){outsideWorkspace.push(location);continue;}
      localTargets++;if(!fs.existsSync(resolved))missing.push({...location,resolved:path.relative(root,resolved).split(path.sep).join('/')});
    }
  }
}
const result={scope:'markdown_relative_file_targets_only_not_anchors_external_urls_or_clinical_validation',markdown_files:files.length,local_targets_checked:localTargets,external_urls_not_fetched:externalUrls,anchor_only_not_checked:anchorOnly,missing,absolute_references_for_portability_review:absoluteReferences,outside_workspace:outsideWorkspace,parse_warnings:parseWarnings};
console.log(JSON.stringify(result,null,2));process.exitCode=missing.length||outsideWorkspace.length?1:0;
