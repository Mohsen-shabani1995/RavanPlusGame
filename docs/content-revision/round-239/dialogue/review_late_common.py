from build_late_drafts import *

def reply_layers():
    result={}
    for p in sorted((ROOT/'docs/game-design').glob('phase-*-adult-individual/continuations/P*-CONTINUATION-REPLIES-R226.md')):
        for line in p.read_text(encoding='utf-8').splitlines():
            c=[z.strip() for z in line.strip().strip('|').split('|')]
            if len(c)!=4 or not re.fullmatch(r'[A-Z]+\d+-N\d+',c[0]):continue
            for k,v in zip('ABC',c[1:]):result[c[0]+'-'+k]={'text':v.strip('«»'),'path':str(p.relative_to(ROOT)).replace('\\','/'),'row':line}
    return result

def author_case(cid,patches,extra_guards,case_review):
    b=read(OUT/(cid+'-SOURCE-BASIS.json'));replies=reply_layers();seen=set()
    override='docs/quality/clinical-repairs/round-226/CHAPTERS04-06-BRANCH-OVERRIDES.md'
    prefix={'P5-NEW-01':'KIA','P5-NEW-02':'LAL','P6-NEW-01':'NAZ','P6-NEW-02':'BAH','P7-NEW-01':'SOU'}[cid]
    b['external_branch_overrides']={'path':override,'rows':[line for line in (ROOT/override).read_text(encoding='utf-8').splitlines() if line.startswith('|') and prefix in line],'precedence':'exact node + state over base response; preserve common feedback placement rules'}
    for e in b['encounters']:
        e['authoring_status']='key_node_pairs_reviewed_not_full_session_validation'
        for n in e['nodes']:
            for c in n['choices']:
                key=n['node_id']+'-'+c['choice_id'];seen.add(key)
                c['proposed_therapist']=c['canonical_therapist_candidate'];c['proposed_patient']=c.get('canonical_reply_candidate')
                c['patient_provenance']='canonical_cell'
                if key in replies:
                    c['proposed_patient']=replies[key]['text'];c['patient_provenance']=replies[key]
                c['authoring_status']='reviewed_unchanged_with_source_guards'
                if key in patches:
                    p=patches[key]
                    if p.get('therapist') is not None:c['proposed_therapist']=p['therapist']
                    if 'patient'in p:c['proposed_patient']=p['patient']
                    c['patch_rationale']=p['reason'];c['authoring_status']='proposed_paired_rewrite'
                    c['patient_fact_policy']=p.get('fact_policy','Re-expression of disclosed source facts or current clarification, not added prior event/outcome')
                c['entry_guards']=extra_guards.get(key,[])+['preserve_all_case_and_source_branch_conditions','do_not_make_source_reply_common_to_mutually_exclusive_paths']
                if len(c.get('quoted_spans',[]))>2 and key not in patches:
                    c['proposed_patient']=None;c['authoring_status']='reviewed_source_variants_preserved_need_materialization';c['required_branch_materialization']=True
        full=(ROOT/e['source']['source']).read_text(encoding='utf-8')
        # Keep later corrective sections which the section-only map does not contain.
        marker=full.find('## تکمیل شاخه‌های واقعی')
        if marker>=0:e['source_appendix_required']={'path':e['source']['source'],'text':full[marker:],'precedence':'applies by exact node and condition before the base reply'}
    unknown=set(patches)-seen
    if unknown:raise ValueError(unknown)
    b['case_review']=case_review
    b['review_limit']='Key-node pairs reviewed including deliberate unsuitable options and later reply layers. Medical/diagnostic panels, all state branches, delivery time and clinical validation are not thereby complete. Explicit nulls/placeholders need completion before implementation.'
    write(cid+'-PAIRED-DRAFT.json',b)
    return b

def patch(t=None,p=None,reason='Convert author shorthand into clear patient-facing speech without changing effect or method',**kw):
    d={'therapist':t,'reason':reason,**kw}
    if p is not None:d['patient']=p
    return d

def adjudicate05():
    decisions=[]
    for cid in ['P5-NEW-01','P5-NEW-02','P6-NEW-01','P6-NEW-02','P7-NEW-01']:
        f=ROOT/'reports/round-239/deepseek'/('05-'+cid.lower()+'.json');r=json.loads(read(f)['response'])
        for i,issue in enumerate(r['issues']):
            verdict='RETAIN_SOURCE_WITH_GUARD';why='Model states no concrete wording defect; preserve actual-history conditions. No additional fact follows from the warning.'
            if cid=='P5-NEW-01' and i<3:verdict='REJECT';why=['Different point in time is not a contradiction; source often/usually does not mean always. Keep onset frequency and later current report separately.','Adding one time invents a frequency not in source.','Three photos is an expressly authored current example. A usual dozens pattern does not forbid a three-photo event.'][i]
            if cid=='P5-NEW-01' and i in [5,7,8,9]:verdict='ACCEPT_GUARD_REJECT_ANSWER_LEAK';why='Keep deliberate poor choices and existing effect. Show explanatory feedback after the actual choice in supervision, not a correct/incorrect badge before selection.'
            if cid=='P5-NEW-02':
                if i not in [6,7]:verdict='REJECT';why='Model turns a deliberately inappropriate therapist option into an appropriate one while preserving its error effect/patient reply; this breaks educational branching.'
                else:verdict='ADAPT';why='Remove duplicated word or chapter shorthand. Rewrite as spoken next-plan discussion; chapter progression remains author metadata, not patient speech.'
            if cid=='P6-NEW-01' and i==0:verdict='ADAPT';why='Ask onset and functional effect as separate conversational turns. Do not fill unanswered relationship domain from unrelated facts.'
            if cid=='P6-NEW-02':
                if i in [0,3]:verdict='ADAPT';why='Split overloaded assessment questions. Retain unknown domains unless separately elicited; no blanket normal sleep/self-worth finding.'
                if i==2:verdict='ACCEPT_BRANCH_REQUIREMENT';why='Optional memory may appear only on willing branch. Source already has decline path; bind it instead of automatically disclosing memory.'
                if i==4:verdict='REJECT_CHANGE_RETAIN_NO_SEND_GATE';why='Existing future-tense request is not proof an action already occurred. No external sharing occurs; source refusal and authorization gate remain.'
                if i in [6,7,8]:verdict='REJECT_MISSING_REPLY_CLAIM_ADAPT_SHORTHAND';why='P7/P8/P9-CONTINUATION-REPLIES-R226 supplies replies. Therapist author shorthand still needs readable wording; pair with the actual companion, not invented symptom history.'
                if i==10:verdict='RESOLVED_SOURCE_PRECEDENCE';why='Detailed R226 is selected; legacy table is historical alternative, not an additional encounter.'
            if cid=='P7-NEW-01':
                if i in [0,2,4,5,7,8]:verdict='REJECT';why='Reverses the wrong option into a correct one but retains old error branch/reply. Do not import.'
                elif i==1:verdict='ADAPT';why='Use «در فاصله تا ارزیابی تخصصی چه کمکی لازم دارید؟»; access to assessment and support while waiting are not interchangeable.'
                elif i==3:verdict='RETAIN_SOURCE_ADD_EXPLICIT_SEND_GUARD';why='Discussion of consent and review of message are distinct from actual authorization/send. Existing conditional wording is not fabricated consent.'
                elif i in [6,9,10]:verdict='REJECT_UNNECESSARY_HARSHENING';why='Source already expresses the error coherently. Adding stigma or a fabricated-record action makes it more caricatured without fixing the pair.'
            decisions.append({'case_id':cid,'issue_index':i,'source_report':str(f.relative_to(ROOT)).replace('\\','/'),'model_claim':issue,'decision':verdict,'reason':why})
    write('DEEPSEEK-05-ADJUDICATION.json',{'status':'consultation_adjudication_not_clinical_validation','issues':decisions,'cross_claims':[
        {'claim':'Soroush reports what his wife had said before consent for clinician contact','decision':'REJECT_CONFLICT','reason':'Patient self-report is not third-party contact or receipt of collateral history. Consent is required for clinician contact, not for listening to his own account.'},
        {'claim':'Different done/not-done/pending states in same source contradict','decision':'REJECT_CONFLICT_ACCEPT_BINDING_CHECK','reason':'They are alternatives. Only selected actual state is displayed; no merger.'},
        {'claim':'Missing predecessor in planned slot proves missing clinical predecessor','decision':'CHECK_FULL_GATES_NOT_PLANNED_SLOT_ALONE','reason':'Source guards and inherited registry conditions carry continuity. Exact actual-ledger requirements are retained; no extra meeting/date invented.'},
        {'claim':'Bahram reminder day must be death anniversary','decision':'REJECT','reason':'Source explicitly says personally meaningful reminder, not death anniversary. Preserve elapsed-time restrictions.'},
        {'claim':'SOU12 requires team response even on pending path','decision':'ADAPT_SOURCE_GUARD_FOR_REVIEW','reason':'Existing source allows pending entry and prohibits fabricated receipt. Versioned reply is required only when using received-content branch, not to block pending branch; no change in treatment or safety.'}
    ]})

if __name__=='__main__':adjudicate05()
