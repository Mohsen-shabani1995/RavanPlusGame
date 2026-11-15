import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';

const out=new URL('./',import.meta.url);
const legacyFile=new URL('../round-223/completed-phase3-fictional.json',import.meta.url);
const legacyText=await fs.readFile(legacyFile,'utf8'),legacy=JSON.parse(legacyText);
const digest=text=>createHash('sha256').update(text).digest('hex');
const results={scope:'Isolated real file-input import and source reconciliation; no full playthrough',checks:[],errors:[]};
const check=(name,value)=>{assert(value,name);results.checks.push(name);};
await fs.writeFile(new URL('legacy-invalid-json.json',out),'{broken-json');
const tampered=structuredClone(legacy);tampered.attempts[0].answers[0].response+=' [tampered]';
await fs.writeFile(new URL('legacy-invalid-transcript.json',out),JSON.stringify(tampered));
const wrongRevision=structuredClone(legacy);wrongRevision.revision='p3-r224';
await fs.writeFile(new URL('legacy-invalid-r224-claim.json',out),JSON.stringify(wrongRevision));

const b=await browser(out),{evaluate:ev,click,waitFor}=b;
const storage=()=>ev('Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))');
const oldKey='ravanplus-p3-r223:'+legacy.source.id;
const newKey='ravanplus-p3-r224:'+legacy.source.id;
async function fileInput(url){
 const {root}=await b.call('DOM.getDocument');
 const {nodeId}=await b.call('DOM.querySelector',{nodeId:root.nodeId,selector:'input[aria-label="فایل ذخیره فصل سوم"]'});
 assert(nodeId,'Actual visible import input exists');
 await b.call('DOM.setFileInputFiles',{nodeId,files:[path.resolve(fileURLToPath(url))]});
}
async function navigate(url,ready){await b.call('Page.navigate',{url:'http://127.0.0.1:5176/'+url});await waitFor(ready);await delay(150);}
async function invalidImport(file,name){
 const before=await storage(),url=await ev('location.href');
 await fileInput(new URL(file,out));await waitFor("Boolean(document.querySelector('[role=alert]'))");await delay(100);
 assert.deepEqual(await storage(),before,name+' keeps every storage value unchanged');
 assert.equal(await ev('location.href'),url,name+' does not navigate');
 check(name+' rejected without replacing any save',true);
}
try{
 assert.equal(legacy.attempts.length,26);assert.equal(legacy.reviews.length,4);
 await navigate('?chapter=3',"Boolean(document.querySelector('input[type=file]'))");
 const currentBefore=await storage();
 await fileInput(legacyFile);
 await waitFor("new URLSearchParams(location.search).get('revision')==='223' && Boolean(document.querySelector('.p3-header'))");
 await delay(150);
 const imported=await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(oldKey)}))`);
 assert.deepEqual(imported,legacy,'First legacy import preserves full saved object, not just counts');
 for(const [key,value]of Object.entries(currentBefore))if(key.startsWith('ravanplus-p3-r224:'))assert.equal((await storage())[key],value);
 check('R223 file imports via DOM file input and routes to revision=223',true);
 check('All 26 legacy transcripts and four reviews exactly preserved',true);
 check('Current R224 save remains unchanged by legacy import',true);
 await b.shot('legacy-import-preserved');
 await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.p3-header'))");await delay(100);
 assert.deepEqual(await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(oldKey)}))`),legacy);
 check('Reload retains the entire historical save unchanged',true);
 await click('رزومه و رشد');
 check('Legacy profile visibly reports 26 encounters and four reviews',await ev("document.body.innerText.includes('26 جلسه ثبت‌شده و 4 مرور')"));
 await invalidImport('legacy-invalid-json.json','Malformed JSON on legacy UI');
 await b.shot('legacy-import-malformed-rejected');

 await navigate('?chapter=3',"Boolean(document.querySelector('input[type=file]'))");
 await invalidImport('legacy-invalid-transcript.json','Tampered R223 transcript on current UI');
 await b.shot('legacy-import-transcript-rejected');

 await navigate('?review=phase-three-opening',"Boolean(document.querySelector('.p3-opening'))");
 for(let i=0;i<3;i++)await click('ادامه');await click('ورود به میز کار');await waitFor("Boolean(document.querySelector('.p3-header'))");
 await click('رزومه و رشد');await delay(100);
 const currentStarted=await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(newKey)}))`);
 check('A separate R224 review save exists for overwrite protection test',currentStarted.revision==='p3-r224'&&currentStarted.openingDone&&currentStarted.fixture);
 await invalidImport('legacy-invalid-r224-claim.json','R223 transcript falsely labelled R224');
 await b.shot('legacy-import-current-preserved');

 const oldBeforeSecond=await ev(`localStorage.getItem(${JSON.stringify(oldKey)})`);
 const newBeforeSecond=await ev(`localStorage.getItem(${JSON.stringify(newKey)})`);
 await fileInput(legacyFile);await waitFor("new URLSearchParams(location.search).get('revision')==='223'&&Boolean(document.querySelector('.p3-header'))");await delay(100);
 const all=await storage();
 assert.equal(all[newKey],newBeforeSecond);
 assert.deepEqual(JSON.parse(all[oldKey]),legacy);
 check('Repeated valid legacy import makes a recoverable pre-import checkpoint',Object.entries(all).some(([k,v])=>k.startsWith(oldKey+':before-import:')&&v===oldBeforeSecond));
 check('Historical import never converts transcripts to R224 dialogue',true);

 // Bounded domain checks in the same isolated browser; not a UI gameplay test.
 const reconcile=await ev(`(async()=>{
  const {reconcileP3Source}=await import('/src/phaseThreeSource.ts');
  const {buildP3PriorFinance,getPhaseThreeFinance}=await import('/src/phaseThreeFinance.ts');
  const {freshP3}=await import('/src/phaseThreeRuntime.ts');
  const {probationEncounters}=await import('/src/phaseOneData.ts');
  const {phaseTwoEncounters}=await import('/src/phaseTwoData.generated.ts');
  const {phaseThreeEncounters}=await import('/src/phaseThreeData.ts');
  const p1=probationEncounters.slice(0,2).map(e=>e.id),p2=phaseTwoEncounters.slice(0,2).map(e=>e.id);
  const ledger=[{id:p1[0],label:'ثبت واقعی جلسه',kind:'session',gross:100,center:50,net:50,unit:'game-credit'},
   {id:'qa-expense',label:'هزینه ثبت‌شده',kind:'expense',gross:0,center:0,net:-20,unit:'game-credit'}];
  const finance=(reviewSource=false,standaloneReview=false,extra=false)=>buildP3PriorFinance({ledger:extra?[...ledger,{id:'qa-expense-extra',label:'هزینه تازه',kind:'expense',gross:0,center:0,net:-5,unit:'game-credit'}]:ledger,completedP1Ids:p1,completedP2Ids:p2,reviewSource,standaloneReview});
  const source={id:'qa-real-source',name:'آزمون مستقل',gender:'woman',history:[],agreement:{'روژان':false},niloufar:'ادامه نیازمند تکمیل',kamran:'تحویل کامل نشده',inheritedSkills:[],reviewSource:false,priorFinance:finance()};
  const save=freshP3(source,false);
  const e=phaseThreeEncounters[0];save.drafts[e.key]={marker:'existing draft must remain'};
  const fresh={...structuredClone(source),name:'نام به‌روز',agreement:{'روژان':true},priorFinance:finance(false,false,true)};
  const original=JSON.stringify(save),freshOriginal=JSON.stringify(fresh),updated=reconcileP3Source(save,fresh);
  const report=getPhaseThreeFinance(updated);
  const beforeStart=freshP3(source,false),unstarted=reconcileP3Source(beforeStart,fresh);
  const fixtureSource={...structuredClone(source),reviewSource:true,priorFinance:finance(true,false)};
  const fixtureAttempt=reconcileP3Source(save,fixtureSource);
  const anotherId=reconcileP3Source(save,{...fresh,id:'another-source'});
  const review={...source,id:'review-fictional-r223',reviewSource:true,priorFinance:finance(true,true)};
  const reviewSave=freshP3(review,true),reviewRefresh=reconcileP3Source(reviewSave,{...review,name:'نام جدید نمونه'}),reviewReport=getPhaseThreeFinance(reviewRefresh);
  const inherited={...source,id:'inherited-review:qa-source',reviewSource:true,priorFinance:finance(true,false)};
  const inheritedSave=freshP3(inherited,true),inheritedRefresh=reconcileP3Source(inheritedSave,{...inherited,name:'نمونه با سابقه'});
  return {inputUnchanged:JSON.stringify(save)===original&&JSON.stringify(fresh)===freshOriginal,existingDraftUnchanged:JSON.stringify(updated.drafts)===JSON.stringify(save.drafts),frozenAgreement:updated.source.agreement['روژان']===false,unstartedAgreementRefreshed:unstarted.source.agreement['روژان']===true,sourceNameRefreshed:updated.source.name==='نام به‌روز',financialSnapshotExact:JSON.stringify(updated.source.priorFinance)===JSON.stringify(fresh.priorFinance),openingBalance:report.openingBalance,missingSessionIds:report.missingSessionIds,expectedMissing:p1[1],expenseNet:report.entries.filter(e=>e.kind==='expense').reduce((n,e)=>n+e.net,0),realFixturePreserved:updated.fixture===false&&updated.source.priorFinance.reviewSource===false,crossFixtureRejected:fixtureAttempt===save,differentSourceRejected:anotherId===save,standaloneBalance:reviewReport.totalBalance,standaloneMarkers:reviewRefresh.fixture&&reviewRefresh.source.priorFinance.reviewSource&&reviewRefresh.source.priorFinance.standaloneReview,inheritedReviewMarkers:inheritedRefresh.fixture&&inheritedRefresh.source.priorFinance.reviewSource&&!inheritedRefresh.source.priorFinance.standaloneReview,inheritedReviewBalance:getPhaseThreeFinance(inheritedRefresh).openingBalance};
 })()`);
 results.reconciliation=reconcile;
 for(const flag of ['inputUnchanged','existingDraftUnchanged','frozenAgreement','unstartedAgreementRefreshed','sourceNameRefreshed','financialSnapshotExact','realFixturePreserved','crossFixtureRejected','differentSourceRejected','standaloneMarkers','inheritedReviewMarkers'])check('Source reconciliation: '+flag,reconcile[flag]);
 assert.equal(reconcile.openingBalance,125);assert.equal(reconcile.expenseNet,-25);assert.deepEqual(reconcile.missingSessionIds,[reconcile.expectedMissing]);
 assert.equal(reconcile.standaloneBalance,0);assert.equal(reconcile.inheritedReviewBalance,130);
 check('Recorded finances refresh with expenses and missing ledger explicit, no canned-history money',true);
 check('Standalone and inherited review money retain review provenance',true);
 results.errors=b.errors;assert.deepEqual(b.errors,[]);
 assert.equal(digest(await fs.readFile(legacyFile,'utf8')),digest(legacyText),'Original fixture file unchanged');
 results.legacyFileHash=digest(legacyText);results.legacyEncounters=legacy.attempts.length;results.legacyReviews=legacy.reviews.length;results.passed=true;
 await fs.writeFile(new URL('legacy-import-results.json',out),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
}catch(error){results.passed=false;results.failure=error.stack;results.errors=b.errors;await b.shot('legacy-import-failure').catch(()=>{});await fs.writeFile(new URL('legacy-import-results.json',out),JSON.stringify(results,null,2));throw error;}
finally{await b.close();}
