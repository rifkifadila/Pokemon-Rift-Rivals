const assert=require('assert'),path=require('path');module.exports=async({page,baseURL,outputDir})=>{
const ctx=await page.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});let p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(baseURL);await p.waitForSelector('[data-action=new]');await p.evaluate(()=>{audio.setMuted(true);startMatch('Alex','Riley');stopArenaMotion();playResolution=()=>render();window.setupRecover=(turn=0)=>{stopArenaMotion();const m=M();m.hands=[Array.from({length:20},(_,i)=>i),Array.from({length:20},(_,i)=>i+20)];m.teams=m.hands.map(t=>t.slice(0,3));m.active=m.teams.map(t=>t[0]);m.used=m.teams.flat();m.hp={};m.used.forEach(id=>m.hp[id]=C(id).stats.HP);m.recoverGuard={};m.actionCooldowns=[{},{}];m.turn=turn;m.tieP=turn;m.moves=0;m.round=1;m.score=[0,0];m.rounds=[];m.phase='attack';m.pending=null;m.resolution=null;view='match';detail=null;render()};setupRecover()});
await p.evaluate(()=>{runMotion=()=>{};motion=()=>Promise.resolve();window.layoutState=(state)=>{setupRecover();const m=M();if(['home','names','pause','help'].includes(state)){view=state}else{view='match';m.phase=state;if(state==='draft'){m.teams=[[null,null,null],[null,null,null]];m.used=[];m.draftP=0;m.draftCard=null}if(state==='defend'){m.pending={mode:'physical',type:'Psychic',moveName:'Psycho Cut',zoneOrder:['full','block','counter'],timingStarted:false,timingElapsedMs:0}}if(state==='roundResult'){m.roundWinner=0;m.reason='All opposing Pokémon defeated.';m.score=[1,0];m.rounds=[{round:1,winner:0}]}}render();$('#content').scrollTop=0;}});
for(const [w,h] of [[320,568],[360,640],[375,667],[390,844],[412,915],[430,932]]){
await p.setViewportSize({width:w,height:h});
for(const state of ['home','names','attack','draft','defend','pause','help','roundResult']){
await p.evaluate(state=>layoutState(state),state);await p.waitForTimeout(80);
const root=await p.locator('[data-game-root]').boundingBox();assert(root.y>=-1&&root.y+root.height<=h+1,'root '+w+state+JSON.stringify(root)+JSON.stringify(await p.evaluate(()=>({ih:innerHeight,vh:visualViewport.height,scale:visualViewport.scale,top:visualViewport.offsetTop}))));
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
const buttons=p.locator('#content button:visible:not(:disabled)');
for(let i=0;i<await buttons.count();i++){const b=buttons.nth(i);await b.scrollIntoViewIfNeeded();const r=await b.boundingBox();assert(r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,`unreachable ${w} ${state} ${await b.innerText()} ${JSON.stringify(r)}`);assert(await b.evaluate(e=>e.scrollWidth<=e.clientWidth+3),'label overflow '+state);}
await p.evaluate(()=>$('#content').scrollTop=0);
if([320,390,430].includes(w)&&['home','attack','defend','pause','roundResult'].includes(state))await p.screenshot({path:path.join(outputDir,`${state}-${w}.png`)});
}
}
// A cover-cropped iframe keeps its layout height even when both ends are hidden.
await p.setViewportSize({width:504,height:1092});
const sendCrop = async (y,height) => p.evaluate(({y,height}) => window.postMessage({
  type:'mable:host-geometry',version:1,canvas:{width:504,height:1092},
  visibleRect:{x:0,y,width:504,height}
},'*'),{y,height});
await sendCrop(112,820);
await p.waitForFunction(()=>document.querySelector('[data-game-root]').getBoundingClientRect().top===112);
let cropped=await p.locator('[data-game-root]').boundingBox();
assert.equal(cropped.height,820);
await p.evaluate(()=>layoutState('draft'));
const lastAction=p.locator('#content button:visible:not(:disabled)').last();
await lastAction.scrollIntoViewIfNeeded();
const actionBox=await lastAction.boundingBox();
assert(actionBox.y>=112&&actionBox.y+actionBox.height<=933);
await sendCrop(0,1092);
await p.waitForFunction(()=>document.querySelector('[data-game-root]').getBoundingClientRect().height===1092);
// Simulate browser/keyboard shrinking the visual viewport without a layout resize.
await p.setViewportSize({width:390,height:844});await p.evaluate(()=>{layoutState('names');Object.defineProperty(visualViewport,'height',{configurable:true,value:450});visualViewport.dispatchEvent(new Event('resize'))});assert(Math.abs((await p.locator('[data-game-root]').boundingBox()).height-450)<1);await p.evaluate(()=>{delete visualViewport.height;visualViewport.dispatchEvent(new Event('resize'))});assert(Math.abs((await p.locator('[data-game-root]').boundingBox()).height-844)<1);
await p.evaluate(()=>layoutState('home'));const b=p.locator('[data-action=new]'),box=await b.boundingBox();const cdp=await ctx.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await p.waitForTimeout(50);assert(await b.evaluate(e=>e.classList.contains('is-down')));await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});assert(await b.evaluate(e=>!e.classList.contains('is-down')));assert.deepEqual(errors,[]);await ctx.close();};
