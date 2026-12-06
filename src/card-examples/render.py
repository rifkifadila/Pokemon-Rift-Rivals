"""Render editable card frames and data independently from generated art."""
from pathlib import Path
import csv,json
from icons import paste_icon,icon,NAMES
from PIL import Image,ImageDraw,ImageFont,ImageOps
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
SERIF='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
def font(n,bold=False,serif=False):return ImageFont.truetype(SERIF if serif else BOLD if bold else FONT,n)
PALETTE=json.loads((OUT/'palette.json').read_text())
def render(row,art,accent):
 im=Image.new('RGB',(720,1080),'#0b101c');d=ImageDraw.Draw(im)
 gold='#d9bc78';white='#f4f0e7';muted='#aeb5c4'
 d.rounded_rectangle((8,8,711,1071),radius=30,fill='#111624',outline=gold,width=3)
 d.rounded_rectangle((19,19,700,1060),radius=23,outline='#53472e',width=1)
 if row['Legendary']=='True':
  paste_icon(im,'Legendary',(40,30),23,gold)
  d.text((70,34),'LEGENDARY',font=font(15,True),fill=gold)
 d.text((679,34),'#'+row['#'].zfill(4),font=font(17,True),fill=muted,anchor='ra')
 title=row.get('displayName',row['Name']).upper()
 title_size=43
 while d.textlength(title,font=font(title_size,serif=True))>640:
  title_size-=1
 d.text((38,62),title,font=font(title_size,serif=True),fill=white)
 if row.get('formLabel'):
  d.text((40,111),row['formLabel'].upper(),font=font(12,True),fill=muted)
 # Square illustration is not cropped: all generated anatomy remains visible.
 art=Image.open(art).convert('RGB').resize((640,640),Image.Resampling.LANCZOS)
 im.paste(art,(40,133));d=ImageDraw.Draw(im)
 d.rectangle((39,132,680,774),outline=gold,width=2)
 # Types rendered as editable text, outside illustration.
 x=42
 for label in [row['Type 1'],row['Type 2']]:
  if not label:continue
  width=int(d.textlength(label.upper(),font=font(15,True)))+53
  d.rounded_rectangle((x,785,x+width,813),radius=7,fill=PALETTE['types'][label])
  paste_icon(im,label,(x+8,788),22,'#101624')
  d.text((x+36,789),label.upper(),font=font(15,True),fill='#101624')
  x+=width+9
 labels=[('HP','HP'),('Attack','ATK'),('Defense','DEF'),('Sp. Atk','SP. ATK'),('Sp. Def','SP. DEF'),('Speed','SPEED')]
 for i,(key,label) in enumerate(labels):
  col=i%3;rr=i//3;x=40+col*217;y=831+rr*83
  d.rounded_rectangle((x,y,x+205,y+72),radius=9,fill='#1b2435')
  color=PALETTE['stats'][key]
  d.rounded_rectangle((x,y,x+5,y+72),radius=2,fill=color)
  paste_icon(im,key,(x+13,y+9),20,color)
  d.text((x+40,y+10),label,font=font(14,True),fill=color)
  d.text((x+190,y+28),row[key],font=font(30,True),fill=color,anchor='ra')
 d.line((40,1006,680,1006),fill='#51472e',width=1)
 d.text((40,1020),'TOTAL '+row['Total'],font=font(21,True),fill=gold)
 d.text((680,1024),'GENERASI '+row['Generation']+'  /  '+row.get('edition','CONTOH'),font=font(13,True),fill=muted,anchor='ra')
 return im
if __name__=='__main__':
 config=json.loads((OUT/'art.json').read_text())
 with (ROOT/'src/data/pokemon.csv').open(encoding='utf-8',newline='') as f:rows={r['Name']:r for r in csv.DictReader(f)}
 montage=Image.new('RGB',(2240,1160),'#080c15')
 for i,(name,item) in enumerate(config.items()):
  result=render(rows[name],ROOT/item['path'],item['accent'])
  result.save(OUT/(name.lower()+'.png'))
  montage.paste(result,(20+740*i,40))
 montage.save(OUT/'three-cards.png')
 print('Rendered three cards from CSV using a shared editable template.')

 # Companion color reference, generated from the same palette.
 guide=Image.new('RGB',(1200,1040),'#111624');d=ImageDraw.Draw(guide)
 d.text((40,30),'PANDUAN IKON DAN WARNA',font=font(34,True),fill='#F4F0E7')
 d.text((40,85),'TIPE POKEMON',font=font(20,True),fill='#AEB5C4')
 for i,(label,color) in enumerate(PALETTE['types'].items()):
  x=40+(i%3)*385;y=125+(i//3)*65
  d.rounded_rectangle((x,y,x+350,y+49),radius=9,fill=color)
  paste_icon(guide,label,(x+10,y+7),35,'#101624')
  d.text((x+58,y+10),label.upper(),font=font(21,True),fill='#101624')
 d.text((40,540),'STATISTIK',font=font(20,True),fill='#AEB5C4')
 names={'HP':'HP / Daya tahan','Attack':'ATK / Serangan fisik','Defense':'DEF / Pertahanan fisik','Sp. Atk':'SP. ATK / Serangan spesial','Sp. Def':'SP. DEF / Pertahanan spesial','Speed':'SPEED / Kecepatan'}
 for i,(key,color) in enumerate(PALETTE['stats'].items()):
  x=40+(i%2)*575;y=585+(i//2)*70
  d.rounded_rectangle((x,y,x+535,y+54),radius=8,fill='#1B2435')
  d.rectangle((x,y,x+7,y+54),fill=color)
  paste_icon(guide,key,(x+17,y+10),32,color)
  d.text((x+65,y+15),names[key],font=font(21,True),fill=color)
 d.text((40,825),'KATEGORI',font=font(20,True),fill='#AEB5C4')
 paste_icon(guide,'Legendary',(40,860),36,PALETTE['category']['Legendary'])
 d.text((90,865),'LEGENDARY / Emas',font=font(25,True),fill=PALETTE['category']['Legendary'])
 d.text((40,920),'Warna menunjukkan jenis, bukan besarnya kekuatan.',font=font(22),fill='#F4F0E7')
 d.text((40,960),'Label dan posisi tetap menjadi penanda utama.',font=font(22),fill='#AEB5C4')
 guide.save(OUT/'color-guide.png')

 guide.save(OUT/'icon-guide.png')
 icons_dir=OUT/'icons';icons_dir.mkdir(exist_ok=True)
 for name in NAMES:
  icon(name,128,'#FFFFFF').save(icons_dir/(name.lower().replace(' ','-').replace('.','')+'.png'))
