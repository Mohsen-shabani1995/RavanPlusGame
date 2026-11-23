"""Static comparison of imported dialogue data; never run imported programs."""
import collections
import hashlib
import io
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs/content-revision/gemini-intake-2026-11-23'

def main():
    manifest = json.loads((OUT / 'MANIFEST.json').read_text(encoding='utf-8'))
    json_entry = next(r for r in manifest['entries'] if r['id'] == 'F049')
    cases = []
    with zipfile.ZipFile(ROOT / manifest['archive_name']) as outer:
        with zipfile.ZipFile(io.BytesIO(outer.read(json_entry['source']))) as nested:
            for name in sorted(nested.namelist()):
                if re.search(r'/cases/case-\d+\.json$', name):
                    data = nested.read(name)
                    case = json.loads(data)
                    target = OUT / 'nested-json' / Path(name).name
                    target.parent.mkdir(exist_ok=True)
                    target.write_bytes(data)
                    cases.append(case)
        builds = []
        for entry in manifest['entries']:
            if 'nested_entries' not in entry or entry['id'] == 'F049':
                continue
            with zipfile.ZipFile(io.BytesIO(outer.read(entry['source']))) as nested:
                for name in nested.namelist():
                    if name.endswith('.html'):
                        content = nested.read(name).decode('utf-8-sig')
                        if entry['id'] == 'F254':
                            excerpt = content[content.index('const SAVE_KEY'):content.rfind('</script>')]
                            (OUT / 'F254-runtime-code.txt').write_text(
                                'Extracted runtime excerpt after embedded data. Source HTML hash in JSON-STATIC-AUDIT.json. Not executed.\n' + excerpt,
                                encoding='utf-8')
                        build = {'source_id': entry['id'], 'name': name,
                                       'sha256': hashlib.sha256(content.encode()).hexdigest(),
                                       'characters': len(content),
                                       'embedded_base64_images': content.count('data:image/'),
                                       'script_srcs': re.findall(r'<script[^>]+src=[\"\x27]([^\"\x27]+)', content),
                                       'contains_generic_core': 'وقتی این فشار یا علامت می‌آید' in content}
                        match = re.search(r'\bconst\s+TRACKS\s*=\s*', content)
                        if match:
                            try:
                                tracks, _ = json.JSONDecoder().raw_decode(content[match.end():])
                                build['tracks'] = {}
                                for key, track in tracks.items():
                                    track_cases = track.get('cases', [])
                                    track_sessions = [s for c in track_cases for s in c.get('sessions', [])]
                                    turns = [n for s in track_sessions for n in s.get('turns', [])]
                                    options = [x for n in turns for x in n.get('options', [])]
                                    build['tracks'][key] = {'cases': len(track_cases), 'sessions': len(track_sessions),
                                        'turns': len(turns), 'turns_per_session': dict(collections.Counter(len(s.get('turns', [])) for s in track_sessions)),
                                        'unique_option_texts': len({o.get('text') for o in options})}
                            except ValueError:
                                build['tracks_parse'] = 'not a plain JSON literal; not executed'
                        builds.append(build)
    sessions = [s for c in cases for s in c['sessions']]
    nodes = [n for s in sessions for n in s['dialogue_nodes']]
    choices = [x for n in nodes for x in n['choices']]
    report = {
        'scope': 'All 25 JSON case files in nested F049; static structure and exact-text counts only, not clinical or runtime validation.',
        'cases': len(cases), 'sessions': len(sessions), 'dialogue_nodes': len(nodes),
        'choices': len(choices),
        'nodes_per_session': dict(collections.Counter(len(s['dialogue_nodes']) for s in sessions)),
        'unique_choice_texts': len({x['text'] for x in choices}),
        'unique_client_replies': len({x['client_reply'] for x in choices}),
        'unique_core_client_lines': len({s['dialogue_nodes'][1]['client_line'] for s in sessions}),
        'unique_session_goals': len({json.dumps(s['goals'], ensure_ascii=False) for s in sessions}),
        'unique_4p_formulations': len({json.dumps(c['formulation_4p'], ensure_ascii=False, sort_keys=True) for c in cases}),
        'top_choice_texts': collections.Counter(x['text'] for x in choices).most_common(6),
        'optimal_first_nodes': sum(n['choices'][0].get('tier') == 'optimal' for n in nodes),
        'same_next_for_all_choices_nodes': sum(len({x['next_node_id'] for x in n['choices']}) == 1 for n in nodes),
        'inventory': [{'case_id': c['case_id'], 'name': c['client']['display_name'],
                       'sessions': len(c['sessions']), 'duration': c['dosage_and_rhythm']['session_duration_minutes']} for c in cases],
        'builds_static_metadata': builds,
    }
    (OUT / 'JSON-STATIC-AUDIT.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False))

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
