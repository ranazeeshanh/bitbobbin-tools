"""Inspect every shipped skill guide. This does not substitute for task execution."""
from pathlib import Path
import json,re,ast,subprocess,sys
import yaml
root=Path(__file__).resolve().parent.parent
validator=Path(sys.argv[1]);python=sys.executable
results=[]
for e in json.loads((root/'editions/manifest.json').read_text())['editions']:
 if e['kind']!='skills':continue
 folder=root/'editions'/e['folder'];p=subprocess.run([python,str(validator),str(folder)],text=True,capture_output=True)
 guides=[];syntax=[]
 for f in sorted((folder/'upstream').rglob('SKILL.md')):
  text=f.read_text();fm=re.match(r'^---\n(.*?)\n---',text,re.S);errors=[]
  try:metadata=yaml.safe_load(fm.group(1)) if fm else {};assert isinstance(metadata,dict) and metadata.get('name') and metadata.get('description')
  except Exception as err:errors.append('Invalid or missing YAML name/description: '+str(err));metadata={}
  refs=[]
  for ref in re.findall(r'\]\(([^\s)#]+)',text):
   if '://' in ref or ref.startswith(('#','mailto:','/')) or any(x in ref for x in ['<','>','{','}']):continue
   target=(f.parent/ref).resolve();refs.append({'reference':ref,'exists':target.exists()})
  guides.append({'path':f.relative_to(root).as_posix(),'name':metadata.get('name'),'structureErrors':errors,'references':refs,'executionStatus':'not_run'})
 for f in sorted((folder/'upstream').rglob('*')):
  if not f.is_file():continue
  if f.suffix=='.py':
   try:ast.parse(f.read_bytes(),filename=str(f));syntax.append({'path':f.relative_to(root).as_posix(),'check':'python_ast','passed':True})
   except Exception as err:syntax.append({'path':f.relative_to(root).as_posix(),'check':'python_ast','passed':False,'error':str(err)})
  elif f.suffix=='.sh':
   p2=subprocess.run(['bash','-n',str(f)],capture_output=True,text=True)
   syntax.append({'path':f.relative_to(root).as_posix(),'check':'bash_syntax','passed':p2.returncode==0,'error':p2.stderr[:400] if p2.returncode else None})
 results.append({'editionId':e['id'],'entryValidation':{'passed':p.returncode==0,'output':p.stdout+p.stderr},'guides':guides,'scriptSyntax':syntax})
out=root/'qa/skills/structure.json';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps({'scope':'Static structure and syntax only. Actual task results are recorded separately.','bundles':results},indent=2)+'\n')
print(json.dumps({'bundles':len(results),'entryPass':sum(x['entryValidation']['passed'] for x in results),'guides':sum(len(x['guides']) for x in results),'guideFormatErrors':sum(bool(g['structureErrors']) for x in results for g in x['guides']),'scripts':sum(len(x['scriptSyntax']) for x in results),'scriptSyntaxFailures':sum(not s['passed'] for x in results for s in x['scriptSyntax'])},indent=2))
