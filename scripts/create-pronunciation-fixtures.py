"""Synthetic positive/negative regression fixtures; never a human accuracy benchmark."""
from pathlib import Path
import json,numpy as np,soundfile as sf,onnxruntime as ort
from kokoro_onnx import Kokoro
root=Path(__file__).resolve().parent.parent;folder=root/'tmp/pronunciation-fixtures';folder.mkdir(exist_ok=True)
options=ort.SessionOptions();options.intra_op_num_threads=4
tts=Kokoro.from_session(ort.InferenceSession(str(root/'tmp/kokoro-model/kokoro-v1.0.onnx'),sess_options=options),str(root/'tmp/kokoro-model/voices-v1.0.bin'))
cases=[]
for id,text,voice in [('male-mother','mother','am_michael'),('bella-mother','mother','af_bella'),('nicole-mother','mother','af_nicole'),('adam-mother','mother','am_adam'),('hey-mother','hey mother','af_heart'),('twice-mother','mother mother','af_heart'),('mutter','mutter','af_heart'),('father','father','af_heart')]:
 a,sr=tts.create(text+'.',voice=voice,speed=.96,lang='en-us');a=np.asarray(a,dtype='float32');a=np.pad(a,(int(sr*.2),int(sr*.3)));sf.write(folder/(id+'.wav'),a,sr,subtype='PCM_16');cases.append({'id':id,'spoken':text,'voice':voice,'expected':'mother'})
a,sr=sf.read(root/'public/audio/mother.wav',dtype='float32')
for id,b in [('silence',np.zeros(sr*2)),('too-quiet',a*.001),('clipped',np.clip(a*80,-1,1)),('noise',np.random.default_rng(4).normal(0,.035,sr*2)),('fast-mother',np.interp(np.arange(round(len(a)/1.2))*1.2,np.arange(len(a)),a)),('repeated-long-mother',np.tile(a,8))]:
 sf.write(folder/(id+'.wav'),b,sr,subtype='PCM_16');cases.append({'id':id,'spoken':None,'voice':None,'expected':'mother'})
(folder/'manifest.json').write_text(json.dumps(cases,indent=2),encoding='utf-8');print('fixtures',len(cases),flush=True)
