// Card-first presentation. No changes to damage, drafting or persistence.
let rosterReturn=null,rosterPlayer=0,tradePair=0;
function visualStats(c){return `<div class="stats visual-stats">${[['HP','HP'],['Attack','ATK'],['Defense','DEF'],['Sp. Atk','SPA'],['Sp. Def','SPD'],['Speed','SPE']].map(([key,label])=>`<div class="stat" style="--stat-color:${PALETTE.stats[key]}"><span>${icon(key)}${label}</span><b>${c.stats[key]}</b><i class="stat-track"><i style="width:${Math.min(100,c.stats[key]/255*100)}%"></i></i></div>`).join('')}</div>`}
function cardMoveFacts(c){return `<div class="card-move-facts">${['physical','special'].map(k=>`<div class="card-move-fact"><span>${icon(k==='physical'?'Attack':'Sp. Atk')}${k==='physical'?'Physical':'Special'} · ${icon(c.moves[k].type)}${c.moves[k].type}</span><strong>${esc(c.moves[k].name)}</strong></div>`).join('')}</div>`}
function strategyCard(id,action=null){const c=C(id),chosen=action==='draft'?M().draftCard===id:selected.includes(id);return `<article class="strategy-card hero-card ${chosen?'chosen':''}" data-card="${id}" style="--card-accent:${PALETTE.types[c.types[0]]}"><div class="strategy-art"><img src="${c.image}" alt="${esc(c.name)}"></div><div class="card-identity"><h3>${esc(c.name)}</h3>${chips(c)}</div>${visualStats(c)}${cardMoveFacts(c)}<div class="card-action-row">${action?button(chosen?'Selected ✓':action==='draft'?'Choose':action==='swapTo'?'Switch in':'Select',action+':'+id,chosen?'card-select selected-choice':'card-select').replace('<button ','<button aria-pressed="'+chosen+'" '):''}${button(uiIcon('info'),'inspect:'+id,'card-details-button').replace('<button ','<button aria-label="Details for '+esc(c.name)+'" ')}</div></article>`}
function rosterButton(){const m=M();return `<button type="button" data-action="roster" class="roster-shortcut">${uiIcon('field')}<span>Teams</span>${[0,1].map(p=>`<span class="team-pips" aria-label="Player ${p+1}: ${slotsFor(p).filter(x=>x!=null).length} selected">${slotsFor(p).map(id=>`<i class="${id!=null?'filled':''}"></i>`).join('')}</span>`).join('')}</button>`}
function draftFocus(){
 const m=M(),p=m.draftP,team=m.teams[p],count=team.filter(id=>id!=null).length;
 const placed=m.phase==='placed',id=placed?m.placement.id:m.draftCard;
 const lineup=team.map((member,i)=>member==null
   ? `<span class="squad-seat vacant" aria-label="Empty team space">${uiIcon('cards')}</span>`
   : `<button type="button" class="squad-seat" data-action="inspect:${member}" data-field="${p}-${i}"><img src="${C(member).image}" alt=""><span>${esc(C(member).name)}</span></button>`).join('');
 const bar=`<div class="draft-toolbar"><strong>${esc(player(p))} · Team ${count}/3</strong>${rosterButton()}</div><div class="draft-lineup">${lineup}</div>`;
 if(id==null)return bar+handPicker(m.hands[p].filter(i=>!m.used.includes(i)),'draft');
 const controls=placed?button(m.placement.complete?'Choose secret starters':'Pass to '+esc(player(1-p)),'placementNext','primary')
   :`<div class="draft-confirm">${button('Back','cancelPick')}${button('Add to team','place:'+team.indexOf(null),'primary')}</div>`;
 return bar+`<div class="single-showcase">${strategyCard(id)}</div>`+controls;
}
function battleFocus(){const m=M(),turn=visualBattle?.turn??m.turn,hp=visualBattle?.hp||m.hp;return `<div class="active-matchup">${[turn,1-turn].map(p=>{const id=m.active[p],c=C(id);return `<article class="active-card hero-card ${p===turn?'attacker':'defender'}" data-field="${p}-${m.teams[p].indexOf(id)}" style="--card-accent:${PALETTE.types[c.types[0]]}"><div class="active-owner"><strong>${esc(player(p))}</strong><span>${p===turn?'ATTACKER':'DEFENDER'}</span></div><button type="button" data-action="inspect:${id}" class="active-art" aria-label="View ${esc(c.name)}"><img src="${c.image}" alt="${esc(c.name)}">${recoverBadge(id)}</button><div class="card-identity"><h3>${esc(c.name)}</h3>${chips(c)}</div>${visualStats(c)}<div class="active-health"><strong class="active-hp" data-hp="${id}">${hp[id]} <small>/ ${c.stats.HP} HP</small></strong><div class="field-hp"><i style="width:${hp[id]/c.stats.HP*100}%"></i></div></div></article>`}).join('')}</div><div class="battle-reference-row">${button('Type guide','guide','guide-open')}${rosterButton()}</div>`}
function detailShowcase(c){return `<div class="detail-showcase"><div class="single-showcase"><article class="hero-card detail-hero" style="--card-accent:${PALETTE.types[c.types[0]]}"><div class="card-identity"><h2>${esc(c.name)}</h2>${chips(c)}<span class="stat-total">Total ${c.stats.Total}</span></div><img class="detail-art" src="${c.image}" alt="${esc(c.name)}">${visualStats(c)}${cardMoveFacts(c)}</article></div>${button('Back to cards','detailClose','primary')}</div>`}
function rosterOpen(){rosterReturn={view,detail,page,scroll:$('#content').scrollTop};rosterPlayer=actor();view='roster';detail=null;audio.stopSpeech();render()}
function rosterClose(){const old=rosterReturn;rosterReturn=null;view=old?.view||'match';detail=old?.detail??null;page=old?.page??0;render();$('#content').scrollTop=old?.scroll||0}
function teamShowcase(p){return `<div class="team-showcase">${slotsFor(p).map((id,s)=>id==null?`<div class="empty-team-card"><b>${s+1}</b>${teamSlotLabel(s)}</div>`:`<div class="team-showcase-slot"><span class="team-slot-tag">${s+1} · ${teamSlotLabel(s)}${M().hp[id]!=null?' · '+M().hp[id]+' HP':''}</span>${strategyCard(id)}</div>`).join('')}</div>`}
function rosterMarkup(){return `<div class="roster-tabs">${[0,1].map(p=>button(esc(player(p)),'rosterTab:'+p,rosterPlayer===p?'selected-choice':'').replace('<button ','<button aria-pressed="'+(p===rosterPlayer)+'" ')).join('')}${button('Back','rosterClose','primary')}</div>${teamShowcase(rosterPlayer)}`}
function introShowcase(){const m=M();return `<div class="draft-toolbar"><strong>${esc(player(m.turn))} ${m.regroup?'attacks next':'attacks first'}</strong>${rosterButton()}</div>${battleFocus()}${button(m.regroup?'Continue battle':'Begin battle','battleGo','primary')}`}
function swapShowcase(){const m=M(),q=1-m.turn;return `<div class="draft-toolbar"><strong>${esc(player(q))} · Switch Pokémon</strong></div><div class="swap-showcase">${m.teams[q].filter(id=>id!==m.active[q]&&m.hp[id]>0).map(id=>strategyCard(id,'swapTo')).join('')}</div>${button('Back','defenseBack')}`}
function tradeReviewShowcase(){const m=M(),count=m.trade.give.length;tradePair=Math.max(0,Math.min(tradePair,count-1));return `<div class="draft-toolbar"><strong>Review trade · ${tradePair+1}/${count}</strong></div><div class="trade-pair"><div><span class="trade-direction">${uiIcon('arrow')} YOU RECEIVE</span>${strategyCard(m.trade.give[tradePair])}</div><div><span class="trade-direction">${uiIcon('trade')} YOU GIVE</span>${strategyCard(m.trade.take[tradePair])}</div></div><div class="hand-pages">${button('‹','tradePairPrev','',tradePair===0)}<span>${count} pair${count===1?'':'s'}</span>${button('›','tradePairNext','',tradePair===count-1)}</div><div class="row">${button('Accept','acceptTrade','primary')}${button('Decline','rejectTrade')}</div>`}
function tradeDoneShowcase(){const m=M();if(!m.trade.status.includes('traded'))return `${taskCue(m.trade.status,'Your decks are ready.','✓')}${button('Continue to draft','tradeContinue','primary')}`;const n=m.trade.give.length;tradePair=Math.max(0,Math.min(tradePair,n-1));return `${taskCue(m.trade.status,'Trade complete','✓')}<div class="trade-pair"><div><span class="trade-direction">${esc(player(1-m.tradeP))} RECEIVED</span>${strategyCard(m.trade.give[tradePair])}</div><div><span class="trade-direction">${esc(player(m.tradeP))} RECEIVED</span>${strategyCard(m.trade.take[tradePair])}</div></div><div class="hand-pages">${button('‹','tradePairPrev','',tradePair===0)}<span>${tradePair+1} / ${n}</span>${button('›','tradePairNext','',tradePair===n-1)}</div>${button('Continue to draft','tradeContinue','primary')}`}
let lobbyFeatured=0;
function homeMarkup(){const resume=M()&&!M().awarded,m=M();return `<div class="titlecopy duel-menu"><div class="duel-brand"><p class="duel-kicker">${DUEL_POOL.length} CARDS · 15 PER TRAINER</p><h1>RIFT<span>RIVALS</span></h1><div class="duel-format"><span>2 PLAYERS</span><span>1 PHONE</span><span>3 ROUNDS</span></div></div><div class="duel-menu-actions">${resume?`<div class="resume-ticket"><span>DUEL IN PROGRESS</span><strong>${m.names.map(esc).join(' <i>vs</i> ')}</strong><p>Round ${m.round||1} · ${m.score.join(' : ')}</p></div>`:''}${button(`${uiIcon('swords')}<span>${resume?'Resume duel':'Start duel'}</span>${uiIcon('arrow')}`,resume?'resume':'new','primary duel-play')}${resume?button(`${uiIcon('cards')}<span>New duel</span>`,'new','duel-new'):''}<div class="duel-utilities">${button(`${uiIcon('trophy')}<span>Records</span>`,'history','duel-utility')}${button(`${uiIcon('info')}<span>Battle guide</span>`,'help','duel-utility')}</div><p class="duel-instruction">Build your team. Read your rival. Win the arena.</p></div></div>`}

let lobbyDetail=null;

function secretLeadMarkup(){
 const m=M(),p=m.leadP;
 const options=eligibleFighters(m,p).map(id=>{
   const c=C(id),chosen=m.leadCandidate===id,hp=m.regroup?m.hp[id]:c.stats.HP;
   return `<button type="button" class="fighter-option" data-action="leadSelect:${id}" aria-pressed="${chosen}"><img src="${c.image}" alt=""><span><strong>${esc(c.name)}</strong>${chips(c)}<small>${hp} / ${c.stats.HP} HP</small></span><b>${chosen?'✓':'○'}</b></button>`;
 }).join('');
 return `<div class="draft-toolbar"><strong>${esc(player(p))} · ${m.regroup?'Next fighter':'Secret starter'}</strong></div><p class="note">${m.regroup?'Choose a surviving teammate.':'Choose your opening Pokémon.'} Both choices are revealed together.</p><div class="fighter-options">${options}</div>${button(m.regroup?'Lock fighter':'Lock secret starter','lockLead','primary',m.leadCandidate==null)}`;
}


// Decorate visible text only, keeping search values, spoken names and alt text intact.
function highlightMega(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),matches=[];
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(/\bmega\b/i.test(node.data)&&!node.parentElement.closest('mark,svg,option,textarea'))matches.push(node);
 }
 for(const node of matches){
  const fragment=document.createDocumentFragment();
  for(const word of node.data.split(/(\bmega\b)/i)){
   if(word.toLowerCase()==='mega'){
    const badge=document.createElement('mark');badge.className='mega-badge';badge.textContent=word;fragment.append(badge);
   }else fragment.append(word);
  }
  node.replaceWith(fragment);
 }
}
