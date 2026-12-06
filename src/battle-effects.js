const TYPE_FX={claw:{url:'game-asset://arena_type_claw_burst',key:'arena_type_claw_burst'},Fire:{url:'game-asset://arena_type_fire_burst',key:'arena_type_fire_burst'},Electric:{url:'game-asset://arena_type_electric_burst',key:'arena_type_electric_burst'},Water:{url:'game-asset://arena_type_water_burst',key:'arena_type_water_burst'},Ground:{url:'game-asset://arena_type_ground_burst',key:'arena_type_ground_burst'},Dragon:{url:'game-asset://arena_type_dragon_burst',key:'arena_type_dragon_burst'}};
const typeFxImages={};
function impactExtent(x,y,size){
 const stage=document.querySelector('.shared-duel');
 if(!stage)return size;
 const b=pointRect(stage.getBoundingClientRect());
 return Math.max(1,Math.min(size,2*(x-b.x),2*(y-b.y),2*(b.x+b.width-x),2*(b.y+b.height-y)));
}
function playTypedImpact(r,x,y){
 const asset=CAST_ART[r.type]||TYPE_FX[r.type];
 const img=loadCastArt(r.type)||loadImpactArt(r.type);
 playVfx(x,y,impactExtent(x,y,230));
 if(vfxState&&asset&&img?.complete&&img.naturalWidth&&!reducedMotion.matches){
  vfxState.g=BATTLE_ATLASES[asset.key];vfxState.image=img;vfxState.elapsed=0;
 }
}
function loadImpactArt(key){if(!TYPE_FX[key])return null;if(!typeFxImages[key]){const image=new Image();image.src=TYPE_FX[key].url;typeFxImages[key]=image}return typeFxImages[key]}


// Contact feedback only runs on the actual damage recipient, after the verdict.
function playContactReaction(r,actor){if(!actor||r.missed||r.damage<=0)return;actor.dataset.contact=r.mode==='physical'?'physical':r.type;if(r.type!=='Electric')return;const arcs=document.createElement('div');arcs.className='electric-contact';arcs.setAttribute('aria-hidden','true');arcs.innerHTML='<svg viewBox="0 0 200 220"><g fill="none" stroke="#725513" stroke-width="9" stroke-linejoin="round"><path d="M90 0 65 54 95 48 72 100 106 82 88 136"/><path d="M36 78 18 118 42 110 28 160 52 146 43 198"/><path d="M164 60 184 110 157 103 179 154 152 143 164 200"/></g><g fill="none" stroke="#fff5a3" stroke-width="4" stroke-linejoin="round"><path d="M90 0 65 54 95 48 72 100 106 82 88 136"/><path d="M36 78 18 118 42 110 28 160 52 146 43 198"/><path d="M164 60 184 110 157 103 179 154 152 143 164 200"/></g></svg>';actor.append(arcs);motion(arcs,[{opacity:0,transform:'scale(.85)'},{offset:.15,opacity:1,transform:'scale(1)'},{offset:.7,opacity:1,transform:'scale(1.05)'},{opacity:0,transform:'scale(1.1)'}],900).then(()=>arcs.remove())}
