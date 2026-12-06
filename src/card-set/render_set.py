"""Build card PNGs and static catalog from selected CSV rows and reusable artwork."""
import csv,json,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'src/card-examples'))
from render import render,PALETTE,font

def main():
 roster=json.loads((OUT/'roster.json').read_text())
 with (ROOT/'src/data/pokemon.csv').open(encoding='utf-8',newline='') as f:
  data={r['Name']:r for r in csv.DictReader(f)}
 assert len(roster)==40 and len({r['number'] for r in roster})==40
 manifest=[];pictures=[]
 for i,item in enumerate(roster,1):
  row=dict(data[item['dataName']]);assert row['Legendary']=='True'
  assert sum(int(row[k]) for k in ['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed'])==int(row['Total'])
  art=ROOT/item['artPath']
  if not art.exists():raise FileNotFoundError('Ilustrasi belum tersedia: '+item['name'])
  row['displayName']=item['name'];row['edition']=f'{i:02d} / 40'
  row['formLabel']='' if item['form']=='Standard' else item['form']
  card=render(row,art,PALETTE['types'][row['Type 1']])
  card.save(ROOT/item['cardPath'])
  pictures.append(card)
  manifest.append({**item,'stats':{k:int(row[k]) for k in ['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed','Total']},'types':[row[k] for k in ['Type 1','Type 2'] if row[k]],'generation':int(row['Generation']),'status':'rendered'})
 for group in range(4):
  page=Image.new('RGB',(1880,1200),'#080C15');d=ImageDraw.Draw(page)
  d.text((25,16),f'LEGENDARY COLLECTION  /  {group*10+1:02d}–{group*10+10:02d}',font=font(24,True),fill='#D9BC78')
  for n,card in enumerate(pictures[group*10:group*10+10]):
   page.paste(card.resize((360,540),Image.Resampling.LANCZOS),(20+(n%5)*372,65+(n//5)*557))
  page.save(OUT/f'collection-{group+1}.png')
 (OUT/'cards.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
 lines=['# Koleksi 40 kartu Legendary','', 'Ilustrasi, bingkai, ikon, dan statistik disimpan terpisah. Semua statistik mengikuti bentuk yang dipilih pada data proyek. Ini desain kartu statis; permainan belum dibuat.','', '| Kartu | Pokémon | Bentuk | Tipe | Total | Pilihan |','|---|---|---|---|---:|---|']
 for i,r in enumerate(manifest,1):
  lines.append(f"| {i:02d} | [{r['name']}](cards/{Path(r['cardPath']).name}) | {r['form']} | {' / '.join(r['types'])} | {r['stats']['Total']} | {'Pengguna' if r['selectedBy']=='user' else 'Pelengkap'} |")
 (OUT/'index.md').write_text('\n'.join(lines)+'\n')
 print('40 kartu dirender; 40 spesies unik; seluruh statistik sesuai CSV. Empat lembar koleksi dan katalog selesai.')
if __name__=='__main__':main()
