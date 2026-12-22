"""Publish recorded verification results without changing preserved upstream files."""
from pathlib import Path
from collections import Counter
import html, json, hashlib

ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / 'qa/skills/results.json').read_text())
manifest_path = ROOT / 'editions/manifest.json'
manifest = json.loads(manifest_path.read_text())
editions = {e['id']: e for e in manifest['editions']}
labels = {'sample_passed': 'Sample passed', 'partial': 'Limited test', 'blocked': 'Runtime blocked', 'pending': 'In progress'}
cards = []
for result in data['cases']:
    entry = editions[result['id']]
    folder = ROOT / 'editions' / entry['folder']
    result['name'] = entry['name']
    result['guideCount'] = entry['guideCount']
    result['sourceCommit'] = entry['sourceCommit']
    # Record evidence hashes without copying private paths or third party runtimes.
    hashes = []
    for name in result.get('evidence', []):
        path = Path('/tmp/bitbobbin-skill-runs') / result['case'] / name
        if path.exists():
            hashes.append({'file': name, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()})
    if hashes:
        result['evidenceHashes'] = hashes
    label = labels[result['status']]
    paragraphs = [f'# {entry["name"]}: verification', '', f'Reviewed {data["date"]}. Status: **{label}**.', '',
        '## Scope', '', data['scope'], '', f'Task: {result["task"]}.', '', '## Observed checks', '']
    paragraphs += ['* ' + c for c in result['checks']] or ['No practical result recorded yet.']
    paragraphs += ['', '## Limits', ''] + ['* ' + c for c in result['limitations']]
    paragraphs += ['', '## Source and reproduction', '', f'Pinned upstream revision: `{entry["sourceCommit"]}`.', '',
        'The full repository records structured results in `qa/skills/results.json`, browser observations in `qa/skills/browser-checks.json`, and static results in `qa/skills/structure.json`. Evidence hashes identify the local task reports; those reports and large generated runtimes are not bundled. Upstream source remains unchanged.', '',
        'Read COMPATIBILITY.md when present. A successful sample does not prove every included guide or external service works.', '']
    (folder / 'VERIFICATION.md').write_text('\n'.join(paragraphs))
    section = '\n## Bitbobbin verification\n\nRead [VERIFICATION.md](VERIFICATION.md) before choosing a workflow. It records tested tasks and known limits. '
    if (folder / 'COMPATIBILITY.md').exists():
        section += 'Apply [COMPATIBILITY.md](COMPATIBILITY.md) before the original guide when relevant. '
    section += 'Do not treat a static validation or an alternative render as proof that the original runtime passed.\n'
    for name in ['SKILL.md', 'README.md']:
        path = folder / name
        text = path.read_text().split('\n## Bitbobbin verification\n')[0]
        path.write_text(text.rstrip() + '\n' + section)
    entry.update({'version': '0.1.1', 'archive': entry['id'] + '-0.1.1.zip',
        'verificationStatus': result['status'], 'verificationReport': 'verification.html#' + entry['id'],
        'verification': label + '. ' + result['task'] + '. See the report for checks and limits.'})
    notice = folder / 'NOTICE'
    notice.write_text(notice.read_text().replace(' 0.1.0\n', ' 0.1.1\n'))
    esc = html.escape
    checks = ''.join('<li>' + esc(c) + '</li>' for c in result['checks'])
    limits = ''.join('<li>' + esc(c) + '</li>' for c in result['limitations'])
    cards.append(f'<article id="{esc(entry["id"])}"><div class="row"><span class="status {esc(result["status"])}">{label}</span><span>{entry["guideCount"]} {"guide" if entry["guideCount"] == 1 else "guides"} in bundle</span></div><h2>{esc(entry["name"])}</h2><p>{esc(result["task"])}</p><h3>Observed checks</h3><ul>{checks}</ul><h3>Limits</h3><ul>{limits}</ul><a href="/?tool={esc(entry["catalogIds"][0])}">View edition</a></article>')

manifest_path.write_text(json.dumps(manifest, indent=2) + '\n')
(ROOT / 'qa/skills/results.json').write_text(json.dumps(data, indent=2) + '\n')
(ROOT / 'editions/skill-editions.json').write_text(json.dumps([e for e in manifest['editions'] if e['kind'] == 'skills'], indent=2) + '\n')
(ROOT / 'dist/verification.json').write_text(json.dumps(data, indent=2) + '\n')
counts = Counter(r['status'] for r in data['cases'])
summary = ' · '.join(f'{counts[k]} {name}' for k,name in [('sample_passed','sample passes'),('partial','limited tests'),('blocked','blocked runtimes'),('pending','in progress')] if counts[k])
style = '''@font-face{font-family:Hanken;src:url(assets/hanken.woff2)}*{box-sizing:border-box}body{margin:0;color:#32164e;background:#f6f0fb;font:17px/1.6 Hanken,system-ui,sans-serif}header{background:#32164e;color:white;padding:36px max(24px,calc((100% - 1160px)/2))}header a{color:#fff064}header p{max-width:850px}h1{font-size:clamp(2rem,5vw,3.5rem);line-height:1.1;margin:24px 0}main{max-width:1208px;margin:auto;padding:28px 24px}a{color:#592da1}a:focus-visible{outline:3px solid #713ab0;outline-offset:4px}.summary{background:#fff064;border-radius:16px;padding:20px;margin-bottom:24px;font-weight:650}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}article{background:white;border:1px solid #dfd2eb;border-radius:20px;padding:26px;scroll-margin-top:20px}h2{line-height:1.2;margin:20px 0 12px;font-size:1.5rem}h3{font-size:1rem;margin-bottom:4px}.row{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;font-size:14px}.status{font-weight:750;border-radius:30px;background:#e7f4e8;padding:3px 12px}.partial{background:#fff0bb}.blocked{background:#f9dce5}.pending{background:#e8e1f5}ul{padding-left:20px}footer{padding:30px 24px;max-width:1208px;margin:auto}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;background:white}th,td{text-align:left;vertical-align:top;padding:15px;border-bottom:1px solid #e7ddeb}th{background:#eee4f8}code{overflow-wrap:anywhere}@media(max-width:700px){.grid{grid-template-columns:1fr}article{padding:20px}}'''
page = f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bitbobbin test results</title><style>{style}</style><header><a href="/">bitbobbin / tools</a><h1>What we tested.</h1><p>Real tasks, observed results and clear limits. Reviewed 22 December 2026.</p></header><main><div class="summary">{summary}</div><p>{html.escape(data['scope'])}</p><p>All 21 entry routers, 281 nested guides and 345 Python or Bash scripts passed their recorded structure or syntax checks. A syntax check does not execute a script. Native app builds and browser examples are identified below.</p><p><a href="build-status.html">See remaining tool builds</a> · <a href="verification.json">Structured test results</a></p><div class="grid">{''.join(cards)}</div></main><footer>Original authors and licences remain included. Tests were run on an Apple silicon Mac; individual reports identify other platform limits.</footer></html>'''
(ROOT / 'dist/verification.html').write_text(page)

builds = json.loads((ROOT / 'qa/tools/build-status.json').read_text())
rows = []
for row in builds['tools']:
    rows.append('<tr><td>' + html.escape(row['name']) + '</td><td>' + html.escape(row['licence']) + '</td><td>' + html.escape(row['status']) + '</td><td>' + html.escape(row['remaining']) + '</td></tr>')
page = f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bitbobbin build status</title><style>{style}</style><header><a href="/">bitbobbin / tools</a><h1>Built means working.</h1><p>The remaining collection contains 74 candidates whose source licences permit some form of redistribution. Eligibility alone is not a finished branded app.</p></header><main><div class="summary">1 new browser edition · 4 local engine prototypes · 69 not built</div><h2>Mac Studio</h2><p>The branded Mac development app combines Vector Studio, Motion Studio, Lottie Player, 3D Studio and Board. Native launch, tool switching, rendering, Board file import, SVG and PNG export have been checked. It has an ad hoc development signature. No valid Developer ID identity is available here, so no notarized public installer is released. Windows and Linux desktop packages are not built.</p><p>The four engine prototypes have local runtime tests for media download, silence cutting, background removal and transcription. They are source prototypes, not bundled installers. Separately installed engines and models retain their own licences.</p><p>Blender, Krita, Penpot, LocalSend and other large applications below still need actual branding implementation, dependency and asset review, builds and functional tests. Signing is not their only unfinished step.</p><p><a href="verification.html">Skills test results</a> · <a href="build-status.json">Structured build status</a></p><div class="table-wrap"><table><thead><tr><th>Tool</th><th>Source licence</th><th>Current state</th><th>Remaining work</th></tr></thead><tbody>{''.join(rows)}</tbody></table></div></main><footer>Restricted or unresolved licences are excluded from these 74 candidates. Every upstream notice and source obligation must remain with a distributed edition.</footer></html>'''
(ROOT / 'dist/build-status.html').write_text(page)
(ROOT / 'dist/build-status.json').write_text(json.dumps(builds, indent=2) + '\n')
print(json.dumps({'skill_statuses': dict(counts), 'build_candidates': len(builds['tools'])}))
