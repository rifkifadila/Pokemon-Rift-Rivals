const fs=require('fs'),path=require('path'),crypto=require('crypto');
module.exports=async({page,baseURL,outputDir})=>{
 await page.goto(baseURL);await page.locator('[data-action="new"]').waitFor();
 const roster=await page.evaluate(()=>CARDS.map(c=>({name:c.name,number:c.number,form:c.form})));
 await page.evaluate(()=>window.__cryCheck=new AudioContext());
 const result=[];let index=0;
 async function worker(){while(index<roster.length){const c=roster[index++],lookup=c.name==='Terapagos'?'terapagos-terastal':String(c.number);
 const api='https://pokeapi.co/api/v2/pokemon/'+lookup,r=await page.request.get(api);if(!r.ok())throw Error('Metadata unavailable '+c.name+' '+r.status());const meta=await r.json();
 if(!meta.species.url.endsWith('/'+c.number+'/'))throw Error('Wrong species '+c.name);
 const url=meta.cries?.latest;if(!/^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/cries\/main\/cries\/pokemon\/latest\/\d+\.ogg$/.test(url||''))throw Error('Unexpected cry URL '+c.name);
 const a=await page.request.get(url);if(!a.ok())throw Error('Audio unavailable '+c.name);const bytes=await a.body();if(bytes.subarray(0,4).toString()!=='OggS')throw Error('Not Ogg '+c.name);
 const b64=bytes.toString('base64');const details=await page.evaluate(async b64=>{const b=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const d=await __cryCheck.decodeAudioData(b.buffer);return{duration:d.duration,channels:d.numberOfChannels,sampleRate:d.sampleRate}},b64);
 if(details.duration<.1||details.duration>10)throw Error('Unexpected duration '+c.name);
 const file='cry-'+c.number+'.ogg';fs.writeFileSync(path.join(outputDir,file),bytes);result.push({...c,pokeapiName:meta.name,pokeapiId:meta.id,metadataURL:api,sourceURL:url,file,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),...details});
 }}
 await Promise.all([worker(),worker(),worker(),worker()]);await page.evaluate(()=>__cryCheck.close());result.sort((a,b)=>a.number-b.number);
 fs.writeFileSync(path.join(outputDir,'cry-sources.json'),JSON.stringify({archive:'https://github.com/PokeAPI/cries',collectedAt:new Date().toISOString(),recordings:result},null,2));return{verified:result.length,bytes:result.reduce((s,x)=>s+x.bytes,0),forms:result.filter(x=>x.form!=='Standard').map(x=>({name:x.name,form:x.form,pokeapiName:x.pokeapiName}))};
};
