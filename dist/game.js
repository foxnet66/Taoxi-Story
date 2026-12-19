const $=s=>document.getElementById(s), now=()=>performance.now()/1000;
const saveID='taoxi.garden.1',names=['萝卜','稻谷','南瓜','溪鱼'],symbols=['garden','rice','pumpkin','river'],prices=[3,3,4,6],waits=[12,16,20];
const defaults=()=>({day:1,coins:0,bag:[0,0,0,0],beds:[1,0,2,2,1,0].map((kind,i)=>({kind,stage:i===5?1:3})),done:[false,false,false],reward:false,lanterns:0,kite:false,night:false});
// Preserve each valid field in the original save format, even if another field is missing.
function restoreProgress(data){
 const game=defaults();
 if(!data||typeof data!=='object')return game;
 const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 game.day=count(data.day)||1;game.coins=count(data.coins);game.lanterns=count(data.lanterns);
 for(const key of ['reward','kite','night'])game[key]=data[key]===true;
 game.bag=game.bag.map((_,i)=>count(data.bag?.[i]));
 game.done=game.done.map((_,i)=>game.reward||data.done?.[i]===true);
 const t=Date.now();
 game.beds=game.beds.map((fallback,i)=>{
  const p=data.beds?.[i];
  if(!p||!Number.isInteger(p.kind)||p.kind<0||p.kind>=waits.length||![0,1,2,3].includes(p.stage))return fallback;
  const bed={kind:p.kind,stage:p.stage};
  if(bed.stage===2){
   // A changed device clock must never leave a crop waiting for days.
   const deadline=t+waits[bed.kind]*1000;
   bed.until=Math.min(count(p.until)||deadline,deadline)
  }
  return bed
 });
 return game
}
let state=defaults(),canSave=true,warnedStorage=false;
try{state=restoreProgress(JSON.parse(localStorage.getItem(saveID)))}catch{canSave=false}
night=state.night;
let current=0,sound=false,audio,dialog='',time=0,fish=null,toastId,modalSource,photoMode=false,zoomSpeed=0;
const venues=[['panorama','全景'],['garden','菜园'],['river','溪钓'],['tea','茶寮'],['bag','行囊']];
const progress=()=>state.done.filter(Boolean).length;
function refresh(){
 $('day').textContent='第 '+state.day+' 日';$('wealth').textContent=state.coins;$('weather').innerHTML=icon(night?'moon':'sun');
 $('prog').textContent=state.reward?'已领':progress()===3?'领奖':progress()+' / 3';
 $('quest').classList.toggle('ready',progress()===3&&!state.reward);
 document.body.classList.toggle('night',night);
 for(let el of document.querySelectorAll('#rail button'))el.setAttribute('aria-current',String(current<4&&+el.dataset.index===current));
 let label=night?'切换白天':'切换夜景';$('night').title=label;$('night').setAttribute('aria-label',label);$('night').innerHTML=icon(night?'sun':'moon')
}
function storeState(){
 try{localStorage.setItem(saveID,JSON.stringify(state));canSave=true;warnedStorage=false}
 catch{
  canSave=false;
  if(!warnedStorage){
   warnedStorage=true;setTimeout(()=>{if(!canSave)toast('此浏览器无法保存进度，关闭后进度会丢失',4200)},450)
  }
 }
 refresh()
}
function toast(s,ms=2500){
 clearTimeout(toastId);$('toast').textContent=s;$('toast').classList.toggle('on',!!s);
 if(s)toastId=setTimeout(()=>$('toast').classList.remove('on'),ms)
}
function fly(p,str,key){
 let [x,y]=project(p),a=document.createElement('div');a.className='fly';a.innerHTML=(key?icon(key):'')+str;
 a.style.left=clamp(x,73,W-73)+'px';a.style.top=clamp(y,118,H-48)+'px';$('floaters').append(a);setTimeout(()=>a.remove(),1800)
}
function switchTime(val=!night){
 night=state.night=val;makeSky();dirty=true;storeState();chime(night?392:659);
}
function setView(index,animate=true){
 cancelFish();closePanel();current=index;
 const tall=W/H<.79;
 let views=[
  [0,.24,0,0,.715,1],[tall?-4.35:-4.38,.31,2.57,.18,.99,tall?2.045:2.34],[3.29,.12,3.89,-.23,.79,tall?2.39:2.52],[7.57,.82,-.02,-.47,.72,tall?2.21:2.39],[-4.82,1.02,-2.8,.4,.695,tall?2.04:2.19]
 ];
 let [x,y,z,a,p,k]=views[index];if(index===0&&tall){p=.804;k=.885}
 a+=round((cam.yaw-a)/tau)*tau;
 Object.assign(aim,{x,y,z,yaw:a,pitch:p,zoom:k});
 if(!animate){Object.assign(cam,aim);updateView();document.body.classList.toggle('closeup',cam.zoom>1.15);dirty=true}
 refresh()
}
function zoom(f,fromX,fromY,toX=fromX,toY=fromY){
 let base=S/cam.zoom,prev=aim.zoom;
 aim.zoom=clamp(aim.zoom*f,W/H<.79?.635:.68,4.3);
 if(fromX!==undefined){
  let u=W*.5,v=H*(W/H<.79?.483:.535);
  let dx=((fromX-u)/prev-(toX-u)/aim.zoom)/base;
  let dz=((fromY-v)/prev-(toY-v)/aim.zoom)/(base*sin(aim.pitch));
  aim.x=clamp(aim.x+dx*cos(aim.yaw)+dz*sin(aim.yaw),-9.6,9.6);
  aim.z=clamp(aim.z+dz*cos(aim.yaw)-dx*sin(aim.yaw),-6.7,6.7)
 }
}
function viewClick(i){
 chime(523.25,.39,0,.04);
 if(i===4){inventory();return}
 setView(i);
 if(i===1){
  const stages=new Set(state.beds.map(p=>p.stage));
  const hints=[];
  if(stages.has(3))hints.push('点作物收获');
  if(stages.has(0))hints.push('点空地播种');
  if(stages.has(1))hints.push('点水滴浇水');
  toast(hints.join('，')||'作物正在生长，点菜地查看剩余时间')
 }
 if(i===2)beginFishing();if(i===3)market()
}
function show(title,html,type){
 cancelFish();$('tip').classList.remove('on');$('tip').textContent='';toast('');
 if(!dialog)modalSource=document.activeElement;dialog=type||'panel';
 $('headline').textContent=title;$('content').innerHTML=html;$('shade').hidden=false;$('hud').inert=true;
 $('panel').scrollTop=0;$('close').focus({preventScroll:true})
}
function closePanel(){
 if(!dialog)return;
 $('shade').hidden=true;$('hud').inert=false;dialog='';if(modalSource?.isConnected)modalSource.focus({preventScroll:true})
}
function action(name,f,style=''){return '<button class="action '+style+'" data-do="'+f+'">'+name+'</button>'}
function row(key,title,caption,op){
 return '<div class="row">'+icon(key)+'<div><strong>'+title+'</strong>'+(caption?'<small>'+caption+'</small>':'')+'</div>'+op+'</div>'
}
function btn(name,f,pale=false){return '<button class="'+(pale?'pale':'')+'" data-do="'+f+'">'+name+'</button>'}
function help(){
 show('游村小指南',
 '<p><b>看风景</b>　拖动画面环绕村庄，双指或滚轮缩放，双指拖动平移。电脑上按住 Shift 拖动也能平移。双击地面可拉近，点「全景」复位。</p>'+
 '<p><b>逛村子</b>　轻点空地，小狐狸会跟过去。点菜地收获、播种和浇水，点小动物喂食。</p>'+
 '<p><b>赚铜钱</b>　在溪边钓鱼，去茶寮卖出收成。存够铜钱，可以换一只纸鸢。</p>'+
 '<p><b>听曲子</b>　点右上角喇叭开启声音。乐曲会随场景变化，也可以点曲名换曲。</p>'+
 '<p><b>放河灯</b>　完成「今日手记」里的三件小事，领灯赏夜景。点左侧民居休息，开始新一天。</p>'+
 '<p style="font-size:14px">'+(canSave?'进度保存在此浏览器。':'当前浏览器只保留本次游玩进度。')+'H 隐藏界面，Home 返回全景。</p>'+action('知道了','close'),'help')
}
function inventory(){
 let html=names.map((name,i)=>row(symbols[i],name,'可售 '+prices[i]+' 枚铜钱','<strong>× '+state.bag[i]+'</strong>')).join('');
 show('我的行囊',html+'<div class="center">'+icon('coin')+'铜钱 '+state.coins+'　'+icon('lamp')+'河灯 '+state.lanterns+'</div>'+action('去茶寮','market'),'bag')
}
function journal(){
 const feedHint=state.bag.slice(0,3).some(Boolean)?'点小兔、猫咪或游鸭':state.bag[3]?'拿溪鱼喂小猫':'先从菜园收一份作物';
 const tasks=[['garden','收获一次作物','点菜园里的成熟作物','garden'],['rice','喂一只小动物',feedHint,'feed'],['river','钓一条溪鱼','把握时机收竿','fish']];
 let html=tasks.map(([k,t,d,f],i)=>row(k,t,d,state.done[i]?'<span class="ok">已完成</span>':btn('前往',f))).join('');
 show('今日手记',html+(state.reward?'<p class="center">'+icon('lamp')+'今夜的河灯已放入桃溪</p>'+action('去小院休息','home','pale'):progress()===3?action('点亮河灯 · 领 8 枚铜钱','claim'):'<p class="center">'+icon('lamp')+'完成三件小事，解锁河灯与 8 枚铜钱</p>'),'quest')
}
function mark(i){
 if(state.done[i])return;state.done[i]=true;
 toast(progress()===3?'手记已完成，去点亮河灯吧':'今日手记　'+progress()+' / 3',2850)
}
function claim(){
 if(progress()!==3||state.reward)return;
 state.reward=true;state.lanterns++;state.coins+=8;setView(0);switchTime(true);good('lamp');toast('河灯入溪　铜钱 +8',3400)
}
function house(){
 show('桃溪小院','<p>今天是来到桃溪村的第 '+state.day+' 天。'+(state.reward?'一盏河灯已顺水漂远。':progress()===3?'今天的河灯还没有放，先去点亮它吧。':'今晚歇息后，手记会翻到新的一页。')+'</p><p>浇过水的作物会在明早成熟，行囊和铜钱都会保留。</p>'+(progress()===3&&!state.reward?action('先放河灯','claim'):action('歇息到明天','sleep'))+action('继续闲逛','close','pale'),'home')
}
function sleep(){
 state.beds.forEach(p=>{if(p.stage===2)p.stage=3});state.day++;state.reward=false;state.done=[false,false,false];setView(0);
 fox=[-3.31,0,-1.11];route=[];switchTime(false);grow();good('dawn');toast('第 '+state.day+' 日　新的一天开始了')
}
function market(updated=-1){
 const scroll=$('panel').scrollTop;
 let html='<div class="center" style="margin-bottom:13px">'+icon('coin')+'手头有 '+state.coins+' 枚铜钱</div>';
 names.forEach((k,i)=>html+=row(symbols[i],k+'  × '+state.bag[i],prices[i]+' 枚铜钱一份',state.bag[i]?btn('售出','sell'+i):'<small>暂无</small>'));
 html+=state.kite?'<p class="center">燕子纸鸢已飞上村头</p>':row('panorama','燕子纸鸢','挂在村头，随风飘动',btn('兑换 · 15','kite',state.coins<15));
 show('溪边茶寮',html,'market');
 if(updated>=0){
  $('panel').scrollTop=scroll;
  const again=$('content').querySelector('[data-do="sell'+updated+'"]');
  if(again)again.focus({preventScroll:true})
 }
}
function sell(i){
 if(!state.bag[i])return;
 state.bag[i]--;state.coins+=prices[i];storeState();market(i);good('trade');
 $('headline').textContent='铜钱 +'+prices[i];
}
function chooseSeed(i){
 show('种点什么',names.slice(0,3).map((name,j)=>row(symbols[j],name,'浇水后 '+waits[j]+' 秒成熟',btn('播种','seed'+i+j))).join('')+'<p>村里备好了种子，随时取用。</p>','seed')
}
function plant(i,k){
 let p=state.beds[i];if(p.stage)return;
 state.beds[i]={kind:k,stage:1};closePanel();grow();storeState();chime(523);toast('已种下'+names[k]+'，点水滴浇水')
}
function harvest(i){
 let p=state.beds[i],q=plots[i],k=p.kind;
 // A tap can arrive between the deadline and the next half-second growth check.
 if(p.stage===2&&p.until<=Date.now())p.stage=3;
 // Leave the crops and their water marks visible.
 go(i<3?q[0]-.36:q[0]+.32,i<3?q[2]-1.32:q[2]+1.254);
 if(p.stage===3){
  p.stage=0;delete p.until;state.bag[k]+=2;fly(add(q,Y,.67),names[k]+' +2',symbols[k]);good();mark(0)
 }else if(!p.stage){chooseSeed(i);return}
 else if(p.stage===1){
  p.stage=2;p.until=Date.now()+waits[k]*1000;fly(add(q,Y,.68),'已浇水','garden');chime(392);chime(784,.39,.13);toast(waits[k]+' 秒后可以收获'+names[k])
 }else {toast('再等 '+max(1,Math.ceil((p.until-Date.now())/1000))+' 秒，'+names[k]+'就熟了');return}
 grow();storeState()
}
function tickBeds(){
 let changed=false;for(let p of state.beds)if(p.stage===2&&p.until<=Date.now()){p.stage=3;changed=true}
 if(changed){
  grow();storeState();
  if(!document.hidden&&!dialog&&!fish&&!photoMode){chime(880,.68);toast('菜园里有新的收成')}
 }
}
function pet(i){
 let p=i<5?pets[i]:duckPos[i-5],name=i<5?(i===0?'小猫':'小兔'):'小鸭';
 let order=i>=5?[1,0,2]:i===0?[3,2,0,1]:[0,2,1];
 let kind=order.find(n=>state.bag[n]>0);
 if(i<5){go(p[0]+.72,p[2]+.185)}else go(1.74,4.53);
 if(kind==null){toast('行囊里没有合适的食物，去菜园收点菜吧');chime(392);return}
 state.bag[kind]--;fed(i,time);fly(add(p,Y,.73),'喂了'+name+'一份'+names[kind],symbols[kind]);mark(1);storeState();good('pet')
}
function beginFishing(){
 closePanel();go(1.11,4.88);fish={start:now(),lo:rand(.23,.64),ok:false,phase:0};
 $('hud').classList.add('fishing');$('catch').hidden=false;document.querySelector('.meter i').style.left=(fish.lo*100)+'%';
 $('fishText').setAttribute('aria-live','polite');
 $('fishText').textContent='鱼漂进入绿色区域时，点「收竿」';$('pull').textContent='收竿';
 advanceFish(fish.start);toast('');chime(329)
}
function cancelFish(){fish=null;$('catch').hidden=true;$('hud').classList.remove('fishing')}
function advanceFish(t){
 if(!fish||fish.ok)return;
 fish.phase=.5-.488*cos((t-fish.start)*2.06);
 document.querySelector('.meter b').style.left=(fish.phase*100)+'%'
}
function pull(){
 if(!fish)return;
 // One gesture should never catch a fish and immediately cast the next line.
 const t=now();
 if(t<(fish.nextPull||0))return;
 if(fish.ok){beginFishing();return}
 let phase=fish.phase;
 if(phase>=fish.lo-.01&&phase<=fish.lo+.29){
  fish.ok=true;fish.nextPull=t+.45;state.bag[3]++;good('catch');mark(2);storeState();
  $('fishText').textContent=progress()===3&&!state.reward?'溪鱼 +1，收起钓竿后去手记领奖':'钓到了！溪鱼 × 1 已放进行囊';
  $('pull').textContent='再钓一条';
  fly([3.02,.3,4.02],'溪鱼 +1','river')
 }else{chime(247);$('fishText').textContent='等鱼漂回到绿色区域，再试一次'}
}
function dispatch(code){
 if(code.startsWith('sell'))return sell(+code.at(-1));
 if(code.startsWith('seed'))return plant(+code[4],+code[5]);
 switch(code){
  case 'kite':
    if(state.coins<15){$('headline').textContent='还差 '+(15-state.coins)+' 枚铜钱';return}
    if(!state.kite){state.coins-=15;state.kite=true;storeState();setView(0);good();toast('燕子纸鸢飞起来啦')}break;
  case 'close':closePanel();break;
  case 'claim':claim();break;
  case 'fish':viewClick(2);break;
  case 'garden':viewClick(1);break;
  case 'feed':
   if(!state.bag.some(Boolean))viewClick(1);
   else{
    setView(1);
    toast(state.bag.slice(0,3).some(Boolean)?'点菜园右侧的小白兔，喂它一份收成':'点小院门口的猫咪，喂它一条溪鱼')
   }
   break;
  case 'market':viewClick(3);break;
  case 'home':setView(4);house();break;
  case 'sleep':sleep();break;
 }
}


// Camera and hit targets share the same projection, including pinch and light taps.
function hit(x,y){
 let pt=worldAt(x,y),[X,,Z]=pt;
 function score(p,w,h=w,at=.5,pad=0){
  const [u,v]=project(p);
  return hypot((x-u)/max(S*w*.5,pad),(y-v+S*h*at)/max(S*h*.53,pad))
 }
 const close=(...args)=>score(...args)<=1;
 // At phone scale several sprites can fall inside a fingertip. Compare distances
 // before using their extra touch area, instead of letting the first one win.
 let best=Infinity,target;
 function offer(d,key,index,label){
  if(d<=1&&d<best){best=d;target=[key,index,label]}
 }
 for(let i=0;i<pets.length;i++)offer(score(pets[i],.8,1,.46,16),'pet',i,'喂'+(i?'小兔':'小猫'));
 for(let i=0;i<duckPos.length;i++)offer(score(duckPos[i],.68,.7,.39,14),'pet',5+i,'喂小鸭');
 offer(score(fox,1.047,1.21,.5,15),'fox',0,'小狐狸');
 for(let i=0;i<plots.length;i++){
  const p=plots[i],q=state.beds[i],u=worldAt(x,y,q.stage===3?.377:.209);
  const dx=u[0]-p[0],dz=u[2]-p[2],a=dx*cos(.18)-dz*sin(.18),d=dz*cos(.18)+dx*sin(.18);
  let rank=max(abs(a)/1.16,abs(d)/1.1);
  if(q.stage===1)rank=min(rank,score(add(p,Y,.73),.55,.56,.47,10));
  if(rank<=1)offer(rank,'field',i,['播种','给'+names[q.kind]+'浇水',names[q.kind]+'生长中','收获'+names[q.kind]][q.stage])
 }
 // Intersect the curved deck rather than the ground plane below it.
 let deck,delta=Infinity;
 for(let j=0;j<=20;j++){
  const a=1.96+j*(6.09-1.96)/20,p=worldAt(x,y,bridgeY(a));
  const err=abs(p[0]-a);
  if(abs(p[2]-.64)<.8&&err<.19&&err<delta){deck=[a,p[2]];delta=err}
 }
 if(deck)offer(max(.08,abs(deck[1]-.64)/.8),'walk',[deck[0],.64],'过桥');
 if(target)return target;
 if(close([-4.95,0,-3.67],5.37,4.72,.42))return ['home',0,'桃溪小院'];
 if(close([8.14,0,-1.39],4.57,3.65,.45)||close([7.81,0,1.68],1.91,1.14,.25))return ['shop',0,'溪边茶寮'];
 if(close([-.08,0,-5.39],3.16,5.1,.46))return ['pavilion',0,'登阁远眺'];
 if(close([2.32,.85,-2.76],2.14,2.01,0))return ['wheel',0,'水车溪谷'];
 if(close([1.86,0,4.77],2.13,1.335,.14)||(abs(X-river(Z))<wide(Z)+.08&&abs(Z)<7.53))return ['river',0,'溪边垂钓'];
 if(abs(Z)<6.65&&X>edge(Z,-1)+.73&&X<edge(Z,1)-.73&&abs(X-river(Z))>wide(Z)+.059)return ['walk',[X,Z],''];
 return ['air',pt,'']
}
let lastTap=-Infinity,lastXY=[0,0],lastTarget;
function tap(x,y){
 if(dialog||photoMode)return;
 const [who,i]=hit(x,y),t=now();
 const key=who==='walk'||who==='air'?'ground':who+':'+i;
 const dbl=key===lastTarget&&t-lastTap<.324&&hypot(x-lastXY[0],y-lastXY[1])<25;
 lastTap=t;lastXY=[x,y];lastTarget=key;
 if(dbl){
  if(who==='walk'||who==='air'){let [X,_,Z]=worldAt(x,y);aim.x=clamp(X,-9,9);aim.z=clamp(Z,-6,6);aim.y=.48;aim.zoom=max(aim.zoom,2.2)}
  return
 }
 if(fish)cancelFish();
 switch(who){
  case 'field':harvest(i);break;
  case 'pet':pet(i);break;
  case 'fox':petJumps[0]=time;good();journal();break;
  case 'home':setView(4);house();break;
  case 'shop':viewClick(3);break;
  case 'river':viewClick(2);break;
  case 'pavilion':Object.assign(aim,{x:.04,y:1.69,z:-4.3,zoom:2.21,pitch:.5,yaw:-.13+tau*round(cam.yaw/tau)});toast('望春阁 · 拖动环顾山间');break;
  case 'wheel':Object.assign(aim,{x:2.95,y:.543,z:-2.71,zoom:2.71,pitch:.53,yaw:-.06+tau*round(cam.yaw/tau)});toast('听水车 · 拖动环顾溪谷');break;
  case 'walk':go(...i);chime(659,.21,0,.035);break;
  default:break
 }
}
function togglePhoto(){
 if(dialog)return;cancelFish();photoMode=!photoMode;$('hud').hidden=photoMode;$('restore').hidden=!photoMode;
 $('tip').classList.remove('on')
}
function hover(x,y){
 if(photoMode||dialog||fish)return;
 let [k,i,s]=hit(x,y);screen.style.cursor=s?'pointer':k==='walk'?'crosshair':'grab';
 let a=$('tip');a.textContent=s;a.style.left=clamp(x,79,W-79)+'px';a.style.top=max(48,y-21)+'px';a.classList.toggle('on',!!s)
}
function controls(){
 for(let a of document.querySelectorAll('[data-icon]'))a.innerHTML=icon(a.dataset.icon);
 let rail=document.querySelector('#rail section');
 venues.forEach(([key,title],i)=>{
  let el=document.createElement('button');el.dataset.index=i;el.innerHTML=icon(key)+title;el.onclick=()=>viewClick(i);rail.append(el)
 });
 $('audio').onclick=score.toggle;$('nextSong').onclick=score.skip;$('night').onclick=()=>switchTime();$('help').onclick=help;
 $('photo').onclick=$('restore').onclick=togglePhoto;$('quest').onclick=journal;
 $('plus').onclick=()=>zoom(1.28);$('minus').onclick=()=>zoom(1/1.28);
 $('pull').onclick=pull;$('cancelFish').onclick=cancelFish;
 $('content').onclick=e=>{let btn=e.target.closest('[data-do]');if(btn)dispatch(btn.dataset.do)};
 $('shade').onclick=e=>{if(e.target===$('shade'))closePanel()};$('close').onclick=closePanel;
 const down=new Map();
 let mode='idle';
 const pinch=()=>{let [p,q]=down.values();return hypot(q.x-p.x,q.y-p.y)};
 function resetPointers(){down.clear();mode='idle';lastTap=-Infinity;$('tip').classList.remove('on')}
 window.addEventListener('blur',resetPointers);
 window.addEventListener('resize',resetPointers);
 screen.addEventListener('pointerdown',e=>{
  if(e.button!==0||dialog||down.size>=2)return;
  screen.setPointerCapture(e.pointerId);$('tip').classList.remove('on');$('tip').textContent='';
  down.set(e.pointerId,{x:e.clientX,y:e.clientY});
  mode=down.size===2?'pinch':e.shiftKey?'pan':'tap';
  if(mode!=='tap')lastTap=-Infinity
 });
 screen.addEventListener('pointermove',e=>{
  let x=e.clientX,y=e.clientY,p=down.get(e.pointerId);
  if(!p){if(!down.size&&e.pointerType==='mouse')hover(x,y);return}
  if(dialog){resetPointers();return}
  let prev=down.size>1?pinch():0,dx=x-p.x,dy=y-p.y;
  if(mode==='tap'){
   if(hypot(dx,dy)<(e.pointerType==='touch'?8:5))return;
   mode='orbit';lastTap=-Infinity
  }
  p.x=x;p.y=y;
  if(mode==='pinch'){
   let [r,s]=down.values(),u=(r.x+s.x)*.5,v=(r.y+s.y)*.5,d=pinch();
   if(prev>10&&d>10)zoom(d/prev,u-dx*.5,v-dy*.5,u,v)
  }else if(mode==='pan'){
   zoom(1,x-dx,y-dy,x,y)
  }else if(mode==='orbit'){
   aim.yaw-=dx*4.25/min(W,1040);aim.pitch=clamp(aim.pitch+dy*1.8/H,.33,1.34)
  }
 });
 function endGesture(e){
  const p=down.get(e.pointerId);if(!p)return;
  const tapped=e.type==='pointerup'&&mode==='tap'&&hypot(e.clientX-p.x,e.clientY-p.y)<9;
  // A leftover finger after a pinch must not rotate the village or feed a pet.
  down.delete(e.pointerId);mode=down.size?'release':'idle';
  if(tapped)tap(e.clientX,e.clientY)
 }
 for(let key of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(key,endGesture);
 screen.addEventListener('pointerleave',()=>{$('tip').classList.remove('on')});
 screen.addEventListener('wheel',e=>{
  e.preventDefault();if(dialog)return;
  lastTap=-Infinity;$('tip').classList.remove('on');
  const delta=e.deltaY*(e.deltaMode===1?15:e.deltaMode===2?H:1);
  zoom(Math.exp(-clamp(delta,-180,180)*.00189),e.clientX,e.clientY)
 },{passive:false});
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  let k=e.key.toLowerCase();
  if(e.repeat&&['h','escape','home',' ','enter'].includes(k)){e.preventDefault();return}
  if(k==='escape'){if(dialog)closePanel();else if(fish)cancelFish();else if(photoMode)togglePhoto();else setView(0);return}
  if(dialog){
   if(k==='tab'){
    const a=[...$('panel').querySelectorAll('button:not(:disabled)')],i=a.indexOf(document.activeElement);
    e.preventDefault();a[i<0?(e.shiftKey?a.length-1:0):(i+(e.shiftKey?-1:1)+a.length)%a.length]?.focus()
   }
   return
  }
  if(k==='h'){togglePhoto();(photoMode?$('restore'):$('photo')).focus({preventScroll:true});return}
  if(k==='home'){e.preventDefault();setView(0);return}
  if(k.startsWith('arrow'))e.preventDefault();
  if(k==='arrowleft')aim.yaw-=.18;if(k==='arrowright')aim.yaw+=.18;
  if(k==='arrowup')aim.pitch=clamp(aim.pitch+.128,.33,1.34);
  if(k==='arrowdown')aim.pitch=clamp(aim.pitch-.128,.33,1.34);
  if(k==='='||k==='+')zoom(1.17);if(k==='-')zoom(.85);
  if(k===' '&&fish){
   const active=document.activeElement;
   if(active?.tagName==='BUTTON'&&active!==$('pull')&&active.dataset.index!=='2')return;
   e.preventDefault();pull()
  }
 })
}


const effects=$('fx').getContext('2d');
function particles(t){
 let c=effects;c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';
 function glow(p,r,k){let [x,y]=project(p);c.fillStyle=grad(c,x,y,r,k,k.slice(0,7)+'00');c.fillRect(x-r,y-r,r*2,r*2)}
 if(night){
  for(let p of lights){glow(p,S*.98,'#ff902048');glow(p,S*.43,'#ffb84278')}
  for(let p of [[-5,1.16,-2.34],[-3.45,1.31,-2.85],[8,1.22,-1.45],[.11,3.67,-4.86]])glow(p,S*1.31,'#ffaf3b39');
  for(let i=0;i<46;i++){
   let p=[9.2*cos(i*5.6)+.35*sin(i+t),.48+.456*cos(i+t*.91),6.6*sin(i*7.16)+.42*cos(t*.65+i)];
   let [x,y]=project(p),s=1+sin(i*24+t*2)*.61;glow(p,S*.18*s,'#ffd8588f');oval2(c,x,y,1.34*s,1.34*s,'#fffdbb')
  }
  if(state.reward)for(let i=0;i<9;i++){let z=-4.5+(t*.39+i*1.276)%11.62,x=river(z)+sin(i*6.86)*wide(z)*.64;glow([x,.12,z],S*.65,'#ffd34382')}
 }
 for(let i=0;i<44;i++){
  let p=petalSources[i%petalSources.length],f=(t*.136+i*1.619)%1;
  let q=add(p,[f*1.33+sin(t*.83+i)*.54,p[1]*-f,.56*cos(i*7+t*.37)]);
  let [x,y]=project(q),r=S*(.036+.031*(i%3)/2);
  oval2(c,x,y,r,.67*r*(.22+abs(cos(3*t+i))),night?'#dc9ba6c9':'#ffd1cbe1',t+i*3.3)
 }
 for(let j=0;j<10;j++){
  let f=(t*.136+j*.10)%1,[x,y]=project([-6.68+f*1.03+.161*sin(7*f+t),4.03+f*1.79,-3.78]);
  let r=(.13+.48*f)*S;wash(c,x,y,r,r,night?'rgba(211,204,182,'+(.16-.16*f)+')':'rgba(255,252,227,'+(.39-.39*f)+')')
 }
 if(state.kite){
  let [x,y]=project([-8+.8*sin(t*.71),5.91+.35*sin(t),-3.7]),[a,d]=project([-8.61,1.16,-.18]);
  path2(c,[[a,d],[a-20,y+75,x,y]],'#775c3d9c',1.05);c.save();c.translate(x,y);c.rotate(-.16+.18*sin(t*.71));c.scale(S/38,S/38);
  path2(c,[[0,-7],[-9,-18,-21,-15,-32,-24],[-28,-7,-16,-8,-5,0],[-7,13,-17,14,-20,23],[-7,19,0,11],[20,23],[16,11,5,3],[22,4,33,-10,34,-19],[23,-11,10,-20,0,-7]],'#613c24',1.5,'#b9321c');
  path2(c,[[-23,-15],[0,-3],[24,-13],[3,1],[12,14],[0,7],[-13,15],[-4,2]],null,0,'#ffcb4a');oval2(c,0,-4,4,7,'#283d35');c.restore()
 }
 if(!photoMode&&!dialog&&!fish){
  let gleams=[[1.86,.55,4.75],[7.84,1.34,.19],[-4.5,1.24,-1.71]];
  state.beds.forEach((p,i)=>{if(p.stage===3)gleams.push(add(plots[i],[.39,.91,-.25]))});
  for(let i=0;i<gleams.length;i++){
   let s=max(0,cos(t*2.67+i*2.23))**3;if(s<=.023)continue;
   let [x,y]=project(gleams[i]);c.save();c.translate(x,y);c.scale(s,s);
   path2(c,[[-8,0],[-1,-1,0,-10],[1,-1,8,0],[1,1,0,10],[-1,1,-8,0]],'#d58b21',.88,'#fffdbe');c.restore()
  }
 }
}
let prev=0,settled=true;
function resolution(moving=false){
 let ratio=min(gl?2:moving?1:1.5,max(1.37,devicePixelRatio),sqrt((gl?3800000:moving?745000:2310000)/(W*H)));
 if(abs(dpr-ratio)>.01||screen.width!==round(W*ratio)||screen.height!==round(H*ratio)){dpr=ratio;screen.width=round(W*dpr);screen.height=round(H*dpr);dirty=true}
}
function resize(){
 W=innerWidth;H=innerHeight;resolution();dirty=true;updateView();makeSky();
 let r=min(2,devicePixelRatio);$('fx').width=W*r;$('fx').height=H*r;effects.setTransform(r,0,0,r,0,0)
}
function frameLoop(ms){
 requestAnimationFrame(frameLoop);
 let t=ms*.001;
 if(!document.hidden&&fish)advanceFish(t);
 if(document.hidden||t-prev<(dialog?.075:gl?.015:.031))return;
 let dt=min(.096,t-prev);prev=t;time+=min(.096,dt);
 let move=false;
 for(let k in cam){
  let gap=aim[k]-cam[k];
  if(abs(gap)>.00065){cam[k]+=gap*(1-Math.exp(-dt*(gl?9.6:12)));move=true}
  else if(gap){cam[k]=aim[k];move=true}
 }
 if(move||!settled){
  document.body.classList.toggle("closeup",cam.zoom>1.15||abs(cam.yaw-tau*round(cam.yaw/tau))>.17);
  if(!gl)resolution(move);
  settled=!move;dirty=true;updateView()
 }
 lively(time,dt);drawScene();particles(time)
}
async function init(){
 await Promise.all([document.fonts.load('32px Brush','桃溪物语茶'),document.fonts.load('16px Song','全景')]);
 makeBrushes();animals();scenery();grow();initRenderer();controls();resize();setView(0,false);tickBeds();
 lively(1,.03);drawScene();particles(1);
 $('loader').remove();window.onresize=()=>{resize();if(current===0&&abs(aim.zoom-1)<.13&&abs(aim.x)+abs(aim.z)<.01&&abs(aim.yaw%tau)<.01)setView(0,false)};
 setInterval(tickBeds,500);prev=now();requestAnimationFrame(frameLoop);
 document.addEventListener('visibilitychange',()=>{if(!audio||!sound)return;if(document.hidden)audio.suspend();else audio.resume()})
}
init().catch(e=>{let a=$('loader');if(a)a.textContent='画卷加载失败，请刷新重试';console.error(e)})

