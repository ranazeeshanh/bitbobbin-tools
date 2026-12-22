#!/usr/bin/env python3
"""Bitbobbin Video Compressor. Original helper code released under MIT."""
import argparse, json, shutil, subprocess, sys
from pathlib import Path

def main(argv=None):
    p=argparse.ArgumentParser(description='Bitbobbin Video Compressor 0.1.0. Create a smaller MP4 while preserving the original.')
    p.add_argument('source',type=Path);p.add_argument('output',type=Path)
    p.add_argument('--width',type=int,default=720);p.add_argument('--crf',type=int,default=26)
    p.add_argument('--report',type=Path,help='Save a JSON report to a new file')
    p.add_argument('--version',action='version',version='Bitbobbin Video Compressor 0.1.0')
    a=p.parse_args(argv)
    if not a.source.is_file():p.error('Source file does not exist')
    if a.output.exists():p.error('Output already exists. Choose a new filename.')
    if a.output.suffix.lower()!='.mp4':p.error('Output must end in .mp4')
    if a.report and (a.report.exists() or a.report.resolve()==a.output.resolve()):p.error('Report must have a separate new filename')
    if a.width<2 or a.width>7680 or a.width%2 or not 0<=a.crf<=51:p.error('Width must be an even number from 2 to 7680; CRF must be 0 to 51')
    ffmpeg,ffprobe=shutil.which('ffmpeg'),shutil.which('ffprobe')
    if not ffmpeg or not ffprobe:p.error('Install FFmpeg and ffprobe before using this helper')
    a.output.parent.mkdir(parents=True,exist_ok=True)
    command=[ffmpeg,'-hide_banner','-loglevel','error','-nostdin','-i',str(a.source.resolve()),'-map','0:v:0','-map','0:a:0?','-vf','scale=min(%d\\,iw):-2'%a.width,'-c:v','libx264','-crf',str(a.crf),'-preset','medium','-c:a','aac','-b:a','128k','-movflags','+faststart','-n',str(a.output.resolve())]
    try:
        subprocess.run(command,check=True)
        probe=json.loads(subprocess.check_output([ffprobe,'-v','error','-show_streams','-show_format','-of','json',str(a.output.resolve())]))
        subprocess.run([ffmpeg,'-v','error','-nostdin','-i',str(a.output.resolve()),'-f','null','-'],check=True)
        video=next(s for s in probe['streams'] if s['codec_type']=='video')
        report={'tool':'Bitbobbin Video Compressor','version':'0.1.0','source_bytes':a.source.stat().st_size,'output_bytes':a.output.stat().st_size,'width':video['width'],'height':video['height'],'duration_seconds':float(probe['format']['duration']),'codec':video['codec_name'],'decode_check':'passed'}
        if a.report:
            a.report.parent.mkdir(parents=True,exist_ok=True)
            with a.report.open('x') as f:json.dump(report,f,indent=2);f.write('\n')
        print(json.dumps(report,indent=2));return 0
    except (subprocess.CalledProcessError,OSError,ValueError,KeyError,StopIteration) as e:
        print('Bitbobbin: conversion or verification failed: '+str(e),file=sys.stderr);return 1
if __name__=='__main__':sys.exit(main())
