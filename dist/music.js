// A single audio clock for the score and action cues. Fetch only after a gesture.
const score=(()=>{
 const titles={breeze:'桃花风',brook:'溪石浅',tea:'一盏春',lantern:'灯照水'};
 const order=Object.keys(titles),positions=new Map();
 let playing=null,wanted='',request=0,controller,lastScene='',retryAt=0;
 const scene=()=>fish?'brook':current===3||dialog==='market'?'tea':night?'lantern':'breeze';
 const next=()=>order[(order.indexOf(wanted||playing?.key)+1)%order.length];
 function display(text){
  $('songTitle').textContent=text;
  $('nextSong').setAttribute('aria-label',text+'，换曲')
 }
 async function play(key){
  if(!sound)return;
  const id=++request;
  controller?.abort();controller=null;wanted=key;
  if(playing?.key===key){display(titles[key]);return}
  if(!playing)display('载入中');
  try{
   controller=new AbortController();
   const res=await fetch('music/'+key+'.mp3',{signal:controller.signal});
   if(!res.ok)throw Error('music');
   const bytes=await res.arrayBuffer();
   if(id!==request)return;
   const data=await audio.decodeAudioData(bytes);
   if(id!==request||!sound)return;
   const time=audio.currentTime,source=audio.createBufferSource(),gain=audio.createGain();
   const offset=positions.get(key)||0,fade=playing?1.85:.52;
   source.buffer=data;source.loop=true;
   source.connect(gain);gain.connect(audio.destination);
   gain.gain.setValueAtTime(0,time);
   gain.gain.linearRampToValueAtTime(.68,time+fade);
   source.start(time,offset);
   if(playing){
    const old=playing;
    const sec=(time-old.start+fade)%old.duration;
    positions.set(old.key,old.duration-sec<3?0:sec);
    const level=old.gain.gain;
    const v=level.value;
    level.cancelScheduledValues(time);
    level.setValueAtTime(v,time);
    level.linearRampToValueAtTime(0,time+fade);
    old.source.stop(time+fade+.04)
   }
   source.onended=()=>{source.disconnect();gain.disconnect()};
   playing={key,source,gain,duration:data.duration,start:time-offset};
   display(titles[key]);
  }catch(err){
   if(id!==request)return;
   wanted=playing?.key||'';retryAt=audio.currentTime+12;
   display(playing?titles[playing.key]:'再试一次');
   if(sound)toast('乐曲未载入，点「换曲」重试')
  }
 }
 function sync(){
  if(!sound||document.hidden)return;
  const mood=scene();
  if(mood!==lastScene){
   lastScene=mood;play(mood)
  }else if(playing&&playing.key===wanted&&audio.currentTime>retryAt&&audio.currentTime-playing.start>=playing.duration-2.5){
   play(next())
  }
 }
 function skip(){lastScene=scene();play(next())}
 function ui(){
  const label=sound?'关闭声音':'开启声音';
  $('audio').title=label;$('audio').setAttribute('aria-label',label);
  $('audio').innerHTML=icon(sound?'sound':'quiet');$('nextSong').hidden=!sound
 }
 async function toggle(){
  try{
   audio=audio||new (window.AudioContext||window.webkitAudioContext)();
   sound=!sound;ui();
   if(!sound){
    controller?.abort();++request;wanted=playing?.key||'';
    await audio.suspend();return
   }
   await audio.resume();
   if(!sound)return;
   if(!playing||lastScene!==scene()){lastScene=scene();play(lastScene)}
   else display(titles[playing.key])
  }catch{sound=false;ui();toast('当前浏览器无法播放声音')}
 }
 window.addEventListener("load",()=>setInterval(sync,260),{once:true});
 return {toggle,skip}
})();
function chime(freq=587,length=.47,delay=0,gain=.072){
 if(!sound||!audio||document.hidden)return;
 const t=audio.currentTime+delay;
 for(const [mult,amp,decay] of [[1,1,1],[2.002,.155,.63],[3.998,.047,.34]]){
  let g=audio.createGain(),o=audio.createOscillator();
  o.frequency.value=freq*mult;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain*amp,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+length*decay);
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+length+.03)
 }
}
let cueNumber=0;
function good(kind='pick'){
 const cues={
  pick:[[392,494,587],[494,587,784],[330,392,494]][cueNumber++%3],
  pet:[587,784,659],catch:[294,440,587,880],trade:[784,988],lamp:[392,494,587,784,988,1175],dawn:[294,392,440,587,784]
 };
 cues[kind].forEach((f,i)=>chime(f,kind==='lamp'?1.55:.84,i*(kind==='lamp'?.19:.096),.052))
}
