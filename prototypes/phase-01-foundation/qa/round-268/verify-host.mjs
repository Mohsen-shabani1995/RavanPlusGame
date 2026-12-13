import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFile,writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";

const dir=fileURLToPath(new URL("../../public/campaign/",import.meta.url));
const origin=process.env.REVIEW_ORIGIN||"http://127.0.0.1:5194";
const commit=execFileSync("git",["log","-1","--format=%H","--","."],{cwd:dir,encoding:"utf8"}).trim();
const hash=b=>createHash("sha256").update(b).digest("hex");
const sourceNames=["entry.js","model.mjs","campaign.js","choice-preview-268.mjs","adult-clinical-268.mjs","niloufar-clinical-268.mjs","arash-raha-clinical-268.mjs","kian-mahtab-clinical-268.mjs"];
for(const name of sourceNames){
  const path="prototypes/phase-01-foundation/public/campaign/"+name;
  const text=await readFile(resolve(dir,name),"utf8");
  assert.equal(text.replaceAll("\r\n","\n"),execFileSync("git",["show",commit+":"+path],{encoding:"utf8",cwd:dir}).replaceAll("\r\n","\n"));
}
const expected=new Map();
if(process.env.PILOT_TOOLCHAIN){
  const require=createRequire(resolve(process.env.PILOT_TOOLCHAIN,"package.json"));
  const {rolldown}=await import(pathToFileURL(require.resolve("rolldown")).href);
  const input=Object.fromEntries(["campaign.js","model.mjs","case-loader.mjs"].map(k=>[k,resolve(dir,k)]));
  const build=await rolldown({input,platform:"browser"});
  try{
    const {output}=await build.generate({format:"es",entryFileNames:"[name]",chunkFileNames:"pilot-shared-[hash].mjs"});
    for(const file of output)expected.set(file.fileName,Buffer.from(file.code??file.source));
  }finally{await build.close();}
}
for(const name of sourceNames)if(!expected.has(name))expected.set(name,await readFile(resolve(dir,name)));
const modules={};
for(const [name,body] of expected){
  const response=await fetch(origin+"/campaign/"+name);
  assert.equal(response.status,200);
  const actual=hash(Buffer.from(await response.arrayBuffer()));assert.equal(actual,hash(body),name);
  modules[name]=actual;
}
const preview=origin+"/campaign/index.html?track=adult&preview=1&edition=268";
const page=await fetch(preview);assert.equal(page.status,200);assert.match(await page.text(),/type="module" src="\.\/entry\.js"/);
await writeFile(new URL("host-proof.json",import.meta.url),JSON.stringify({commit,preview,modules},null,2)+"\n");
console.log(commit,Object.keys(modules).length,"served modules match");
