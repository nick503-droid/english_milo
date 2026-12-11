"""Copy and inspect the built APK, retaining earlier release versions."""
from pathlib import Path
import hashlib,json,re,shutil,subprocess,zipfile

root=Path(__file__).resolve().parent.parent
version=json.loads((root/'package.json').read_text(encoding='utf-8'))['version']
source=root/'android/app/build/outputs/apk/debug/app-debug.apk'
sdk=Path('C:/Users/Nick/AppData/Local/Android/Sdk')
aapt=sorted((sdk/'build-tools').glob('*/aapt.exe'))[-1]
badging=subprocess.run([str(aapt),'dump','badging',str(source)],check=True,capture_output=True,text=True).stdout
package=re.search(r"package: name='([^']+)' versionCode='([^']+)' versionName='([^']+)'",badging)
assert package and package[1]=='com.lumofamily.milo' and package[3]==version,badging[:500]
assert "application-label:'Milo English Club'" in badging

with zipfile.ZipFile(source) as pack:
 files=set(pack.namelist())
 manifest=json.loads((root/'tmp/audio-manifest.json').read_text(encoding='utf-8-sig'))
 assert all('assets/public/audio/'+entry['id']+'.wav' in files for entry in manifest)
 targets=json.loads(pack.read('assets/public/models/phoneme-references.json'))['references']
 assert all('assets/public/audio/'+ref['audio']+'.wav' in files for ref in targets.values())
 digest=hashlib.sha256()
 with pack.open('assets/public/models/phoneme-en.bin') as model:
  for block in iter(lambda:model.read(1024*1024),b''):digest.update(block)
 model_hash=digest.hexdigest()
 assert model_hash=='6dd0a1f960458a63d954f52d1cfac759f6aa4b10518a02c42e89afc6a5f81122'
 audio_count=sum(name.startswith('assets/public/audio/') and name.endswith('.wav') for name in files)
 assert not any('vosk' in name.lower() for name in files)

target=root/f'releases/Milo-English-Club-{version}.apk'
shutil.copy2(source,target)
digest=hashlib.sha256()
with target.open('rb') as apk:
 for block in iter(lambda:apk.read(1024*1024),b''):digest.update(block)
sha=digest.hexdigest()
report={'version':version,'versionCode':int(package[2]),'applicationId':package[1],'label':'Milo English Club','bytes':target.stat().st_size,'sha256':sha,'build':'debug','bundledAudioFiles':audio_count,'referenceTargets':len(targets),'soundWorkshops':25,'wordExamples':450,'phraseExamples':300,'readingLines':375,'wordOnlyContrastClips':200,'roundQuestions':12,'answerOptions':4,'modelIncluded':True,'modelSha256':model_hash,'humanPronunciationAccuracyValidated':False}
target.with_suffix('.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
target.with_suffix('.apk.sha256').write_text(sha+'  '+target.name+'\n',encoding='utf-8')
(root/'docs/sounds-0.9/apk-content-qa.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report),flush=True)
