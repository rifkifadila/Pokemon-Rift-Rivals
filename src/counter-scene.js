const COUNTER_FX={url:'game-asset://arena_counter_reflect_burst',key:'arena_counter_reflect_burst'};
let counterFxImage=null;
function warmCounterEffect(){if(!counterFxImage){counterFxImage=new Image();counterFxImage.src=COUNTER_FX.url}return counterFxImage}
function playCounterEffect(x,y){const img=warmCounterEffect(),g=BATTLE_ATLASES[COUNTER_FX.key];if(reducedMotion.matches||!g||!img.complete||!img.naturalWidth)return false;const size=impactExtent(x,y,440);playVfx(x,y,size);if(vfxState){vfxState.g=g;vfxState.image=img;vfxState.elapsed=0;vfxState.size=size;return true}return false}
function counterCinemaMarkup(r){const originalA=r.originalA??r.d,originalD=r.originalD??r.a,originalP=r.originalP??r.q;const shown={...r,counter:false,a:originalA,d:originalD,p:originalP,q:1-originalP,before:r.oldHP[originalD],after:r.oldHP[originalD]};return cinemaMarkup(shown).replace('class="cinema"','class="cinema counter-cinema" data-counter-beat="incoming"').replace('<h2>','<h2><span class="counter-title">COUNTER</span> ').replace('<div class="cinema-orbit">','<div class="counter-flash" aria-hidden="true">'+uiIcon('shield')+'</div><div class="cinema-orbit">')}
function counterBeat(beat,caption){const el=$('.counter-cinema');if(el)el.dataset.counterBeat=beat;cinemaBeat(beat==='incoming'?'strike':beat==='parry'?'charge':'impact',caption)}
async function playCounterResolution(r){
 warmCounterEffect();const originalA=r.originalA??r.d,originalD=r.originalD??r.a,originalP=r.originalP??r.q;
 visualBattle={turn:originalP,teams:r.oldTeams.map(t=>t.slice()),hp:{...r.oldHP},caption:'',cinema:r};render();
 await runMotion(async live=>{
  const attacker=$('.cinema-hero'),defender=$('.cinema-enemy'),scene=$('.cinema-stage');if(!attacker||!defender)return;
  const ar=pointRect(attacker.getBoundingClientRect()),dr=pointRect(defender.getBoundingClientRect()),sr=pointRect(scene.getBoundingClientRect());
  const defenderHealth=$('[data-health="defender"]'),attackerHealth=$('[data-health="attacker"]');
  defenderHealth.querySelector('.role-tag').textContent='DEFENDER · '+player(1-originalP)+' · PROTECTED';
  defenderHealth.insertAdjacentHTML('beforeend','<span class="protected-note">0 DAMAGE · HP unchanged</span>');
  attackerHealth.querySelector('.role-tag').textContent='ATTACKER · '+player(originalP)+' · REFLECT TARGET';
  const verdict=$('.guard-result');verdict.dataset.outcome='counter';verdict.textContent='COUNTER · defender takes no damage';
  counterBeat('incoming',C(originalA).name+' uses '+r.moveName+'!');
  await audio.trainer(originalP,'attack',cardVoiceKey(originalA),r.moveName);if(!live())return;
  await audio.playCry(cardVoiceKey(originalA));if(!live())return;
  const dx=dr.x-ar.x,dy=dr.y-ar.y;
  await signatureRelease(scene);if(!live())return;
  if(scene.classList.contains('shared-duel'))await duelFlight(r,scene);else await playSpecialStrike(r,ar,dr,scene);
  if(!live())return;
  showStrikeVerdict(scene,'counter');
  counterBeat('parry',C(originalD).name+' counters — no damage taken!');
  audio.play('place',{volume:.6});playCounterEffect(dr.x+dr.width/2,dr.y+dr.height/2);
  const flash=$('.counter-flash');Object.assign(flash.style,{left:dr.x-sr.x+'px',top:dr.y-sr.y+'px',width:dr.width+'px',height:dr.height+'px'});
  await motion(flash,[{opacity:0,transform:'scale(.8)'},{offset:.2,opacity:1,transform:'scale(1.08)'},{offset:.8,opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.15)'}],1000);if(!live())return;
  counterBeat('return','REFLECT! '+r.moveName+' returns to '+C(originalA).name+'!');
  if(scene.classList.contains('shared-duel'))await duelFlight(r,scene,true);else await playSpecialStrike(r,dr,ar,scene);
  if(!live())return;
  counterBeat('impact',C(originalA).name+' takes '+r.damage+' reflected damage.');
  audio.play('hit');narrateImpact(r);playContactReaction(r,attacker);const hit=actorAim(attacker);playTypedImpact(r,hit.x,hit.y);
  motion(attacker,[{transform:'translate(0,0)'},{offset:.3,transform:'translate(-15px,10px)',filter:'brightness(1.7)'},{transform:'translate(0,0)',filter:'brightness(1)'}],650);
  attackerHealth.querySelector('strong').textContent=r.after+' / '+C(originalA).stats.HP+' HP';attackerHealth.querySelector('.health-track i').style.width=r.after/C(originalA).stats.HP*100+'%';
  const dmg=$('.cinema-damage');Object.assign(dmg.style,{left:ar.x-sr.x+'px',top:ar.y-sr.y+'px',right:'auto',bottom:'auto',width:ar.width+'px'});dmg.textContent='−'+r.damage;
  motion(dmg,[{opacity:0,transform:'translateY(12px)'},{offset:.2,opacity:1,transform:'translateY(0)'},{offset:.8,opacity:1,transform:'translateY(-15px)'},{opacity:0,transform:'translateY(-25px)'}],1800);
  verdict.textContent='ATTACKER −'+r.damage+' HP · DEFENDER 0 DAMAGE';await cinemaHold(1900);if(!live())return;
  if(r.ko){await motion(attacker,[{opacity:1},{opacity:.2,filter:'grayscale(1)'}],650);if(!live())return}
  if(M().phase==='roundResult')audio.play('win');
 });
}
