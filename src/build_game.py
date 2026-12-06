from pathlib import Path
from PIL import Image
import io,base64,json,sys,re
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root/'card-examples'))
from icons import icon
cards=json.loads((root/'card-set/cards.json').read_text())
def data(im,fmt='WEBP',**kw):
 b=io.BytesIO();im.save(b,fmt,**kw);return 'data:image/'+fmt.lower()+';base64,'+base64.b64encode(b.getvalue()).decode()
palette=json.loads((root/'card-examples/palette.json').read_text())
icons={k:data(icon(k,36,col),'PNG') for section in palette.values() for k,col in section.items()}
for c in cards:
 p=root.parent/c['artPath'];im=Image.open(p).convert('RGB');im.thumbnail((384,384));c['image']=data(im,'AVIF',quality=35,speed=6)
vfx='data:image/avif;base64,'+base64.b64encode((root/'visual/impact-runtime.avif').read_bytes()).decode()
geometry=json.loads((root/'visual/impact-geometry.json').read_text())
geometry.update(frameWidth=128,frameHeight=128)

datajs='const AUDIO_MIX='+json.dumps(json.loads((root/'audio/mix.json').read_text()))+';const IMPACT_GEOMETRY='+json.dumps(geometry)+';const VFX_INLINE='+json.dumps(vfx)+';const CARDS='+json.dumps(cards,ensure_ascii=False)+';const PALETTE='+json.dumps(palette)+';const ICONS='+json.dumps(icons)+';'
p=root/'game.html';html=p.read_text();
if 'id="mable-first-screen"' not in html:html=html.replace('</head>','<script type="application/json" id="mable-first-screen">[]</script></head>')
html=re.sub(r'<style>.*?</style>','<style>'+ (root/'game.css').read_text()+(root/'arena.css').read_text()+(root/'daylight.css').read_text()+(root/'tournament.css').read_text()+(root/'card-focus.css').read_text()+(root/'battle-clarity.css').read_text()+(root/'presentation.css').read_text()+(root/'card-back.css').read_text()+(root/'portrait-framing.css').read_text()+(root/'mobile-layout.css').read_text()+(root/'hero-cards.css').read_text()+':root{--scene-image:url(data:image/webp;base64,'+base64.b64encode((root/'visual/daylight.webp').read_bytes()).decode()+')} </style>',html,flags=re.S)
body='<main data-game-root><div id="world"><button id="sound" type="button" class="sound-toggle" data-action="sound" data-i18n-aria="audio_mute" aria-label="Mute audio"></button><header class="hud" data-i18n="title">Rift Rivals</header><button id="arena-pause" type="button" data-action="pause" data-i18n-aria="pause" aria-label="Pause" hidden>Ⅱ</button><div id="stagebar" hidden></div><section id="content" class="content" data-screen="title"><div class="loader" data-i18n="loading">Opening the book of legends…</div></section><aside id="save-footer" role="status" hidden></aside><div id="motionplane" aria-hidden="true"></div><canvas id="fxcanvas" aria-hidden="true"></canvas></div></main>'
body=body.replace('<div id="world">','<div id="world"><div class="arena-sky-crest" aria-hidden="true">'+(root/'arena-crest.svg').read_text()+'</div>')
legacy='const LEGACY_ENGLISH='+json.dumps(json.loads((root/'legacy-english.json').read_text()),ensure_ascii=False)+';'
scripts='\n'.join([datajs,legacy,(root/'localization.js').read_text(),(root/'host-geometry.js').read_text(),(root/'trainer.js').read_text(),(root/'audio-helper.js').read_text(),(root/'cries.js').read_text(),(root/'narration.js').read_text(),(root/'moves.js').read_text(),(root/'arena.js').read_text(),(root/'defense-timing.js').read_text(),(root/'battle-effects.js').read_text(),(root/'element-casts.js').read_text(),(root/'cinema.js').read_text(),(root/'duel-cinematography.js').read_text(),(root/'counter-scene.js').read_text(),(root/'tournament-ui.js').read_text(),(root/'card-focus.js').read_text(),(root/'presentation.js').read_text(),(root/'type-guide.js').read_text(),(root/'hero-cards.js').read_text(), 'function cardBackMarkup(){return '+json.dumps((root/'card-back.svg').read_text().replace('<svg ','<svg class="pokemon-back-art" aria-hidden="true" ',1))+'}',(root/'game.js').read_text()])
# Package display-sized copies of the original VFX, retaining every timed frame.
registry=json.loads((root.parent/'assets/manifest.json').read_text())
atlas_meta={}
atlas_tail=[]
def mobile_art(match):
 key=match.group(1)
 entry=registry[key]
 image=Image.open(root.parent/entry['path']).convert('RGBA')
 meta=entry['metadata']
 if 'frames' not in meta:
  image.thumbnail((160,160),Image.Resampling.LANCZOS)
  return json.dumps(data(image,'WEBP',quality=78))
 side=min(128,meta['frameWidth'])
 height=round(side*meta['frameHeight']/meta['frameWidth'])
 image=image.resize((side*meta['columns'],height*meta['rows']),Image.Resampling.LANCZOS)
 if key in ('arena_unique_steel_burst','arena_unique_rock_burst'):
  image.putdata([(r,g,b,0 if g>r+10 and g>b+10 else a) for r,g,b,a in image.getdata()])
 geom={k:meta[k] for k in ('columns','rows','frames','durationMs','frameDurationsMs','blendMode','pivot')}
 geom.update(frameWidth=side,frameHeight=height)
 atlas_meta[key]=geom
 atlas_tail.append('<script type="application/octet-stream" id="fx-'+key+'">'+data(image,'AVIF',quality=39,speed=7)+'</script>')
 return "document.getElementById('fx-"+key+"').textContent"
scripts=re.sub(r"url:'game-asset://([a-z0-9_]+)'",lambda m:'get url(){return '+mobile_art(m)+'}',scripts)
scripts=re.sub(r"'game-asset://([a-z0-9_]+)'",mobile_art,scripts)
scripts='const BATTLE_ATLASES='+json.dumps(atlas_meta,separators=(',',':'))+';'+scripts
# Stream the original verified recordings after the playable script; resolve them on demand.
audio_keys=set()
def embed_audio(match):
 key=match.group(1)
 audio_keys.add(key)
 return 'local-audio:'+key
scripts=re.sub(r'game-audio://([A-Za-z0-9_-]+)',embed_audio,scripts)
audio_tail=[]
for key in sorted(audio_keys):
 payload=base64.b64encode((root.parent/registry[key]['path']).read_bytes()).decode()
 audio_tail.append('\n<script type="application/octet-stream" id="mable-deferred-'+key+'">data:audio/mpeg;base64,'+payload+'</script>')
audio_tail.append("<script>window.dispatchEvent(new Event('arena-audio-ready'))</script>")
# Only tool-generated cry recordings; preserve their exact verified bytes.
cry_replacements=json.loads((root/'audio/cries/replacements.json').read_text())
cry_data={'clips':{key:'data:audio/mpeg;base64,'+base64.b64encode((root.parent/'assets'/(key+'.m2a')).read_bytes()).decode() for key in sorted(set(cry_replacements.values()))},'mapping':cry_replacements}
cry_tail='<script type="application/octet-stream" id="mable-deferred-pokemon-cries">'+json.dumps(cry_data,separators=(',',':'))+'</script>'
# Two display-sized keyframes per featured move, stored beyond the playable script.
film_tail=[]
for path in sorted((root/'signature-art').glob('*.avif')):
 film_tail.append('<script type="application/octet-stream" id="shot-'+path.stem+'">data:image/avif;base64,'+base64.b64encode(path.read_bytes()).decode()+'</script>')
for path in sorted((root/'duel-art').glob('*.webp')):
 film_tail.append('<script type="application/octet-stream" id="'+path.stem+'">data:image/webp;base64,'+base64.b64encode(path.read_bytes()).decode()+'</script>')
html=re.sub(r'<body>.*</body>',lambda m:'<body>'+body+'<script>'+scripts+'</script>'+''.join(audio_tail)+cry_tail+''.join(atlas_tail)+''.join(film_tail)+'</body>',html,flags=re.S);p.write_text(html)
print('Built',len(cards),'cards;',len(html.encode()),'HTML bytes')
