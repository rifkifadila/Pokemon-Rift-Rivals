// Shared UI symbols: live text stays separate from the emblem.
function uiIcon(name){const paths={
 cards:'<rect x="2" y="4" width="16" height="19" rx="2" fill="#8abcec" stroke="#102346"/><rect x="6" y="1" width="16" height="20" rx="2" fill="#2158b3" stroke="#102346"/><path d="M8 15C7 5 21 4 20 12C18 19 8 18 10 11" stroke="#8dcff2" stroke-width="2"/><circle cx="14" cy="11" r="5" fill="#fff9ee" stroke="#102346" stroke-width="1.5"/><path d="M9 11a5 5 0 0 1 10 0Z" fill="#ed3d42" stroke="none"/><path d="M9 11h10" stroke="#102346" stroke-width="1.5"/><circle cx="14" cy="11" r="1.8" fill="#fff9ee" stroke="#102346" stroke-width="1.2"/>',

 trade:'<path d="M3 7h17l-4-4M21 17H4l4 4M20 7l-4 4M4 17l4-4"/>',
 field:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M9 5v14m6-14v14"/>',
 swords:'<path d="m4 3 5 2 10 13-3 3L5 8zM20 3l-5 2-4 5m-3 4-3 4 3 3 3-4M3 19l2 2m14-2 2 2"/>',
 trophy:'<path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3v3c0 3 2 4 5 4m9-7h4v3c0 3-2 4-5 4M12 15v5m-4 1h8"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 pause:'<path d="M8 5v14M16 5v14"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
 home:'<path d="m3 10 9-7 9 7M5 9v12h14V9m-10 12v-7h6v7"/>',
 shield:'<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6z"/>',
 crown:'<path d="m3 6 5 4 4-7 4 7 5-4-2 13H5zM5 16h14"/>'};return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.cards}</svg>`}
function arenaEmblem(){return `<svg class="arena-emblem" viewBox="0 0 120 100" aria-hidden="true"><path class="emblem-wing" d="M48 26 8 18l15 18 23 6L14 39l18 19 19 3m21-35 40-8-15 18-23 6 32-3-18 19-19 3"/><path class="emblem-shield" d="m60 6 30 15-4 42-26 30-26-30-4-42z"/><path class="emblem-core" d="m60 22 18 10-3 25-15 18-15-18-3-25z"/><circle cx="60" cy="47" r="11"/><path d="M49 47h22"/><circle cx="60" cy="47" r="4"/></svg>`}
function homeMarkup(){const resume=M()&&!M().awarded;return `<div class="titlecopy tournament-home center"><div class="brand">${arenaEmblem()}<h1>RIFT<span>RIVALS</span></h1><p class="brand-tag">THE LEGENDARY CARD DUEL</p></div><div class="hero">${[5,0,3].map(id=>`<img src="${C(id).image}" alt="${C(id).name}">`).join('')}<span class="hero-caption">BUILD YOUR TEAM. CLAIM THE ARENA.</span></div><div class="home-meta"><span>40 LEGENDS</span><span>2 PLAYERS</span><span>3 ROUNDS</span></div><div class="home-actions">${button(`${uiIcon('swords')}${resume?'Continue duel':'Start battle'}${uiIcon('arrow')}`,resume?'resume':'new','primary main-cta')}${resume?button('New match','new','quiet'):''}<div class="row">${button(`${uiIcon('trophy')}Records`,'history','utility')}${button(`${uiIcon('info')}How to play`,'help','utility')}</div></div><p class="home-foot">Pass & play · One phone, two trainers</p></div>`}
function handoffMarkup(){const m=M(),p=m.gate.p,next=m.gate.next;const labels={leadPick:m.regroup?'Choose your next fighter':'Choose your secret starter',draft:'Choose your team',attack:'Choose your attack',defend:'Prepare your defense',tradeGive:'Review your cards',tradeTake:'Choose a trade',tradeReview:'Review the offer'};const action=labels[next]||'Continue the duel';return `<div class="handoff tournament-handoff panel center"><div class="handoff-top"><span class="player-tag">PLAYER ${p+1}</span><span class="privacy-tag">${uiIcon('lock')}PRIVATE TURN</span></div><div class="handoff-emblem">${uiIcon(next==='defend'?'shield':next==='attack'?'swords':'cards')}</div><p class="eyebrow">PASS THE PHONE TO</p><h2>${esc(player(p))}</h2><p class="handoff-task">${action}</p><p class="handoff-help">Only ${esc(player(p))} should view the next screen.</p>${button(`I'm ready ${uiIcon('arrow')}`,'ready','primary main-cta')}</div><div class="matchup-strip">${[0,1].map(i=>`<div class="${i===p?'next-player':''}"><span class="player-index">P${i+1}</span><strong>${esc(player(i))}</strong><span>${m.hands[i].length} cards</span></div>`).join('')}</div>${m.round&&next!=='leadPick'?`<details class="roster-drawer"><summary>Teams on the field</summary>${rosterButton()}</details>`:''}`}
const arenaCrest=document.querySelector('.arena-sky-crest');
const saveFooter=document.querySelector('#save-footer');
function measureSaveFooter(){
 const world=document.querySelector('#world');
 world.style.setProperty('--save-footer-height',saveFooter.offsetHeight+'px');
}
function syncSaveFooter(){
 const show=saveStatus==='blocked'||saveStatus==='error';
 if(show===!saveFooter.hidden)return;
 saveFooter.hidden=!show;
 saveFooter.innerHTML=show?`<div class="save-notice">${uiIcon('info')}<span>Progress isn’t saving. Keep this game open.</span></div>`:'';
 measureSaveFooter();
}
if(window.ResizeObserver)new ResizeObserver(measureSaveFooter).observe(saveFooter);
function decorateUI(){document.querySelectorAll('.card-back').forEach(e=>e.innerHTML=cardBackMarkup());const root=$('#world');root.dataset.view=view;root.dataset.phase=M()?.phase||'';$('#arena-pause').innerHTML=uiIcon('pause');const hud=$('.hud');hud.removeAttribute('data-i18n');hud.innerHTML=['match','pause'].includes(view)&&M()?`<span class="live-phase"><span>${stageNames[stagePhase(visiblePhase())]}<small>${M().round?'ROUND '+M().round+' / 3':'MATCH SETUP'}</small></span><span class="hud-score" aria-label="Player 1 ${M().score[0]}, Player 2 ${M().score[1]}"><small>P1 · P2</small><b>${M().score[0]} : ${M().score[1]}</b></span></span>`:`<span>RIFT RIVALS</span>`;hud.prepend(arenaCrest)}
