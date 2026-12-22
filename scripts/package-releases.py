"""Build reproducible, self-contained edition ZIPs and the static catalogue."""
from pathlib import Path
import zipfile, hashlib, json, shutil, stat
root=Path(__file__).resolve().parent.parent
dist=root/'dist'; release=dist/'downloads'; release.mkdir(exist_ok=True)
manifest=json.loads((root/'editions/manifest.json').read_text())
def include(p):
 return p.is_file() and not p.is_symlink() and not any(x in {'.git','.openai','node_modules','__pycache__','.DS_Store'} for x in p.parts) and p.suffix not in {'.pyc','.zip'} and (p.suffix != '.gz' or p.name.endswith('.traineddata.gz'))
def archive(path,files):
 with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for source,name in files:
   info=zipfile.ZipInfo(name,(2026,12,22,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
   mode=0o755 if source.stat().st_mode & stat.S_IXUSR or (source.suffix=='.mjs' and source.parent.name=='bin') else 0o644
   info.external_attr=(stat.S_IFREG|mode)<<16;z.writestr(info,source.read_bytes())
 if path.stat().st_size>=25*1024*1024:raise ValueError('Static file exceeds 25 MiB: '+str(path))
 return {'file':path.name,'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
archives=[]; public=[]
for e in manifest['editions']:
 folder=root/'editions'/e['folder']; files=[(p,e['folder']+'/'+p.relative_to(folder).as_posix()) for p in sorted(folder.rglob('*')) if include(p)]
 if not files:raise ValueError('Edition source missing: '+e['id'])
 a=archive(release/e['archive'],files);archives.append(a);row={k:v for k,v in e.items() if k!='folder'}
 row.update({'download':'downloads/'+a['file'],'bytes':a['bytes'],'sha256':a['sha256'],'source':'https://github.com/ranazeeshanh/bitbobbin-tools/tree/main/editions/'+e['folder']})
 if e['kind']=='browser':
  dest=dist/'editions'/e['folder']
  if dest.exists():shutil.rmtree(dest) # Generated browser output, rebuilt from the edition source.
  shutil.copytree(folder,dest,ignore=shutil.ignore_patterns('node_modules','__pycache__'))
  row['open']='editions/'+e['folder']+'/'
 public.append(row)
(dist/'editions.json').write_text(json.dumps({'version':manifest['version'],'released':manifest['released'],'editions':public},indent=2)+'\n')
# The directory source is separate from complete, individually downloadable editions.
files=[]
for p in sorted(root.rglob('*')):
 if not include(p) or p.is_relative_to(root/'desktop/build'):continue
 rel=p.relative_to(root);s=rel.as_posix()
 if s in {'dist/downloads/releases.json','dist/downloads/SHA256SUMS.txt'} or s.startswith(('editions/','dist/editions/')):continue
 files.append((p,'bitbobbin-tools/'+s))
a=archive(dist/'Bitbobbin_Tools_Source.zip',files);archives.append(a)
(release/'releases.json').write_text(json.dumps({'version':manifest['version'],'released':manifest['released'],'archives':archives},indent=2)+'\n')
(release/'SHA256SUMS.txt').write_text('\n'.join(a['sha256']+'  '+a['file'] for a in archives)+'\n')
print(json.dumps({'editions':len(public),'total_download_bytes':sum(a['bytes'] for a in archives),'largest_archives':sorted(archives,key=lambda a:-a['bytes'])[:4]},indent=2))
