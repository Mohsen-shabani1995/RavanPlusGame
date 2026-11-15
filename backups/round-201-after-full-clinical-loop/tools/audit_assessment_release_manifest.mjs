// Documentation/package audit only. Does not read or modify the external knowledge base.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root=path.resolve(import.meta.dirname,'..');
const rel=p=>p.split('/').join(path.sep);
const abs=p=>path.join(root,rel(p));
const read=p=>fs.readFileSync(abs(p),'utf8').replace(/^\uFEFF/u,'');

const manifestPath='docs/content/scientific/assessments/ASSESSMENT-RELEASE-MANIFEST-V1.json';
const priorAuditPath='docs/content/scientific/assessments/PHASE1-10-EXACT-INSTRUMENT-AUDIT-ROUND153-V1.json';
const pairingEvidencePath='docs/content/scientific/assessments/ROUND179-EXACT-PAIRING-EVIDENCE-V1.json';
const fixturePath='docs/content/scientific/assessments/ROUND179-SCORING-FIXTURES-V1.json';
const reconciliationEvidencePath='docs/content/scientific/assessments/ROUND180-VERSION-RECONCILIATION-EVIDENCE-V1.json';
const fixtureDeltaPath='docs/content/scientific/assessments/ROUND180-SCORING-FIXTURE-DELTA-V1.json';
const round181DecisionPath='docs/content/scientific/assessments/ROUND181-ASSESSMENT-BEHAVIOR-DECISION-V1.json';
const round182FixturePath='docs/content/scientific/assessments/ROUND182-SCORING-POLICY-FIXTURES-V1.json';
const outputPath='docs/content/scientific/assessments/ROUND182-ASSESSMENT-SCORING-QA.json';

const manifest=JSON.parse(read(manifestPath));
const prior=JSON.parse(read(priorAuditPath));
const pairingEvidence=JSON.parse(read(pairingEvidencePath));
const fixtureSet=JSON.parse(read(fixturePath));
const reconciliationEvidence=JSON.parse(read(reconciliationEvidencePath));
const fixtureDelta=JSON.parse(read(fixtureDeltaPath));
const round181Decision=JSON.parse(read(round181DecisionPath));
const round182Fixtures=JSON.parse(read(round182FixturePath));
const errors=[];

const ids=manifest.instruments.map(x=>x.instrument_version_id);
const duplicates=ids.filter((id,i)=>ids.indexOf(id)!==i);
if(duplicates.length)errors.push({type:'duplicate_instrument_version_id',ids:[...new Set(duplicates)]});

const knownPrior=new Map(prior.instruments.flatMap(i=>i.files.map(f=>[`${f.name}|${f.sha256.toUpperCase()}`,i.id])));
const knownPairing=new Map([...pairingEvidence.sources,...reconciliationEvidence.sources].map(f=>[`${f.name}|${f.sha256.toUpperCase()}`,f.instrument_version_id]));
for(const item of manifest.instruments){
  if(typeof item.release_enabled!=='boolean')errors.push({type:'release_flag_not_boolean',id:item.instrument_version_id});
  if(item.release_enabled)errors.push({type:'unexpected_release_enabled_without_completed_signoff',id:item.instrument_version_id});
  const terminal=['rejected_as_bdi_ii','rejected_incomplete_exact_file','no_exact_instrument_selected'].includes(item.status);
  if(!terminal&&!item.fallback_id)errors.push({type:'fallback_missing',id:item.instrument_version_id});
  for(const f of item.source_files??[]){
    if(!/^[A-F0-9]{64}$/.test(f.sha256))errors.push({type:'invalid_sha256',id:item.instrument_version_id,name:f.name});
    const key=`${f.name}|${f.sha256}`;
    if(!knownPrior.has(key)&&!knownPairing.has(key))errors.push({type:'source_fingerprint_not_in_audit_evidence',id:item.instrument_version_id,name:f.name});
    if(path.isAbsolute(f.kb_relative_locator??''))errors.push({type:'nonportable_absolute_kb_locator',id:item.instrument_version_id,name:f.name});
  }
}

for(const p of manifest.priorities){if(!ids.includes(p.instrument_version_id))errors.push({type:'priority_unknown_id',id:p.instrument_version_id});}
const priorityOrders=manifest.priorities.map(p=>p.order);
if(new Set(priorityOrders).size!==priorityOrders.length)errors.push({type:'duplicate_priority_order'});
for(const p of manifest.authority_refs??[]){if(!fs.existsSync(abs(p)))errors.push({type:'authority_ref_missing',path:p});}
for(const p of [manifest.fixture_contract_ref,manifest.fixture_set_ref,manifest.fixture_delta_ref,manifest.fixture_decision_ref,manifest.fixture_round182_ref]){if(!p||!fs.existsSync(abs(p)))errors.push({type:'fixture_ref_missing',path:p});}

const fixtureInstrumentIds=fixtureSet.instruments.map(x=>x.instrument_version_id);
const fixtureDuplicates=fixtureInstrumentIds.filter((id,i)=>fixtureInstrumentIds.indexOf(id)!==i);
if(fixtureDuplicates.length)errors.push({type:'duplicate_fixture_instrument_id',ids:[...new Set(fixtureDuplicates)]});
for(const id of fixtureInstrumentIds){if(!ids.includes(id))errors.push({type:'fixture_unknown_instrument_id',id});}
if(fixtureSet.release_enabled_count!==0)errors.push({type:'fixture_set_must_not_authorize_release'});
const deltaInstrumentIds=fixtureDelta.instruments.map(x=>x.instrument_version_id);
const deltaDuplicates=deltaInstrumentIds.filter((id,i)=>deltaInstrumentIds.indexOf(id)!==i);
if(deltaDuplicates.length)errors.push({type:'duplicate_delta_instrument_id',ids:[...new Set(deltaDuplicates)]});
for(const id of deltaInstrumentIds){if(!ids.includes(id))errors.push({type:'delta_unknown_instrument_id',id});}
if(fixtureDelta.release_enabled_count!==0)errors.push({type:'fixture_delta_must_not_authorize_release'});

const assert=(condition,error)=>{if(!condition)errors.push(error);};
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const spinMap={fear:[1,3,5,10,14,15],avoidance:[4,6,8,9,11,12,16],physiological_discomfort:[2,7,13,17]};

for(const instrument of fixtureSet.instruments){
  const fixtureIds=instrument.fixtures.map(f=>f.id);
  const fixtureIdDuplicates=fixtureIds.filter((id,i)=>fixtureIds.indexOf(id)!==i);
  if(fixtureIdDuplicates.length)errors.push({type:'duplicate_fixture_id',instrument:instrument.instrument_version_id,ids:[...new Set(fixtureIdDuplicates)]});
  for(const fx of instrument.fixtures){
    if(fx.type==='blocking_fixture'){
      assert(String(fx.expected?.score_status??fx.expected?.interpretation_status??'').includes('unscored')||String(fx.expected?.interpretation_status??'').includes('disabled'),{type:'blocking_fixture_does_not_block',id:fx.id});
      continue;
    }
    if(fx.type!=='executable_scoring_core_fixture')errors.push({type:'unknown_fixture_type',id:fx.id,type_value:fx.type});
    if(instrument.instrument_version_id==='RP-GHQ28-FA-CAND-01'){
      const xs=fx.input.normalized_item_codes;
      assert(Array.isArray(xs)&&xs.length===28&&xs.every(v=>Number.isInteger(v)&&v>=0&&v<=3),{type:'invalid_ghq_fixture_input',id:fx.id});
      assert(sum(xs)===fx.expected.total,{type:'ghq_expected_total_mismatch',id:fx.id,computed:sum(xs),expected:fx.expected.total});
    }
    if(instrument.instrument_version_id==='RP-SPIN-FA-CAND-01'){
      const xs=fx.input.normalized_item_codes;
      assert(Array.isArray(xs)&&xs.length===17&&xs.every(v=>Number.isInteger(v)&&v>=0&&v<=4),{type:'invalid_spin_fixture_input',id:fx.id});
      const computed={total:sum(xs)};
      for(const [name,items] of Object.entries(spinMap))computed[name]=sum(items.map(n=>xs[n-1]));
      assert(computed.total===fx.expected.total,{type:'spin_expected_total_mismatch',id:fx.id,computed:computed.total,expected:fx.expected.total});
      for(const name of Object.keys(spinMap))assert(computed[name]===fx.expected.subscales[name],{type:'spin_expected_subscale_mismatch',id:fx.id,subscale:name,computed:computed[name],expected:fx.expected.subscales[name]});
    }
    if(instrument.instrument_version_id==='RP-PSQI-FA-FAMILY-01'){
      const i=fx.input;
      if(fx.id==='PSQI-FX-MIN'||fx.id==='PSQI-FX-MAX'){
        const c1=i.q9;
        const latencyCode=i.sleep_latency_minutes<=15?0:i.sleep_latency_minutes<=30?1:i.sleep_latency_minutes<=60?2:3;
        const latencySum=latencyCode+i.q5a;
        const c2=latencySum===0?0:latencySum<=2?1:latencySum<=4?2:3;
        const c3=i.sleep_hours>7?0:i.sleep_hours>=6?1:i.sleep_hours>=5?2:3;
        const efficiency=i.sleep_hours/i.time_in_bed_hours*100;
        const c4=efficiency>85?0:efficiency>=75&&efficiency<85?1:efficiency>=65&&efficiency<75?2:efficiency<65?3:null;
        const disturbance=sum(i.q5b_to_q5j);
        const c5=disturbance===0?0:disturbance<=9?1:disturbance<=18?2:3;
        const c6=i.q6;
        const daySum=i.q7+i.q8;
        const c7=daySum===0?0:daySum<=2?1:daySum<=4?2:3;
        const components=[c1,c2,c3,c4,c5,c6,c7];
        assert(JSON.stringify(components)===JSON.stringify(fx.expected.components),{type:'psqi_component_mismatch',id:fx.id,computed:components,expected:fx.expected.components});
        assert(sum(components)===fx.expected.global_total,{type:'psqi_global_total_mismatch',id:fx.id,computed:sum(components),expected:fx.expected.global_total});
      }else if(fx.id==='PSQI-FX-LATENCY-UNAMBIGUOUS'){
        const code=i.sleep_latency_minutes<=15?0:i.sleep_latency_minutes<=30?1:i.sleep_latency_minutes<=60?2:3;
        const raw=code+i.q5a;
        const c2=raw===0?0:raw<=2?1:raw<=4?2:3;
        assert(c2===fx.expected.component_2,{type:'psqi_latency_fixture_mismatch',id:fx.id,computed:c2,expected:fx.expected.component_2});
      }else if(fx.id==='PSQI-FX-DISTURBANCE-UNAMBIGUOUS'){
        const raw=sum(i.q5b_to_q5j);
        const c5=raw===0?0:raw<=9?1:raw<=18?2:3;
        assert(raw===fx.expected.raw_sum&&c5===fx.expected.component_5,{type:'psqi_disturbance_fixture_mismatch',id:fx.id,computed:{raw,c5},expected:fx.expected});
      }
    }
  }
}

for(const instrument of fixtureDelta.instruments){
  const fixtureIds=instrument.fixtures.map(f=>f.id);
  const fixtureIdDuplicates=fixtureIds.filter((id,i)=>fixtureIds.indexOf(id)!==i);
  if(fixtureIdDuplicates.length)errors.push({type:'duplicate_delta_fixture_id',instrument:instrument.instrument_version_id,ids:[...new Set(fixtureIdDuplicates)]});
  for(const fx of instrument.fixtures){
    if(fx.type==='blocking_fixture'){
      assert(String(fx.expected?.score_status??fx.expected?.interpretation_status??'').includes('unscored')||String(fx.expected?.interpretation_status??'').includes('disabled'),{type:'delta_blocking_fixture_does_not_block',id:fx.id});
      continue;
    }
    if(fx.type!=='executable_scoring_core_fixture')errors.push({type:'unknown_delta_fixture_type',id:fx.id,type_value:fx.type});
    if(instrument.instrument_version_id==='RP-BDI2-FA-CAND-01'){
      const xs=fx.input.normalized_item_codes;
      assert(Array.isArray(xs)&&xs.length===21&&xs.every(v=>Number.isInteger(v)&&v>=0&&v<=3),{type:'invalid_bdi2_fixture_input',id:fx.id});
      assert(sum(xs)===fx.expected.total,{type:'bdi2_expected_total_mismatch',id:fx.id,computed:sum(xs),expected:fx.expected.total});
    }
    if(instrument.instrument_version_id==='RP-PSQI-FA-FAMILY-01'&&fx.id==='PSQI-FX-NUMBERING-FAMILY'){
      const i=fx.input;
      const ok=i.family==='reordered_try_this'&&i.component_1_item==='q9'&&i.component_6_item==='q6'&&JSON.stringify(i.component_7_items)===JSON.stringify(['q7','q8']);
      assert(ok===fx.expected.mapping_valid,{type:'psqi_numbering_family_mismatch',id:fx.id,computed:ok,expected:fx.expected.mapping_valid});
    }
  }
}

if(round182Fixtures.release_enabled_count!==0)errors.push({type:'round182_fixtures_must_not_authorize_release'});
const bdiRawMap=(item,position)=>{
  if(item===16||item===18){
    if(position===1)return 0;
    if(position===2||position===3)return 1;
    if(position===4||position===5)return 2;
    if(position===6||position===7)return 3;
    return null;
  }
  return Number.isInteger(position)&&position>=1&&position<=4?position-1:null;
};
const psqiEfficiencyCode=value=>value>85?0:value>=75&&value<=85?1:value>=65&&value<75?2:value>=0&&value<65?3:null;
for(const instrument of round182Fixtures.instruments){
  assert(ids.includes(instrument.instrument_version_id),{type:'round182_fixture_unknown_instrument_id',id:instrument.instrument_version_id});
  const fixtureIds=instrument.fixtures.map(f=>f.id);
  assert(new Set(fixtureIds).size===fixtureIds.length,{type:'duplicate_round182_fixture_id',instrument:instrument.instrument_version_id});
  for(const fx of instrument.fixtures){
    if(fx.type==='blocking_fixture'){
      assert(String(fx.expected?.score_status??fx.expected?.interpretation_status??'').includes('unscored')||String(fx.expected?.interpretation_status??'').includes('disabled'),{type:'round182_blocking_fixture_does_not_block',id:fx.id});
      continue;
    }
    if(fx.type==='safety_guard_fixture'){
      assert(fx.expected?.authored_current_safety_assessment_required===true&&fx.expected?.total_must_not_clear_safety===true,{type:'round182_safety_guard_mismatch',id:fx.id});
      continue;
    }
    if(instrument.instrument_version_id==='RP-BDI2-FA-CAND-01'&&fx.type==='executable_raw_mapping_fixture'){
      const positions=fx.input.raw_option_positions;
      assert(Array.isArray(positions)&&positions.length===21,{type:'round182_bdi_raw_length_invalid',id:fx.id});
      const mapped=positions.map((p,i)=>bdiRawMap(i+1,p));
      assert(JSON.stringify(mapped)===JSON.stringify(fx.expected.normalized_codes),{type:'round182_bdi_raw_mapping_mismatch',id:fx.id,computed:mapped,expected:fx.expected.normalized_codes});
      assert(sum(mapped)===fx.expected.total,{type:'round182_bdi_raw_total_mismatch',id:fx.id,computed:sum(mapped),expected:fx.expected.total});
    }else if(instrument.instrument_version_id==='RP-BDI2-FA-CAND-01'&&fx.type==='executable_branch_mapping_fixture'){
      const m16=fx.input.item_16_positions.map(p=>bdiRawMap(16,p));
      const m18=fx.input.item_18_positions.map(p=>bdiRawMap(18,p));
      assert(JSON.stringify(m16)===JSON.stringify(fx.expected.item_16_codes)&&JSON.stringify(m18)===JSON.stringify(fx.expected.item_18_codes),{type:'round182_bdi_branch_mapping_mismatch',id:fx.id});
    }else if(instrument.instrument_version_id==='RP-PSQI-FA-FAMILY-01'&&fx.type==='executable_boundary_fixture'){
      const computed=psqiEfficiencyCode(fx.input.efficiency_percent);
      assert(computed===fx.expected.component_4,{type:'round182_psqi_boundary_mismatch',id:fx.id,computed,expected:fx.expected.component_4});
    }else if(instrument.instrument_version_id==='RP-PSQI-FA-FAMILY-01'&&fx.type==='executable_missing_exception_fixture'){
      assert(fx.expected.q5j_normalized_code===0&&fx.expected.exception_does_not_apply_to_other_items===true,{type:'round182_psqi_q5j_exception_mismatch',id:fx.id});
    }else if(instrument.instrument_version_id==='RP-PSQI-FA-FAMILY-01'&&fx.type==='executable_identity_fixture'){
      assert(fx.input.form_hash===instrument.form_hash&&fx.expected.identity_valid===true,{type:'round182_psqi_identity_fixture_mismatch',id:fx.id});
    }else{
      errors.push({type:'unknown_round182_fixture_type',id:fx.id,type_value:fx.type});
    }
  }
}

const requiredBlocked={
  'RP-BDI2-FA-CAND-01':['translation_validation','rights_scope_hash_linkage','independent_review'],
  'RP-PSQI-FA-FAMILY-01':['translation_validation','rights_scope_hash_linkage','independent_review'],
  'RP-YBOCSSR-FA-CAND-01':['all_response_anchor_codes','exact_skip_logic']
};
for(const [id,blockers] of Object.entries(requiredBlocked)){
  const item=manifest.instruments.find(x=>x.instrument_version_id===id);
  for(const blocker of blockers)if(!item?.blockers?.includes(blocker))errors.push({type:'required_round181_blocker_missing',id,blocker});
}

const expectedPsqiHash='90EB2058CB20F5D095F2990FF3750C15143B5A9610734CE603B78851336DF725';
const bdi=manifest.instruments.find(x=>x.instrument_version_id==='RP-BDI2-FA-CAND-01');
const psqi=manifest.instruments.find(x=>x.instrument_version_id==='RP-PSQI-FA-FAMILY-01');
const ybocs=manifest.instruments.find(x=>x.instrument_version_id==='RP-YBOCSSR-FA-CAND-01');
assert(manifest.audit_round===182,{type:'manifest_audit_round_not_182',actual:manifest.audit_round});
assert(round181Decision.decision_id==='OQ-M-166'&&round181Decision.status==='approved_product_scientific_behavior_not_release_signoff',{type:'round181_decision_not_approved_as_expected'});
assert(round181Decision.verbatim_answer==='تایید است',{type:'round181_verbatim_answer_mismatch'});
assert(round181Decision.release_enabled_count===0,{type:'round181_decision_must_not_authorize_release'});
assert(manifest.release_enabled_count===0&&manifest.instruments.every(x=>!x.release_enabled),{type:'round181_manifest_release_count_must_remain_zero'});
assert(bdi?.active_cutoff===null&&bdi?.interpretation_policy==='no_automatic_severity_or_diagnostic_label',{type:'round181_bdi_behavior_mismatch'});
assert(!bdi?.blockers?.includes('explicit_no_cutoff_or_interpretation_review'),{type:'round181_bdi_resolved_policy_still_listed_as_blocker'});
assert(psqi?.selected_production_candidate?.sha256===expectedPsqiHash,{type:'round181_psqi_candidate_hash_mismatch',actual:psqi?.selected_production_candidate?.sha256});
assert(psqi?.numbering_family==='reordered_try_this_q9_q6_q7_q8'&&psqi?.active_cutoff===null&&psqi?.interpretation_policy==='score_and_component_trend_only_no_automatic_cutoff_or_diagnostic_label',{type:'round181_psqi_behavior_mismatch'});
assert(!psqi?.blockers?.includes('select_one_production_form_hash')&&!psqi?.blockers?.includes('resolve_cutoff_greater_than_5_vs_5_or_greater'),{type:'round181_psqi_resolved_policy_still_listed_as_blocker'});
assert(ybocs?.scoring_enabled===false&&ybocs?.fallback_id==='RP-FALLBACK-OCD-CYCLE-TIME-FUNCTION-ERP-RECEIPT',{type:'round181_ybocs_behavior_mismatch'});
assert(bdi?.missing_policy==='all_21_items_required_no_imputation_incomplete_is_unscored'&&bdi?.raw_position_scoring_policy?.item_16,{type:'round182_bdi_policy_missing'});
assert(psqi?.missing_policy==='all_required_fields_complete_case_no_imputation_except_q5j_missing_comment_or_value_maps_q5j_to_zero'&&psqi?.component_4_efficiency_policy?.['75_through_85_inclusive']===1,{type:'round182_psqi_policy_missing'});
assert(!bdi?.blockers?.includes('missing_policy')&&!bdi?.blockers?.includes('raw_form_mapping_fixtures'),{type:'round182_bdi_resolved_gates_still_blocked'});
assert(!psqi?.blockers?.includes('missing_policy')&&!psqi?.blockers?.includes('sign_exact_85_percent_efficiency_boundary'),{type:'round182_psqi_resolved_gates_still_blocked'});

const packageFiles=[
  manifestPath,
  'docs/content/scientific/assessments/ASSESSMENT-EXECUTABLE-PACKAGE-V1.md',
  'docs/content/scientific/assessments/ASSESSMENT-SCORING-AND-FIXTURE-CONTRACT-V1.md',
  'docs/content/scientific/assessments/MOHSEN-INSTRUMENT-REVIEW-SHEET-V1.md',
  'docs/content/scientific/assessments/ROUND179-EXACT-FORM-SCORING-PAIRING-V1.md',
  pairingEvidencePath,
  fixturePath,
  'docs/content/scientific/assessments/ROUND180-REMAINING-INSTRUMENT-VERSION-RECONCILIATION-V1.md',
  reconciliationEvidencePath,
  fixtureDeltaPath,
  'docs/content/scientific/assessments/ROUND181-SCIENTIFIC-BEHAVIOR-APPROVAL-V1.md',
  round181DecisionPath,
  'docs/content/scientific/assessments/ROUND182-REMAINING-SCORING-GATES-AUTONOMOUS-COMPLETION-V1.md',
  round182FixturePath,
  'docs/content/scientific/assessments/ROUND182-INDEPENDENT-REVIEW-PACKET-V1.md'
];
const evidence=packageFiles.map(file=>{const b=fs.readFileSync(abs(file));return{file,bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex').toUpperCase()};});
const result={
  audit_id:'ROUND182-ASSESSMENT-SCORING-POLICY',
  generated_at:new Date().toISOString(),
  scope:'workspace_manifest_evidence_and_scoring_core_fixture_consistency_only',
  status:errors.length?'failed':'passed_structural_and_scoring_core_checks_only',
  counts:{
    instruments:manifest.instruments.length,
    priority_rows:manifest.priorities.length,
    release_enabled:manifest.instruments.filter(x=>x.release_enabled).length,
    source_fingerprints:manifest.instruments.reduce((n,x)=>n+(x.source_files?.length??0),0),
    round179_fixture_instruments:fixtureSet.instruments.length,
    round179_fixtures:fixtureSet.instruments.reduce((n,x)=>n+x.fixtures.length,0),
    executable_scoring_core_fixtures:fixtureSet.instruments.reduce((n,x)=>n+x.fixtures.filter(f=>f.type==='executable_scoring_core_fixture').length,0),
    blocking_fixtures:fixtureSet.instruments.reduce((n,x)=>n+x.fixtures.filter(f=>f.type==='blocking_fixture').length,0),
    round180_delta_instruments:fixtureDelta.instruments.length,
    round180_delta_fixtures:fixtureDelta.instruments.reduce((n,x)=>n+x.fixtures.length,0),
    round180_delta_executable_scoring_core_fixtures:fixtureDelta.instruments.reduce((n,x)=>n+x.fixtures.filter(f=>f.type==='executable_scoring_core_fixture').length,0),
    round180_delta_blocking_fixtures:fixtureDelta.instruments.reduce((n,x)=>n+x.fixtures.filter(f=>f.type==='blocking_fixture').length,0),
    round182_fixture_instruments:round182Fixtures.instruments.length,
    round182_fixtures:round182Fixtures.instruments.reduce((n,x)=>n+x.fixtures.length,0),
    round182_blocking_fixtures:round182Fixtures.instruments.reduce((n,x)=>n+x.fixtures.filter(f=>f.type==='blocking_fixture').length,0)
  },
  checks:{
    unique_manifest_ids:duplicates.length===0,
    no_instrument_release_enabled:manifest.instruments.every(x=>!x.release_enabled),
    fallbacks_present:!errors.some(e=>e.type==='fallback_missing'),
    source_hashes_match_recorded_audit_evidence:!errors.some(e=>e.type==='source_fingerprint_not_in_audit_evidence'),
    portable_kb_locators:!errors.some(e=>e.type==='nonportable_absolute_kb_locator'),
    authority_and_fixture_refs_exist:!errors.some(e=>e.type?.endsWith('_missing')),
    scoring_core_fixture_math_matches_expected:!errors.some(e=>e.type?.includes('_mismatch')||e.type?.startsWith('invalid_')),
    unresolved_boundaries_have_blocking_fixtures:!errors.some(e=>e.type==='blocking_fixture_does_not_block'||e.type==='delta_blocking_fixture_does_not_block'||e.type==='required_round181_blocker_missing'),
    round181_product_scientific_behavior_matches_approval:!errors.some(e=>e.type?.startsWith('round181_')),
    round182_mapping_missing_boundary_and_safety_policies_match:!errors.some(e=>e.type?.startsWith('round182_'))
  },
  errors,
  evidence,
  limitations:[
    'No source item text copied or clinically validated.',
    'No external knowledge-base file read or changed by this script.',
    'Hash inventory consistency does not prove translation validity, matched publication rights or clinical appropriateness.',
    'Only normalized scoring-core arithmetic and blocking guards were tested; no game runtime or patient encounter was executed.',
    'All named instruments remain release-disabled pending the manifest gates.'
  ]
};

if(process.argv.includes('--write'))fs.writeFileSync(abs(outputPath),JSON.stringify(result,null,2)+'\n','utf8');
console.log(JSON.stringify(result,null,2));
process.exitCode=errors.length?1:0;
