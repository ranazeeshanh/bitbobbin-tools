"""Bitbobbin Media Fetch: download a media URL with explicit file protection."""
import argparse,json
from pathlib import Path
from urllib.parse import urlparse

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('url');p.add_argument('output',type=Path);p.add_argument('--max-mb',type=int,default=500);a=p.parse_args()
 u=urlparse(a.url)
 if u.scheme not in ('http','https') or not u.hostname or u.username or u.password:p.error('Use an HTTP or HTTPS URL without embedded credentials.')
 if a.output.exists():p.error('Output already exists. Choose a new file.')
 if not 1<=a.max_mb<=10000:p.error('--max-mb must be between 1 and 10000.')
 if not a.output.parent.exists():p.error('Output directory does not exist.')
 import yt_dlp
 options={'outtmpl':str(a.output.resolve()),'noplaylist':True,'overwrites':False,'max_filesize':a.max_mb*1024*1024,'restrictfilenames':True,'format':'best','quiet':True,'no_warnings':False,'no_color':True}
 with yt_dlp.YoutubeDL(options) as dl:
  result=dl.download([a.url])
 if result or not a.output.exists() or not a.output.stat().st_size:raise SystemExit('Download did not produce the requested file.')
 print(json.dumps({'application':'Bitbobbin Media Fetch','output':str(a.output.resolve()),'bytes':a.output.stat().st_size},indent=2))
if __name__=='__main__':main()
