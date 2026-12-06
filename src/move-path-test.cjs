const assert=require('assert');
module.exports=async({page,baseURL})=>{
 await page.goto(baseURL);
 await page.waitForSelector('[data-action=new]');
 const counts=await page.evaluate(async()=>{
  const unique=new Map();
  for(const card of CARDS)for(const move of Object.values(card.moves))unique.set(move.name,move);
  const canvas=document.createElement('canvas');canvas.width=504;canvas.height=600;
  const ctx=canvas.getContext('2d');
  for(const {name,type} of unique.values()){
   const asset=CAST_ART[type]||TYPE_FX[type],image=loadCastArt(type)||loadImpactArt(type);
   await image.decode();
   const cast=MOVE_PATHS[name];if(!cast)throw Error(name);
   const v={ctx,cast,moveName:name,castType:type,castImage:image,castGeometry:BATTLE_ATLASES[asset.key],castFilter:'none',sx:95,sy:340,ex:320,ey:160,angle:-.67,distance:288,clip:{x:0,y:0,width:504,height:600},elapsed:630,duration:1550};
   drawSpecialCast(v);
   if(!ctx.getImageData(0,0,504,600).data.some((b,i)=>i%4===3&&b>15))throw Error('Invisible '+name);
   for(const p of [0,1]){
    const key='trainer'+p+'_move_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_');
    if(!document.getElementById('mable-deferred-'+key))throw Error(key);
   }
  }
  return [CARDS.length,unique.size];
 });
 assert.deepEqual(counts,[120,84]);
};
