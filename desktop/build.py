"""Build an Apple silicon development app. Public distribution requires notarization."""
from pathlib import Path
import plistlib, shutil, subprocess, json, os, tempfile
root = Path(__file__).resolve().parent.parent
build = Path(tempfile.mkdtemp(prefix='bitbobbin-studio-build-'))
app = build / 'Bitbobbin Studio.app'
contents = app / 'Contents'
(contents / 'MacOS').mkdir(parents=True, exist_ok=True)
resources = contents / 'Resources'
resources.mkdir(exist_ok=True)
tools = ['vector-studio','motion-studio','lottie-player','3d-studio','board']
for tool in tools:
    source = root / ('editions/bitbobbin-' + tool)
    dest = resources / 'tools' / source.name
    shutil.copytree(source, dest, copy_function=shutil.copyfile, ignore=shutil.ignore_patterns('node_modules','.git','__pycache__'))
plist = {'CFBundleName':'Bitbobbin Studio','CFBundleDisplayName':'Bitbobbin Studio','CFBundleIdentifier':'com.bitbobbin.studio','CFBundleVersion':'1','CFBundleShortVersionString':'0.1.0','CFBundleExecutable':'BitbobbinStudio','CFBundlePackageType':'APPL','LSMinimumSystemVersion':'13.0','NSHighResolutionCapable':True,'NSHumanReadableCopyright':'Copyright 2026 Bitbobbin. Third party credits included.'}
with (contents/'Info.plist').open('wb') as f: plistlib.dump(plist,f)
subprocess.run(['xcrun','swiftc','-O','-module-cache-path','/tmp/bitbobbin-swift-cache','-target','arm64-apple-macos13.0',str(root/'desktop/Studio.swift'),'-o',str(contents/'MacOS/BitbobbinStudio')],check=True)
# Strip Finder metadata only from generated bundle files, never quarantine or security attributes.
for attribute in ['com.apple.FinderInfo', 'com.apple.ResourceFork']:
    subprocess.run(['xattr','-rd',attribute,str(app)], capture_output=True)
subprocess.run(['codesign','--force','--deep','--sign','-',str(app)],check=True)
subprocess.run(['codesign','--verify','--deep','--strict',str(app)],check=True)
print(json.dumps({'app':str(app),'architecture':'arm64','signing':'development ad hoc only','notarized':False}))
