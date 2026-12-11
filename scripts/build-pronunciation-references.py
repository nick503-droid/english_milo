"""Build dictionary-derived English phone targets and align reference playback spans.
The learner audio is never used to invent the expected phones. Audits flag reference mismatches.
"""
from pathlib import Path
import json,time,re,cmudict,hashlib
import numpy as np,soundfile as sf,onnxruntime as ort,soxr
from kokoro_onnx.tokenizer import Tokenizer
from phoneme_display import decorate
root=Path(__file__).resolve().parent.parent
vocab=json.loads((root/'tmp/english-phone-model/vocab.json').read_text(encoding='utf-8'));labels={v:k for k,v in vocab.items()};blank=43
symbols=sorted((k for k in vocab if len(k)==1 and k not in "'|"),key=len,reverse=True)
tokenizer=Tokenizer();options=ort.SessionOptions();options.intra_op_num_threads=4;options.inter_op_num_threads=1
dictionary=cmudict.dict()
arpa={'AA':'ɑ','AE':'æ','AH':'ə','AO':'ɔ','AW':'aʊ','AY':'aɪ','B':'b','CH':'ʧ','D':'d','DH':'ð','EH':'ɛ','ER':'ər','EY':'eɪ','F':'f','G':'g','HH':'h','IH':'ɪ','IY':'i','JH':'ʤ','K':'k','L':'l','M':'m','N':'n','NG':'ŋ','OW':'oʊ','OY':'ɔɪ','P':'p','R':'r','S':'s','SH':'ʃ','T':'t','TH':'θ','UH':'ʊ','UW':'u','V':'v','W':'w','Y':'j','Z':'z','ZH':'ʒ'}
session=ort.InferenceSession(str(root/'tmp/english-phone-model/model_q4.onnx'),sess_options=options,providers=['CPUExecutionProvider'])
targets=json.loads((root/'tmp/pronunciation-targets.json').read_text())
cache=root/'tmp/pronunciation-posteriors-timit-q4-6dd0a1f-prep2';cache.mkdir(exist_ok=True)
def key(text):return re.sub(r'\s+',' ',re.sub(r'[^a-z0-9 ]',' ',text.lower().replace("'",'').replace('’',''))).strip()
def phones(text):
 entry=dictionary.get(text.lower().replace('’',"'"))
 if text.lower()=='read':entry=[['R','IY1','D']]
 if text.lower()=='wind':entry=[['W','AY1','N','D']]
 if text.lower()=='tear':entry=[['T','EH1','R']]
 if entry:return [vocab[c] for phone in entry[0] for c in arpa[re.sub('[0-9]','',phone)]]
 value=tokenizer.phonemize(text,'en-us')
 if text.lower()=='tear':value='tɛr'
 if text.lower()=='wind':value='waɪnd'
 for source,target in [('ɚ','ər'),('ɜ','ər'),('ɹ','r'),('ɡ','g'),('ʌ','ə'),('ɐ','ə'),('ᵻ','ɪ'),('ɾ','t'),('ɫ','l'),('tʃ','ʧ'),('dʒ','ʤ')]:value=value.replace(source,target)
 return [vocab[c] for c in value if c in symbols]
def load(path):
 a,sr=sf.read(path,dtype='float32')
 if a.ndim>1:a=a[:,0]
 a=soxr.resample(a,sr,16000,quality='HQ').astype('float32')
 return a
def prepare(a):
 peak=float(abs(a).max());threshold=max(.003,min(.018,peak*.035));active=[start for start in range(0,len(a),320) if np.sqrt(np.mean(a[start:start+320]**2))>=threshold]
 offset=max(0,active[0]-2400) if active else 0;end=min(len(a),active[-1]+320+2400) if active else len(a);crop=a[offset:end]
 return (crop-crop.mean())/np.sqrt(crop.var()+1e-7),offset/16000
def predict(a):
 path=cache/(hashlib.sha256(a.tobytes()).hexdigest()+'.npz')
 if path.exists():
  with np.load(path,allow_pickle=False) as saved:return saved['p'],saved['actual'].tolist()
 normalized,_=prepare(a);logits=session.run(None,{'input_values':normalized[None]})[0][0]
 p=np.exp(logits-logits.max(axis=1)[:,None]);p/=p.sum(axis=1)[:,None];best=p.argmax(axis=1);actual=[];previous=-1
 for id in best:
  if id!=previous and id not in [27,42,43,29]:actual.append(int(id))
  previous=id
 np.savez_compressed(path,p=p,actual=np.asarray(actual,dtype='int32'))
 return p,actual
def distance(expected,actual):
 previous=list(range(len(actual)+1))
 for a in expected:
  current=[previous[0]+1]
  for j,b in enumerate(actual):current.append(min(previous[j]+(a!=b),previous[j+1]+1,current[-1]+1))
  previous=current
 return previous[-1]
def align(p,ids):
 states=len(ids)*2+1;frames=len(p);emissions=np.log(np.maximum(1e-12,p[:,[blank if s%2==0 else ids[(s-1)//2] for s in range(states)]]))
 trace=np.zeros((frames,states),dtype='uint8');previous=np.full(states,-np.inf);previous[:2]=emissions[0,:2]
 for t in range(1,frames):
  same=previous;step=np.concatenate(([-np.inf],previous[:-1]));skip=np.concatenate(([-np.inf,-np.inf],previous[:-2]))
  for s in range(states):
   if s<2 or s%2==0 or ids[(s-1)//2]==ids[(s-3)//2]:skip[s]=-np.inf
  choices=np.stack([same,step,skip]);trace[t]=choices.argmax(axis=0);previous=choices.max(axis=0)+emissions[t]
 state=states-1 if previous[-1]>previous[-2] else states-2;spans=[[] for _ in ids]
 for t in range(frames-1,-1,-1):
  if state%2:spans[(state-1)//2].append(t)
  state-=int(trace[t,state])
 return [list(reversed(span)) for span in spans]
references={};start=time.time();audit=[]
for index,target in enumerate(targets,1):
 words=re.findall(r"[A-Za-z0-9]+(?:['’][A-Za-z]+)?",target['text']);expected=[];owners=[]
 for i,word in enumerate(words):
  sequence=phones(word);expected.extend(sequence);owners.extend([i]*len(sequence))
 a=load(root/'public/audio'/(target['audio']+'.wav'));p,actual=predict(a);valid_variants=[]
 if len(words)==1 and words[0].lower() not in ['wind','tear']:
  entries=dictionary.get(words[0].lower(),[])
  valid_variants=[[vocab[c] for phone in entry for c in arpa[re.sub('[0-9]','',phone)]] for entry in entries]
  if valid_variants:expected=min(valid_variants,key=lambda sequence:distance(sequence,actual));owners=[0]*len(expected)
 spans=align(p,expected);_,offset=prepare(a)
 output=[]
 for phone,owner,span in zip(expected,owners,spans):
  output.append({'id':phone,'symbol':labels[phone],'word':owner,'start':round((span[0] if span else 0)*.02+offset,3),'end':round((span[-1]+1 if span else 1)*.02+offset,3),'confidence':round(float(np.mean(p[span,phone])) if span else 0,4)})
 for i,phone in enumerate(output):
  if phone['symbol']=='t' and i>0 and i+1<len(output) and output[i-1]['symbol'] in 'aeiouɑɔæəɛɪʊ' and output[i+1]['symbol'] in 'aeiouɑɔæəɛɪʊ':phone['variants']=['d','ɾ']
 for variant in valid_variants:
  if len(variant)!=len(expected):continue
  differences=[i for i,(a,b) in enumerate(zip(expected,variant)) if a!=b]
  if len(differences)==1:
   i=differences[0];output[i]['variants']=list(set(output[i].get('variants',[])+[labels[variant[i]]]))
 confidence=max(0,1-distance(expected,actual)/max(1,len(expected)))
 references[key(target['text'])]={'text':target['text'],'audio':target['audio'],'words':words,'phones':output,'duration':round(len(a)/16000,3),'confidence':round(confidence,4)}
 if confidence<.8:audit.append({'text':target['text'],'confidence':round(confidence,3),'expected':''.join(labels[i] for i in expected),'heard':''.join(labels[i] for i in actual)})
 if index%50==0:print(f'{index}/{len(targets)} | {time.time()-start:.1f}s',flush=True)
decorate(references)
out={'version':'milo-english-timit-q4-v1','sampleRate':16000,'strideSeconds':.02,'blankId':blank,'labels':labels,'references':references}
(root/'public/models/phoneme-references.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
(root/'tmp/phoneme-reference-audit.json').write_text(json.dumps({'count':len(references),'mismatches':audit,'seconds':round(time.time()-start,1)},indent=2),encoding='utf-8')
print(json.dumps({'count':len(references),'mismatches':len(audit),'seconds':round(time.time()-start,1)}),flush=True)
