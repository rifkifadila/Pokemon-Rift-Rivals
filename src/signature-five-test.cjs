const assert=require('assert');
module.exports=async({page,baseURL})=>{
 await page.goto(baseURL);await page.waitForSelector('[data-action=new]');
 const count=await page.evaluate(async()=>{
  startMatch('Alex','Rin');stopArenaMotion();
  const matches=[];
  for(const a of DUEL_POOL)for(const [mode,move] of Object.entries(C(a).moves)){
   const r={a,d:12,p:0,q:1,oldHP:{[a]:C(a).stats.HP,12:120},before:120,mode,type:move.type,moveName:move.name};
   const el=document.querySelector('#content');el.innerHTML=cinemaMarkup(r);
   const film=el.querySelector('.signature-film');
   if(!film)continue;
   matches.push([a+1,move.name]);cinemaBeat('charge','Charging');
   if(getComputedStyle(film).visibility!=='visible')throw Error('Hidden charge');
   await Promise.all([...film.querySelectorAll('img')].map(im=>im.decode()));
   const colors=[...el.querySelectorAll('.health-name b')].map(n=>getComputedStyle(n).color);
   if(colors.length!==2||colors[0]===colors[1])throw Error('Role colors');
   await signatureRelease(el.querySelector('.cinema-stage'));if(!film.hidden)throw Error('Target obscured');
   el.innerHTML=counterCinemaMarkup({...r,a:12,d:a,originalA:a,originalD:12,originalP:0,counter:true});
   if(!el.querySelector('.counter-cinema .signature-film'))throw Error('Missing counter cut-in');
  }
  return matches;
 });assert.equal(count.length,60);
 assert.equal(new Set(count.map(([id,move])=>id+'|'+move)).size,60);
};
