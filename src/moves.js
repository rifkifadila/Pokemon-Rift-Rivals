function moveFor(card,mode){
 if(mode==='physical'||mode==='special')return card.moves[mode];
 return {name:tr('ui_103'),type:card.types[0]};
}
function moveTile(c,mode){
 const m=moveFor(c,mode),physical=mode==='physical',cooldown=actionCooldown(mode);
 return button(`<span class="move-kind">${icon(physical?'Attack':'Sp. Atk')}${physical?tr('ui_091'):tr('ui_093')}</span><b>${esc(m.name)}</b><small>${cooldown?cooldownLabel(mode):`${icon(m.type)}${m.type} · ${physical?'ATK → DEF':'SPA → SPD'}`}</small>`,'attack:'+mode,'move-tactic',cooldown>0);
}
function moveDetails(c){return `<div class="move-details">${['physical','special'].map(k=>`<div><span>${icon(k==='physical'?'Attack':'Sp. Atk')}${k==='physical'?tr('ui_091'):tr('ui_093')}</span><strong>${esc(c.moves[k].name)}</strong><span>${icon(c.moves[k].type)}${c.moves[k].type}</span></div>`).join('')}</div><p class="small muted">${tr('text_167')}</p>`}
