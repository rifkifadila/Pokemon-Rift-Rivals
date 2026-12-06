import json,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
out=Path('src/card-set');items=json.loads((out/'media-evidence.json').read_text())
batch=int(sys.argv[1]);items=items[batch*8:(batch+1)*8]
page=Image.new('RGB',(1600,880),'#101624');d=ImageDraw.Draw(page)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
for i,item in enumerate(items):
 art=Image.open(item['previewPath']).convert('RGB').resize((390,390))
 x=(i%4)*400;y=(i//4)*440
 page.paste(art,(x,y));d.text((x+10,y+398),item['id'].replace('deck40_','').upper(),font=f,fill='white')
page.save(out/f'art-inspection-{batch+1}.png')
