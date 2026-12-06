const assert=require('assert'),path=require('path');
module.exports=async({page,baseURL,outputDir})=>{
 const ctx=await page.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const p=await ctx.newPage();
 // Serve the same verified recordings as the mobile host in this isolated browser.
 const fs=require('fs'),crypto=require('crypto'),routes=new Map();
 for(const id of ['rift_match_mvp_intro','trainer1_name_150']){
   const bytes=fs.readFileSync(path.join(__dirname,'../assets',id+'.m2a'));
   routes.set(crypto.createHash('sha256').update(bytes).digest('hex'),bytes);
 }
 await ctx.route('https://mable-mobile.invalid/assets/**',async route=>{
   const bytes=routes.get(route.request().url().split('/').pop().split('.')[0]);
   if(bytes)await route.fulfill({body:bytes,contentType:'audio/mpeg',headers:{'access-control-allow-origin':'*'}});else await route.abort();
 });
 await p.goto(baseURL);
 await p.locator('[data-action=new]').click();await p.locator('#name0').fill('Ari');await p.locator('#name1').fill('Rin');
 await p.locator('[data-action=deal]').click();
 const info=await p.evaluate(()=>{
   stopArenaMotion();const m=M();
   m.hands=[Array.from({length:20},(_,i)=>i+20),Array.from({length:20},(_,i)=>i)];m.teams=m.hands.map(h=>h.slice(0,3));m.active=m.teams.map(t=>t[0]);m.used=m.teams.flat();
   m.hp={};for(const id of m.used)m.hp[id]=C(id).stats.HP;
   m.round=3;m.score=[1,1];m.turn=0;m.moves=1;m.tieP=0;m.recoverGuard={};m.phase='defend';
   m.hp[m.active[0]]=1;m.hp[m.teams[0][1]]=0;m.hp[m.teams[0][2]]=0;
   m.pending={mode:'physical',type:'Normal',zoneOrder:['full','block','counter']};
   for(const [side,t] of m.teams.entries())for(const id of t)recordAppearance(m,side,id);
   recordAppearance(m,1,m.teams[1][1]).damage=180;
   playResolution=()=>render();arenaDefend('counter',5/6);
   const id=m.active[1];return {id,number:C(id).number,name:C(id).name};
 });
 await p.locator('[data-action=finish]').click();
 assert.match(await p.locator('.round-victory h1').innerText(),/Congratulations,\s+Rin/);
 assert.equal(await p.locator('.mvp-spotlight h2').innerText(),info.name);
 assert.deepEqual(await p.evaluate(()=>M().mvp),{id:info.id,ko:1,damage:1});
 await p.screenshot({path:path.join(outputDir,'match-mvp.png')});
 await p.waitForFunction(number=>audio.mixStatus().events.some(e=>e.kind==='cry'&&+e.key===number),info.number,{timeout:18000}).catch(async e=>{throw Error(JSON.stringify(await p.evaluate(()=>({phase:M().phase,events:audio.mixStatus().events,status:audio.speechStatus(),cry:audio.cryStatus()}))))});
 const keys=await p.evaluate(()=>audio.mixStatus().events.map(e=>e.key));
 assert(keys.indexOf('mvp')>=0&&keys.indexOf('trainer1_name_'+info.number)>keys.indexOf('mvp'));
 await p.evaluate(()=>{render();finish()});
 assert.equal(await p.evaluate(()=>model.history.length),1);
 await p.close();const reopened=await ctx.newPage();await reopened.goto(baseURL);await reopened.waitForSelector('[data-action=new]');
 assert.deepEqual(await reopened.evaluate(()=>model.history[0].mvp),{id:info.id,ko:1,damage:1});await ctx.close();
};
