"""Verify and optionally promote the complete neural audio library."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path
import numpy as np
import soundfile as sf

root=Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser()
parser.add_argument('--promote',action='store_true')
args=parser.parse_args()
manifest=json.loads((root/'tmp/audio-manifest.json').read_text(encoding='utf-8-sig'))
ids=sorted({item['id'] for item in manifest})
source=root/'tmp/natural-audio'
stats=[]
for id in ids:
    path=source/(id+'.wav')
    if not path.exists():raise ValueError('Missing: '+id)
    info=sf.info(str(path))
    samples,rate=sf.read(str(path),dtype='float32')
    peak=float(np.max(np.abs(samples)))
    rms=float(np.sqrt(np.mean(samples*samples)))
    if rate!=24000 or info.channels!=1 or info.subtype!='PCM_16':raise ValueError('Format: '+id)
    if not np.isfinite(samples).all() or not 0.2<info.duration<60 or not .005<peak<.95 or rms<.001:raise ValueError('Signal: '+id)
    stats.append({'id':id,'seconds':round(info.duration,3),'peak':round(peak,4),'rms':round(rms,4),'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
report={'count':len(ids),'sampleRate':24000,'durationSeconds':round(sum(s['seconds'] for s in stats),2),'totalBytes':sum((source/(id+'.wav')).stat().st_size for id in ids),'clips':stats}
(root/'docs/natural-audio-qa.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
if args.promote:
    backup=root/'tmp/audio-zira-backup'
    backup.mkdir(exist_ok=True)
    for id in ids:
        target=root/'public/audio'/(id+'.wav')
        if target.exists() and not (backup/target.name).exists():shutil.copy2(target,backup/target.name)
        shutil.copy2(source/(id+'.wav'),target)
    voice=json.loads((source/'voice-manifest.json').read_text(encoding='utf-8'))
    voice['count']=len(ids);voice['textCount']=len({entry['text'] for entry in manifest})
    (root/'public/audio/voice-manifest.json').write_text(json.dumps(voice,indent=2),encoding='utf-8')
    shutil.copy2(source/'this-is-my-friend-she-likes-music.wav',root/'docs/milo-voice-preview.wav')
print(json.dumps({k:v for k,v in report.items() if k!='clips'}),flush=True)
