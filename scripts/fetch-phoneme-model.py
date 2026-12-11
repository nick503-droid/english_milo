"""Fetch pinned Apache-2.0 phoneme-recognition weights. No remote code execution."""
from pathlib import Path
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
import hashlib,json
root=Path(__file__).resolve().parent.parent
target=root/'tmp/phoneme-model';target.mkdir(exist_ok=True)
repo='onnx-community/wav2vec2-lv-60-espeak-cv-ft-ONNX'
revision='c69750f5043e5e1f8a71ab95dd3b98338c280c92'
metadata=json.load(urlopen('https://huggingface.co/api/models/'+repo+'?blobs=true'))
files=['onnx/model_q4.onnx','onnx/model_quantized.onnx','vocab.json','config.json','preprocessor_config.json','README.md']
def fetch(name):
 info=next(f for f in metadata['siblings'] if f['rfilename']==name)
 path=target/Path(name).name
 if not path.exists() or path.stat().st_size!=info['size']:
  with urlopen(f'https://huggingface.co/{repo}/resolve/{revision}/{name}') as response,path.open('wb') as output:
   while chunk:=response.read(1024*1024):output.write(chunk)
 digest=hashlib.sha256(path.read_bytes()).hexdigest()
 if info.get('lfs',{}).get('sha256'):assert digest==info['lfs']['sha256'],name
 print(json.dumps({'file':name,'bytes':path.stat().st_size,'sha256':digest}),flush=True)
 return{'file':name,'bytes':path.stat().st_size,'sha256':digest}
with ThreadPoolExecutor(max_workers=3) as pool:report=list(pool.map(fetch,files))
(target/'provenance.json').write_text(json.dumps({'repo':repo,'revision':revision,'license':'Apache-2.0','files':report},indent=2),encoding='utf-8')
