// Illustrated cut-in: gameplay is committed before this cosmetic sequence.
function showStrikeVerdict(stage,kind){
 const labels={critical:'CRITICAL HIT!',block:'BLOCK',miss:'MISS',counter:'COUNTER'};
 const badge=document.createElement('div');
 badge.className='strike-verdict '+kind;
 badge.setAttribute('aria-hidden','true');
 badge.innerHTML=(kind==='block'?uiIcon('shield'):kind==='counter'?uiIcon('arrow'):'')+labels[kind];
 stage.append(badge);
 if(kind==='critical'&&!reducedMotion.matches){
  const target=stage.querySelector('.cinema-enemy img');
  if(target){
   const wave=document.createElement('div');
   wave.className='crit-wave';target.parentElement.append(wave);
   motion(wave,[{opacity:1,scale:'.25'},{offset:.48,opacity:1,scale:'1.03'},{opacity:0,scale:'1.55'}],540).then(()=>wave.remove());
   motion(target,[{filter:'contrast(2.6) saturate(.25) brightness(1.65)',scale:'1.1'},{offset:.19,filter:'contrast(2.2) brightness(1.4)',scale:'1.1'},{offset:.38,translate:'14px -8px',rotate:'5deg'},{translate:'0 0',rotate:'0deg',scale:'1',filter:'none'}],540);
  }
  motion(stage,[{translate:'0 0'},{offset:.28,translate:'-6px 3px'},{offset:.6,translate:'4px -2px'},{translate:'0 0'}],230);
 }
 if(!reducedMotion.matches)motion(badge,[{opacity:0,scale:kind==='critical'?'1.55':'.85',translate:kind==='miss'?'-24px 0':'0 5px'},{offset:.32,opacity:1,scale:'1',translate:'0 0'},{opacity:1}],300);
}
const FEATURED_MOVES={
 '150:mega_mewtwo_x':['Psystrike','x'],
 '384:mega_rayquaza':['Dragon Ascent','ray'],
 '150:form_mega_mewtwo_y':['Psystrike','y'],
 '382:form_primal_kyogre':['Origin Pulse','ky'],
 '383:form_primal_groudon':['Precipice Blades','gr'],
 '800:form_ultra_necrozma':['Photon Geyser','ultra'],
 '493:standard':['Judgment','arceus'],
 '646:form_black_kyurem':['Freeze Shock','black'],
 '646:form_white_kyurem':['Ice Burn','white'],
 '888:form_crowned_sword_zacian':['Behemoth Blade','zacian'],
 '889:form_crowned_shield_zamazenta':['Behemoth Bash','zama'],
 '998:form_mega_baxcalibur':['Glaive Rush','bax'],
 '1024:form_stellar_form_terapagos':['Tera Starstorm','tera'],
 '150:standard':['Psystrike','mew'],
 '250:standard':['Sacred Fire','hooh'],
 '249:standard':['Aeroblast','lugia'],
 '384:standard':['Dragon Ascent','raybase'],
 '483:standard':['Roar of Time','dialga'],
 '484:standard':['Spacial Rend','palkia'],
 '487:altered':['Shadow Force','giratina'],
 '643:standard':['Blue Flare','reshiram'],
 '716:standard':['Moonblast','xerneas'],
 '792:standard':['Moongeist Beam','lunala'],
 '717:standard':['Oblivion Wing','yveltal'],
 '791:standard':['Sunsteel Strike','solgaleo'],
 '487:form_origin_forme_giratina':['Shadow Force','origiratina'],
 '383:standard':['Precipice Blades','groubase'],
 '382:standard':['Origin Pulse','kyobase'],
 '1007:standard':['Collision Course','koraidon'],
 '646:standard':['Glaciate','kyurembase']
};
function signatureMarkup(r){
 const feature=FEATURED_MOVES[C(r.a).uid];
 if(!feature)return '';
 const signature=feature[0]===r.moveName;
 const shot=i=>document.getElementById('shot-'+feature[1]+'_'+i)?.textContent;
 const frames=[signature?shot(0):C(r.a).image,shot(signature?1:2)];
 if(frames.some(src=>!src))return '';
 return '<div class="signature-film" data-film="'+feature[1]+'" aria-hidden="true">'+frames.map(src=>'<img alt="" src="'+src+'">').join('')+'</div>';
}
async function signatureRelease(stage){
 const film=stage.querySelector('.signature-film');
 if(!film)return;
 film.dataset.shot='release';
 await cinemaHold(760);
 film.hidden=true;
}
function cinemaHealth(r,attacker){const id=attacker?r.a:r.d,p=attacker?r.p:r.q,hp=attacker?r.oldHP[r.a]:r.before;return `<div class="duel-health ${attacker?'attacker':'defender'}" data-health="${attacker?'attacker':'defender'}"><span class="role-tag">${attacker?'ATTACKER':'DEFENDER'} · ${esc(player(p))}</span><div class="health-name"><b>${esc(C(id).name)}</b><strong>${hp} / ${C(id).stats.HP} HP</strong></div><div class="health-track"><i style="width:${hp/C(id).stats.HP*100}%"></i></div></div>`}
function cinemaMarkup(r){if(r.counter)return counterCinemaMarkup(r);return `<div class="cinema" data-outcome="${r.outcome}" data-beat="summon" style="--tone:${PALETTE.types[r.type]}"><div class="cinema-heading"><span class="cinema-kicker">${r.counter?'COUNTER · ':''}ROUND ${M().round} · <b class="attack-name">${esc(C(r.a).name)}</b> → <b class="defend-name">${esc(C(r.d).name)}</b></span><h2>${esc(r.moveName||'Attack')}</h2><span class="cinema-type">${icon(r.type)} ${r.type} · ${r.mode==='special'?'Special attack':'Physical attack'}</span></div><div class="duel-healths">${cinemaHealth(r,true)}${cinemaHealth(r,false)}</div><div class="cinema-stage ${FEATURED_MOVES[C(r.a).uid]?'shared-duel':''}" style="--duel-plate:url(${document.getElementById('duel-plate')?.textContent||''})"><div class="cinema-orbit"></div>${signatureMarkup(r)}<div class="cinema-actor cinema-enemy defender"><div class="actor-role">DEFENDER</div>${duelActor(r.d,'enemy')}<span>${esc(C(r.d).name)}</span></div><div class="cinema-actor cinema-hero attacker"><div class="actor-role">ATTACKER</div>${duelActor(r.a,'hero')}<span>${esc(C(r.a).name)}</span></div><div class="cinema-projectile ${r.mode}"></div><div class="cinema-shield">${uiIcon('shield')}<svg class="shield-crack" viewBox="0 0 100 100" aria-hidden="true"><path d="m55 8-15 28 20 9-25 20 14 27M60 45l21-8M35 65l-20-8"/></svg></div><div class="cinema-damage"></div></div><div class="guard-result" aria-live="polite"></div><div class="cinema-caption" aria-live="polite">${esc(C(r.a).name)} prepares to attack</div><div class="cinema-beats"><span data-step="summon">Reveal</span><span data-step="charge">Charge</span><span data-step="strike">Strike</span><span data-step="impact">Impact</span></div></div>`}
function cinemaBeat(name,caption){let el=$('.cinema');if(!el)return;el.dataset.beat=name;$('.cinema-caption').textContent=caption;highlightMega($('.cinema-caption'));el.querySelectorAll('[data-step]').forEach(n=>n.classList.toggle('current',n.dataset.step===name))}
function cinemaHold(ms){let el=$('.cinema');if(!el||document.hidden)return Promise.resolve();let a=el.animate([{opacity:1},{opacity:1}],{duration:ms*(reducedMotion.matches?.65:1)});motions.add(a);return a.finished.catch(()=>{}).then(()=>{motions.delete(a);a.cancel()})}
async function playResolution(r){
 if(r.timingPosition!=null&&$('.defense-timing')){
  const panel=$('.defense-timing');await runMotion(async()=>{await motion(panel,[{opacity:1},{opacity:1}],700)});
  if(view!=='match'||document.hidden||M()?.resolution!==r)return;
 }

 if(r.counter)return playCounterResolution(r);
 const oldRect=pointRect($('[data-field="'+r.p+'-0"]')?.getBoundingClientRect());
 visualBattle={turn:r.p,teams:r.oldTeams.map(t=>t.slice()),hp:{...r.oldHP},caption:'',cinema:r};render();
 await runMotion(async live=>{
  const hero=$('.cinema-hero'),enemy=$('.cinema-enemy'),scene=$('.cinema-stage');if(!hero||!enemy)return;
  const hr=pointRect(hero.getBoundingClientRect()),er=pointRect(enemy.getBoundingClientRect());
  cinemaBeat('summon',r.counter?'COUNTER! '+C(r.a).name+' reflects '+r.moveName:r.swap?C(r.d).name+' switches in — '+C(r.a).name+' takes aim':C(r.a).name+' steps out of the card');
  audio.play('place',{volume:.5});
  await Promise.all([motion(hero,[{opacity:0,transform:`translate(${oldRect&&!scene.classList.contains('shared-duel')?oldRect.x-hr.x:0}px,${oldRect&&!scene.classList.contains('shared-duel')?oldRect.y-hr.y:8}px) scale(.35)`},{opacity:1,transform:'translate(0,0) scale(1)'}],900),motion(enemy,[{opacity:0,transform:'translateY(-25px) scale(.85)'},{opacity:1,transform:'translateY(0) scale(1)'}],900)]);if(!live())return;
  cinemaBeat('summon',player(r.q)+': '+(r.swap?'“Come back! Go, '+C(r.d).name+'!”':'“Brace yourself!”'));
  await audio.trainer(r.q,r.swap?'swap':'guard',cardVoiceKey(r.d));if(!live())return;
  const order=C(r.a).name+', use '+r.moveName+'!';
  cinemaBeat('charge',player(r.p)+': “'+order+'”');
  await audio.trainer(r.p,'attack',cardVoiceKey(r.a),r.moveName);if(!live())return;
  cinemaBeat('charge',C(r.a).name+' responds…');
  await audio.playCry(cardVoiceKey(r.a));if(!live())return;
  motion(hero,[{filter:'brightness(1)'},{filter:'brightness(1.35)'},{filter:'brightness(1)'}],1500);
  await cinemaHold(1300);if(!live())return;
  for(let i=0;i<6&&live()&&(audio.cryStatus().active||audio.cryStatus().loading);i++)await cinemaHold(200);if(!live())return;
  cinemaBeat('strike',(r.moveName||'Attack')+'!');
  const dx=er.x+er.width/2-hr.x-hr.width/2,dy=er.y+er.height/2-hr.y-hr.height/2;
  if(!scene.classList.contains('shared-duel')&&r.mode==='physical'&&!reducedMotion.matches)motion(hero,[{transform:'translate(0,0)'},{offset:.25,transform:'translate(-12px,18px) scale(1.04)'},{offset:.7,transform:`translate(${dx*.6}px,${dy*.6}px) scale(1.1)`},{transform:'translate(0,0)'}],850);
  await signatureRelease(scene);if(!live())return;
  if(scene.classList.contains('shared-duel'))await duelFlight(r,scene);else await playSpecialStrike(r,hr,er,scene);
  if(!live())return;
  if(r.missed){
   showStrikeVerdict(scene,'miss');
   cinemaBeat('impact','MISS! '+C(r.d).name+' avoids the attack.');
   const verdict=$('.guard-result');verdict.dataset.outcome='miss';verdict.textContent='MISS · no HP lost';
   $('.cinema-damage').textContent='';
   if(!scene.classList.contains('shared-duel'))await motion(enemy,[{transform:'translateX(0)'},{offset:.4,transform:'translateX(32px)'},{transform:'translateX(0)'}],600);
   if(!live())return;await cinemaHold(1100);return;
  }
  cinemaBeat('impact',r.counter?'COUNTER! '+C(r.d).name+' takes the reflected attack!':r.ko?C(r.d).name+' is knocked out!':r.blocked?'Guard holds — damage reduced!':'A direct hit on '+C(r.d).name+'!');
  if(!r.swap)showStrikeVerdict(scene,r.blocked?'block':'critical');
  audio.play('hit');narrateImpact(r);playContactReaction(r,enemy);const aim=actorAim(enemy);playTypedImpact(r,aim.x,aim.y);
  const guard=$('.cinema-shield'),verdict=$('.guard-result');
  const outcome=r.counter?'counter':r.blocked?'blocked':r.swap?'switch':'failed';verdict.dataset.outcome=outcome;verdict.textContent=r.counter?'COUNTER · 100% reflected':r.blocked?'BLOCK · 50% damage reduction':r.swap?'SWITCH · reserve takes the hit':'CRITICAL · 150% damage';if(r.recoverReduced)verdict.textContent+=' · Recover −15%';
  if(!r.swap&&!r.counter&&(!scene.classList.contains('shared-duel')||r.blocked)){guard.classList.toggle('broken',!r.blocked);motion(guard,r.blocked?[{opacity:0,transform:'scale(.8)'},{offset:.35,opacity:1,transform:'scale(1.1)'},{offset:.8,opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.15)'}]:[{opacity:0,transform:'scale(.9)'},{offset:.2,opacity:1,transform:'scale(1)'},{offset:.55,opacity:1,transform:'rotate(-12deg) scale(1.13)'},{opacity:0,transform:'translate(20px,20px) scale(1.4)'}],1200)}
  motion(enemy,[{transform:'translate(0,0)',filter:'brightness(1)'},{offset:.2,transform:'translate(13px,-8px)',filter:'brightness(1.8)'},{offset:.45,transform:'translate(-7px,4px)',filter:'brightness(1.2)'},{transform:'translate(0,0)',filter:'brightness(1)'}],850);
  const dmg=$('.cinema-damage');dmg.textContent='−'+r.damage;motion(dmg,[{opacity:0,transform:'translateY(15px) scale(.6)'},{offset:.2,opacity:1,transform:'translateY(0) scale(1.1)'},{offset:.85,opacity:1,transform:'translateY(-15px)'},{opacity:0,transform:'translateY(-25px)'}],1800);
  $('[data-health="defender"] i').style.width=r.after/C(r.d).stats.HP*100+'%';$('[data-health="defender"] strong').textContent=r.after+' / '+C(r.d).stats.HP+' HP';
  await cinemaHold(1900);if(!live())return;
  if(r.ko){await motion(enemy,[{opacity:1,filter:'grayscale(0)'},{opacity:.2,filter:'grayscale(1)'}],800);if(!live())return}
  // Give the recorded commentary time to finish without blocking forever.
  for(let i=0;i<8&&live()&&(audio.cryStatus().active||audio.speechStatus().playing);i++)await cinemaHold(350);
  if(!live())return;cinemaBeat('impact',r.counter?'COUNTER! '+C(r.d).name+' takes the reflected attack!':r.ko?'Knockout confirmed':r.after+' HP remaining · returning to the field');await cinemaHold(650);
  if(M().phase==='roundResult')audio.play('win');
 });
}
