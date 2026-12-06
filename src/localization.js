// English-only UI requested by the author. Pokémon, moves, and player names remain data.
const tr=(key,vars)=>window.MableI18n.t(key,vars);
function englishSavedText(value){
 if(typeof value!=='string')return value;
 if(LEGACY_ENGLISH[value])return LEGACY_ENGLISH[value];
 return value.replace(/(\d+) kartu ditukar/g,'$1 cards traded').replace(/Blok tepat\./g,'Good block.').replace(/^Tembus$/,'Pierce');
}
function normalizeEnglishSave(s){
 const round=r=>{if(r?.reason)r.reason=englishSavedText(r.reason)};
 for(const h of s.history||[]){if(typeof h.trade==='string')h.trade=englishSavedText(h.trade);(h.rounds||[]).forEach(round)}
 const m=s.match;if(m){
  if(m.phase==='leadPick'){m.leadCandidate=null;m.phase='pass';m.gate={p:m.leadP,next:'leadPick',message:'Choose your secret starter.'}}
  m.recoverGuard??={};m.actionCooldowns??=[{},{}];
  if(m.pending){const previous=m.pending.timingPeriodMs||300;m.pending.timingElapsedMs=(m.pending.timingElapsedMs||0)*DEFENSE_PERIOD_MS/previous;m.pending.timingPeriodMs=DEFENSE_PERIOD_MS;}

  if(m.pending?.mode==='pierce'){
   m.pending=null;m.attackType=null;m.phase='pass';m.gate={p:m.turn,next:'attack',message:'Choose a move. Recover replaces Pierce.'};
  }

  if(m.trade)m.trade.status=englishSavedText(m.trade.status);
  if(m.gate)m.gate.message=englishSavedText(m.gate.message);
  if(typeof m.reason==='string')m.reason=englishSavedText(m.reason);if(typeof m.last==='string')m.last=englishSavedText(m.last);
  if(m.pending?.moveName)m.pending.moveName=englishSavedText(m.pending.moveName);
  if(m.resolution?.moveName)m.resolution.moveName=englishSavedText(m.resolution.moveName);
  (m.rounds||[]).forEach(round);
 }
 return s;
}
