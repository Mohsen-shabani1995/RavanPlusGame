// Recoverable documentation checkpoint only. Never overwrites or deletes a target.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');
const name=process.argv[2];
if(!/^round-[0-9]+-after-[a-z0-9-]+$/.test(name??''))throw new Error('Explicit checkpoint name required');
const backups=path.join(root,'backups'),dest=path.join(backups,name);
if(fs.existsSync(backups)&&(!fs.lstatSync(backups).isDirectory()||fs.lstatSync(backups).isSymbolicLink()))throw new Error('Unsafe backup parent');
if(fs.existsSync(dest))throw new Error('Checkpoint exists; no overwrite allowed');
const files=[];
function gather(p){const s=fs.lstatSync(p);if(s.isSymbolicLink())throw new Error('Symlinks not accepted');if(s.isDirectory())for(const e of fs.readdirSync(p))gather(path.join(p,e));else if(s.isFile())files.push(p);}
for(const p of ['docs','tools','PROJECT-HANDOFF.md','AGENTS.md'])gather(path.join(root,p));
fs.mkdirSync(backups,{recursive:true});fs.mkdirSync(dest);
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const manifest=[];
for(const f of files){
 const relative=path.relative(root,f),out=path.join(dest,relative);
 if(relative.startsWith('..')||path.isAbsolute(relative))throw new Error('Source escaped workspace');
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(f,out,fs.constants.COPYFILE_EXCL);
 const sourceHash=sha(f),copyHash=sha(out);
 if(sourceHash!==copyHash)throw new Error(`Checkpoint differs: ${relative}`);
 manifest.push({file:relative.split(path.sep).join('/'),bytes:fs.statSync(out).size,sha256:copyHash});
}
const result={checkpoint:name,created_at:new Date().toISOString(),scope:['docs','tools','PROJECT-HANDOFF.md','AGENTS.md'],files:manifest.length,bytes:manifest.reduce((n,f)=>n+f.bytes,0),verified_hash_mismatches:0,excludes:['game_player_save_feature','knowledge_base','imported_media_outside_docs','earlier_backups'],manifest};
fs.writeFileSync(path.join(dest,'CHECKPOINT-MANIFEST.json'),JSON.stringify(result,null,2)+'\n',{encoding:'utf8',flag:'wx'});
console.log(JSON.stringify({checkpoint:dest,files:result.files,bytes:result.bytes,verified_hash_mismatches:0},null,2));
