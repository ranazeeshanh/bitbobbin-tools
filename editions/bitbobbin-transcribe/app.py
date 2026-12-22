"""Bitbobbin Transcribe: local speech transcription with timestamps."""
import argparse,json
from pathlib import Path

def timestamp(seconds):
 ms=round(max(0,seconds)*1000);h,ms=divmod(ms,3600000);m,ms=divmod(ms,60000);s,ms=divmod(ms,1000);return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('output',type=Path,help='Output base path, without extension');p.add_argument('--model',choices=['tiny','base','small'],default='tiny');p.add_argument('--language',default=None);p.add_argument('--models',type=Path,default=Path.cwd()/'bitbobbin-models');a=p.parse_args()
 if not a.source.is_file():p.error('Source file does not exist.')
 outputs={ext:Path(str(a.output)+'.'+ext) for ext in ['json','txt','srt']}
 if any(f.exists() for f in outputs.values()):p.error('An output already exists. Choose a new base path.')
 import whisper
 model=whisper.load_model(a.model,device='cpu',download_root=str(a.models.resolve()));result=model.transcribe(str(a.source.resolve()),language=a.language,fp16=False,verbose=False)
 result={'application':'Bitbobbin Transcribe','model':a.model,'language':result['language'],'text':result['text'].strip(),'segments':result['segments']}
 text={'json':json.dumps(result,indent=2,ensure_ascii=False)+'\n','txt':result['text']+'\n','srt':'\n\n'.join(f"{i+1}\n{timestamp(s['start'])} --> {timestamp(s['end'])}\n{s['text'].strip()}" for i,s in enumerate(result['segments']))+'\n'}
 for ext,f in outputs.items():
  with f.open('x') as out:out.write(text[ext])
 print(json.dumps({'application':'Bitbobbin Transcribe','language':result['language'],'segments':len(result['segments']),'outputs':{k:str(v.resolve()) for k,v in outputs.items()}},indent=2))
if __name__=='__main__':main()
