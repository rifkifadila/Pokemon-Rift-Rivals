const assert=require('assert');
module.exports=async({page,baseURL})=>{
 await page.goto(baseURL);await page.waitForSelector('[data-action=new]');
 const result=await page.evaluate(async()=>{
  const additions=CARDS.filter(c=>c.name.startsWith('Mega '));
  const forms=CARDS.slice(100);
  if(forms.length!==20||forms.some((c,i)=>i&&c.stats.Total>forms[i-1].stats.Total))throw Error('Form ranking');
  for(const card of [...new Set([...additions,...forms])]){
   const testCard=document.createElement('div');testCard.innerHTML=detailShowcase(card);highlightMega(testCard);
   if(testCard.querySelectorAll('h2 .mega-badge').length!==Number(card.name.startsWith('Mega '))||testCard.querySelector('h2').textContent!==card.name)throw Error(card.name+' label');
   const portrait=new Image();portrait.src=card.image;await portrait.decode();
   if(!getCryData()[card.voiceKey])throw Error(card.name+' cry');
   for(const player of [0,1])for(const key of ['name_'+card.voiceKey,...Object.values(card.moves).map(m=>'move_'+m.name.toLowerCase().replace(/[^a-z0-9]+/g,'_'))]){
    const ref=TRAINER_CLIPS['trainer'+player+'_'+key];if(!ref||!document.getElementById('mable-deferred-'+ref.slice(12)))throw Error(card.name+' '+key);
   }
  }
  startMatch('Alex','Rin');stopArenaMotion();const m=M();
  if(new Set(m.hands.flat()).size!==30||m.hands.some(h=>h.length!==15)||m.hands.flat().some(id=>!DUEL_POOL.includes(id)))throw Error('Deal');
  m.hands=[Array.from({length:20},(_,i)=>80+i),Array.from({length:20},(_,i)=>i)];
  m.round=1;m.active=[80,0];m.teams=[m.hands[0].slice(0,3),m.hands[1].slice(0,3)];m.used=m.teams.flat();m.used.forEach(id=>m.hp[id]=C(id).stats.HP);m.phase='attack';m.turn=0;
  render();if(!document.querySelector('.active-card .mega-badge'))throw Error('Missing Mega badge');arenaSelectAttack('special');stopArenaMotion();commit();
  return [CARDS.length,additions.length,m.pending.moveName,valid(model),new Set(CARDS.map(c=>c.uid)).size];
 });
 assert.deepEqual(result,[120,44,'Air Slash',true,120]);
 await page.reload();await page.waitForSelector('[data-action=resume]');assert.deepEqual(await page.evaluate(()=>M().active),[80,0]);
};
