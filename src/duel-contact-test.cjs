const path=require('node:path'),assert=require('node:assert/strict');
module.exports=async({page,baseURL,outputDir})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(baseURL);
 await page.waitForSelector('[data-action=new]');
 await page.evaluate(()=>{audio.setMuted(true);startMatch('Azure','Scarlet');stopArenaMotion();view='match';});
 for(const [index,choice] of ['full','block','miss','counter'].entries()){
  await page.evaluate(({index,choice})=>{
   stopArenaMotion();const a=[6,7,24,102][index],d=12;
   const m=M(),[mode,skill]=Object.entries(C(a).moves).find(([,v])=>v.name===FEATURED_MOVES[C(a).uid][0]);
   Object.assign(m,{turn:0,active:[a,d],teams:[[a,1,2],[d,3,4]],moves:0,round:1,phase:'defend',resolution:null,
    hp:Object.fromEntries([a,d,1,2,3,4].map(i=>[i,C(i).stats.HP])),pending:{mode,moveName:skill.name,type:skill.type,zoneOrder:['full','block','counter']}});
   arenaDefend(choice,choice==='miss'?0:(['full','block','counter'].indexOf(choice)+.5)/3);
  },{index,choice});
  const gate=choice==='counter'?'[data-counter-beat=impact]':'.cinema[data-beat=impact]';
  await page.waitForSelector(gate,{timeout:30000});
  const hp=await page.evaluate(()=>{
   const r=M().resolution;
   return ['attacker','defender'].map((role,i)=>{
    const id=i?r.originalD:r.originalA;
    return [document.querySelector('[data-health='+role+'] strong').textContent,M().hp[id]+' / '+C(id).stats.HP+' HP'];
   });
  });
  hp.forEach(([seen,wanted])=>assert.equal(seen,wanted));
  await page.screenshot({path:path.join(outputDir,'duel-'+choice+'.png')});
 }
 return {hpDisplayedAtImpact:['critical','block','miss','counter']};
};
