from pathlib import Path
from datetime import datetime, timezone
import json

root = Path(__file__).resolve().parents[4]
folder = root / 'docs/game-design/phase-4-adult-individual/authored-r233'
data = json.loads((folder / 'case-nima.json').read_text(encoding='utf-8'))
assert len(data['sessions']) == 8
assert [s['day'] for s in data['sessions']] == [4, 10, 17, 23, 29, 36, 43, 50]
assert data['entryBridge']['previousProviderContacts'] == 3
assert data['entryBridge']['previousPlayerContacts'] == 3
assert data['exitContinuity']['nextDue'] == {'chapter': 5, 'day': 1, 'daysAfterD50': 7}
ids, decisions, paths = set(), 0, 0
for s in data['sessions']:
    assert s['durationMinutes'] == 45
    assert len(s['turns']) == 14
    assert set(s['entryVariants']) == {'completed', 'partial', 'notDone', 'notAgreed', 'unknown'}
    assert len([t for t in s['turns'] if t['kind'] == 'decision']) == 8
    for t in s['turns']:
        assert t['id'] not in ids
        ids.add(t['id'])
        if t['kind'] != 'decision':
            assert t['therapistText'] and t['patientText']
            continue
        decisions += 1
        assert [c['quality'] for c in t['choices']] == ['appropriate', 'partial', 'problematic']
        assert len({c['reply'] for c in t['choices']}) == 3
        assert len({c['supervisorReason'] for c in t['choices']}) == 3
        for c in t['choices']:
            assert all(c[k].strip() for k in ['id', 'text', 'reply', 'supervisorReason'])
            assert c['id'] not in ids
            ids.add(c['id'])
            if c['quality'] != 'appropriate':
                assert c['supervisorAlternative'] == t['choices'][0]['text']
    if s['practice']:
        q6 = next(t for t in s['turns'] if t['id'] == s['practice']['executionNode'])
        assert q6['guard']['otherwise'] in data['sharedBranches']
        for entry in s['entryVariants']:
            for consent in [True, False]:
                for selected in q6['choices']:
                    paths += 1
                    if not consent:
                        fallback = data['sharedBranches'][q6['guard']['otherwise']]
                        assert all('record_not_performed' in c['effects'] for c in fallback['choices'])
                        assert s['practice']['notPerformedSummary']['patient']
                    elif selected['quality'] != 'appropriate':
                        assert selected['actualERPMinutes'] == 0
                    if s['id'] == 'P4-W2-NIM-08':
                        assert selected['actualERPMinutes'] == 0
        assert set(s['practice']['consentVariants']) == {'declined', 'modify', 'stop'}
    assert set(s['exit']['consentVariants']) == {'declined', 'modify'}
    close = next(t for t in s['turns'] if t['id'].endswith('-CLOSE'))
    assert set(close['agreementVariants']) == {'declined', 'modify'}
    assert close['agreementVariants']['modify']['next'] == 'return_to_task_agreement_no_auto_accept'
    assert 'فعلاً این تمرین را انجام نمی‌دهید' in close['agreementVariants']['declined']['therapistText']
for item in data['personalizedHierarchy']['items']:
    assert item['distressRating'] is None and not item['agreed'] and not item['performed']
q = data['sessions'][5]['turns'][2]
assert set(q['cueVariantsByEntry']) == set(data['sessions'][5]['entryVariants'])
for choice in q['choices']:
    assert set(choice['replyVariantsByEntry']) == set(data['sessions'][5]['entryVariants'])
    assert len(set(choice['replyVariantsByEntry'].values())) == 5
assert 'یک پیام کم‌اهمیت فرستادم' in q['choices'][0]['replyVariantsByEntry']['completed']
assert 'پیام واقعی' in q['choices'][0]['replyVariantsByEntry']['notAgreed']
result = dict(passed=True, checkedAt=datetime.now(timezone.utc).isoformat(), sessions=8,
              turns=112, decisions=decisions, choiceReplies=decisions*3, entryVariants=40,
              practiceConsentChoiceCombinations=paths, hierarchyCandidates=12,
              noPresetHierarchySuccess=True, roleplayNotCountedAsERP=True,
              entryCueReplyVariants=15, closingAgreementVariants=16,
              clinicalValidation=False, runtimeBuilt=False,
              limits='Authored-data, consent-routing and state-invariant checks only. Not clinical signoff, browser acceptance or measured therapy duration.')
(folder / 'NIMA-VALIDATION.json').write_bytes((json.dumps(result, ensure_ascii=False, indent=2)+'\n').encode())
print(json.dumps(result))
