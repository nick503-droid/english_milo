"""Build bundled English audio with Kokoro. The inference model is build-only.

python scripts/generate-natural-audio.py --limit 5
python scripts/generate-natural-audio.py
Writes to tmp/natural-audio; promote after the complete manifest passes QA.
"""
import argparse
import hashlib
import json
import time
from pathlib import Path

import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro

root=Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser()
parser.add_argument('--limit',type=int,default=0)
parser.add_argument('--only-new',action='store_true')
args=parser.parse_args()
manifest=json.loads((root/'tmp/audio-manifest.json').read_text(encoding='utf-8-sig'))
destination=root/'tmp/natural-audio'
destination.mkdir(exist_ok=True)
options=ort.SessionOptions()
options.intra_op_num_threads=4
options.inter_op_num_threads=1
options.execution_mode=ort.ExecutionMode.ORT_SEQUENTIAL
session=ort.InferenceSession(str(root/'tmp/kokoro-model/kokoro-v1.0.onnx'),sess_options=options,providers=['CPUExecutionProvider'])
tts=Kokoro.from_session(session,str(root/'tmp/kokoro-model/voices-v1.0.bin'))
started=time.monotonic()
entries=manifest[:args.limit] if args.limit else manifest
homographs={
    'read':('ɹˈɛd','ɹˈiːd'),
    'tear':('t\u02c8\u026a\u0279','t\u02c8\u025b\u0279'),
    'wind':('w\u02c8\u026and','w\u02c8a\u026and'),
    'Yesterday, I read a book.':('\u0279\u02c8i\u02d0d','\u0279\u02c8\u025bd'),
    'I have read this book.':('\u0279\u02c8i\u02d0d','\u0279\u02c8\u025bd'),
    'Yesterday, I wound the clock.':('w\u02c8u\u02d0nd','w\u02c8a\u028and'),
    'I have wound the clock.':('w\u02c8u\u02d0nd','w\u02c8a\u028and'),
    'Please tear the paper.':('t\u02c8\u026a\u0279','t\u02c8\u025b\u0279'),
}
for index,entry in enumerate(entries,1):
    output=destination/(entry['id']+'.wav')
    if output.exists() and (args.only_new or entry['text'] not in homographs):
        if index%50==0:print(f'{index}/{len(entries)} cached',flush=True)
        continue
    text=entry['text'].strip()
    spoken=text if text[-1] in '.!?' else text+'.'
    speed=1.05 if entry['id']=='sister' else 0.96
    if entry['id']=='sister':spoken='Sister.'
    if text in homographs:
        source,target=homographs[text]
        phonemes=tts.tokenizer.phonemize(spoken,'en-us').replace(source,target)
        samples,rate=tts.create(phonemes,voice='af_heart',speed=speed,lang='en-us',is_phonemes=True)
    else:samples,rate=tts.create(spoken,voice='af_heart',speed=speed,lang='en-us')
    samples=np.asarray(samples,dtype=np.float32)
    if not len(samples) or not np.isfinite(samples).all():raise ValueError(f'Invalid audio: {entry["id"]}')
    peak=float(np.max(np.abs(samples)))
    if peak<0.005:raise ValueError(f'Silent audio: {entry["id"]}')
    if peak>0.92:samples*=0.92/peak
    samples=np.pad(samples,(int(rate*0.055),int(rate*0.11)))
    sf.write(str(output),samples,rate,subtype='PCM_16')
    if index%20==0 or index==len(entries):
        print(f'{index}/{len(entries)} | {time.monotonic()-started:.1f}s | {entry["id"]}',flush=True)
report={'engine':'Kokoro-82M v1.0 (ONNX fp32)','voice':'af_heart','language':'en-us','speed':0.96,'sampleRate':24000,'format':'WAV PCM16 mono','count':len({e['id'] for e in entries}),'textCount':len({e['text'] for e in entries}),'secondsToGenerate':round(time.monotonic()-started,1),'modelSha256':hashlib.sha256((root/'tmp/kokoro-model/kokoro-v1.0.onnx').read_bytes()).hexdigest(),'voicesSha256':hashlib.sha256((root/'tmp/kokoro-model/voices-v1.0.bin').read_bytes()).hexdigest()}
report['speedOverrides']={'sister':1.05}
report['homographContexts']=list(homographs)
previous=destination/'voice-manifest.json'
if previous.exists():
    old=json.loads(previous.read_text(encoding='utf-8'))
    if 'isolatedWordVoiceOverrides' in old:report['isolatedWordVoiceOverrides']=old['isolatedWordVoiceOverrides']
    if 'contrastVoices' in old:report['contrastVoices']=old['contrastVoices']
    if 'contextWordClips' in old:report['contextWordClips']=old['contextWordClips']
(destination/'voice-manifest.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report),flush=True)
