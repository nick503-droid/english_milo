"""Generate a word in a natural carrier, crop only its dictionary-aligned audio,
and accept the result only when an independent decode of the crop matches the word.
No learner input or forced learner recognition is used.
"""
from pathlib import Path
import json,shutil,argparse
exec((Path(__file__).parent/'build-pronunciation-references.py').read_text(encoding='utf-8').split('references={};start=')[0])
cache=root/'tmp/sound-context-posteriors-q4';cache.mkdir(exist_ok=True)
from kokoro_onnx import Kokoro
parser=argparse.ArgumentParser();parser.add_argument('words',nargs='+');args=parser.parse_args()
tts=Kokoro.from_session(ort.InferenceSession(str(root/'tmp/kokoro-model/kokoro-v1.0.onnx'),sess_options=options),str(root/'tmp/kokoro-model/voices-v1.0.bin'))
pack=json.loads((root/'public/models/phoneme-references.json').read_text(encoding='utf-8'));report_path=root/'docs/sounds-0.8/context-word-clips.json';report=json.loads(report_path.read_text()) if report_path.exists() else json.loads((root/'public/audio/voice-manifest.json').read_text(encoding='utf-8')).get('contextWordClips',{})
for word in args.words:
 ref=pack['references'][key(word)];expected=[p['id'] for p in ref['phones']];old=load(root/'public/audio'/(ref['audio']+'.wav'));_,actual=predict(old);fit=max(0,1-distance(expected,actual)/max(1,len(expected)))
 if fit==1:print(word,'already-clear',flush=True);continue
 best=None
 for carrier in ['I say {word}.','The word is {word}.','{word} is my word.']:
  for voice in ['am_michael','af_sarah','af_bella','af_nicole','am_puck']:
   text=carrier.format(word=word);source,sr=tts.create(text,voice=voice,speed=.96,lang='en-us');source=np.asarray(source,dtype='float32');a=soxr.resample(source,sr,16000,quality='HQ').astype('float32');p,_=predict(a);_,offset=prepare(a)
   if carrier.startswith('{word}'):ids=expected+phones('is')+phones('my')+phones('word');start_index=0
   else:
    prefix=carrier.split('{word}')[0].strip();prefix_ids=[i for w in prefix.split() for i in phones(w)];ids=prefix_ids+expected;start_index=len(prefix_ids)
   spans=align(p,ids)[start_index:start_index+len(expected)];times=[t for span in spans for t in span]
   if not times:continue
   begin=max(0,min(times)*.02+offset-.035);end=min(len(source)/sr,(max(times)+1)*.02+offset+.065);clip=source[int(begin*sr):int(end*sr)].copy()
   if len(clip)<sr*.13:continue
   fade=min(int(sr*.005),len(clip)//4);clip[:fade]*=np.linspace(0,1,fade);clip[-fade:]*=np.linspace(1,0,fade)
   peak=float(abs(clip).max())
   if peak>.92:clip*=.92/peak
   clip=np.pad(clip,(int(sr*.15),int(sr*.15)));_,heard=predict(soxr.resample(clip,sr,16000,quality='HQ').astype('float32'));quality=max(0,1-distance(expected,heard)/max(1,len(expected)))
   if best is None or quality>best[0]:best=(quality,clip,sr,voice,text,begin,end)
   if quality==1:break
  if best and best[0]==1:break
 if best and best[0]==1:
  quality,clip,sr,voice,text,begin,end=best;path=root/'public/audio'/(ref['audio']+'.wav');backup=root/'tmp/sounds-word-audio-backup';backup.mkdir(exist_ok=True)
  if not (backup/path.name).exists():shutil.copy2(path,backup/path.name)
  sf.write(path,clip,sr,subtype='PCM_16');shutil.copy2(path,root/'tmp/natural-audio'/path.name);report[word]={'voice':voice,'sourceText':text,'start':round(begin,3),'end':round(end,3),'independentPhoneMatch':quality};print(word,voice,text,'accepted',flush=True)
 else:print(word,'not-promoted',best[0] if best else None,flush=True)
report_path.write_text(json.dumps(report,indent=2),encoding='utf-8')
for path in [root/'tmp/natural-audio/voice-manifest.json',root/'public/audio/voice-manifest.json']:
 data=json.loads(path.read_text(encoding='utf-8'));data['contextWordClips']=report;path.write_text(json.dumps(data,indent=2),encoding='utf-8')
