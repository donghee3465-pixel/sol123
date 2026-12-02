'use strict';
const $=id=>document.getElementById(id);
const DIFFICULTIES={
 easy:{label:'Easy',parry:220,dodge:420,duration:2100,damage:.7,feint:false},
 normal:{label:'Normal',parry:150,dodge:300,duration:1800,damage:1,feint:true},
 hard:{label:'Hard',parry:100,dodge:220,duration:1550,damage:1.2,feint:true},
 challenge:{label:'Challenge',parry:65,dodge:155,duration:1350,damage:1.45,feint:true}
};
const ENEMIES=[{name:'청동 수호자',hp:55,damage:14},{name:'망각의 파수꾼',hp:75,damage:17},{name:'미노타우로스',hp:110,damage:22}];
const KEY='olympus-v2',OLD_KEY='olympus-v1';
const defaults=()=>({best:0,wins:0,effects:false,records:{easy:0,normal:0,hard:0,challenge:0}});
let saved=defaults(),storageOK=true,recovered=false;
function valid(x){return x&&Number.isSafeInteger(x.best)&&x.best>=0&&x.best<=1000000&&Number.isSafeInteger(x.wins)&&x.wins>=0&&x.wins<=1000000&&typeof x.effects==='boolean'}
try{const raw=localStorage.getItem(KEY)??localStorage.getItem(OLD_KEY);if(raw){const x=JSON.parse(raw);if(!valid(x))throw Error('invalid record');saved={...defaults(),best:x.best,wins:x.wins,effects:x.effects};if(x.records)for(const key of Object.keys(DIFFICULTIES)){if(!Number.isSafeInteger(x.records[key])||x.records[key]<0||x.records[key]>1000000)throw Error('invalid difficulty record');saved.records[key]=x.records[key]}}}catch{saved=defaults();recovered=true}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{storageOK=false}}
let s,selected=0,last=performance.now();
const actionIds=['attack','thunder','guard','heal'];
function fresh(){const key=Object.hasOwn(DIFFICULTIES,$('difficulty').value)?$('difficulty').value:'normal';return {phase:'ready',hp:100,ap:3,stage:0,enemy:55,elapsed:0,wind:0,paused:false,shield:false,score:0,defended:false,difficulty:key,attack:null,turns:0,parries:0,dodges:0,damageTaken:0,startedAt:null,log:[]}}
function msg(text){$('log').textContent=text}
function effect(kind){if(saved.effects||matchMedia('(prefers-reduced-motion: reduce)').matches)return;$('scene').classList.remove('flash','hit','victory');void $('scene').offsetWidth;$('scene').classList.add(kind||'flash')}
function render(){const e=ENEMIES[s.stage],cfg=DIFFICULTIES[s.difficulty],running=['player','enemy'].includes(s.phase);$('scene').style.backgroundImage=`linear-gradient(0deg,#080e16c9,transparent 42%,#080e161a),url(arena-${s.stage+1}.jpg)`;
 $('status').textContent=s.paused?'일시정지':({ready:'출정 대기',player:'아군 턴',enemy:'적의 턴',won:'원정 성공',lost:'원정 실패'})[s.phase];
 $('stage').textContent=`${s.stage+1} / 3 · ${e.name}`;$('heroStats').textContent=`계승자 HP ${s.hp}/100 · AP ${s.ap}/5`;$('enemyStats').textContent=`${e.name} HP ${s.enemy}/${e.hp}`;$('heroBar').style.width=s.hp+'%';$('enemyBar').style.width=(s.enemy/e.hp*100)+'%';$('score').textContent=`점수 ${s.score} · ${Math.floor(s.elapsed/1000)}초 · ${cfg.label}`;
 $('record').textContent=`${cfg.label} 최고 ${saved.records[s.difficulty]} · 전체 승리 ${saved.wins}회${storageOK?'':' · 저장 불가: 접속 중에만 유지'}`;$('pause').textContent=s.paused?'재개':'일시정지';$('pause').disabled=!running;$('difficulty').disabled=running;
 for(const id of actionIds){$(id).disabled=s.phase!=='player'||s.paused;$(id).classList.toggle('selected',selected===actionIds.indexOf(id))}
 $('thunder').disabled||=s.ap<2;$('guard').disabled||=s.ap<1;$('heal').disabled||=s.ap<2||s.hp===100;
 for(const id of ['dodge','parry'])$(id).disabled=s.phase!=='enemy'||s.paused||s.defended;
 $('banner').textContent=s.paused?'시간이 멈췄습니다.':({ready:'운명의 문 앞에서',player:'당신의 턴 · 행동을 선택하세요',enemy:`${s.attack?.name||'적의 공격'} · 이동하는 빛을 포착하세요`,won:'원정 성공 · 운명의 파편을 되찾았습니다',lost:'원정 실패 · 다시 도전하세요'})[s.phase];
 const a=s.attack;const gauge=$('gauge');gauge.classList.toggle('inactive',s.phase!=='enemy');
 if(a){$('marker').style.left=Math.min(99.5,s.wind/a.duration*100)+'%';$('zone').style.left=(a.target-cfg.dodge/2)/a.duration*100+'%';$('zone').style.width=cfg.dodge/a.duration*100+'%';$('parryZone').style.left=(a.target-cfg.parry/2)/a.duration*100+'%';$('parryZone').style.width=cfg.parry/a.duration*100+'%';$('attackHint').textContent=s.phase==='enemy'?`${a.hint} · 녹색: 회피 / 금색: 패링`:'다음 공격마다 판정 구간의 위치가 바뀝니다.'}else $('attackHint').textContent=`${cfg.label} · 패링 ${cfg.parry}ms / 회피 ${cfg.dodge}ms · 방어 기회는 공격당 한 번`;
 $('foe').innerHTML=`<p>${e.name}</p>`;$('difficultyInfo').textContent=`${cfg.label} · 패링 ${cfg.parry}ms · 회피 ${cfg.dodge}ms · 피해 ×${cfg.damage}`;
}
function start(){s=fresh();s.phase='player';s.startedAt=new Date().toISOString();selected=0;last=performance.now();msg('원정 시작. 공격으로 AP를 모으고, 적의 금색 구간을 노리세요.');render()}
function finish(won){s.phase=won?'won':'lost';if(won){s.score+=500;saved.wins=Math.min(1000000,saved.wins+1)}saved.best=Math.max(saved.best,s.score);saved.records[s.difficulty]=Math.max(saved.records[s.difficulty],s.score);persist();effect('victory');msg(won?`세 신전을 통과했습니다. 패링 ${s.parries}회 · 회피 ${s.dodges}회 · 받은 피해 ${s.damageTaken}. 다시 출정할 수 있습니다.`:`체력이 모두 소진되었습니다. 패링 ${s.parries}회 · 회피 ${s.dodges}회. 더 넓은 녹색 회피 구간부터 연습해보세요.`)}
function checkEnemy(){if(s.enemy>0)return false;s.score+=200;if(s.stage===2)finish(true);else{s.stage++;s.enemy=ENEMIES[s.stage].hp;s.hp=Math.min(100,s.hp+25);s.ap=Math.min(5,s.ap+2);s.phase='player';s.attack=null;msg('다음 신전에 도착했습니다. HP 25, AP 2 회복.')}return true}
function beginEnemy(){const cfg=DIFFICULTIES[s.difficulty];let patterns=[{name:'강공격',speed:1.1,mult:1.25,hint:'묵직한 일격 · 피해 증가'},{name:'속공',speed:.8,mult:.85,hint:'빠른 일격 · 게이지 속도 증가'},{name:'일반 공격',speed:1,mult:1,hint:'빛이 판정 구간에 들어올 때 입력'}];if(cfg.feint)patterns.push({name:'페인트',speed:1,mult:1,hint:'중간에 잠깐 멈추는 속임수 · 빛의 위치를 보세요',feint:true});const p=patterns[Math.floor(Math.random()*patterns.length)];const duration=cfg.duration*p.speed;const margin=cfg.dodge/2+80;const min=Math.max(duration*.3,margin),max=Math.min(duration*.82,duration-margin);const target=min+Math.random()*(max-min);s.attack={...p,duration,target,holdLeft:p.feint?220:0,held:false};s.wind=0;s.defended=false;s.phase='enemy';s.turns++;msg(`${ENEMIES[s.stage].name}의 ${p.name}! 판정 구간의 위치를 확인하세요.`)}
function action(type){if(s.paused||s.phase!=='player')return;const cost={attack:0,thunder:2,guard:1,heal:2}[type];if(cost===undefined)return;if(s.ap<cost){msg('행동력이 부족합니다. 기본 공격으로 AP를 회복하세요.');return}if(type==='heal'&&s.hp===100){msg('체력이 가득합니다. 다른 행동을 선택하세요.');return}s.ap-=cost;const old=s.enemy;if(type==='attack'){s.enemy=Math.max(0,s.enemy-18);s.ap=Math.min(5,s.ap+1)}if(type==='thunder')s.enemy=Math.max(0,s.enemy-32);if(type==='guard')s.shield=true;if(type==='heal')s.hp=Math.min(100,s.hp+32);s.score+=old-s.enemy;s.log.push({turn:s.turns,action:type});if(!checkEnemy())beginEnemy();render()}
function hit(reason){const a=s.attack,cfg=DIFFICULTIES[s.difficulty],damage=Math.ceil(ENEMIES[s.stage].damage*cfg.damage*(a?.mult||1)*(s.shield?.4:1));const taken=Math.min(s.hp,damage);s.hp-=taken;s.damageTaken+=taken;s.shield=false;effect('hit');if(s.hp===0)finish(false);else{s.phase='player';msg(`${reason} · HP −${damage}. 다음 행동을 선택하세요.`)}}
function defend(kind){if(s.paused||s.phase!=='enemy'||s.defended)return;s.defended=true;const cfg=DIFFICULTIES[s.difficulty],width=kind==='parry'?cfg.parry:cfg.dodge;const delta=s.wind-s.attack.target;const success=Math.abs(delta)<=width/2;s.log.push({turn:s.turns,defense:kind,offsetMs:Math.round(delta),success});if(success){s.shield=false;if(kind==='parry'){s.parries++;const old=s.enemy;s.enemy=Math.max(0,s.enemy-12);s.score+=old-s.enemy;effect('flash')}else s.dodges++;msg(kind==='parry'?'패링 성공! 반격으로 12 피해.':'회피 성공! 피해 없이 다음 행동을 선택하세요.');if(!checkEnemy())s.phase='player'}else hit(delta<0?'방어가 너무 빨랐습니다':'방어가 너무 늦었습니다');render()}
function togglePause(){if(!['player','enemy'].includes(s.phase))return;s.paused=!s.paused;last=performance.now();render()}
function blurPause(){if(s&&['player','enemy'].includes(s.phase)){s.paused=true;render()}}
$('start').onclick=start;$('pause').onclick=togglePause;for(const id of actionIds)$(id).onclick=()=>{selected=actionIds.indexOf(id);action(id)};$('dodge').onclick=()=>defend('dodge');$('parry').onclick=()=>defend('parry');
$('effects').checked=saved.effects;$('effects').onchange=()=>{saved.effects=$('effects').checked;if(saved.effects)$('scene').classList.remove('flash','hit','victory');persist()};
$('reset').onclick=()=>{saved={...defaults(),effects:$('effects').checked};persist();try{localStorage.removeItem(OLD_KEY)}catch{}msg('최고 점수와 승리 기록을 초기화했습니다. 현재 원정은 유지됩니다.');render()};
$('difficulty').onchange=()=>{if(!['player','enemy'].includes(s.phase)){s.difficulty=$('difficulty').value;render()}};
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,summary'))return;const k=e.key.toLowerCase();if(![' ','enter','escape','w','a','s','d','q','e','r','f'].includes(k))return;e.preventDefault();if(e.repeat)return;if(k==='escape')return togglePause();if(['w','a','s','d'].includes(k)&&s.phase==='player'&&!s.paused){selected=(selected+(['w','a'].includes(k)?3:1))%4;render();return}if(k==='enter'){if(s.phase==='ready')start();else action(actionIds[selected])}if(k==='q')action('thunder');if(k==='e')action('guard');if(k==='r')action('heal');if(k===' ')defend('dodge');if(k==='f')defend('parry')});
window.addEventListener('blur',blurPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)blurPause()});
function frame(now){const dt=Math.min(100,Math.max(0,now-last));last=now;if(!s.paused&&['player','enemy'].includes(s.phase)){s.elapsed+=dt;if(s.phase==='enemy'){const a=s.attack;if(a.feint&&!a.held&&s.wind>=a.target*.5){a.holdLeft-=dt;if(a.holdLeft<=0)a.held=true}else s.wind+=dt;if(s.wind>a.target+DIFFICULTIES[s.difficulty].dodge/2+70)hit('방어 기회를 놓쳤습니다')}render()}requestAnimationFrame(frame)}
s=fresh();if(recovered){persist();msg('손상된 저장값을 기본 기록으로 복구했습니다.')}render();requestAnimationFrame(frame);

