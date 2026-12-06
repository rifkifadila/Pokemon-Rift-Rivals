// Special attacks have their own path, source and silhouette; damage stays in arena.js.
const CAST_ART={
 Fire:{url:'game-asset://arena_cast_fire_burst',key:'arena_cast_fire_burst'},
 Electric:{url:'game-asset://arena_cast_thunder_burst',key:'arena_cast_thunder_burst'},
 Flying:{url:'game-asset://arena_cast_wind_burst',key:'arena_cast_wind_burst'}
};
CAST_ART.Normal={url:'game-asset://arena_unique_normal_burst',key:'arena_unique_normal_burst'};
CAST_ART.Fighting={url:'game-asset://arena_unique_fighting_burst',key:'arena_unique_fighting_burst'};
CAST_ART.Poison={url:'game-asset://arena_unique_poison_burst',key:'arena_unique_poison_burst'};
CAST_ART.Grass={url:'game-asset://arena_unique_grass_burst',key:'arena_unique_grass_burst'};
CAST_ART.Ice={url:'game-asset://arena_unique_ice_burst',key:'arena_unique_ice_burst'};
CAST_ART.Bug={url:'game-asset://arena_unique_bug_burst',key:'arena_unique_bug_burst'};
CAST_ART.Rock={url:'game-asset://arena_unique_rock_burst',key:'arena_unique_rock_burst'};
CAST_ART.Ghost={url:'game-asset://arena_unique_ghost_burst',key:'arena_unique_ghost_burst'};
CAST_ART.Steel={url:'game-asset://arena_unique_steel_burst',key:'arena_unique_steel_burst'};
CAST_ART.Psychic={url:'game-asset://arena_unique_psychic_burst',key:'arena_unique_psychic_burst'};
CAST_ART.Dark={url:'game-asset://arena_unique_dark_burst',key:'arena_unique_dark_burst'};
CAST_ART.Fairy={url:'game-asset://arena_unique_fairy_burst',key:'arena_unique_fairy_burst'};
const CAST_STYLES={"Fire": ["jet", "Fire"], "Electric": ["thunder", "Electric"], "Water": ["wave", "Water"], "Ground": ["eruption", "Ground"], "Flying": ["tornado", "Flying"], "Dragon": ["breath", "Dragon"], "Psychic": ["rings", "Psychic"], "Ghost": ["wraith", "Ghost"], "Dark": ["eclipse", "Dark"], "Grass": ["leaves", "Grass"], "Bug": ["swarm", "Bug"], "Ice": ["crystals", "Ice"], "Rock": ["rocks", "Rock"], "Steel": ["blades", "Steel"], "Fighting": ["fist", "Fighting"], "Normal": ["sonic", "Normal"], "Fairy": ["ribbons", "Fairy"], "Poison": ["venom", "Poison"]};
const CAST_FILTERS={};
const castImages={};

function loadCastArt(key){if(!castImages[key]&&CAST_ART[key]){const im=new Image();im.src=CAST_ART[key].url;castImages[key]=im}return castImages[key]}

// The move defines the choreography; its own element supplies the animated texture.
const MOVE_PATHS = {};
for (const [path, names] of Object.entries({
 beam:'Ice Beam|Solar Beam|Hyper Beam|Flash Cannon|Moongeist Beam|Hydro Pump|Luster Purge',
 slash:'Psycho Cut|Sacred Sword|Secret Sword|Behemoth Blade|Air Slash|Spacial Rend|X-Scissor|Dragon Claw',
 thrust:'Glacial Lance|Ice Shard|Drill Peck|Horn Leech',
 bite:'Thunder Fang|Ice Fang|Fire Fang',
 sweep:'Iron Tail|Aqua Tail|Dragon Tail',
 charge:'Glaive Rush|Dragon Rush|Dragon Ascent|Extreme Speed|Wild Charge|Collision Course|Electro Drift|Flare Blitz|Behemoth Bash|Sunsteel Strike|Body Slam|Sky Attack|Iron Head|Zen Headbutt|Bolt Strike|Jet Punch',
 volley:'Psystrike|Astral Barrage|Tera Starstorm|Diamond Storm|Judgment|Close Combat|Hyperspace Fury|Plasma Fists|Outrage',
 fist:'Thunder Punch|Ice Punch|Sucker Punch',
 sonic:'Origin Pulse|Dragon Pulse|Dark Pulse|Roar of Time',
 eruption:'Earth Power|Photon Geyser|Precipice Blades',
 venom:'Seed Bomb|Sludge Bomb|Mist Ball',
 orb:'Aura Sphere|Focus Blast|Moonblast|Psycho Boost|Power Gem',
 wraith:'Shadow Force|Phantom Force',
 thunder:'Thunderbolt|Freeze Shock',
 rings:'Psychic|Extrasensory|Thunder Cage',
 jet:'Flamethrower|Steam Eruption|Ice Burn|Blue Flare|Sacred Fire',
 tornado:'Aeroblast', ribbons:'Oblivion Wing', crystals:'Glaciate', rocks:'Rock Slide'
})) for (const name of names.split('|')) MOVE_PATHS[name]=path;

async function playSpecialStrike(r,hr,er,scene,duration=1550){
 const style=CAST_STYLES[r.type]||CAST_STYLES.Normal,key=style[1],a=CAST_ART[key]||TYPE_FX[key],g=BATTLE_ATLASES[a.key],img=loadCastArt(key)||loadImpactArt(key),box=pointRect(scene.getBoundingClientRect());
 const path=r.moveName==='Dragon Claw'?'claws':MOVE_PATHS[r.moveName] || style[0];
 $('.cinema').dataset.cast=path;
 if(reducedMotion.matches){await cinemaHold(900);return}
 playVfx(er.x+er.width/2,er.y+er.height/2,240);
 if(vfxState){Object.assign(vfxState,{cast:path,moveName:r.moveName,castType:r.type,castImage:img,castGeometry:g,castFilter:CAST_FILTERS[r.type]||'none',sx:hr.x+hr.width*.65,sy:hr.y+hr.height*.45,ex:er.x+er.width*(r.missed?.04:.5),ey:er.y+er.height*(r.missed?.04:.48),clip:box,duration,shared:duration!==1550});vfxState.angle=Math.atan2(vfxState.ey-vfxState.sy,vfxState.ex-vfxState.sx);vfxState.distance=Math.hypot(vfxState.ex-vfxState.sx,vfxState.ey-vfxState.sy);}
 await cinemaHold(duration);stopVfx();
}
function castSprite(v,x,y,size,angle=0,phase=0,alpha=1){const c=v.ctx,g=v.castGeometry,im=v.castImage;if(!g||!im?.complete||!im.naturalWidth)return;if(v.shared){
 const b=v.clip,limit=Math.min(b.width,b.height)*.49;
 size=Math.min(size,limit);
 // Frame a rotated square conservatively, including artwork with an off-centre pivot.
 const px=g.pivot?.x>1?g.pivot.x/g.frameWidth:g.pivot?.x??.5;
 const py=g.pivot?.y>1?g.pivot.y/g.frameHeight:g.pivot?.y??.5;
 const margin=size*Math.hypot(Math.max(px,1-px),Math.max(py,1-py));
 x=Math.max(b.x+margin,Math.min(b.x+b.width-margin,x));
 y=Math.max(b.y+margin,Math.min(b.y+b.height-margin,y));
 }
 let time=Math.min(.94,Math.max(0,phase))*g.durationMs,frame=0;while(frame<g.frames-1&&time>=g.frameDurationsMs[frame])time-=g.frameDurationsMs[frame++];c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=alpha;c.filter=v.castFilter;c.globalCompositeOperation=g.blendMode==='additive'?'lighter':'source-over';c.drawImage(im,(frame%g.columns)*g.frameWidth,Math.floor(frame/g.columns)*g.frameHeight,g.frameWidth,g.frameHeight,-size*(g.pivot?.x>1?g.pivot.x/g.frameWidth:g.pivot?.x??.5),-size*(g.pivot?.y>1?g.pivot.y/g.frameHeight:g.pivot?.y??.5),size,size);c.restore()}
function drawSpecialCast(v){const c=v.ctx,p=Math.min(1,v.elapsed/v.duration),t=Math.min(1,p/(v.shared?.98:.78)),x=v.sx+(v.ex-v.sx)*t,y=v.sy+(v.ey-v.sy)*t,b=v.clip;
 c.clearRect(0,0,504,visibleGameHeight()/(innerWidth/504));c.save();c.beginPath();c.rect(b.x,b.y,b.width,b.height);c.clip();
 if(v.moveName==='Freeze Shock'||v.moveName==='Ice Burn'){
  const accent=v.moveName==='Freeze Shock'?'Electric':'Fire';
  const overlay=CAST_ART[accent],image=loadCastArt(accent);
  if(image?.complete&&image.naturalWidth){
   const oldImage=v.castImage,oldGeometry=v.castGeometry;
   v.castImage=image;v.castGeometry=BATTLE_ATLASES[overlay.key];
   castSprite(v,x,y,140,v.angle,p,.8);v.castImage=oldImage;v.castGeometry=oldGeometry;
  }
 }
 c.strokeStyle=PALETTE.types[v.castType];c.fillStyle=c.strokeStyle;c.lineCap='round';
 switch(v.cast){
 case 'beam':{
  c.save();c.translate(v.sx,v.sy);c.rotate(v.angle);c.globalAlpha=Math.min(1,(1-p)*4);
  for(const width of [17,5]){c.lineWidth=width;if(width===5)c.strokeStyle='#fff';c.beginPath();c.moveTo(0,0);c.lineTo(v.distance*t,0);c.stroke()}
  c.restore();castSprite(v,x,y,116,v.angle,p);break}
 case 'claws':{
  for(let i=-1;i<=1;i++){
   const q=Math.min(1,Math.max(0,(t-.45-i*.045)*2.4));
   if(q>0){const cx=v.ex+(q-.5)*56,cy=v.ey-(q-.5)*52+i*12;
    c.beginPath();c.lineWidth=4;c.moveTo(v.ex-28,v.ey+26+i*12);c.lineTo(cx,cy);c.stroke();castSprite(v,cx,cy,50,-.8,p,.75)}
  }break}
 case 'sweep':{
  const bend=Math.sin(t*Math.PI)*28;castSprite(v,x,y+bend,110+50*t,v.angle+t*1.4,p);
  for(let i=1;i<4;i++){const q=Math.max(0,t-i*.09);castSprite(v,v.sx+(v.ex-v.sx)*q,v.sy+(v.ey-v.sy)*q+Math.sin(q*Math.PI)*28,95-i*15,v.angle,p,.65-i*.12)}
  break}
 case 'slash':{
  c.save();c.translate(x,y);c.rotate(v.angle+(v.cast==='slash'?-.9:.3));c.lineWidth=8;c.beginPath();
  c.moveTo(-68,32);c.quadraticCurveTo(5,-38,77,-16);c.stroke();c.restore();castSprite(v,x,y,105,v.angle,p);break}
 case 'thrust':case 'charge':{
  c.save();c.translate(x,y);c.rotate(v.angle);c.beginPath();c.moveTo(-Math.min(65,v.distance*.24),-8);c.lineTo(38,0);c.lineTo(-Math.min(65,v.distance*.24),8);c.closePath();c.fill();c.restore();
  castSprite(v,x,y,v.cast==='thrust'?82:145,v.angle,p);break}
 case 'bite':{
  const gap=(1-t)*50+6;c.save();c.translate(v.ex,v.ey);for(const side of [-1,1]){c.save();c.scale(1,side);
  for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*24-8,-gap-23);c.lineTo(i*24,-gap);c.lineTo(i*24+8,-gap-23);c.fill()}c.restore()}
  c.restore();castSprite(v,v.ex,v.ey,130,0,p);break}
 case 'volley':{
  for(let i=0;i<5;i++){const q=Math.min(1,Math.max(0,(p-i*.095)*2));if(q<=0||q>=1)continue;
   castSprite(v,v.sx+(v.ex-v.sx)*q,v.sy+(v.ey-v.sy)*q+Math.sin(q*Math.PI)*(i-2)*42,86,0,q)}
  break}
 case 'orb':castSprite(v,x,y,100+60*t,p*2,p);break;
 case 'jet':{
  for(let i=0;i<6;i++){const q=t*(i+1)/6;castSprite(v,v.sx+(v.ex-v.sx)*q,v.sy+(v.ey-v.sy)*q,50+80*q,v.angle,p,.72)}
  break}
 case 'thunder':{const top=b.y+10,drop=top+(v.ey-top)*Math.min(1,p*2);castSprite(v,v.ex,drop-56,300,0,p*.78);if(p>.28&&p<.85){c.strokeStyle='#fff4a4';c.lineWidth=4;c.beginPath();c.moveTo(v.ex-10,top);c.lineTo(v.ex+12,top+50);c.lineTo(v.ex-20,top+90);c.lineTo(v.ex+10,v.ey-35);c.lineTo(v.ex,v.ey);c.stroke()}break}
 case 'eruption':if(v.shared&&v.moveName==='Precipice Blades'){
  for(let i=0;i<6;i++){const q=Math.min(1,Math.max(0,(p-i*.145)*4));if(q>0)castSprite(v,v.sx+(v.ex-v.sx)*i/5,v.sy+(v.ey-v.sy)*i/5+46*(1-q),82+q*76,0,q*.75)}
  break}for(let i=0;i<3;i++){const q=Math.max(0,Math.min(1,(p-i*.14)*1.8));castSprite(v,v.ex+(i-1)*42,v.ey+82-70*q,190,0,q*.8)}break;
 case 'tornado':castSprite(v,x,y+32*Math.sin(t*Math.PI),320,0,p*.8);break;
 case 'wave':for(let i=0;i<3;i++){const q=Math.max(0,t-i*.13);castSprite(v,v.sx+(v.ex-v.sx)*q,v.sy+(v.ey-v.sy)*q+18*Math.sin(q*Math.PI*2),170-i*20,0,p*.65,1-i*.2)}break;
 case 'breath':for(let i=0;i<5;i++){const q=Math.max(0,t-i*.11);castSprite(v,v.sx+(v.ex-v.sx)*q,v.sy+(v.ey-v.sy)*q,150-i*16,0,p*.65,1-i*.14)}break;
 case 'rings':for(let i=0;i<3;i++){const q=Math.max(0,p-i*.12);castSprite(v,v.ex,v.ey,100+q*180,q*1.2,q*.8,1-i*.18)}break;
 case 'wraith':castSprite(v,x,y-55*Math.sin(t*Math.PI),420,Math.sin(p*6)*.16,p*.8);break;
 case 'eclipse':castSprite(v,v.ex,v.ey,280*Math.sin(Math.PI*Math.min(.9,p)), -p*2,p*.8);break;
 case 'ribbons':castSprite(v,x,y-60*Math.sin(t*Math.PI*2),210,p*2,p*.8);break;
 case 'leaves':for(let i=0;i<4;i++){const q=Math.max(0,t-i*.09);castSprite(v,v.sx+(v.ex-v.sx)*q+28*Math.sin(p*7+i),v.sy+(v.ey-v.sy)*q,100,p*4+i,p*.7)}break;
 case 'swarm':for(let i=0;i<6;i++){const q=Math.max(0,t-i*.05);castSprite(v,v.sx+(v.ex-v.sx)*q+Math.sin(p*16+i)*24,v.sy+(v.ey-v.sy)*q+Math.cos(p*13+i)*32,68,v.angle,p*.7)}break;
 case 'crystals':for(let i=0;i<5;i++){const q=Math.max(0,Math.min(1,(p-i*.07)*1.6));castSprite(v,v.ex+(i-2)*36*(1-q),v.ey-130*(1-q),120+i*8,i*.3,p*.75)}break;
 case 'blades':for(let i=0;i<2;i++)castSprite(v,v.ex+(i?1:-1)*90*(1-t),v.ey,220,(i?-.8:.8)*(1+p),p*.8);break;
 case 'fist':castSprite(v,x,y,200,v.angle,p*.8);break;
 case 'sonic':for(let i=0;i<3;i++){const q=Math.max(0,t-i*.16);castSprite(v,v.sx+(v.ex-v.sx)*q,v.sy+(v.ey-v.sy)*q,80+q*150,0,p*.7,1-i*.2)}break;
 case 'rocks':for(let i=0;i<3;i++)castSprite(v,v.ex+(i-1)*50,b.y+(v.ey-b.y)*Math.min(1,Math.max(0,p*1.7-i*.12)),280,i*.4,Math.min(.12,p*.2));break;
 case 'venom':for(let i=0;i<4;i++){const q=Math.max(0,t-i*.1);castSprite(v,v.sx+(v.ex-v.sx)*q,v.sy+(v.ey-v.sy)*q-75*Math.sin(q*Math.PI),95,0,p*.7)}break;
 default:castSprite(v,x,y,240,v.angle,p*.8);
 }
 c.restore();v.frame=Math.floor(p*24);return p<1;
}

// Remove residual green key pixels once when loading opaque metal/stone atlases.
