// The painted frame and its immutable zone order are the only STOP authority.
const DEFENSE_PERIOD_MS=240;
const MISS_HALF_DEG=9;
let defenseClock=null;
const TIMING_LAYOUTS=[['full','block','counter'],['full','counter','block'],['block','full','counter'],['block','counter','full'],['counter','full','block'],['counter','block','full']];
const TIMING_ZONE_ART={full:'game-asset://arena_guard_full_icon',block:'game-asset://arena_guard_block_icon',counter:'game-asset://arena_guard_counter_icon'};
const TIMING_ZONE_META={full:{number:1,color:'var(--c-danger)'},block:{number:2,color:'var(--c-info)'},counter:{number:3,color:'var(--c-primary)'}};
function timingZoneOrder(pending=M()?.pending){const order=pending?.zoneOrder;return Array.isArray(order)&&order.length===3&&new Set(order).size===3&&order.every(x=>['full','block','counter'].includes(x))?order:TIMING_LAYOUTS[(M()?.rng>>>0)%6]}
function newTimingOrder(){const m=M(),previous=m.lastTimingOrder?.join(','),choices=TIMING_LAYOUTS.filter(order=>order.join(',')!==previous),order=choices[rand(choices.length)].slice();m.lastTimingOrder=order.slice();return order}

function timingPosition(ms){return ((Number(ms)||0)%DEFENSE_PERIOD_MS+DEFENSE_PERIOD_MS)%DEFENSE_PERIOD_MS/DEFENSE_PERIOD_MS}
function timingOutcome(ms,order=timingZoneOrder()){const degrees=timingPosition(ms)*360,within=degrees%120;if(within<MISS_HALF_DEG||within>=120-MISS_HALF_DEG)return 'miss';return order[Math.floor(degrees/120)]}
function snapshotDefenseClock(){if(defenseClock&&M()?.pending===defenseClock.pending){defenseClock.pending.timingElapsedMs=timingPosition(defenseClock.elapsedMs)*DEFENSE_PERIOD_MS;defenseClock.pending.timingPeriodMs=DEFENSE_PERIOD_MS}}
function suspendDefenseClock(){if(!defenseClock)return;snapshotDefenseClock();cancelAnimationFrame(defenseClock.raf);defenseClock=null}
function timingWheelFill(){const h=MISS_HALF_DEG;return `conic-gradient(var(--c-panel-hi) 0deg ${h}deg,var(--c-panel-edge) ${h}deg ${120-h}deg,var(--c-panel-hi) ${120-h}deg ${120+h}deg,var(--c-panel-edge) ${120+h}deg ${240-h}deg,var(--c-panel-hi) ${240-h}deg ${240+h}deg,var(--c-panel-edge) ${240+h}deg ${360-h}deg,var(--c-panel-hi) ${360-h}deg 360deg)`}
function timingGuardMarkup(){const running=M().pending?.timingStarted,order=timingZoneOrder(),zoneStyle=order.map((id,i)=>'--timing-zone-'+i+':'+TIMING_ZONE_META[id].color).join(';');return `<div class="defense-draw defense-timing"><div class="defense-heading"><strong>${esc(player(1-M().turn))} · Timing Guard</strong></div><div class="timing-console"><div class="timing-wheel" style="${zoneStyle};--timing-wheel-fill:${timingWheelFill()}" role="img" aria-label="Clockwise zones: ${order.map(id=>id==='full'?'critical':id).join(', ')}. White gaps: MISS.">${order.map((id,i)=>`<span class="wheel-number ${['zone-one','zone-two','zone-three'][i]}" data-sector="${i}" data-zone="${id}"><img class="timing-zone-art" src="${TIMING_ZONE_ART[id]}" alt="${id==='full'?'Incoming impact':id==='block'?'Blocking shield':'Reflected attack'}"><b>${TIMING_ZONE_META[id].number}</b></span>`).join('')}<div class="timing-pointer"><i></i></div><div class="timing-hub"></div></div><div class="timing-controls"><div class="timing-legend"><span><i class="zone-full">1</i>Critical · 150%</span><span><i class="zone-block">2</i>Block · −50%</span><span><i class="zone-counter">3</i>Counter · 100%</span><span><i class="zone-miss">×</i>MISS · 15% total</span></div>${button(running?'STOP':'START',running?'timingStop':'timingStart','primary timing-stop')}</div></div><small class="timing-verdict" aria-live="polite">White gaps = MISS · 15% total.</small></div>`}
function paintDefenseClock(clock,elapsed){
 clock.elapsedMs=timingPosition(elapsed)*DEFENSE_PERIOD_MS;
 clock.needle.style.transform=`rotate(${clock.elapsedMs/DEFENSE_PERIOD_MS*360}deg)`;
}
function syncDefenseClock(){
 const pending=M()?.pending,needle=$('.timing-pointer');
 if(view!=='match'||detail!==null||!needle||!pending||!pending.timingStarted||document.hidden||arenaBusy)return;
 const clock={pending,needle,zoneOrder:timingZoneOrder(pending).slice(),elapsedMs:0,startMs:pending.timingElapsedMs||0,startTime:performance.now(),raf:0};
 defenseClock=clock;paintDefenseClock(clock,clock.startMs);
 function frame(time){if(defenseClock!==clock)return;if(document.hidden){suspendDefenseClock();return}paintDefenseClock(clock,clock.startMs+time-clock.startTime);clock.raf=requestAnimationFrame(frame)}
 clock.raf=requestAnimationFrame(frame);
}
function startTimingGuard(){if(view!=='match'||!['defend','swap'].includes(M()?.phase)||!M().pending||arenaBusy)return;if(!M().pending.zoneOrder)M().pending.zoneOrder=timingZoneOrder().slice();M().pending.timingStarted=true;if(!Number.isFinite(M().pending.timingElapsedMs))M().pending.timingElapsedMs=0;commit();render()}
function stopTimingGuard(){
 if(view!=='match'||document.hidden||!defenseClock||arenaBusy||!['defend','swap'].includes(M()?.phase))return;
 const clock=defenseClock,elapsed=clock.elapsedMs,position=timingPosition(elapsed),outcome=timingOutcome(elapsed,clock.zoneOrder);
 // No elapsed-time extrapolation on input: use exactly the last painted frame.
 clock.pending.guardLock={position,outcome,zoneOrder:clock.zoneOrder.slice()};
 clock.pending.timingElapsedMs=position*DEFENSE_PERIOD_MS;clock.pending.timingPeriodMs=DEFENSE_PERIOD_MS;clock.pending.timingStarted=false;
 const needle=$('.timing-pointer');if(needle)needle.style.transform=`rotate(${position*360}deg)`;
 cancelAnimationFrame(clock.raf);defenseClock=null;
 const panel=$('.defense-timing');if(panel)panel.dataset.lockedOutcome=outcome;
 document.querySelectorAll('.wheel-number').forEach(el=>el.classList.toggle('locked-zone',el.dataset.zone===outcome));
 const verdict=$('.timing-verdict');if(verdict)verdict.textContent=outcome==='miss'?'MISS · neither loses HP':outcome==='counter'?'COUNTER · attacker takes reflected damage':outcome==='block'?'BLOCK · defender takes half damage':'CRITICAL · 150% base damage';
 const b=$('.timing-stop');if(b){b.disabled=true;b.textContent=outcome==='full'?'CRITICAL':outcome.toUpperCase()}
 arenaDefend(outcome,position);
}
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-action="timingStop"]');if(b&&!b.disabled&&e.isPrimary!==false&&(e.button===0||e.button===undefined)){e.preventDefault();stopTimingGuard()}});

function timingDuelMarkup(){const m=M();return `<div class="timing-fight-summary">${[m.turn,1-m.turn].map((p,i)=>{const c=C(m.active[p]);return `<button type="button" class="timing-fighter ${i?'defender':'attacker'}" data-action="inspect:${m.active[p]}" aria-label="Details for ${esc(c.name)}"><img src="${c.image}" alt="${esc(c.name)}"><span><small>${i?'DEFENDER':'ATTACKER'}</small><strong>${esc(c.name)}</strong>${recoverBadge(m.active[p])}<b>${m.hp[m.active[p]]} / ${c.stats.HP} HP</b><i class="field-hp"><i style="width:${m.hp[m.active[p]]/c.stats.HP*100}%"></i></i></span></button>`}).join('')}</div>${timingGuardMarkup()}`}
