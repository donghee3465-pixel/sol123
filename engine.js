/* Olympus tower rules. Pure game state; no browser, network, or hidden auto-play. */
(function(root){'use strict';
const MAX_FLOOR=200,KEY='olympus-tower-v1';
const DIFFICULTIES={easy:{label:'Easy',hp:180,enemyHp:.8,damage:.65,qte:1700,window:.40},normal:{label:'Normal',hp:140,enemyHp:1,damage:1,qte:1550,window:.32},hard:{label:'Hard',hp:110,enemyHp:1.18,damage:1.22,qte:1400,window:.26},challenge:{label:'Challenge',hp:95,enemyHp:1.32,damage:1.4,qte:1300,window:.22}};
const RARITIES=[{name:'일반',en:'Common',color:'#f1f1ed',mult:1},{name:'고급',en:'Uncommon',color:'#7fdc91',mult:1.2},{name:'희귀',en:'Rare',color:'#72b4ff',mult:1.45},{name:'영웅',en:'Epic',color:'#c396fa',mult:1.8},{name:'전설',en:'Legendary',color:'#ffb35c',mult:2.2},{name:'신화',en:'Mythic',color:'#ff7474',mult:2.7}];
const SLOTS={sword:{name:'검',stat:'물리 공격',icon:'⚔'},staff:{name:'지팡이',stat:'마법 공격',icon:'✦'},armor:{name:'갑옷',stat:'물리 방어',icon:'◈'},robe:{name:'로브',stat:'마법 방어',icon:'✧'}};
const DOMAINS=[
 {god:'헤르메스',land:'날개 달린 회랑',boss:'바람의 전령',elite:'탈라리아 추격자',symbol:'☿',color:'#a9d6c9',physical:.55,phys:1,magic:.7,attack:'질주의 칼날',spell:'헤르메스의 돌풍'},
 {god:'데메테르',land:'곡식의 성역',boss:'황금 이삭의 파수꾼',elite:'대지의 거목',symbol:'❧',color:'#b8c784',physical:.4,phys:1.25,magic:.75,attack:'뿌리 강타',spell:'대지의 속박'},
 {god:'헤파이스토스',land:'청동의 용광로',boss:'불멸의 청동 거신',elite:'불꽃의 대장장이',symbol:'⚒',color:'#d79b6c',physical:.7,phys:1.5,magic:.6,attack:'청동 망치',spell:'용광로의 불길'},
 {god:'아르테미스',land:'은빛 사냥터',boss:'달빛의 사냥 수호자',elite:'은사슴의 그림자',symbol:'☾',color:'#b8c9e9',physical:.7,phys:.75,magic:1,attack:'은빛 화살',spell:'달의 낙인'},
 {god:'아폴론',land:'태양의 신전',boss:'태양의 황금 궁수',elite:'델포이의 예언자',symbol:'☀',color:'#e6c876',physical:.35,phys:.7,magic:1.45,attack:'황금 화살',spell:'태양의 심판'},
 {god:'아레스',land:'붉은 전장',boss:'전쟁의 청동 군주',elite:'핏빛 투구의 전사',symbol:'♜',color:'#cf8a78',physical:.85,phys:1.4,magic:.6,attack:'전쟁의 참격',spell:'격노의 불꽃'},
 {god:'아테나',land:'지혜의 성채',boss:'아이기스의 수호자',elite:'올빼미의 전략가',symbol:'◇',color:'#a8bcc0',physical:.5,phys:1.15,magic:1.15,attack:'아이기스 돌진',spell:'지혜의 창'},
 {god:'포세이돈',land:'심해의 왕궁',boss:'삼지창의 해일 군주',elite:'파도의 기병',symbol:'♆',color:'#7fc9d4',physical:.4,phys:.85,magic:1.3,attack:'삼지창 찌르기',spell:'심해의 해일'},
 {god:'헤라',land:'왕후의 궁정',boss:'별빛 왕관의 심판관',elite:'공작 깃털의 기사',symbol:'♕',color:'#c0a4d6',physical:.3,phys:.8,magic:1.45,attack:'왕관의 일격',spell:'왕후의 별빛'},
 {god:'제우스',land:'천둥의 옥좌',boss:'뇌정의 옥좌 수호자',elite:'번개의 집행자',symbol:'ϟ',color:'#d5bd83',physical:.4,phys:1.15,magic:1.35,attack:'번개 창의 일격',spell:'올림포스의 뇌정'},
 {god:'아프로디테',land:'장미의 거울 궁전',boss:'장미의 심판자',elite:'진주빛 거울 기사',symbol:'♀',color:'#df9ebc',physical:.25,phys:.65,magic:1.5,attack:'장미의 가시',spell:'거울의 매혹'},
 {god:'디오니소스',land:'포도넝쿨의 극장',boss:'황홀의 가면 군주',elite:'포도넝쿨의 사도',symbol:'❦',color:'#b999d3',physical:.4,phys:.9,magic:1.3,attack:'덩굴 채찍',spell:'황홀의 축제'}
];
// The order is an original game progression, not a canonical ranking of myths.
const BOSS_NAMES=['알페이오스','카리테스','레토','아스클레피오스','헤라클레스','페르세포네','헤스티아','아프로디테','헤르메스','디오니소스','헤파이스토스','데메테르','아르테미스','아폴론','아레스','아테나','헤라','포세이돈','하데스','제우스'];
const BOSS_DOMAINS=[7,10,4,4,5,1,2,10,0,11,2,1,3,4,5,6,8,7,7,9];
const MID_BOSSES=['엔노디아','아라크네','메두사','아탈란테','테세우스','페르세우스','아킬레우스','미노타우로스','키르케','오리온','탈로스','레아','키마이라','레르네의 히드라','네메시스','테미스','케르베로스','티폰','닉스','크로노스'];
const ERAS=['새벽','청동','영웅','별빛','불멸'];
const ITEM_NAMES={
 sword:["청동 크시포스","헤르메스의 전령검","페르세우스의 하르페","크노소스의 미궁검","아레스의 코피스","제우스의 벼락검"],
 staff:["올리브나무 지팡이","데메테르의 밀 이삭 지팡이","헤카테의 달빛 횃불","아폴론의 월계 지팡이","아이아이아의 마법 지팡이","헤르메스의 케리케이온"],
 armor:["청동 흉갑","헤파이스토스의 단조 흉갑","미르미돈의 청동 갑옷","아킬레우스의 빛나는 흉갑","아테나의 아이기스","올림포스의 불멸 갑주"],
 robe:["아마포 키톤","헤스티아의 화로 망토","델포이 예언자의 히마티온","헤라의 자줏빛 페플로스","아테나의 직조 망토","닉스의 밤 장막"],
};
const ARROWS=['arrowup','arrowleft','arrowdown','arrowright'],LETTERS=['j','k','l'],NUMBERS=['1','2','3','4'],EXTRA=['z','x','c','v'];
const LABELS={arrowup:'↑',arrowleft:'←',arrowdown:'↓',arrowright:'→'};
const isInt=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
function domainFor(floor){const name=floor%10===5?MID_BOSSES[(floor-5)/10]:BOSS_NAMES[Math.floor((floor-1)/10)],direct=DOMAINS.find(d=>d.god===name);if(direct)return direct;const custom={알페이오스:[7,'흐르는 강의 궁전','강물의 창','강의 범람'],카리테스:[10,'세 여신의 정원','꽃잎의 칼날','우아함의 빛'],레토:[3,'빛의 어머니 성역','수호의 활','모성의 별빛'],아스클레피오스:[1,'의술의 백색 신전','뱀 지팡이','생명의 고리'],헤라클레스:[5,'사자 가죽의 투기장','영웅의 곤봉','열두 과업의 기운'],페르세포네:[10,'석류꽃의 명계 정원','석류의 가시','봄과 명계의 경계'],헤스티아:[2,'영원의 화로','화로의 불씨','성화의 축복'],하데스:[8,'명계의 대리석 관문','명계의 쌍지창','영혼의 심판'],엔노디아:[3,'세 갈래 길의 성역','횃불의 궤적','교차로의 봉인'],레아:[1,'티탄 어머니의 성역','대지의 울림','신들의 요람'],테미스:[6,'질서의 재판정','균형의 저울','질서의 선고'],크로노스:[9,'티탄 왕의 옥좌','티탄의 낫','추방된 왕의 권능'],닉스:[8,'별이 밝히는 밤의 성역','밤의 날개','태초의 별빛']};const spec=custom[name];return spec?{...DOMAINS[spec[0]],god:name,land:spec[1],attack:spec[2],spell:spec[3],themeIndex:spec[0]}:DOMAINS[BOSS_DOMAINS[Math.floor((floor-1)/10)]]}
function floorInfo(floor,difficulty='normal'){const d=domainFor(floor),era=ERAS[Math.floor((floor-1)/40)],kind=floor%10===0?'boss':floor%5===0?'elite':'normal',baseHp=45+floor*4;return {floor,domain:d,era,kind,name:kind==='boss'?(floor===200?'제우스 · 올림포스의 왕':BOSS_NAMES[floor/10-1]):kind==='elite'?(MID_BOSSES[(floor-5)/10]||`${era}의 ${d.elite}`):`${d.god}의 ${floor%2?'신전 병사':'그림자 사도'}`,maxHp:Math.round(baseHp*DIFFICULTIES[difficulty].enemyHp*(kind==='boss'?1.85:kind==='elite'?1.35:1)),physical:Math.round((4+floor*.24)*d.phys),magical:Math.round((4+floor*.24)*d.magic),attack:12+floor*1.3}}
function damage(raw,defense){return Math.max(1,Math.round(Math.max(0,raw)*100/(100+Math.max(0,defense))))}
function rarityWeights(floor){return floor<20?[65,28,7,0,0,0]:floor<40?[42,32,20,6,0,0]:floor<80?[25,30,28,14,3,0]:floor<120?[14,24,30,23,8,1]:floor<160?[8,16,28,28,17,3]:[4,10,22,32,25,7]}
function itemFromData(data){if(!data||!isInt(data.id,1,10000000)||!Object.hasOwn(SLOTS,data.slot)||!isInt(data.rank,0,5)||!isInt(data.level,1,200))throw Error('장비 형식 오류');const weapon=['sword','staff'].includes(data.slot),rank=RARITIES[data.rank],power=Math.round((weapon?8+data.level*1.35:4+data.level*.5)*rank.mult);return {id:data.id,slot:data.slot,rank:data.rank,level:data.level,name:ITEM_NAMES[data.slot][data.rank],power,price:Math.round((15+data.level*4)*rank.mult),sell:Math.max(1,Math.round((5+data.level)*rank.mult))}}
function qteRules(floor,difficulty,rng){
 const {qte:limit,window}=DIFFICULTIES[difficulty];
 const keys=floor<=20?[...ARROWS,...LETTERS]:floor<=60?[...ARROWS,...LETTERS,...NUMBERS]:[...ARROWS,...LETTERS,...NUMBERS,...EXTRA];
 const key=keys[Math.floor(rng()*keys.length)];
 const width=window-(floor-1)/199*.07;
 const center=.42+rng()*.34;
 return {key,limit,zoneStart:center-width/2,zoneEnd:center+width/2};
}
class TowerGame{
 constructor(rng=Math.random){this.rng=rng;this.revision=0;this.record={highest:0,wins:0,best:{easy:0,normal:0,hard:0,challenge:0}};this.effects=false;this.recovered=false;this.resumeData=null;this.resetState('normal',false)}
 touch(){this.revision++}
 message(text){this.s.message=text;this.touch()}
 resetState(difficulty,active=true){this.s={difficulty,phase:active?'player':'ready',floor:1,hp:DIFFICULTIES[difficulty].hp,ap:3,gold:0,elapsed:0,paused:false,inventory:[],equipped:{},nextItemId:0,enemyHp:0,attack:null,chainLeft:0,chainTotal:0,curse:null,streak:0,parries:0,dodges:0,empowered:0,enraged:false,damageTaken:0,shopBucket:0,shop:[],hiddenShop:[],reward:null,message:'새 원정을 시작하거나 저장된 원정을 이어가세요.'};for(const slot of Object.keys(SLOTS)){const item=this.newItem(slot,0,1);this.s.inventory.push(item);this.s.equipped[slot]=item.id}this.s.enemyHp=this.enemy().maxHp;this.touch()}
 start(difficulty='normal'){if(!DIFFICULTIES[difficulty])return false;this.resumeData=null;this.resetState(difficulty);this.message('1층 원정 시작. 검과 지팡이, 두 공격의 상성을 살펴보세요.');return true}
 cfg(){return DIFFICULTIES[this.s.difficulty]}
 trial(){return this.s.difficulty==='challenge'}
 enemy(){return floorInfo(this.s.floor,this.s.difficulty)}
 maxHp(){return this.cfg().hp+(this.s.floor-1)*3}
 stats(){const s=this.s,get=slot=>s.inventory.find(i=>i.id===s.equipped[slot])?.power||0;return {physical:Math.round(16+s.floor*.6+get('sword')),magical:Math.round(16+s.floor*.6+get('staff')),armor:Math.round(5+s.floor*.2+get('armor')),resist:Math.round(5+s.floor*.2+get('robe')),maxHp:this.maxHp()}}
 newItem(slot,rank,level=this.s.floor){return itemFromData({id:++this.s.nextItemId,slot,rank,level})}
 pick(array){return array[Math.floor(this.rng()*array.length)]}
 rollRarity(floor=this.s.floor){let n=this.rng()*100;const weights=rarityWeights(floor);for(let i=0;i<weights.length;i++){n-=weights[i];if(n<0)return i}return 5}
 action(kind){const s=this.s;if(s.phase!=='player'||s.paused)return false;const costs={sword:0,staff:0,thunder:2,guard:1,heal:2};if(!Object.hasOwn(costs,kind))return false;if(s.ap<costs[kind]){this.message('AP가 부족합니다. 검 또는 지팡이의 기본 공격으로 AP를 회복하세요.');return false}if(kind==='heal'&&s.hp===this.maxHp()){this.message('HP가 가득합니다.');return false}s.ap-=costs[kind];let hitText='';const stats=this.stats(),e=this.enemy();if(['sword','staff','thunder'].includes(kind)){const magic=kind!=='sword',raw=(magic?stats.magical:stats.physical)*(kind==='thunder'?1.75:1),dealt=Math.min(s.enemyHp,damage(raw,magic?e.magical:e.physical));s.enemyHp-=dealt;if(kind!=='thunder')s.ap=Math.min(5,s.ap+1);hitText=`${magic?'마법':'물리'} 피해 ${dealt}. `}if(kind==='guard')s.shield=true;if(kind==='heal')s.hp=Math.min(this.maxHp(),s.hp+Math.round(this.maxHp()*.3));if(s.enemyHp<=0)this.clearFloor();else{this.beginEnemy();s.message=hitText+s.message}this.touch();return true}
 checkRage(){const s=this.s;if(this.trial()&&this.enemy().kind==='boss'&&!s.enraged&&s.enemyHp>0&&s.enemyHp<=this.enemy().maxHp/2){s.enraged=true;return true}return false}
 beginEnemy(){const s=this.s;s.chainTotal=this.trial()?(this.checkRage(),s.enraged?3:2):1;s.chainLeft=s.chainTotal;s.curse=this.trial()?(this.rng()<.5?'dodge':'parry'):null;this.nextStrike(true)}
 nextStrike(first=false){const s=this.s;s.chainLeft--;const e=this.enemy(),type=this.rng()<e.domain.physical?'physical':'magical',style=this.pick([{name:'정면 공격',power:1},{name:'강공격',power:1.22},{name:'속공',power:.85}]);const rules=qteRules(s.floor,s.difficulty,this.rng);s.attack={...rules,remaining:rules.limit,prep:first?900:600,type,style:style.name,power:style.power*(s.enraged?1.15:1),resolved:false};s.phase='enemy';this.message(`${type==='physical'?e.domain.attack:e.domain.spell} · ${type==='physical'?'물리':'마법'} ${style.name}. 표시가 성공 구간에 들어오면 키를 누르세요.`)}
 qteInput(key){
  const s=this.s,a=s.attack;
  if(s.phase!=='enemy'||s.paused||!a||a.prep>0||a.resolved)return false;
  key=key.toLowerCase();
  const dodge=key===' '||key==='space';
  if(dodge&&s.curse==='dodge'){this.message('회피 봉인 중입니다. 표시된 키로 패링하세요.');return false}
  if(!dodge&&s.curse==='parry'){this.message('패링 봉인 중입니다. Space로 회피하세요.');return false}
  a.resolved=true;
  if(!dodge&&key!==a.key){this.takeHit('다른 키 입력');return false}
  const position=1-a.remaining/a.limit;
  if(position<a.zoneStart||position>a.zoneEnd){this.takeHit(position<a.zoneStart?'너무 빠른 입력':'너무 늦은 입력');return false}
  if(dodge){s.dodges++;s.streak=0;s.shield=false;this.endStrike('회피 성공.');return true}
  s.parries++;if(this.trial())s.streak++;
  let mult=.55;if(this.trial()&&s.streak>=3){s.streak=0;s.empowered++;mult=1.65}
  const dealt=Math.min(s.enemyHp,damage(this.stats().physical*mult,this.enemy().physical));
  s.enemyHp-=dealt;s.shield=false;
  if(s.enemyHp<=0)this.clearFloor();else this.endStrike((mult>1?'운명의 강화 반격':'패링 반격')+' · 물리 피해 '+dealt+'.');
  return true;
 }
 endStrike(message){const s=this.s;if(this.checkRage()){s.chainLeft++;s.chainTotal++}if(s.chainLeft>0){this.nextStrike();s.message=message+' '+s.message}else{s.phase='player';s.attack=null;s.curse=null;s.message=message+' 다음 행동을 선택하세요.'}this.touch()}
 takeHit(reason){const s=this.s,a=s.attack;if(!a||s.phase!=='enemy')return;const stats=this.stats(),magic=a.type==='magical',raw=this.enemy().attack*this.cfg().damage*a.power*(s.shield?.4:1),dealt=Math.min(s.hp,damage(raw,magic?stats.resist:stats.armor));s.hp-=dealt;s.damageTaken+=dealt;s.streak=0;s.shield=false;if(s.hp<=0){s.phase='lost';s.attack=null;this.message(`원정 중단 · ${s.floor}층에서 쓰러졌습니다. 재도전 시 골드 10%를 잃고 이 층을 다시 시작합니다.`)}else this.endStrike(`${reason} · ${magic?'마법':'물리'} 피해 ${dealt}.`)}
 update(dt){const s=this.s;if(s.paused||!['player','enemy'].includes(s.phase))return;s.elapsed+=Math.max(0,Math.min(100,dt));if(s.phase!=='enemy')return;const a=s.attack;if(a.prep>0){a.prep=Math.max(0,a.prep-dt);if(a.prep===0)this.touch();return}a.remaining-=dt;if(a.remaining<=0&&!a.resolved){a.resolved=true;this.takeHit('QTE 시간 초과')}}
 pause(){if(['player','enemy'].includes(this.s.phase)){this.s.paused=!this.s.paused;this.touch()}}
 clearFloor(){const s=this.s;if(s.phase==='rest'||s.phase==='won')return;const e=this.enemy(),gold=15+s.floor*3+(e.kind==='boss'?45:e.kind==='elite'?20:0);s.gold+=gold;let loot=null;if(this.rng()<.75||e.kind!=='normal'){const rank=this.rollRarity();loot=this.newItem(this.pick(Object.keys(SLOTS)),rank);s.inventory.push(loot)}s.reward={floor:s.floor,gold,loot:loot?.id||null};s.hp=Math.min(this.maxHp(),s.hp+Math.round(this.maxHp()*(s.floor%5===0?.35:.1)));s.ap=Math.min(5,s.ap+1);s.attack=null;s.curse=null;s.chainLeft=0;s.shield=false;s.enraged=false;this.record.highest=Math.max(this.record.highest,s.floor);this.record.best[s.difficulty]=Math.max(this.record.best[s.difficulty],s.floor);if(s.floor===200){s.phase='won';this.record.wins++;this.message('200층 완주! 불멸의 올림포스 정상에 도달했습니다.');return}s.phase='rest';this.refreshShop();s.hiddenShop=s.floor>50&&s.floor%5===0&&this.rng()<.005?this.makeStock(true):[];this.message(`${s.floor}층 클리어 · ${gold}G 획득${loot?' · '+RARITIES[loot.rank].name+' '+loot.name+' 획득':''}. 정비 후 다음 층으로 이동하세요.`)}
 makeStock(hidden=false){const stock=[];for(const slot of Object.keys(SLOTS)){const rank=hidden?Math.max(4,this.rollRarity()):this.rollRarity();stock.push({item:this.newItem(slot,rank),sold:false})}return stock}
 refreshShop(){const s=this.s,bucket=Math.floor(s.floor/5);if(bucket>=1&&bucket!==s.shopBucket){s.shopBucket=bucket;s.shop=this.makeStock()} }
 advance(){const s=this.s;if(s.phase!=='rest'||s.floor>=200)return false;s.floor++;s.phase='player';s.enemyHp=this.enemy().maxHp;s.reward=null;s.hiddenShop=[];s.enraged=false;s.chainLeft=0;s.curse=null;this.message(`${s.floor}층 · ${this.enemy().name}. 적의 물리·마법 방어를 확인하세요.`);return true}
 retry(){const s=this.s;if(s.phase!=='lost')return false;s.gold-=Math.floor(s.gold*.1);s.hp=this.maxHp();s.ap=3;s.enemyHp=this.enemy().maxHp;s.phase='player';s.attack=null;s.chainLeft=0;s.curse=null;s.streak=0;s.enraged=false;s.shield=false;this.message(`${s.floor}층 재도전. 장비와 공격 속성을 바꿔보세요.`);return true}
 equip(id){const s=this.s;if(!['rest','ready'].includes(s.phase)){this.message('장비는 정비 중에만 교체할 수 있습니다.');return false}const item=s.inventory.find(i=>i.id===id);if(!item)return false;s.equipped[item.slot]=id;this.message(`${item.name} 장착.`);return true}
 sell(id){const s=this.s;if(s.phase!=='rest'||Object.values(s.equipped).includes(id))return false;const i=s.inventory.findIndex(x=>x.id===id);if(i<0)return false;const item=s.inventory.splice(i,1)[0];s.gold+=item.sell;this.message(`${item.name} 판매 · +${item.sell}G.`);return true}
 buy(index,hidden=false){const s=this.s;if(s.phase!=='rest')return false;const offer=(hidden?s.hiddenShop:s.shop)[index];if(!offer||offer.sold)return false;if(s.gold<offer.item.price){this.message('골드가 부족합니다.');return false}s.gold-=offer.item.price;offer.sold=true;s.inventory.push(offer.item);this.message(`${offer.item.name} 구매. 가방에서 장착하세요.`);return true}
 healAtShop(){const s=this.s;if(s.phase!=='rest'||s.shop.length===0)return false;const cost=10+s.floor*2;if(s.hp===this.maxHp()){this.message('이미 HP가 가득합니다.');return false}if(s.gold<cost){this.message('회복 비용이 부족합니다.');return false}s.gold-=cost;s.hp=this.maxHp();this.message(`헤스티아의 화로 · ${cost}G로 HP 전체 회복.`);return true}
 save(){const s=this.s.phase==='ready'&&this.resumeData?this.resumeData:this.s;return JSON.stringify({version:1,effects:this.effects,record:this.record,run:s.phase==='ready'?null:{difficulty:s.difficulty,phase:s.phase==='enemy'?'player':s.phase,floor:s.floor,hp:s.hp,ap:s.ap,gold:s.gold,elapsed:s.elapsed,inventory:s.inventory.map(({id,rank,slot,level})=>({id,rank,slot,level})),equipped:s.equipped,nextItemId:s.nextItemId,enemyHp:s.enemyHp,shopBucket:s.shopBucket,shop:s.shop.map(o=>({item:{id:o.item.id,slot:o.item.slot,rank:o.item.rank,level:o.item.level},sold:o.sold})),hiddenShop:s.hiddenShop.map(o=>({item:{id:o.item.id,slot:o.item.slot,rank:o.item.rank,level:o.item.level},sold:o.sold})),parries:s.parries,dodges:s.dodges,empowered:s.empowered,damageTaken:s.damageTaken}})}
 load(raw){if(!raw)return false;try{const data=JSON.parse(raw);if(!data||data.version!==1||typeof data.effects!=='boolean'||!data.record)throw Error('save');const rec=data.record;if(!isInt(rec.highest,0,200)||!isInt(rec.wins,0,1000000)||!rec.best)throw Error('record');for(const k of Object.keys(DIFFICULTIES))if(!isInt(rec.best[k],0,200))throw Error('best');let r=data.run;if(r){if(!Object.hasOwn(DIFFICULTIES,r.difficulty)||!isInt(r.floor,1,200)||!['player','rest','lost','won'].includes(r.phase)||!isInt(r.ap,0,5)||!isInt(r.gold,0,1000000000)||!Number.isFinite(r.elapsed)||r.elapsed<0||r.elapsed>1e12||!Array.isArray(r.inventory)||r.inventory.length<4||r.inventory.length>1000)throw Error('run');const inv=r.inventory.map(itemFromData),ids=new Set(inv.map(x=>x.id));if(ids.size!==inv.length)throw Error('ids');for(const slot of Object.keys(SLOTS))if(!inv.some(x=>x.id===r.equipped?.[slot]&&x.slot===slot))throw Error('equipment');if(!isInt(r.nextItemId,Math.max(...ids),10000000)||!isInt(r.hp,0,DIFFICULTIES[r.difficulty].hp+(r.floor-1)*3)||!isInt(r.enemyHp,0,floorInfo(r.floor,r.difficulty).maxHp)||!isInt(r.shopBucket,0,100))throw Error('stats');if((r.phase==='rest'||r.phase==='won')&&r.enemyHp!==0||r.phase==='won'&&r.floor!==200||r.phase==='lost'&&r.hp!==0||['rest','player'].includes(r.phase)&&r.hp===0||r.phase==='player'&&r.enemyHp===0)throw Error('phase');const readStock=stock=>{if(!Array.isArray(stock)||stock.length>4)throw Error('stock');return stock.map(o=>{if(typeof o.sold!=='boolean')throw Error('sold');const item=itemFromData(o.item);if(o.sold&&!ids.has(item.id))return {item,sold:true};return {item,sold:o.sold}})};r={...r,inventory:inv,shop:readStock(r.shop),hiddenShop:readStock(r.hiddenShop)};const stockIds=new Set();for(const offer of [...r.shop,...r.hiddenShop]){if(stockIds.has(offer.item.id)||offer.item.id>r.nextItemId||!offer.sold&&ids.has(offer.item.id))throw Error('stock id');stockIds.add(offer.item.id)}for(const k of ['parries','dodges','empowered','damageTaken'])if(!isInt(r[k],0,1000000000))throw Error('counter');}
this.effects=data.effects;this.record={highest:rec.highest,wins:rec.wins,best:{...rec.best}};this.resumeData=r;this.touch();return Boolean(r)}catch{this.recovered=true;this.resumeData=null;this.effects=false;this.record={highest:0,wins:0,best:{easy:0,normal:0,hard:0,challenge:0}};this.resetState('normal',false);return false}}
 resume(){if(!this.resumeData)return false;const r=this.resumeData;this.resetState(r.difficulty);Object.assign(this.s,r,{paused:false,attack:null,chainLeft:0,chainTotal:0,curse:null,streak:0,enraged:false,shield:false});this.resumeData=null;this.message(`${this.s.floor}층 원정을 불러왔습니다. 저장 시 진행 중이던 적의 연속 공격은 취소됩니다.`);return true}
}
root.Tower={TowerGame,DIFFICULTIES,RARITIES,SLOTS,DOMAINS,ERAS,BOSS_NAMES,BOSS_DOMAINS,MAX_FLOOR,KEY,floorInfo,domainFor,damage,rarityWeights,qteRules,itemFromData,LABELS};
})(typeof globalThis!=='undefined'?globalThis:this);
