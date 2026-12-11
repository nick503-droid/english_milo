"""Build word-only paired stimuli: same speaker, speed and recording treatment.
No carrier phrase is present in the delivered clip. Choose build-time reference
voices by dictionary-phone fit; this is not a learner accuracy benchmark.
"""
from pathlib import Path
import json,shutil
exec((Path(__file__).parent/'build-pronunciation-references.py').read_text(encoding='utf-8').split('references={};start=')[0])
from kokoro_onnx import Kokoro
cache=root/'tmp/sound-contrast-posteriors-q4-word-v2';cache.mkdir(exist_ok=True)
tts=Kokoro.from_session(ort.InferenceSession(str(root/'tmp/kokoro-model/kokoro-v1.0.onnx'),sess_options=options),str(root/'tmp/kokoro-model/voices-v1.0.bin'))
pairs=json.loads((root/'tmp/sound-contrasts.json').read_text(encoding='utf-8'));report=[]
voice_cache=root/'tmp/sound-word-voice-cache';voice_cache.mkdir(exist_ok=True)
def recording(text,voice):
 path=voice_cache/(voice+'-'+hashlib.sha256(text.encode()).hexdigest()[:20]+'.wav')
 if path.exists():return sf.read(path,dtype='float32')
 audio,sr=tts.create(text+'.',voice=voice,speed=.96,lang='en-us');audio=np.asarray(audio,dtype='float32');peak=float(abs(audio).max())
 if peak>.92:audio*=.92/peak
 audio=np.pad(audio,(int(sr*.055),int(sr*.11)));sf.write(path,audio,sr,subtype='PCM_16')
 return sf.read(path,dtype='float32')
for pair in pairs:
 best=None
 for voice in ['af_heart','am_michael','af_bella','af_nicole']:
  clips=[];fits=[];decoded=[]
  for word in pair['words']:
   audio,sr=recording(word['text'],voice)
   _,actual=predict(soxr.resample(audio,sr,16000,quality='HQ').astype('float32'))
   entries=dictionary.get(word['text'].lower(),[]);variants=[[vocab[c] for phone in entry for c in arpa[re.sub('[0-9]','',phone)]] for entry in entries] or [phones(word['text'])]
   fit=max(max(0,1-distance(expected,actual)/max(1,len(expected))) for expected in variants);fits.append(fit);decoded.append(actual);clips.append((word,audio,sr))
  merit=(decoded[0]!=decoded[1],min(fits),sum(fits))
  if best is None or merit>best[0]:best=(merit,voice,clips,fits)
  if merit[0] and min(fits)==1:break
 _,voice,clips,fits=best
 for word,audio,sr in clips:
  path=root/'tmp/natural-audio'/(word['id']+'.wav');sf.write(path,audio,sr,subtype='PCM_16');shutil.copy2(path,root/'public/audio'/path.name)
 report.append({'id':pair['id'],'voice':voice,'words':[w['text'] for w in pair['words']],'dictionaryPhoneFit':fits,'differentDecodedSequences':best[0][0],'speed':.96,'carrier':None,'wordOnly':True})
 print(pair['id'],voice,fits,flush=True)
(root/'docs/sounds-0.8').mkdir(exist_ok=True)
(root/'docs/sounds-0.8/contrast-voices.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
for path in [root/'tmp/natural-audio/voice-manifest.json',root/'public/audio/voice-manifest.json']:
 data=json.loads(path.read_text(encoding='utf-8'));data['contrastVoices']={item['id']:item['voice'] for item in report};data['count']=len(list((root/'tmp/natural-audio').glob('*.wav')));path.write_text(json.dumps(data,indent=2),encoding='utf-8')
