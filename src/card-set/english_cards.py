from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json
root=Path(__file__).resolve().parents[2];folder=Path(__file__).parent;out=folder/'cards-en';out.mkdir(exist_ok=True)
cards=json.loads((folder/'cards.json').read_text());font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
for i,c in enumerate(cards,1):
 original=c.get('originalCardPath',c['cardPath']);p=root/original;im=Image.open(p).convert('RGB');d=ImageDraw.Draw(im)
 d.rectangle((340,1018,690,1047),fill='#111624');d.text((680,1024),f"GENERATION {c['generation']}  /  {i:02d} / 40",font=font,fill='#aeb5c4',anchor='ra')
 target=out/p.name;im.save(target);c['originalCardPath']=original;c['cardPath']=str(target.relative_to(root))
(folder/'cards.json').write_text(json.dumps(cards,ensure_ascii=False,indent=2)+'\n');print('40 English card variants created; originals retained.')
