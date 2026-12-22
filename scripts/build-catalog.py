from pathlib import Path
import json,csv,re,io
root=Path(__file__).resolve().parent.parent
rows=[]
category=''
for line in (root/'catalog.txt').read_text().splitlines():
 if not line.strip():continue
 if line.startswith('@'):category=line[1:];continue
 name,description,url,licence=line.split('|')
 slug=re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-')
 rows.append(dict(id=slug,name=name,description=description,category=category,url=url or None,licence=licence,tested=False,featured=False,notes='',checked='2026-12-22'))
proof={
 'Document Sorter':'Sample tested: eight automated checks cover classification, ambiguous fields, packaged source parity and CSV. Browser review, overrides, CSV and JSON downloads, reset and mobile layout checked. English text only; no OCR or accounting verification.',
 'Unslop Anything':'Sample tested: detected five planted source issues. The corrected control had zero findings. This does not establish runtime usability or accessibility.',
 'Agentation':'Sample tested: select, create, copy, edit, retain after refresh and clear annotations. The production build excluded the toolbar. Internal use and commercial redistribution have different terms.',
 'FFmpeg':'Sample tested: encode, resize, metadata, full decoding and overwrite protection. Compression results vary with the footage.',
 'Remotion':'Sample tested: browser export of a 10 second, 720 by 1280, 30 fps MP4. All 300 frames rendered, the file decoded and three scenes were inspected. The separate command line route remains blocked in the test environment.'}
for row in rows:
 if row['name'] in proof:row.update(tested=True,notes=proof[row['name']])
 if row['name'] in ['Document Sorter','Unslop Anything','Agentation','Remotion','FFmpeg','Penpot','Whisper','LocalSend','Mimik']:row['featured']=True
 if not row['notes']:
  row['notes']='Not functionally tested by Bitbobbin. Check the project documentation, system requirements and current licence before use.' if row['url'] else 'The exact source has not been confirmed. No download link is offered for this entry yet.'
 if row['licence']=='Unconfirmed':row['notes']+=' Source or licence details are still under review.'
assert len({r['id'] for r in rows})==len(rows)
assert sum(x['tested'] for x in rows)==5
assert all(not x['url'] or x['url'].startswith('https://') for x in rows)
assert not any('airgorah' in x['name'].lower() for x in rows)
(root/'dist/catalog.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
with (root/'dist/Bitbobbin_Tools.csv').open('w',newline='',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=['name','description','category','url','licence','tested','notes']);w.writeheader();w.writerows({k:r[k] for k in w.fieldnames} for r in rows)
print(json.dumps({'entries':len(rows),'categories':len(set(r['category'] for r in rows)),'linked':sum(bool(r['url']) for r in rows),'tested':sum(r['tested'] for r in rows)}))
