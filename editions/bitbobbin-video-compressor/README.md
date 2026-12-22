# Bitbobbin Video Compressor

A small local command line tool for creating web ready MP4 files with FFmpeg. It preserves the source, refuses to replace existing output, checks the result with ffprobe and decodes the complete output before reporting success.

Requires Python 3.9+ and a separately installed FFmpeg with ffprobe, libx264 and AAC support. No FFmpeg binary is included.

```sh
python3 compress.py input.mov output.mp4 --width 720 --crf 26 --report report.json
python3 compress.py --version
```

The report records dimensions, duration, codec and file sizes. A smaller width or higher CRF can reduce quality. File size reduction depends on the input; it is not guaranteed.

This release processes the first video track and optional first audio track. It does not preserve subtitles, attachments, chapters or every extra stream. Review the resulting file before using it.

Bitbobbin's helper code is MIT licensed. FFmpeg is a separate dependency with its own LGPL/GPL and codec terms: https://ffmpeg.org/legal.html. This is a Bitbobbin workflow for FFmpeg, not a rebranded FFmpeg binary. Do not remove FFmpeg's credits or licences from your installation.
