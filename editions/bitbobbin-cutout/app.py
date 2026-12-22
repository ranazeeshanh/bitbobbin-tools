"""Bitbobbin Cutout: remove an image background locally with rembg."""
import argparse,io,json,os
from pathlib import Path

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('output',type=Path);p.add_argument('--models',type=Path,default=Path.cwd()/'bitbobbin-models');a=p.parse_args()
 if not a.source.is_file():p.error('Source file does not exist.')
 if a.source.stat().st_size>50*1024*1024:p.error('Source must be under 50 MB.')
 if a.output.exists():p.error('Output already exists. Choose a new file.')
 if a.output.suffix.lower()!='.png':p.error('Choose a .png output.')
 os.environ['U2NET_HOME']=str(a.models.resolve());a.models.mkdir(parents=True,exist_ok=True)
 from PIL import Image
 import onnxruntime as ort
 ort.disable_telemetry_events()
 from rembg import new_session,remove
 with Image.open(a.source) as src:
  if src.width*src.height>20000000:p.error('Image must be under 20 megapixels.')
  result=remove(src.convert('RGB'),session=new_session('u2netp',providers=['CPUExecutionProvider']))
  buffer=io.BytesIO();result.save(buffer,format='PNG')
 with a.output.open('xb') as f:f.write(buffer.getvalue())
 with Image.open(a.output) as check:check.load();report={'application':'Bitbobbin Cutout','output':str(a.output.resolve()),'size':check.size,'mode':check.mode,'alpha_range':check.getchannel('A').getextrema()}
 print(json.dumps(report,indent=2))
if __name__=='__main__':main()
