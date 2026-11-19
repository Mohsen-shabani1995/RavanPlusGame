// Read-only metadata export; no player state or browser storage is read.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../prototypes/phase-01-foundation/src'),cache=new Map();
const context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function mod(file){file=path.resolve(root,file);if(!/\.(ts|json)$/.test(file))file+='.ts';if(cache.has(file))return cache.get(file);let m;
 if(file.endsWith('.json'))m=new vm.SyntheticModule(['default'],function(){this.setExport('default',JSON.parse(fs.readFileSync(file,'utf8')));},{identifier:file,context});
 else m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{let rows=[];for(const [chapter,file,key] of [[1,'phaseOneData','probationEncounters'],[2,'phaseTwoData.generated','phaseTwoEncounters'],[3,'phaseThreeData','phaseThreeEncounters']]){
 const m=await load(file);for(const e of m[key]){const record={chapter,source:`prototypes/phase-01-foundation/src/${file}.ts`};for(const k of ['id','key','client','caseId','week','day','time','session','phaseSession','predecessor','focus','objective','sourceIds','fictionalMinutes','priorRecords','chartSummary','goal','nextPlan'])if(e[k]!==undefined)record[k]=e[k];rows.push(record);}}
 fs.writeFileSync(path.join(__dirname,'map-runtime-metadata.json'),JSON.stringify({status:'static_authored_metadata_not_received_care',rows},null,2)+'\n');console.log(JSON.stringify({rows:rows.length,byChapter:rows.reduce((a,x)=>(a[x.chapter]=(a[x.chapter]||0)+1,a),{})}));})();
