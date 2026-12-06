const assert=require('node:assert/strict');
const path=require('node:path');
module.exports=async({page,baseURL,outputDir})=>{
 await page.goto(baseURL);
 await page.waitForSelector('[data-action=new]');
 await page.evaluate(()=>{audio.setMuted(true);startMatch('Alex','Rin');stopArenaMotion();view='match'});
 for(const [width,height,a,choice] of [[320,568,12,'counter'],[390,844,19,'miss'],[430,932,38,'block']]){
  await page.setViewportSize({width,height});
  await page.evaluate(({a,choice})=>{
   stopArenaMotion();const m=M(),d=7;
   const [mode,skill]=Object.entries(C(a).moves).find(([,v])=>v.name!==FEATURED_MOVES[C(a).uid][0]);
   Object.assign(m,{turn:0,round:1,active:[a,d],teams:[[a,1,2],[d,3,4]],hp:Object.fromEntries([a,d,1,2,3,4].map(i=>[i,C(i).stats.HP])),moves:0,phase:'defend',resolution:null,
    pending:{mode,moveName:skill.name,type:skill.type,zoneOrder:['full','block','counter']}});
   arenaDefend(choice,choice==='miss'?0:(['full','block','counter'].indexOf(choice)+.5)/3);
  },{a,choice});
  await page.waitForSelector('.shared-duel[data-flight=incoming]');
  const report=await page.evaluate(async()=>{
   const stage=document.querySelector('.shared-duel');
   const failures=[];
   for(let i=0;i<18;i++){
    const b=stage.getBoundingClientRect();
    if(b.top<0||b.bottom>innerHeight+1)failures.push('stage outside viewport');
    for(const im of stage.querySelectorAll('.battle-portrait')){
     const r=im.getBoundingClientRect();
     if(r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1)failures.push('actor outside stage '+im.alt);
    }
    await new Promise(resolve=>setTimeout(resolve,55));
   }
   return [...new Set(failures)];
  });
  assert.deepEqual(report,[]);
  await page.screenshot({path:path.join(outputDir,'skill-'+width+'.png')});
 }
 return {sizes:[320,390,430],motionSamples:54};
};
