"""Bitbobbin Silence Cutter: remove quiet sections and verify the finished video."""
import argparse,json,shutil,subprocess
from pathlib import Path

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('output',type=Path);p.add_argument('--threshold',type=float,default=0.04);p.add_argument('--margin',type=float,default=0.2);a=p.parse_args()
 if not a.source.is_file():p.error('Source file does not exist.')
 if a.output.exists():p.error('Output already exists. Choose a new file.')
 if a.output.suffix.lower()!='.mp4':p.error('Choose an .mp4 output.')
 if not 0<a.threshold<1 or not 0<=a.margin<=10:p.error('Threshold must be between 0 and 1; margin between 0 and 10 seconds.')
 if not a.output.parent.exists():p.error('Output directory does not exist.')
 exe=shutil.which('auto-editor');probe=shutil.which('ffprobe');ffmpeg=shutil.which('ffmpeg')
 if not all([exe,probe,ffmpeg]):p.error('Install auto-editor, FFmpeg and ffprobe first.')
 subprocess.run([exe,str(a.source.resolve()),'--edit','audio:threshold='+str(a.threshold),'--margin',str(a.margin)+'s','--no-open','--output',str(a.output.resolve())],check=True)
 data=json.loads(subprocess.check_output([probe,'-v','error','-show_format','-show_streams','-of','json',str(a.output)]))
 subprocess.run([ffmpeg,'-v','error','-i',str(a.output),'-f','null','-'],check=True)
 print(json.dumps({'application':'Bitbobbin Silence Cutter','output':str(a.output.resolve()),'duration':float(data['format']['duration']),'bytes':a.output.stat().st_size,'decode_check':'passed'},indent=2))
if __name__=='__main__':main()
