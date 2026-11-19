from build_late_drafts import *

# The source quotation indexes are deliberately explicit. A source with several
# alternatives must not be flattened to its first reply.
S={
'POU05-N1-A':[('referral_pending',1),('appointment_scheduled_not_attended',2),('service_received_with_actual_receipt',3)],
'POU05-N1-B':[('no_service_received',1),('partial_service_received',2)],
'NAZ06-N1-B':[('actual_experiment_done',1),('agreed_not_done',2)],
'BAH03-N1-A':[('friend_visit_done',1),('friend_visit_not_done',2)],
'SOU03-N1-A':[('referral_pending',1),('assessment_received_with_receipt',2)],
'MAH03-N1-A':[('agreed_action_done',1),('agreed_action_not_done',2)],
'MAH03-N2-A':[('application_sent_no_response',1,0),('application_not_sent',3,2)],
'MAH03-N3-A':[('application_goal_still_agreed',1),('morning_goal_selected_application_not_agreed',2)],
'MAH03-N3-B':[('day_structure_improvement_evidenced',1),('no_day_structure_improvement_evidence',2)],
'MAH03-N3-C':[('new_deterioration_disclosed',1),('no_new_deterioration_current_difficulty_persists',2)],
'MAH04-N1-A':[('actual_alliance_rupture',1),('no_prior_rupture',2)],
'MAH04-N1-C':[('actual_positive_small_step_experience',1),('no_positive_experience_evidence',2)],
'MAH04-N3-A':[('repair_actually_delivered_and_reported',1),('no_prior_rupture',2)],
'MAH04-N3-B':[('actual_objection_disclosed',1),('no_prior_objection',2)],
'MAH05-N1-A':[('application_sent_actual_rejection',1,0),('no_employer_response',3,2)],
'MAH05-N2-A':[('agreed_repair_done_priority_asked_first',1,0),('agreed_repair_not_delivered',2,0),('no_prior_rupture',4,3)],
'MAH06-N1-A':[('actual_improvement_evidence',1),('no_improvement',2),('outcome_unknown',3)],
'MAH06-N1-C':[('access_barrier_previously_disclosed',1),('no_known_access_barrier',2)],
}

def main():
    index=[]
    for f in sorted(OUT.glob('P*-PAIRED-DRAFT.json')):
        d=read(f);count=0
        for e in d['encounters']:
            for n in e['nodes']:
                for c in n['choices']:
                    key=n['node_id']+'-'+c['choice_id']
                    if key not in S:continue
                    quotes=c['quoted_spans'];variants=[]
                    for entry in S[key]:
                        guard,pi,*ti=entry
                        t=quotes[ti[0]] if ti else c['proposed_therapist']
                        variants.append({'when':guard,'therapist':t,'patient':quotes[pi],'provenance':'exact source branch, typography may be improved separately','state_write':'only this selected path, never all alternatives'})
                    c['paired_variants']=variants;c['proposed_patient']=None
                    c['required_branch_materialization']=False;c['authoring_status']='explicit_source_branch_pairs_authored'
                    c['variant_resolution']='Require actual ledger/source evidence; no default positive branch. Unknown or conflicting state opens clarification instead of invented facts.'
                    count+=len(variants)
                    if key=='SOU03-N1-A':
                        c['paired_variants'].append({'when':'request_accepted_appointment_not_attended','therapist':c['proposed_therapist'],'patient':'درخواست را پذیرفته‌اند، ولی هنوز ویزیت نشده‌ام.','provenance':'canonical source opening accepted_only','state_write':'accepted_only_not_received'});count+=1
        if d['case_id']=='P11-NEW-01':
            for e in d['encounters']:
                for n in e['nodes']:
                    for c in n['choices']:
                        if n['node_id']+'-'+c['choice_id']=='ELH03-N3-A':
                            c['paired_variants']=[{'when':'client_explicitly_accepts_one_observation','therapist':c['proposed_therapist'],'patient':'یک بار امتحان می‌کنم؛ فقط یک موقعیت را کوتاه می‌نویسم، نه اینکه عمداً حالم را بد کنم.','state_write':'one_observation_agreed_not_done'},{'when':'client_defers_or_declines_outside_recording','therapist':c['proposed_therapist'],'patient':'ترجیح می‌دهم جلسه بعد با هم انجام دهیم.','state_write':'one_observation_not_agreed'}]
                            c['required_branch_materialization']=False;c['variant_resolution']='Explicit choice, not default acceptance';count+=2
        write(f.name,d);index.append({'case_id':d['case_id'],'explicit_variants':count})
    write('LATE-EXPLICIT-VARIANTS-INDEX.json',index)

if __name__=='__main__':main()
