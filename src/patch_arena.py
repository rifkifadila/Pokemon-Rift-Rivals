from pathlib import Path
import re
p=Path('src/game.js');s=p.read_text()
def func(name,new):
 global s
 s=re.sub(r'^function '+name+r'\([^\n]*?(?=\nfunction |\n//|\nconst |\nlet |\nadoptHostGeometry\(|\Z)',new,s,flags=re.M|re.S,count=1)
# Only replace affected function bodies, preserving rules, profiles, title and history.
func('startRound','function startRound(){arenaStartRound()}')
func('draft','function draft(id){chooseDraft(id)}')
func('selectAttack','function selectAttack(mode){arenaSelectAttack(mode)}')
func('defend','function defend(block,swap){arenaDefend(block,swap)}')
func('renderMatch','function renderMatch(){return renderArena()}')
s=s.replace('model={v:1,','model={v:2,')
s=s.replace("win:'game-audio://legend_victory'","win:'game-audio://legend_victory',place:'game-audio://arena_card_place'")
s=s.replace("teams:[[],[]]","teams:[[null,null,null],[null,null,null]],draftCard:null")
s=s.replace("gate(M().tradeP,'tradeGive','Pembagian selesai: masing-masing 20 kartu. Kamu boleh menawarkan satu pertukaran setara, maksimal 3 kartu.');audio.startMusic()", "M().phase='deal';view='match';detail=null;entryStamp='';commit();render();audio.startMusic()")
s=s.replace("bindPressFeedback();window.mableTuningFrame?.()", "bindPressFeedback();afterArenaRender();window.mableTuningFrame?.()")
s=s.replace("return}audio.startMusic();if(a==='new')", "return}if(arenaBusy)return;if(arenaAction(a,v))return;audio.startMusic();if(a==='new')")
s=s.replace("s.v!==1", "s.v!==2")
s=s.replace("['pass','tradeGive'", "['deal','toss','placed','battleIntro','attackLocked','tradeDone','pass','tradeGive'")
s=s.replace("schemaVersion:1,resumeKind", "schemaVersion:2,migrate:migrateArena,resumeKind")
s=s.replace("function resize(){let s=innerWidth/504;", "function resize(){let s=innerWidth/504;$('#world').classList.toggle('compact',innerHeight/s<1000);")
s=s.replace("if(document.hidden&&view==='match'){view='pause';", "if(document.hidden&&view==='match'){stopArenaMotion();view='pause';")
s=s.replace("render();window.MableBoot?.ready()", "initVfx();render();window.MableBoot?.ready()")
s=s.replace('Pilih 3 Pokémon satu per satu. Pertama menjadi petarung depan.','Pilih 3 Pokémon satu per satu. Ketuk kartu, lalu slot Depan, Cad. 1, atau Cad. 2 yang menyala. Field kedua pemain selalu memperlihatkan pilihan publik.')
s=s.replace("m.phase==='result'||M().phase==='roundResult'", "m.phase==='result'||M().phase==='roundResult'")
p.write_text(s)
p=Path('src/build_game.py');s=p.read_text();s=s.replace('<header class="hud">ARENA LEGENDA</header><section', '<header class="hud">ARENA LEGENDA</header><button id="arena-pause" type="button" data-action="pause" aria-label="Jeda" hidden>Ⅱ</button><div id="stagebar" hidden></div><section');s=s.replace('</section></div></main>', '</section><div id="motionplane" aria-hidden="true"></div><canvas id="fxcanvas" aria-hidden="true"></canvas></div></main>');s=s.replace("(root/'audio-helper.js').read_text(),(root/'game.js')", "(root/'audio-helper.js').read_text(),(root/'arena.js').read_text(),(root/'game.js')");s=s.replace("(root/'game.css').read_text()", "(root/'game.css').read_text()+(root/'arena.css').read_text()");p.write_text(s)
p=Path('src/arena.js');s=p.read_text().replace("let role=drafting?", "let turn=visualBattle?.turn??m.turn;let role=drafting?").replace("(p===m.turn?'PENYERANG'", "(p===turn?'PENYERANG'").replace("visualBattle={teams:", "visualBattle={turn:r.p,teams:").replace("caption:r.swap?'Changement de carte':C(r.a).name+' menyiapkan serangan…'", "caption:C(r.a).name+' menyiapkan serangan…'");p.write_text(s)
