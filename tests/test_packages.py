from pathlib import Path
import unittest,json,zipfile,hashlib,re,stat,os
ROOT=Path(__file__).resolve().parent.parent
class EditionPackages(unittest.TestCase):
 def test_downloads_are_complete_and_match_checksums(self):
  public=json.loads((ROOT/'dist/editions.json').read_text())['editions']
  self.assertEqual(len(public),29);self.assertEqual(len({e['id'] for e in public}),29)
  catalog={t['id'] for t in json.loads((ROOT/'dist/catalog.json').read_text())}
  for e in public:
   with self.subTest(edition=e['id']):
    p=ROOT/'dist'/e['download'];self.assertEqual(hashlib.sha256(p.read_bytes()).hexdigest(),e['sha256']);self.assertEqual(p.stat().st_size,e['bytes']);self.assertLess(e['bytes'],25*1024*1024)
    self.assertTrue(set(e['catalogIds'])<=catalog)
    with zipfile.ZipFile(p) as z:
     self.assertIsNone(z.testzip());names=z.namelist();prefix=e['id']+'/'
     for n in names:self.assertTrue(n.startswith(prefix));self.assertNotIn('..',Path(n).parts)
     for n in ['LICENSE','NOTICE','README.md']:self.assertIn(prefix+n,names)
     if e['kind']=='browser':
      for n in ['index.html','app.js','brand/Hanken-OFL.txt']:self.assertIn(prefix+n,names)
      self.assertTrue((ROOT/'dist'/e['open']/'index.html').exists())
      if e['upstream']=='Bitbobbin original':
       self.assertIn('Bitbobbin', z.read(prefix+'NOTICE').decode());self.assertIn(prefix+'src/model.ts',names)
      else:self.assertTrue(prefix+'vendor/LICENSE.txt' in names or prefix+'licenses/Excalidraw-MIT.txt' in names)
     if e['kind']=='skills':
      for n in ['SKILL.md','upstream.json','UPSTREAM-LICENSE.txt','VERIFICATION.md']:self.assertIn(prefix+n,names)
      self.assertIn(e['verificationStatus'],['sample_passed','partial','blocked'])
      self.assertIn('verification.html#'+e['id'],e['verificationReport'])
      router=z.read(prefix+'SKILL.md').decode();self.assertIn('name: '+e['id'],router)
      for link in re.findall(r'\]\((upstream/[^)]+)\)',router):self.assertIn(prefix+link,names)
      for info in z.infolist():
       if z.read(info)[:2]==b'#!':self.assertTrue((info.external_attr>>16)&stat.S_IXUSR,info.filename)
 def test_downloaded_sample_matches_release(self):
  p=Path(os.environ.get('BITBOBBIN_DOWNLOADED_SAMPLE','/nonexistent/bitbobbin-interface-design.zip'))
  if not p.exists():self.skipTest('Browser download is not present on this machine')
  # Compare unchanged upstream licence across package revisions.
  with zipfile.ZipFile(p) as z:
   for n in ['UPSTREAM-LICENSE.txt']:
    self.assertEqual(z.read('bitbobbin-interface-design/'+n),(ROOT/'editions/bitbobbin-interface-design'/n).read_bytes())
if __name__=='__main__':unittest.main()
