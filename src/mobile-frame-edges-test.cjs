const assert=require('assert'),path=require('path');
module.exports=async({page,baseURL,outputDir})=>{
 const ctx=await page.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const p=await ctx.newPage();await p.goto(baseURL);await p.waitForSelector('[data-action=new]');
 for(const [width,height,crop] of [[320,568,0],[390,844,0],[504,1092,110]]){
  await p.setViewportSize({width,height});
  await p.evaluate(({crop,height})=>postMessage({type:'mable:host-geometry',version:1,canvas:{width:504,height},visibleRect:{x:0,y:crop,width:504,height:height-2*crop}},'*'),{crop,height});
  for(const viewName of ['home','names','help']){
   await p.evaluate(name=>{view=name;saveStatus='blocked';render()},viewName);
   await p.waitForFunction(c=>Math.abs(document.querySelector('[data-game-root]').getBoundingClientRect().top-c)<1,crop);
   const bounds=await p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect().toJSON();
    return {crest:rect('.arena-sky-crest svg'),footer:rect('#save-footer'),warning:rect('.save-notice span'),content:rect('#content')};
   });
   for(const box of [bounds.crest,bounds.footer,bounds.warning]){
    assert(box.width>0&&box.height>0&&box.y>=crop&&box.bottom<=height-crop+1);
    assert(box.x>=0&&box.right<=width+1);
   }
   assert(bounds.content.bottom<=bounds.footer.top-1);
   await p.screenshot({path:path.join(outputDir,viewName+'-'+width+'.png')});
   await p.evaluate(()=>{saveStatus='saved';syncSaveFooter()});
   assert(await p.locator('#save-footer').isHidden());
   assert((await p.locator('#content').boundingBox()).height>bounds.content.height);
  }
 }
 await ctx.close();
};
