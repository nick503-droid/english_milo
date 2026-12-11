"""Replace only audited isolated references when another bundled voice matches dictionary phones better."""
from pathlib import Path
import json,shutil,argparse
exec((Path(__file__).parent/'build-pronunciation-references.py').read_text(encoding='utf-8').split('references={};start=')[0])
from kokoro_onnx import Kokoro
tts=Kokoro.from_session(ort.InferenceSession(str(root/'tmp/kokoro-model/kokoro-v1.0.onnx'),sess_options=options),str(root/'tmp/kokoro-model/voices-v1.0.bin'))
audit=json.loads((root/'tmp/phoneme-reference-audit.json').read_text(encoding='utf-8'))['mismatches']
parser=argparse.ArgumentParser();parser.add_argument('--word');parser.add_argument('--targets-file');args=parser.parse_args()
allowed=set(json.loads(Path(args.targets_file).read_text(encoding='utf-8'))) if args.targets_file else None
fixed_phonemes={'read':'ɹˈiːd','tear':'tˈɛɹ','wind':'wˈaɪnd'}
lookup={t['text']:t for t in targets};report=root/'docs/pronunciation-voice-overrides.json';overrides=json.loads(report.read_text(encoding='utf-8')) if report.exists() else {};backup=root/'tmp/short-word-audio-0.5';backup.mkdir(exist_ok=True)
for item in audit:
 text=item['text']
 if allowed is not None and text not in allowed:continue
 if args.word and text!=args.word:continue
 if ' ' in text or item['confidence']>=.8:continue
 target=lookup[text];expected=phones(text);best=item['confidence'];chosen=None
 for voice in ['am_michael','af_bella','af_nicole','af_sarah','am_puck']:
  cached=root/'tmp/sound-word-voice-cache'/(voice+'-'+hashlib.sha256(text.encode()).hexdigest()[:20]+'.wav')
  if text not in fixed_phonemes and cached.exists():a,sr=sf.read(cached,dtype='float32')
  else:
   a,sr=tts.create((fixed_phonemes.get(text) or text)+'.',voice=voice,speed=.96,lang='en-us',is_phonemes=text in fixed_phonemes);a=np.asarray(a,dtype='float32');peak=float(abs(a).max())
   if peak>.92:a*=.92/peak
   a=np.pad(a,(int(sr*.055),int(sr*.11)))
  a16=soxr.resample(a,sr,16000,quality='HQ').astype('float32');_,actual=predict(a16)
  fit=max(0,1-distance(expected,actual)/max(1,len(expected)))
  if fit>best+.05:best=fit;chosen=(a,sr,voice)
  if best==1:break
 if chosen and best>=.9:
  a,sr,voice=chosen;path=root/'public/audio'/(target['audio']+'.wav')
  if not (backup/path.name).exists():shutil.copy2(path,backup/path.name)
  sf.write(path,a,sr,subtype='PCM_16');shutil.copy2(path,root/'tmp/natural-audio'/path.name)
  overrides[text]={'voice':voice,'previousFit':item['confidence'],'dictionaryPhoneFit':best};print(text,voice,best,flush=True)
(root/'docs/pronunciation-voice-overrides.json').write_text(json.dumps(overrides,indent=2),encoding='utf-8')
for path in [root/'public/audio/voice-manifest.json',root/'tmp/natural-audio/voice-manifest.json']:
 data=json.loads(path.read_text(encoding='utf-8'));data['isolatedWordVoiceOverrides']={text:item['voice'] for text,item in overrides.items()};path.write_text(json.dumps(data,indent=2),encoding='utf-8')
print('refined',len(overrides),flush=True)
