"""Read-only loudness analysis; source recordings remain byte-for-byte unchanged."""
from pathlib import Path
import json, subprocess, re, math, concurrent.futures
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root.parent/'assets/manifest.json').read_text())
lines=json.loads((root/'audio/trainer-lines.json').read_text())
ids=[x['id'] for x in lines]+['arena_en_'+k for k in ['deal','trade','offer','draft','toss','begin','attack','defend','block','ko','hit','pierce','round','winner','p1','p2']]+['rift_match_mvp_intro','legend_arena_music','legend_card_hit','legend_victory','arena_card_place']
ids+=re.findall(r'game-audio://(trainer[01]_[a-z0-9_]+)',(root/'trainer.js').read_text())
ids=list(dict.fromkeys(ids))
jobs=[]
for key in ids:
 v=manifest.get(key,{})
 if v.get('status')!='ready':continue
 role='music' if key=='legend_arena_music' else 'speech' if key.startswith(('trainer','arena_en','rift_match_mvp')) else 'effect'
 jobs.append((key,Path(v['path']),role))
cry_replacements=json.loads((root/'audio/cries/replacements.json').read_text())
for key in sorted(set(cry_replacements.values())):jobs.append((key,Path(manifest[key]['path']),'cry'))
oldpath=root/'audio/mix.json';old=json.loads(oldpath.read_text()) if oldpath.exists() else {}
def measure(job):
 key,p,role=job
 if key in old:
  v=old[key];i=v['lufs'];peak=v['truePeak'];target={'speech':-24,'cry':-24,'effect':-28,'music':-33}[role]
  gain=max(-36,min(12,target-i,-5-peak)) if i is not None and peak is not None else -12
  return key,dict(v,gainDb=round(gain,3),gain=round(10**(gain/20),6),outputLufs=round(i+gain,2) if i is not None else None,outputPeak=round(peak+gain,2) if peak is not None else None)
 out=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(p),'-af','loudnorm=I=-21:TP=-5:LRA=7:print_format=json','-f','null','-'],capture_output=True,text=True,check=True).stderr
 data=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',out,re.S)[-1]);i=float(data['input_i']);peak=float(data['input_tp'])
 target={'speech':-24,'cry':-24,'effect':-28,'music':-33}[role]
 # True-peak headroom takes priority over boosts, which are capped at 12 dB.
 gain=min(12,target-i,-5-peak) if math.isfinite(i) and math.isfinite(peak) else -12
 gain=max(-36,gain)
 return key,{'role':role,'lufs':i if math.isfinite(i) else None,'truePeak':peak if math.isfinite(peak) else None,'gainDb':round(gain,3),'gain':round(10**(gain/20),6),'outputLufs':round(i+gain,2) if math.isfinite(i) else None,'outputPeak':round(peak+gain,2) if math.isfinite(peak) else None}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:results=dict(pool.map(measure,jobs))
for number,key in cry_replacements.items():results['cry_'+number]=results[key]
oldpath.write_text(json.dumps(results,indent=2));print(json.dumps({'measured':len(results),'trainer':sum(k.startswith('trainer') for k in results),'roles':{r:{'minLUFS':min(v['outputLufs'] for v in results.values() if v['role']==r and v['outputLufs'] is not None),'maxLUFS':max(v['outputLufs'] for v in results.values() if v['role']==r and v['outputLufs'] is not None)} for r in ['speech','cry','effect','music']}}))
