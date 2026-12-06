import json
from pathlib import Path
rows='''377,Regirock,Rock,80,100,200,50,100,50,3,titan,Body Slam,Normal,Earth Power,Ground
378,Regice,Ice,80,50,100,100,200,50,3,titan,Ice Punch,Ice,Ice Beam,Ice
379,Registeel,Steel,80,75,150,75,150,50,3,titan,Iron Head,Steel,Flash Cannon,Steel
480,Uxie,Psychic,75,75,130,75,130,95,4,spirit,Zen Headbutt,Psychic,Extrasensory,Psychic
481,Mesprit,Psychic,80,105,105,105,105,80,4,spirit,Zen Headbutt,Psychic,Psychic,Psychic
482,Azelf,Psychic,75,125,70,125,70,115,4,spirit,Zen Headbutt,Psychic,Flamethrower,Fire
485,Heatran,Fire/Steel,91,90,106,130,106,77,4,titan,Iron Head,Steel,Earth Power,Ground
486,Regigigas,Normal,110,160,110,80,110,100,4,titan,Body Slam,Normal,Thunderbolt,Electric
488,Cresselia,Psychic,120,70,120,75,130,85,4,spirit,Zen Headbutt,Psychic,Moonblast,Fairy
494,Victini,Psychic/Fire,100,100,100,100,100,100,5,spirit,Flare Blitz,Fire,Psychic,Psychic
638,Cobalion,Steel/Fighting,91,90,129,90,72,108,5,beast,Sacred Sword,Fighting,Flash Cannon,Steel
639,Terrakion,Rock/Fighting,91,129,90,72,90,108,5,beast,Sacred Sword,Fighting,Earth Power,Ground
640,Virizion,Grass/Fighting,91,90,72,90,129,108,5,beast,Sacred Sword,Fighting,Solar Beam,Grass
641,Tornadus,Flying,79,115,70,125,80,111,5,avian,Body Slam,Normal,Air Slash,Flying
642,Thundurus,Electric/Flying,79,115,70,125,80,111,5,avian,Wild Charge,Electric,Thunderbolt,Electric
645,Landorus,Ground/Flying,89,125,90,115,80,101,5,titan,Outrage,Dragon,Earth Power,Ground
719,Diancie,Rock/Fairy,50,100,150,100,150,50,6,spirit,Body Slam,Normal,Moonblast,Fairy
720,Hoopa,Psychic/Ghost,80,110,60,150,130,70,6,spectral,Zen Headbutt,Psychic,Psychic,Psychic
649,Genesect,Bug/Steel,71,120,95,120,95,99,5,titan,X-Scissor,Bug,Flash Cannon,Steel
492,Shaymin,Grass,100,100,100,100,100,100,4,spirit,Seed Bomb,Grass,Solar Beam,Grass'''
cs=[]
for row in rows.splitlines():
 r=row.split(',');num,name,types=r[:3];st=dict(zip(['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed'],map(int,r[3:9])));st['Total']=sum(st.values());form={'Tornadus':'Incarnate Forme','Thundurus':'Incarnate Forme','Landorus':'Incarnate Forme','Hoopa':'Confined','Shaymin':'Land Forme'}.get(name,'Standard');cs.append(dict(name=name,number=int(num),dataName=name,selectedBy='assistant',artId='legend60_'+name.lower(),artPath='src/card-set/art/'+name.lower()+'.webp',form=form,stats=st,types=types.split('/'),generation=int(r[9]),cry='arena_cry_'+r[10],moves={'physical':{'name':r[11],'type':r[12]},'special':{'name':r[13],'type':r[14]}},moveSource='https://pokemondb.net/pokedex/'+name.lower()+'/moves/'+('8' if name in ['Victini','Genesect'] else '9')))
Path('src/expansion-20.json').write_text(json.dumps(cs,indent=2))
