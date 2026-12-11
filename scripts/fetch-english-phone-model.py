from pathlib import Path
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
import hashlib,json
root=Path(__file__).resolve().parent.parent;target=root/'tmp/english-phone-model';target.mkdir(exist_ok=True)
repo='speech31/wav2vec2-large-english-TIMIT-phoneme_v3';revision='863ed9daecf6934033db56ad4b678cbc0844c15f'
meta=json.load(urlopen('https://huggingface.co/api/models/'+repo+'/revision/'+revision+'?blobs=true'))
files=['pytorch_model.bin','vocab.json','config.json','preprocessor_config.json','tokenizer_config.json','special_tokens_map.json','README.md']
def fetch(name):
 item=next(f for f in meta['siblings'] if f['rfilename']==name);path=target/name
 if not path.exists() or path.stat().st_size!=item['size']:
  with urlopen(f'https://huggingface.co/{repo}/resolve/{revision}/{name}') as response,path.open('wb') as output:
   while chunk:=response.read(1024*1024):output.write(chunk)
 digest=hashlib.sha256(path.read_bytes()).hexdigest()
 if item.get('lfs',{}).get('sha256'):assert digest==item['lfs']['sha256']
 print(name,path.stat().st_size,flush=True);return{'file':name,'sha256':digest,'bytes':path.stat().st_size}
with ThreadPoolExecutor(max_workers=3) as pool:report=list(pool.map(fetch,files))
(target/'provenance.json').write_text(json.dumps({'repo':repo,'revision':revision,'license':'Apache-2.0','files':report},indent=2))
