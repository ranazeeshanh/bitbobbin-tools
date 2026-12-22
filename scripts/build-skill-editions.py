"""Package verified, pinned skill sources as Bitbobbin project bundles. No upstream scripts run."""
from pathlib import Path
import json,shutil,re,hashlib
ROOT=Path(__file__).resolve().parent.parent
import argparse
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--sources',type=Path,required=True,help='Directory containing verified pinned source snapshots and manifest.json');SOURCES=parser.parse_args().sources
manifest=json.loads((SOURCES/'manifest.json').read_text())
catalog={t['id']:t for t in json.loads((ROOT/'dist/catalog.json').read_text())}
entries=[]
for item in manifest['entries']:
    if item['status']!='retrieved' or item['licence'] not in ['MIT','Apache-2.0']:continue
    source=(SOURCES/item['id']).resolve();up=(source/'upstream').resolve();slug='bitbobbin-'+item['id'];dest=ROOT/'editions'/slug;dest.mkdir(parents=True,exist_ok=True)
    copied=set()
    def copy(path):
        path=Path(path)
        if not path.exists():return
        if path.is_dir():
            for p in path.rglob('*'):
                if p.is_file():copy(p)
            return
        rel=path.relative_to(up)
        if any(p in ['.git','node_modules','__pycache__'] for p in rel.parts) or path.suffix=='.pyc':return
        target=dest/'upstream'/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(path,target)
        if path.read_bytes()[:2]==b'#!':target.chmod(target.stat().st_mode|0o111)
        copied.add(rel.as_posix())
    for rel in item['bundle_prefixes']+item['root_notices']:copy(up/rel)
    # Preserve Markdown dependencies that are local files in the pinned source.
    for attempt in range(4):
        before=len(copied)
        for rel in list(copied):
            if not rel.endswith('.md'):continue
            original=up/rel;text=original.read_text(errors='replace')
            refs=re.findall(r'\]\(([^\s)#]+)',text)+re.findall(r'`((?:\.\.?/)?(?:references|scripts|assets|docs|templates|rules|tools)/[^`\s]+)`',text)
            for ref in refs:
                ref=ref.split('#')[0]
                if '://' in ref or ref.startswith(('#','mailto:','/')):continue
                for path in [(original.parent/ref).resolve(),(up/ref).resolve()]:
                    try:path.relative_to(up.resolve())
                    except ValueError:continue
                    if path.exists():copy(path);break
        if len(copied)==before:break
    shutil.copy2(source/'UPSTREAM-LICENSE.txt',dest/'UPSTREAM-LICENSE.txt')
    paths=sorted(p for p in copied if Path(p).name=='SKILL.md')
    if not paths:raise ValueError('No bundled skills for '+item['id'])
    title='Bitbobbin '+catalog[item['id']]['name'].replace('Anthropic ','').replace('Corey Haines ','')
    title=title.replace('skill-creator','Skill Creator')
    description='Use '+title+' to route requests to its bundled '+catalog[item['id']]['name']+' guides. '+catalog[item['id']]['description']
    index='\n'.join('* ['+str(Path(p).parent.name)+'](upstream/'+p+')' for p in paths)
    body='---\nname: '+slug+'\ndescription: '+json.dumps(description)+'\n---\n\n# '+title+'\n\nRead the guide below that matches the user\'s current task. Resolve its relative paths from that guide\'s original directory. Load only relevant references.\n\n'+index+'\n\n## Bitbobbin workflow\n\nConfirm the requested output and use the project\'s existing conventions. Keep the user\'s source files intact and write generated output to a new path. Check the actual result before reporting completion. Follow the host assistant\'s rules and the user\'s scope. These files do not authorize publishing, sending messages, purchasing services, changing permissions or installing dependencies without the user\'s task authorization.\n\nUse Bitbobbin purple and yellow only when the user requests Bitbobbin branding. Preserve client branding for client work. Original examples, authors and licence notices remain in upstream/.\n\nExternal tools, models, accounts and libraries described by a guide have their own requirements and licences. This bundle contains guidance and source resources, not those installed runtimes. Do not present an unrun command or an untested dependency as verified.\n'
    (dest/'SKILL.md').write_text(body)
    shutil.copy2(ROOT/'LICENSE',dest/'LICENSE')
    note=item.get('packaging_note','')
    (dest/'NOTICE').write_text(f'{title} 0.1.0\nBitbobbin adds the routing skill, project workflow and packaging.\nOriginal source: https://github.com/{item["source_repo"]}\nPinned commit: {item["commit"]}\nUpstream licence: {item["licence"]}\nOriginal files in upstream/ are preserved. See UPSTREAM-LICENSE.txt and nested notices.\nNo upstream endorsement is claimed.\n'+note+'\n')
    source_data={k:item[k] for k in ['source_repo','commit','licence','licence_url','archive_url','licence_text_sha256']};source_data.update({'catalog_id':item['id'],'skill_paths':paths,'files':len(copied),'scope':'Licensed skill source with a Bitbobbin router. No external runtimes bundled.','changes':'Added Bitbobbin routing and project workflow. Upstream source retained unchanged.'})
    (dest/'upstream.json').write_text(json.dumps(source_data,indent=2)+'\n')
    (dest/'README.md').write_text(f'# {title}\n\nA downloadable Bitbobbin project skill bundle based on `{item["source_repo"]}` at `{item["commit"]}`.\n\n## Use\n\nUnzip the archive. Place this entire `{slug}` folder inside your coding agent\'s project skill directory, or ask your agent to read its `SKILL.md`. The Bitbobbin entry skill routes to the original guides and keeps their relative resources intact. Check your agent\'s installation instructions; downloading this ZIP does not install a personal skill.\n\n## Included\n\n{len(paths)} original skill guides, their selected resources, a Bitbobbin router and workflow, pinned source information, and original licence files. The upstream files are unchanged.\n\n## Verification\n\nSource revision, archive structure, entry points and licence inclusion are checked. The upstream scripts and every external runtime have not been executed. Review a guide\'s requirements before using it.\n\n{note}\n\n## Licence\n\nBitbobbin additions: MIT. Upstream: {item["licence"]}, with nested licences preserved. Keep `NOTICE`, `UPSTREAM-LICENSE.txt` and all scoped notices in redistributed copies. Third party dependencies and paid services have separate terms.\n')
    adapters=json.loads((ROOT/'editions/skill-adapters.json').read_text())
    if item['id'] in adapters:
        adapter=adapters[item['id']]
        section='\n## Bitbobbin path adapter\n\nApply these installation adaptations before following the original guide. They override its installation discovery examples without changing preserved upstream files.\n\n'+adapter['instructions']+'\n\nRun or read paths.py to locate the correct directory. It only prints paths.\n'
        for name in ['SKILL.md','README.md']:
            p=dest/name;p.write_text(p.read_text()+section)
        (dest/'paths.py').write_text('from pathlib import Path\nimport json\nroot = Path(__file__).resolve().parent\nprint(json.dumps({'+repr(adapter['variable'])+': str(root / '+repr(adapter['root'])+')}, indent=2))\n')
    if (dest/'VERIFICATION.md').exists():
        verification='\n## Bitbobbin verification\n\nRead [VERIFICATION.md](VERIFICATION.md) for tested tasks and limits. '
        if (dest/'COMPATIBILITY.md').exists():verification+='Apply [COMPATIBILITY.md](COMPATIBILITY.md) when relevant. '
        verification+='Static validation and alternative renders do not prove the original runtime passed.\n'
        for name in ['SKILL.md','README.md']:
            p=dest/name;p.write_text(p.read_text()+verification)
    entries.append({'id':slug,'name':title,'catalogIds':[item['id']],'version':'0.1.0','kind':'skills','licence':item['licence'],'description':'A Bitbobbin project skill bundle with '+str(len(paths))+' original guides, a routing skill and preserved source credits.','requirements':'A compatible coding agent. External runtimes are separate.','verification':'Package structure, pinned source and licences checked. Runtime workflows are not all executed.','upstream':item['source_repo'],'sourceCommit':item['commit'],'licenceUrl':item['licence_url'],'guideCount':len(paths),'folder':slug,'archive':slug+'-0.1.0.zip'})
results_path=ROOT/'qa/skills/results.json'
if results_path.exists():
    results={r['id']:r for r in json.loads(results_path.read_text())['cases']}
    labels={'sample_passed':'Sample passed','partial':'Limited test','blocked':'Runtime blocked','pending':'In progress'}
    for entry in entries:
        result=results.get(entry['id'])
        if result and (ROOT/'editions'/entry['folder']/'VERIFICATION.md').exists():
            entry.update({'version':'0.1.1','archive':entry['id']+'-0.1.1.zip','verificationStatus':result['status'],'verificationReport':'verification.html#'+entry['id'],'verification':labels[result['status']]+'. '+result['task']+'. See the report for checks and limits.'})
            notice=ROOT/'editions'/entry['folder']/'NOTICE'
            notice.write_text(notice.read_text().replace(' 0.1.0\n',' 0.1.1\n'))
(ROOT/'editions/skill-editions.json').write_text(json.dumps(entries,indent=2)+'\n')
print(json.dumps({'packages':len(entries),'guides':sum(e['guideCount'] for e in entries),'source_bytes':sum(p.stat().st_size for e in entries for p in (ROOT/'editions'/e['folder']).rglob('*') if p.is_file())},indent=2))
