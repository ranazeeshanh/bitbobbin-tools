from pathlib import Path
import zipfile, hashlib, json
root=Path(__file__).resolve().parent.parent
dist=root/'dist'
release=dist/'downloads';release.mkdir(exist_ok=True)
def archive(path,files):
 with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for source,name in files:
   info=zipfile.ZipInfo(name,(2026,12,22,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=(0o755 if source.suffix=='.mjs' and source.parent.name=='bin' else 0o644)<<16
   z.writestr(info,source.read_bytes())
 return {'file':path.name,'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
fork=root/'editions/bitbobbin-ui-review'
a=archive(release/'Bitbobbin_UI_Review_0.1.0_Source.zip',[(p,'bitbobbin-ui-review/'+p.relative_to(fork).as_posix()) for p in sorted(fork.rglob('*')) if p.is_file()])
files=[]
for p in sorted(root.rglob('*')):
 if not p.is_file():continue
 rel=p.relative_to(root)
 if rel.as_posix()=='dist/downloads/releases.json':continue
 if any(x in {'.git','.openai','node_modules','__pycache__'} for x in rel.parts) or p.suffix in {'.zip','.gz','.pyc'}:continue
 files.append((p,'bitbobbin-tools/'+rel.as_posix()))
b=archive(dist/'Bitbobbin_Tools_Source.zip',files)
(dist/'downloads/releases.json').write_text(json.dumps({'released':'2026-12-22','archives':[a,b]},indent=2)+'\n')
print(json.dumps([a,b],indent=2))
