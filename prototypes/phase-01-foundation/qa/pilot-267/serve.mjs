// Local review host. Uses game source and the already tracked onboarding build.
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {fileURLToPath,pathToFileURL} from "node:url";
import {resolve,extname,sep} from "node:path";
import {createRequire} from "node:module";
const base=fileURLToPath(new URL("../../",import.meta.url));
const roots=["public","dist"].map(x=>resolve(base,x));
const files=new Map();
const bundles=new Map();
if(process.env.PILOT_TOOLCHAIN){
  const find=createRequire(resolve(process.env.PILOT_TOOLCHAIN,"package.json"));
  const {rolldown}=await import(pathToFileURL(find.resolve("rolldown")).href);
  const input=Object.fromEntries(["campaign.js","model.mjs","case-loader.mjs"].map(x=>[x,resolve(roots[0],"campaign",x)]));
  const build=await rolldown({input,platform:"browser"});
  const {output}=await build.generate({format:"es",entryFileNames:"[name]",chunkFileNames:"pilot-shared-[hash].mjs"});
  for(const f of output)bundles.set("/campaign/"+f.fileName,Buffer.from(f.code??f.source));
  await build.close();
}
const mime={".mjs":"text/javascript",".js":"text/javascript",".html":"text/html; charset=utf-8",".css":"text/css",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".svg":"image/svg+xml",".woff2":"font/woff2"};
createServer(async(req,res)=>{
  try{
    let name=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    if(name.endsWith("/"))name+="index.html";
    let body=bundles.get(name)??files.get(name);
    if(!body){
      for(const root of roots){
        const path=resolve(root,"."+name);
        if(!path.startsWith(root+sep))continue;
        try{if((await stat(path)).isFile()){body=await readFile(path);break}}catch(e){if(e.code!=="ENOENT")throw e}
      }
      if(!body){res.writeHead(404).end();return}
      files.set(name,body);
    }
    res.writeHead(200,{"Content-Type":mime[extname(name)]||"application/octet-stream","Content-Length":body.length,"Cache-Control":"private, max-age=120"}).end(body);
  }catch(e){res.writeHead(500).end();console.error(e.message)}
}).listen(Number(process.argv[2]||5188),"127.0.0.1",()=>console.log("Serving pilot with "+bundles.size+" bundled JS modules"));
