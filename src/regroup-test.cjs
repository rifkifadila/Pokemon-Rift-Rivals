const assert = require('assert');
module.exports = async ({page:runner,baseURL}) => {
  for (const outcome of ['full','counter']) {
    const ctx=await runner.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    let page=await ctx.newPage();await page.goto(baseURL);await page.waitForSelector('[data-action=new]');
    const initial = await page.evaluate(outcome => {
      audio.setMuted(true); startMatch('Alex','Riley'); stopArenaMotion();
      playResolution = () => render();
      const m=M();
      m.round=1; m.phase='defend'; m.turn=0; m.tieP=0;
      m.teams=m.hands.map(hand=>hand.slice(0,3)); m.active=m.teams.map(t=>t[0]);
      m.used=m.teams.flat(); m.hp={}; m.used.forEach(id=>m.hp[id]=C(id).stats.HP);
      const victim=m.active[outcome==='counter'?0:1];
      m.hp[victim]=1; m.actionCooldowns=[{physical:2},{}]; m.moves=4;
      m.pending={mode:'physical',type:'Normal',zoneOrder:['full','block','counter']};
      arenaDefend(outcome, outcome==='full'?1/6:5/6);
      return {phase:m.phase,hp:m.hp,victim,cd:m.actionCooldowns};
    },outcome);
    assert.equal(initial.phase,'resolved'); assert.equal(initial.hp[initial.victim],0);
    const tap=action=>page.locator('[data-action="'+action+'"]').click();
    await tap('nextTurn');
    for(let n=0;n<2;n++){
      await tap('ready');
      assert.equal(await page.locator('[data-action="leadSelect:'+initial.victim+'"]').count(),0);
      await page.locator('[data-action^="leadSelect:"]').last().click();
      await tap('lockLead');
      if(n===0){await page.close();page=await ctx.newPage();await page.goto(baseURL);await tap('resume');assert.equal(await page.locator('.fighter-option').count(),0);}
    }
    await tap('revealLeads');
    const m=await page.evaluate(()=>M());
    assert.deepEqual(m.hp,initial.hp);assert.deepEqual(m.active,m.leadChoices);
    assert.deepEqual(m.actionCooldowns,initial.cd);assert.equal(m.moves,5);assert.equal(m.turn,1);
    await tap('battleGo');await tap('ready');assert.equal(await page.evaluate(()=>M().phase),'attack');
    await ctx.close();
  }
};
