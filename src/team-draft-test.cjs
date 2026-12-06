const assert=require('assert'),path=require('path');
module.exports=async({page,baseURL,outputDir})=>{
  const ctx=await page.context().browser().newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  const p=await ctx.newPage();await p.goto(baseURL);await p.waitForSelector('[data-action=new]');
  await p.evaluate(()=>{audio.setMuted(true);startMatch('Alex','Riley');stopArenaMotion();arenaStartRound();M().phase='draft';render()});
  for(const width of [320,390]){
    await p.setViewportSize({width,height:width===320?568:844});
    await p.locator('[data-action^="draft:"]').tap();
    const add=p.locator('[data-action^="place:"]');assert.equal(await add.count(),1);await add.scrollIntoViewIfNeeded();
    const box=await add.boundingBox();assert(box.y>=0&&box.y+box.height<=(width===320?569:845));
    await add.tap();await p.waitForSelector('.squad-seat img');assert.equal(await p.locator('.squad-seat').count(),3);
    await p.screenshot({path:path.join(outputDir,'draft-'+width+'.png')});
    await p.locator('[data-action="placementNext"]').tap();await p.locator('[data-action="ready"]').tap();
  }
  await ctx.close();
};
