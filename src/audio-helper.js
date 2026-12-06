// One audio graph for every sound. Sources are untouched; gains come from LUFS/true-peak analysis.
function createAudio({sounds={},narration={},cries=()=>({}),music='',musicVolume=.23,maxVoices=8,minGap=.06}={}){
 function resolveAudio(ref){return ref?.startsWith('local-audio:')?(document.getElementById('mable-deferred-'+ref.slice(12))?.textContent||''):ref}
 const Context=window.AudioContext||window.webkitAudioContext,ctx=Context?new Context():null;
 const master=ctx?.createGain(),limiter=ctx?.createDynamicsCompressor();
 if(ctx){limiter.threshold.value=-6;limiter.knee.value=3;limiter.ratio.value=20;limiter.attack.value=.003;limiter.release.value=.16;limiter.connect(master);master.gain.value=.8;master.connect(ctx.destination)}
 let muted=false,musicWanted=false,voices=0,speechSerial=0,crySerial=0,voiceDone=null,voiceTimer=null,crySource=null,cryGain=null,pendingSpeech=null;
 const speechState={key:'',playing:false,loading:false,starts:0,ended:0,errors:0,trainer:false},cryState={id:null,active:false,loading:false,starts:0,errors:0,decoded:0};
 const buffers={},lastStart={},cryBuffers=new Map(),decodingSounds=new Set(),events=[];
 const voice=document.createElement('audio'),track=music?document.createElement('audio'):null;
 voice.crossOrigin='anonymous';voice.hidden=true;voice.preload='auto';document.body.append(voice);
 const voiceGain=ctx?.createGain(),musicGain=ctx?.createGain();
 if(ctx){ctx.createMediaElementSource(voice).connect(voiceGain);voiceGain.connect(limiter)}
 if(track){track.crossOrigin='anonymous';track.hidden=true;track.loop=true;track.volume=1;document.body.append(track);if(ctx){ctx.createMediaElementSource(track).connect(musicGain);musicGain.connect(limiter)}}
 function log(kind,key){events.push({kind,key,time:performance.now()});if(events.length>80)events.shift()}
 function audible(){return !muted&&!document.hidden}
 function gainFor(ref){const key=ref?.replace(/^local-audio:/,'');return AUDIO_MIX[key]?.gain??.25}
 function ramp(node,value,seconds=.08){if(!node||!ctx)return;node.gain.cancelScheduledValues(ctx.currentTime);node.gain.setTargetAtTime(value,ctx.currentTime,seconds)}
 function updateDucking(){const duck=speechState.playing||speechState.loading||cryState.active||cryState.loading;ramp(musicGain,gainFor(music)*(musicVolume/.23)*(duck?.28:1),duck?.035:.22)}
 function finishVoice(ok){clearTimeout(voiceTimer);voiceTimer=null;const done=voiceDone;voiceDone=null;speechState.playing=false;speechState.loading=false;updateDucking();if(done)done(ok)}
 function stopSpeech(){speechSerial++;voice.pause();voice.removeAttribute('src');speechState.key='';speechState.trainer=false;finishVoice(false)}
 function stopCry(){crySerial++;pendingSpeech=null;cryState.loading=false;cryState.active=false;cryState.id=null;if(crySource){crySource.onended=null;try{crySource.stop()}catch(_){}crySource.disconnect();crySource=null;cryGain?.disconnect();cryGain=null}updateDucking()}
 voice.addEventListener('playing',()=>{speechState.loading=false;speechState.playing=true;speechState.starts++;log(speechState.trainer?'trainer':'narrator',speechState.key);updateDucking()});
 voice.addEventListener('ended',()=>{speechState.ended++;log('voice-end',speechState.key);finishVoice(true)});
 voice.addEventListener('error',()=>{if(voice.getAttribute('src')){speechState.errors++;finishVoice(false)}});
 function voiceLine(ref,key,serial,trainer=false){
  if(serial!==speechSerial||!audible())return Promise.resolve(false);const url=resolveAudio(ref);if(!url)return Promise.resolve(false);
  speechState.key=key;speechState.trainer=trainer;speechState.loading=true;voice.src=url;voice.volume=1;if(voiceGain)voiceGain.gain.value=gainFor(ref);updateDucking();
  return new Promise(done=>{voiceDone=done;voiceTimer=setTimeout(()=>{if(serial===speechSerial){voice.pause();finishVoice(false)}},10000);voice.play().catch(()=>{if(serial===speechSerial){speechState.errors++;finishVoice(false)}})})
 }
 function speak(key,{afterCry=false}={}){if(afterCry&&(cryState.active||cryState.loading)){pendingSpeech=key;return}stopCry();stopSpeech();if(narration[key])return voiceLine(narration[key],key,speechSerial)}
 async function announceMvp(player,number){
  stopCry();stopSpeech();if(!audible())return;
  const serial=speechSerial,name='trainer'+player+'_name_'+number;
  await voiceLine(narration.mvp,'mvp',serial);
  if(serial!==speechSerial||!audible())return;
  if(await voiceLine(TRAINER_CLIPS[name],name,serial,true)&&serial===speechSerial&&audible())await playCry(number);
 }
 async function trainer(player,kind,number,move){
  stopCry();stopSpeech();if(!audible()||!musicWanted)return false;const serial=speechSerial,prefix='trainer'+player+'_';let keys;
  if(kind==='attack')keys=[prefix+'name_'+number,prefix+(move==='pierce'?'pierce':'move_'+move.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''))];
  else if(kind==='swap')keys=[prefix+'swap',prefix+'name_'+number];else keys=[prefix+'guard'];
  for(const key of keys){if(serial!==speechSerial||!audible())return false;const ref=TRAINER_CLIPS[key];if(!ref||!await voiceLine(ref,key,serial,true))return false}
  speechState.trainer=false;return serial===speechSerial;
 }
 function bytesFromDataUrl(url){const bin=atob(url.slice(url.indexOf(',')+1)),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return bytes.buffer}
 function playCry(id){
  stopCry();stopSpeech();if(!ctx||!audible()||!musicWanted)return Promise.resolve(false);const serial=crySerial,url=cries()[id];if(!url)return Promise.resolve(false);cryState.loading=true;cryState.id=id;updateDucking();
  if(!cryBuffers.has(url))cryBuffers.set(url,ctx.decodeAudioData(bytesFromDataUrl(url)).then(b=>{cryState.decoded++;return b}).catch(()=>{cryState.errors++;return null}));
  return cryBuffers.get(url).then(buffer=>{if(serial!==crySerial||!audible()||!musicWanted)return false;cryState.loading=false;if(!buffer||ctx.state!=='running'){updateDucking();return false}
   const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;gain.gain.value=gainFor('cry_'+id);source.connect(gain);gain.connect(limiter);crySource=source;cryGain=gain;cryState.active=true;cryState.starts++;log('cry',id);updateDucking();
   source.onended=()=>{gain.disconnect();source.disconnect();if(serial!==crySerial)return;crySource=null;cryGain=null;cryState.active=false;cryState.id=null;log('cry-end',id);updateDucking();const next=pendingSpeech;pendingSpeech=null;if(next)speak(next)};source.start();return true;
  })
 }
 function loadSounds(){for(const [name,ref] of Object.entries(sounds)){const url=resolveAudio(ref);if(!ctx||!url||decodingSounds.has(name))continue;decodingSounds.add(name);ctx.decodeAudioData(bytesFromDataUrl(url)).then(b=>{buffers[name]=b}).catch(()=>{})}}
 function loadAudioAssets(){loadSounds();const url=resolveAudio(music);if(track&&url&&track.getAttribute('src')!==url){track.src=url;updateDucking();if(musicWanted&&audible())track.play().catch(()=>{})}}
 window.addEventListener('arena-audio-ready',loadAudioAssets);loadAudioAssets();
 function unlock(){if(!audible())return;if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});if(track&&track.paused&&musicWanted)track.play().catch(()=>{})}
 for(const type of ['pointerdown','pointerup','touchend','click','keydown'])addEventListener(type,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopCry();stopSpeech();ctx?.suspend().catch(()=>{});track?.pause()}else unlock()});
 return {speak,announceMvp,trainer,playCry,stopCry,stopSpeech,
  cryStatus:()=>({...cryState,queuedSpeech:pendingSpeech,musicVolume:musicGain?.gain.value}),
  speechStatus:()=>({...speechState,musicVolume:musicGain?.gain.value,paused:voice.paused}),
  mixStatus:()=>({events:events.slice(),master:master?.gain.value,music:musicGain?.gain.value,voice:voiceGain?.gain.value,limiter:limiter?.reduction,contexts:ctx?1:0}),
  play(name,{volume=1,rate=1}={}){const b=buffers[name];if(!b||!audible()||ctx.state!=='running'||voices>=maxVoices)return;const now=ctx.currentTime;if(now-(lastStart[name]??-Infinity)<minGap)return;lastStart[name]=now;
   const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=b;source.playbackRate.value=rate;gain.gain.value=gainFor(sounds[name])*Math.min(1,Math.max(0,volume));source.connect(gain);gain.connect(limiter);voices++;source.onended=()=>{voices--;source.disconnect();gain.disconnect()};source.start();log('effect',name)},
  startMusic(){musicWanted=true;if(track&&audible())track.play().catch(()=>{})},
  stopMusic(){musicWanted=false;stopCry();stopSpeech();track?.pause()},
  setMuted(v){muted=v;if(v){stopCry();stopSpeech()}ramp(master,v?0:.8,.015);if(track&&v)track.pause();if(!v)unlock()},
  get muted(){return muted}
 };
}
