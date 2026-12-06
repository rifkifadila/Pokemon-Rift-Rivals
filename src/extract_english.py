from pathlib import Path
import json,re
r=Path(__file__).parent
old=json.loads((r/'legacy-english.json').read_text())
values=set(old.values())|{'Good block.','Detail','Total','LEGENDARY'}
strings={'title':'Rift Rivals','title_multiline':'Rift<br>Rivals'}
def key(text):
 for k,v in strings.items():
  if v==text:return k
 k='ui_'+str(len(strings)).zfill(3);strings[k]=text;return k
for fn in ['game.js','arena.js','moves.js']:
 p=r/fn;s=p.read_text()
 # Single-quoted complete phrases, including quoted HTML fragments.
 def literal(m):
  raw=m.group(1);txt=raw.replace("\\'","'")
  if txt in values and txt.strip()==txt and txt not in ['Legendary','traded'] and not txt.startswith((',', '.','·')):
   return "tr('"+key(txt)+"')"
  # Quoted HTML with text is rendered through a whole fragment key.
  if txt.startswith('<') and re.search(r'>[A-Za-z][^<>]+<',txt) and not '${' in txt:
   return "tr('"+key(txt)+"')"
  return m.group(0)
 s=re.sub(r"'((?:\\.|[^'\\])*)'",literal,s)
 # Static text inside template markup; names, types and numerical values stay data-driven.
 def html(m):
  txt=m.group(1)
  if '${' in txt or not re.search('[A-Za-z]',txt) or txt.strip()!=txt or '`' in txt:return m.group(0)
  return '>${tr(\''+key(txt)+"\')}<"
 s=re.sub(r'>([^<>]+)<',html,s)
 p.write_text(s)
(r/'strings.json').write_text(json.dumps({'source':'en','targets':[],'strings':strings},ensure_ascii=False,indent=2)+'\n')
print('English UI phrases:',len(strings))
