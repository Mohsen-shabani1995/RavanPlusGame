import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
const root=resolve(import.meta.dirname,'../..');
const source=JSON.parse(readFileSync(resolve(root,'qa/round-226/active-phase3-content.json'),'utf8'));
const fileInfo=(relative)=>{const body=readFileSync(resolve(root,relative),'utf8');return {path:relative,lines:body.split(/\r?\n/).length,sha256:createHash('sha256').update(body).digest('hex')};};
const fullReasonKeys=['NIM1','NIM2','NIM3','PAR1','PAR2','PAR3','SAM1','SAM2','SAM3','NEG1','NEG2','ROZ4'];
const content={
 revision:'R226',date:'2026-11-14',reviewer:'science_audit',
 status:'authored-repair-pending-independent-clinical-review',
 countingIsClinicalValidation:false,
 method:'Human semantic reading of final active exports after their construction/overlays, not a claim to have read every dormant historical literal in each source file.',
 readDimensions:['opening','continuity','all client cues','all therapist choices','all client responses','all no-prior-plan and no-current-plan text/response alternatives','preferred clinical reasons','consent versus enactment','closing and next target'],
 reasonLimit:'For the 14 continuation scripts other than ROZ4, repeated mechanically generated nonpreferred explanations were not reread as distinct clinical content. Their generator and preferred core reason were reviewed. New non-mechanical repaired reasons were authored and checked.',
 sources:[fileInfo('prototypes/phase-01-foundation/src/phaseThreeNewCases.ts'),fileInfo('prototypes/phase-01-foundation/src/phaseThreeContinuations.ts'),fileInfo('prototypes/phase-01-foundation/src/phaseThreeData.ts'),fileInfo('prototypes/phase-01-foundation/src/phaseThreeSafetyContent.ts')],
 sourceLineReadPolicy:'Line totals above are inventory, not lines-read. phaseThreeData was read in full (48 lines at first read); SafetyContent authored/read in full. Two large dialogue modules were reviewed through all resolved active session fields. Dormant base/revision literals not used in the final export were not claimed as active coverage.',
 sessions:source.encounters.map(s=>({key:s.key,client:s.client,turns:s.turns.length,choices:s.turns.reduce((n,t)=>n+t.choices.length,0),turnIds:s.turns.map(t=>t.id),status:'active-dialogue-and-branches-read',reasonCoverage:fullReasonKeys.includes(s.key)?'all supplied explanations read':'preferred reasons plus reviewed shared generator; duplicated explanations excluded',sourceIds:s.sourceIds})),
 totals:{sessions:source.encounters.length,turns:source.encounters.reduce((n,s)=>n+s.turns.length,0),choices:source.encounters.reduce((n,s)=>n+s.turns.reduce((m,t)=>m+t.choices.length,0),0)},
 additional:[{id:'NIL1-pre-R226-root-repair',path:'prototypes/phase-01-foundation/src/App.tsx',displayedSourceLines:{start:1231,count:170},turns:11,choices:34,status:'all old active nodes read; findings sent to App owner; new root-authored module not certified by this read'}, {id:'SAM-support',path:'prototypes/phase-01-foundation/src/phaseThreeSafetyContent.ts',contacts:3,steps:11,choices:22,status:'authored and read; current facts explicitly pending review; receipt integration verified separately by root'}],
 delegatedOrOutsideCoverage:['Other active phase1/phase2 dialogue content assigned to phase3_audit; not counted here','P3 supervision/UI/store reviewed by other agents; not silently included in dialogue count','Historical R223/R224 archives untouched and not counted as active reading','Independent clinical validation and source licensing review not performed','Complete rereading of entire KB books not performed; selected page trace in R225 reused'],
 sourceReview:'See PHASE3-CONTENT-REPAIR.md for exact book/page trace reused and official web sections actually accessed via indexed results; direct NICE opens returned403.'
};
const out=resolve(root,'docs/quality/clinical-repairs/round-226/PHASE3-CONTENT-COVERAGE.json');mkdirSync(dirname(out),{recursive:true});writeFileSync(out,JSON.stringify(content,null,2)+'\n');console.log(JSON.stringify(content.totals));
