const NARRATION={
 mvp:'game-audio://rift_match_mvp_intro',
 deal:'game-audio://arena_en_deal',trade:'game-audio://arena_en_trade',offer:'game-audio://arena_en_offer',draft:'game-audio://arena_en_draft',toss:'game-audio://arena_en_toss',begin:'game-audio://arena_en_begin',attack:'game-audio://arena_en_attack',defend:'game-audio://arena_en_defend',
 block:'game-audio://arena_en_block',ko:'game-audio://arena_en_ko',hit:'game-audio://arena_en_hit',pierce:'game-audio://arena_en_pierce',round:'game-audio://arena_en_round',winner:'game-audio://arena_en_winner',p1:'game-audio://arena_en_p1',p2:'game-audio://arena_en_p2'
};
let narrationStamp='', narrationSuspended=true;
function narratePhase(){
 if(view!=='match'||detail!==null){if(!narrationSuspended){audio.stopCry();audio.stopSpeech();narrationSuspended=true}return}
 const m=M();if(!m||visualBattle)return;
 const stamp=[m.id,m.round,m.phase,m.moves,m.draftP,m.used.length].join(':');
 if(stamp===narrationStamp)return;
 narrationStamp=stamp;narrationSuspended=false;
 let key=null;
 switch(m.phase){
 case'deal':key='deal';break;
 case'tradeGive':case'tradeTake':key='trade';break;
 case'tradeReview':key='offer';break;
 case'toss':key='toss';break;
 case'draft':key='draft';break;
 case'battleIntro':key='begin';break;
 case'pass':key=m.gate.p===0?'p1':'p2';break;
 case'attack':key='attack';break;
 case'defend':case'swap':key='defend';break;
 case'roundResult':key='round';break;
 case'result':if(m.mvp){audio.announceMvp(m.winner,cardVoiceKey(m.mvp.id));return}key='winner';break;
 }
 // Resolve commentary stays audible on the settled board; no repeated speech on rerender.
 if(m.phase==='resolved')return;
 if(key)audio.speak(key,{afterCry:m.phase==='roundResult'||m.phase==='result'});else audio.stopSpeech();
}
function narrateImpact(r){audio.speak(r.ko?'ko':r.blocked?'block':'hit',{afterCry:true})}
