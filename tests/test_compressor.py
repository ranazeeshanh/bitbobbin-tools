import unittest,tempfile,subprocess,json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
TOOL=ROOT/'editions/bitbobbin-video-compressor/compress.py'
class Compressor(unittest.TestCase):
 def test_transcode_decode_report_and_preserve(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=Path(tmp);src=p/'source.mp4';out=p/'output.mp4';report=p/'report.json'
   subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','testsrc2=size=640x360:rate=15','-t','1','-c:v','libx264',str(src)],check=True)
   original=src.read_bytes()
   r=subprocess.run(['python3',str(TOOL),str(src),str(out),'--width','320','--report',str(report)],capture_output=True,text=True);self.assertEqual(r.returncode,0,r.stderr)
   data=json.loads(report.read_text());self.assertEqual((data['width'],data['height']),(320,180));self.assertEqual(data['decode_check'],'passed');self.assertEqual(src.read_bytes(),original)
   output=out.read_bytes();r=subprocess.run(['python3',str(TOOL),str(src),str(out)],capture_output=True);self.assertNotEqual(r.returncode,0);self.assertEqual(out.read_bytes(),output)
   r=subprocess.run(['python3',str(TOOL),str(src),str(p/'bad.mp4'),'--width','321'],capture_output=True);self.assertNotEqual(r.returncode,0);self.assertFalse((p/'bad.mp4').exists())
if __name__=='__main__':unittest.main()
