const assert=require('node:assert/strict');
const path=require('node:path');
module.exports=async({page,baseURL,outputDir})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(baseURL);
 await page.waitForSelector('[data-action=new]');
 const result=await page.evaluate(async()=>{
  startMatch('Azure','Scarlet');stopArenaMotion();
  const content=document.querySelector('#content');
  const oldHold=cinemaHold, originalPlay=playResolution;playResolution=()=>{};
  cinemaHold=()=>Promise.resolve(); // Exercise every directed flight without waiting 2 minutes.
  let flights=0, variants=0;
  try{
   for(const [i,a] of DUEL_POOL.entries()){
    const d=DUEL_POOL[(i+11)%30];
    for(const [mode,skill] of Object.entries(C(a).moves)){const move=skill.name;
    for(const outcome of ['critical','block','miss','counter']){
     const counter=outcome==='counter';
     const m=M(),choice=outcome==='critical'?'full':outcome;
     const zoneOrder=['full','block','counter'],position=choice==='miss'?0:(zoneOrder.indexOf(choice)+.5)/3;
     Object.assign(m,{active:[a,d],teams:[[a],[d]],turn:0,round:1,moves:0,phase:'defend',score:[0,0],rounds:[],recoverGuard:{},
      hp:{[a]:C(a).stats.HP,[d]:C(d).stats.HP},pending:{moveName:move,type:skill.type,mode,zoneOrder}});
     arenaDefend(choice,position);
     const r=m.resolution, amount=r.baseDamage;
     const wanted=outcome==='critical'?Math.ceil(1.5*amount):outcome==='block'?Math.ceil(amount/2):0;
     if(r.outcome!==choice||m.hp[a]!==Math.max(0,C(a).stats.HP-(counter?amount:0))||m.hp[d]!==Math.max(0,C(d).stats.HP-wanted))throw Error('Wrong damage '+move+' '+choice);
     content.innerHTML=cinemaMarkup(r);
     const scene=content.querySelector('.shared-duel');
     if(!scene)throw Error('Missing film '+move);
     cinemaBeat('charge','Charge');
     const hero=scene.querySelector('.cinema-hero img'),enemy=scene.querySelector('.cinema-enemy img');
     await Promise.all([hero.decode(),enemy.decode()]);
     if(hero.alt!==C(a).name||enemy.alt!==C(d).name)throw Error('Wrong opponent');
     const hr=hero.getBoundingClientRect(),er=enemy.getBoundingClientRect(),film=scene.querySelector('.signature-film').getBoundingClientRect();
     if(film.bottom>er.top+1||film.bottom>hr.top+1||!er.width)throw Error('Illustration covers fighter');
     await signatureRelease(scene);
     await duelFlight(r,scene);
     if(scene.dataset.flight!=='incoming')throw Error('Missing attack');
     flights++;
     if(counter){await duelFlight(r,scene,true);if(scene.dataset.flight!=='reflected')throw Error('Missing reflection');flights++}
     variants++;
    }}
   }
  }finally{playResolution=originalPlay;cinemaHold=oldHold;stopArenaMotion()}
  return {variants,flights};
 });
 assert.equal(result.variants,240);assert.equal(result.flights,300);
 await page.evaluate(async()=>{
  const a=7,d=102;
  const c=document.querySelector('#content');
  const r={a,d,p:0,q:1,oldHP:{[a]:100,[d]:100},before:100,type:'Water',mode:'special',moveName:'Origin Pulse',blocked:true,outcome:'block'};
  c.innerHTML=cinemaMarkup(r);cinemaBeat('charge','Kyogre, use Origin Pulse!');
  await Promise.all([...c.querySelectorAll('img')].map(im=>im.decode()));
 });
 await page.screenshot({path:path.join(outputDir,'duel-charge.png')});
 return result;
};
