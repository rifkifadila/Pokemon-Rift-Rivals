"""Reusable monochrome symbols; no emoji/font dependency. Supersampled 64-unit grid."""
from PIL import Image,ImageDraw
NAMES={'Normal':'Lingkaran','Fire':'Api','Water':'Tetes air','Electric':'Petir','Grass':'Daun','Ice':'Kristal salju','Fighting':'Kepalan','Poison':'Tengkorak','Ground':'Lapisan tanah','Flying':'Sayap','Psychic':'Spiral','Bug':'Serangga','Rock':'Batu bersudut','Ghost':'Hantu','Dragon':'Kepala naga','Dark':'Bulan sabit','Steel':'Mur logam','Fairy':'Kilau peri','Legendary':'Mahkota','HP':'Jantung','Attack':'Pedang','Defense':'Perisai','Sp. Atk':'Ledakan energi','Sp. Def':'Perisai energi','Speed':'Jejak gerak'}
def icon(name,size,color):
 im=Image.new('RGBA',(256,256));d=ImageDraw.Draw(im)
 def xy(points):return [(int(x*4),int(y*4)) for x,y in points]
 def poly(p,fill=color):d.polygon(xy(p),fill=fill)
 def line(p,w=5):d.line(xy(p),fill=color,width=w*4,joint='curve')
 def ellipse(box,fill=color,outline=None,width=4):d.ellipse(tuple(int(v*4) for v in box),fill=fill,outline=outline,width=width*4)
 def rect(box):d.rectangle(tuple(int(v*4) for v in box),fill=color)
 if name=='Normal':ellipse((10,10,54,54));ellipse((21,21,43,43),(0,0,0,0))
 elif name=='Fire':poly([(31,4),(43,23),(48,14),(56,35),(51,50),(35,59),(18,55),(8,44),(11,27),(23,34),(22,19)]);poly([(31,35),(41,47),(34,54),(24,49)],(0,0,0,0))
 elif name=='Water':poly([(32,4),(12,32),(9,43),(16,55),(32,60),(48,55),(55,43),(52,32)]);line([(19,38),(18,45),(24,50)],3)
 elif name=='Electric':poly([(31,4),(12,36),(29,36),(23,61),(53,24),(35,24),(44,4)])
 elif name=='Grass':poly([(56,6),(53,33),(41,48),(17,51),(10,42),(12,24),(28,12)]);line([(10,57),(43,24)],5)
 elif name=='Ice':
  for p in [[(32,5),(32,59)],[(9,18),(55,46)],[(9,46),(55,18)]]:line(p,5)
  for p in [[(23,10),(32,18),(41,10)],[(23,54),(32,46),(41,54)],[(7,28),(18,24),(18,13)],[(46,51),(46,40),(57,36)]]:line(p,3)
 elif name=='Fighting':poly([(10,34),(10,21),(18,17),(23,20),(23,10),(31,8),(36,12),(42,10),(48,14),(54,13),(59,20),(57,39),(48,54),(23,55),(12,45)]);line([(19,34),(35,34),(36,43)],3)
 elif name=='Poison':ellipse((8,7,56,46));rect((20,35,44,57));ellipse((18,23,28,35),(0,0,0,0));ellipse((36,23,46,35),(0,0,0,0));rect((29,46,34,61))
 elif name=='Ground':poly([(8,31),(24,12),(40,12),(56,31)]);rect((8,38,56,45));rect((8,52,56,59))
 elif name=='Flying':poly([(7,51),(17,23),(57,8),(48,23),(26,31),(50,28),(41,39),(22,41),(39,44),(28,53)])
 elif name=='Psychic':
  import math
  pts=[]
  for i in range(150):
   a=i/149*3.8*math.pi;r=25*(1-i/165);pts.append((32+r*math.cos(a),32+r*math.sin(a)))
  line(pts,5)
 elif name=='Bug':ellipse((19,22,45,57));ellipse((23,9,41,29));line([(27,16),(18,5)],3);line([(37,16),(46,5)],3)
 elif name=='Rock':poly([(8,44),(14,17),(36,6),(55,24),(52,51),(27,58)]);line([(17,20),(31,34),(51,26)],3)
 elif name=='Ghost':ellipse((10,8,54,52));poly([(10,30),(54,30),(58,57),(44,51),(34,59),(22,52),(7,57)]);ellipse((20,25,27,35),(0,0,0,0));ellipse((37,25,44,35),(0,0,0,0))
 elif name=='Dragon':poly([(9,53),(18,33),(20,14),(32,22),(46,5),(44,23),(57,31),(50,40),(35,39),(43,54),(27,59)]);poly([(29,27),(38,29),(31,34)],(0,0,0,0))
 elif name=='Dark':ellipse((7,7,57,57));ellipse((24,2,61,44),(0,0,0,0))
 elif name=='Steel':poly([(18,7),(46,7),(60,32),(46,57),(18,57),(4,32)]);ellipse((21,21,43,43),(0,0,0,0))
 elif name=='Fairy':poly([(32,3),(40,23),(60,32),(40,40),(32,61),(24,40),(4,32),(24,23)]);ellipse((27,27,37,37),(0,0,0,0))
 elif name=='Legendary':poly([(8,18),(22,31),(32,9),(42,31),(56,18),(50,48),(14,48)]);rect((14,53,50,59))
 elif name=='HP':ellipse((7,10,34,37));ellipse((30,10,57,37));poly([(8,26),(56,26),(32,59)])
 elif name=='Attack':poly([(56,6),(53,23),(28,46),(18,36),(41,12)]);line([(12,30),(35,53)],5);line([(23,43),(9,57)],7)
 elif name in ['Defense','Sp. Def']:
  poly([(9,10),(32,5),(55,10),(52,39),(43,52),(32,61),(21,52),(12,39)])
  poly([(16,16),(32,12),(48,16),(45,36),(38,46),(32,52),(26,46),(19,36)],(0,0,0,0))
  if name=='Sp. Def':poly([(32,19),(36,29),(44,32),(36,36),(32,46),(28,36),(20,32),(28,29)])
 elif name=='Sp. Atk':poly([(32,3),(38,20),(53,10),(46,27),(62,32),(46,38),(54,54),(37,45),(32,62),(26,45),(10,54),(18,37),(2,32),(18,27),(10,10),(26,20)])
 elif name=='Speed':
  line([(8,16),(32,16)],5);line([(4,31),(28,31)],5);line([(8,47),(32,47)],5);line([(35,12),(54,31),(35,51)],6)
 else:raise KeyError(name)
 return im.resize((size,size),Image.Resampling.LANCZOS)
def paste_icon(image,name,at,size,color):
 stamp=icon(name,size,color);image.paste(stamp,at,stamp)
