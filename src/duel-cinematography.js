// Composition is driven by the original combatants, including reflected moves.
const DUEL_ANCHORS = {
 x:[.57,.38],ray:[.35,.42],y:[.47,.42],ky:[.35,.5],gr:[.46,.4],
 ultra:[.50,.41],arceus:[.47,.36],black:[.4,.4],white:[.39,.46],zacian:[.39,.42],
 zama:[.4,.39],bax:[.4,.4],tera:[.5,.4],mew:[.45,.42],hooh:[.54,.47],
 lugia:[.46,.42],raybase:[.39,.39],dialga:[.4,.43],palkia:[.42,.4],giratina:[.5,.39],
 reshiram:[.51,.37],xerneas:[.45,.48],lunala:[.5,.52],yveltal:[.5,.48],solgaleo:[.39,.43],
 origiratina:[.43,.38],groubase:[.4,.4],kyobase:[.37,.55],koraidon:[.40,.42],kyurembase:[.36,.43]
};
function duelActor(id,side){
 const key=FEATURED_MOVES[C(id).uid]?.[1], sprite=document.getElementById('actor-'+key)?.textContent;
 return '<img class="battle-portrait '+(sprite?'silhouette':'painted')+'" data-subject="'+(key||'')+'" data-facing="'+(side==='hero'?'right':'left')+'" src="'+(sprite||C(id).image)+'" alt="'+esc(C(id).name)+'">';
}
function actorAim(actor){
 const image=actor.querySelector('img'), rect=pointRect(image.getBoundingClientRect());
 const scale=Math.min(rect.width/(image.naturalWidth||1),rect.height/(image.naturalHeight||1));
 const w=image.naturalWidth?scale*image.naturalWidth:rect.width,h=image.naturalHeight?scale*image.naturalHeight:rect.height;
 let [u,v]=DUEL_ANCHORS[image.dataset.subject]||[.5,.47];
 if(image.closest('.shared-duel')&&image.dataset.facing==='right')u=1-u;
 return {x:rect.x+(rect.width-w)/2+w*u,y:rect.y+(rect.height-h)/2+h*v,width:0,height:0};
}
function isDuelRush(name){return MOVE_PATHS[name]==='charge'||['Shadow Force','Phantom Force','Behemoth Blade','Horn Leech','Sucker Punch'].includes(name)}
async function duelFlight(r,scene,returning=false){
 const sender=scene.querySelector(returning?'.cinema-enemy':'.cinema-hero');
 const receiver=scene.querySelector(returning?'.cinema-hero':'.cinema-enemy');
 const source=actorAim(sender),target=actorAim(receiver),box=pointRect(scene.getBoundingClientRect());
 const direction=returning?-1:1, rush=isDuelRush(r.moveName);
 const bounds=pointRect(sender.getBoundingClientRect());
 const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
 const dx=clamp((target.x-source.x)*.83,box.x+8-bounds.x,box.x+box.width-8-bounds.x-bounds.width);
 const dy=clamp((target.y-source.y)*.86,box.y+8-bounds.y,box.y+box.height-8-bounds.y-bounds.height);
 const img=sender.querySelector('img'), victim=receiver.querySelector('img');
 if(r.missed){
  motion(victim,[{translate:'0 0'},{offset:.54,translate:'0 0'},{offset:.72,translate:'-16px -44px',rotate:'-8deg'},{translate:'-16px -44px',rotate:'-8deg'}],1030);
  target.x=Math.min(box.x+box.width-10,target.x+30);target.y+=18;
 }else if(r.blocked||r.counter&&!returning){
  target.x-=direction*24;
  const g=scene.querySelector(r.blocked?'.cinema-shield':'.counter-flash');
  Object.assign(g.style,{left:target.x-box.x-44+'px',top:target.y-box.y-55+'px',width:'88px',height:'110px',right:'auto'});
  motion(g,[{opacity:0,scale:'.55'},{offset:.55,opacity:0},{offset:.76,opacity:1,scale:'1'},{opacity:1,scale:'1.09'}],1050);
 }
 if(rush){
  const vanish=['Shadow Force','Phantom Force'].includes(r.moveName);
  motion(img,[{translate:'0 0'},{offset:.25,translate:(-direction*10)+'px 8px',opacity:vanish?.12:1},
   {offset:.78,translate:dx+'px '+dy+'px',opacity:1,rotate:(direction*7)+'deg'},
   {offset:.86,translate:dx+'px '+dy+'px'},{translate:'0 0'}],1300);
 }
 scene.dataset.flight=returning?'reflected':'incoming';
 await playSpecialStrike(r,source,target,scene,980);
}
