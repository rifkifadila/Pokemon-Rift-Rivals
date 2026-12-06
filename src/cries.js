// Existing game cries, embedded by the builder; no runtime network access.
let cachedCryData=null;
function getCryData(){
 if(cachedCryData)return cachedCryData;
 const node=document.getElementById('mable-deferred-pokemon-cries');
 if(!node)return {};
 try{const data=JSON.parse(node.textContent);cachedCryData=data.mapping?Object.fromEntries(Object.entries(data.mapping).map(([id,key])=>[id,data.clips[key]])):data;return cachedCryData}catch(_){return {}}
}
