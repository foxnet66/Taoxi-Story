let plants=[[],[],[]],critters={},dropArt,heartArt;
const carrot='#f99534',ink='#512e21',fur='#fff5d9',coral='#f87730';
function animals(){
 for(const name of ['fox','bun','cat','duck']){
  let K=name==='fox'?coral:name==='cat'?'#d78b43':fur;
  critters[name]=[];
  for(let blink=0;blink<2;blink++)critters[name].push(paint(200,220,(c,w,h)=>{
   const O=(x,y,r,q,k,a=0,line=ink,s=3)=>oval2(c,x,y,r,q,k,a,line,s),L=(ps,k,l=3)=>path2(c,ps,k,l),F=(ps,k,s=3)=>path2(c,ps,ink,s,k);
   let rabbit=name==='bun',duck=name==='duck',fox=name==='fox';
   if(duck){
    O(88,150,68,43,'#fff4cb',-.04);F([[25,158],[9,156,7,115,13,108],[32,127],[60,130]],'#fffae1');
    O(68,147,36,21,'#ffeab6',.23,'#d29858');O(127,108,47,46,'#fffbe7');
    O(140,123,14,6,'#ffb288',.1,null);O(151,106,6,9,ink,0,null);
    O(152,102,2.5,3,'#fff',0,null);F([[162,117],[180,112,196,119,192,125],[187,132,167,134,160,124]],'#f69c29');
    return
   }
   if(fox){
    F([[65,195],[24,212,3,176,10,149],[19,111,39,118,32,93],[68,105,84,146,70,179]],coral);
    F([[10,153],[11,127,39,115,32,93],[54,102,62,115,64,130],[52,122],[53,136],[34,129],[32,143],[24,139]],fur,1.4)
   }else if(rabbit)O(46,177,20,19,fur);else L([[66,185],[23,200,22,159,13,155]],K,17);
   for(let i of [-1,1]){
    O(105+i*23,199,16,12,fox?ink:K,.15*i);
    if(rabbit){O(105+i*34,58,18,51,fur,.18*i);O(105+i*35,52,9,35,'#ffa99c',.18*i,null)}
    else {
     F([[105+i*30,58],[105+i*73,7,105+i*82,17,105+i*75,74],[105+i*70,99]],K);
     path2(c,[[105+i*45,57],[105+i*71,22,105+i*71,36,105+i*67,72]],null,1,'#ffbcab')
    }
   }
   O(105,160,42,41,K);O(106,164,28,32,fur,0,null);
   for(let i of [-1,1]){O(105+i*38,161,12,20,K,.36*i);if(fox)O(105+i*34,172,12,11,ink,0,null)}
   let Y=rabbit?7:0;c.translate(0,Y);
   O(105,97,76,58,K);
   if(!rabbit)path2(c,[[31,100],[55,94,79,125,105,112],[123,98,128,116,155,106],[163,102,174,97,179,103],[172,175,42,173,31,100]],null,1,fur);
   if(name==='cat')for(let i=-1;i<=1;i++)O(105+16*i,56,5,13,'#86532c',.14*i,null);
   for(let i of [-1,1]){
    O(105+i*52,118,13,6,'#ffa282',0,null);
    let x=105+i*32;
    if(!blink){O(x,97,fox?12:8,fox?16:12,'#48281d',0,null);O(x-2,101,fox?9:5,fox?11:8,'#814325',0,null);O(x-3,92,fox?5:4,fox?6:5,'#fffefa',0,null);O(x+4,101,2.4,2.5,'#ffdd93',0,null)}
    else L([[x-10,99],[x,107,x+10,99]],ink,4);
    if(fox)L([[x-7,72],[x,69,x+6,71]],fur,5)
   }
   O(105,114,rabbit?5:8,rabbit?4:6,rabbit?'#b45643':'#3c241e',0,null);
   L([[96,121],[100,127,105,119],[110,127,115,121]],ink,2.6)
  }))
 }
 for(let kind=0;kind<3;kind++)for(let v=0;v<4;v++)plants[kind].push(paint(124,136,(c,w,h)=>{
  if(kind===1){
   for(let j=0;j<13;j++){
    let x=rand(13,112),y=rand(12,58),a=rand(-.39,.39);
    path2(c,[[61+rand(-24,24),134],[x,74,x,y+24]],pick(['#d59524','#8d761f','#c79b23','#d7ab25']),3);
    path2(c,[[x,96],[x+rand(-32,34),y+17]],'#dcac29',2);
    c.save();c.translate(x,y);c.rotate(a);
    for(let i=0;i<6;i++)for(let s of [-1,1]){
     let k=pick(['#f7c83c','#ffdc59','#ffca38','#ffe383']);
     oval2(c,s*3.3,5*i,3.5,6,k,-s*.74,'#ac691b',1);path2(c,[[s*5,i*5],[s*11,5*i-12]],k,1)
    }c.restore()
   }
  }else {
   if(!kind){
    path2(c,[[64,132],[22,123,11,68,62,69],[109,66,103,114,64,132]],'#853f1d',3,grad(c,51,81,48,'#ffde74','#ee641c'));
    path2(c,[[37,92],[51,95]],'#b55027',2);path2(c,[[82,106],[67,108]],'#b55027',2)
   }
   for(let i=-3;i<=3;i++){
    let x=62+i*14,y=25+abs(i)*13+rand(-8,11),g=pick(['#a6cc32','#70ad2f','#98bf34','#7eb635']);
    oval2(c,x,y,rand(12,17),24,g,i*.41,'#355827',2.5);path2(c,[[62,84],[x,y-4]],'#417727',2.5)
   }
   if(kind===2){
    for(let i of [-2,2,-1,1,0])oval2(c,63+i*14,93,25-abs(i),36-abs(i)*3,grad(c,60+i*14,75,45,'#ffcc36','#fa6b13'),-.15*i,'#b45116',2.6);
    path2(c,[[59,64],[63,47,73,49]],'#4b7024',8)
   }
  }
 }));
 dropArt=paint(68,80,(c,w,h)=>{
  path2(c,[[34,6],[27,21,11,35,11,48],[11,78,57,78,57,48],[57,35,42,21,34,6]],'#fff9d8',5,'#47b7ca');oval2(c,24,48,4,9,'#dfffff',.3)
 });
 heartArt=paint(72,72,(c)=>path2(c,[[36,63],[31,57,5,38,5,23],[6,3,27,5,36,17],[46,4,67,3,67,23],[67,38,40,60,36,63]],'#ffefd3',4,'#f44b48'));
 drawFoxGaits()
}
function fields(){
 for(let [x,y,z] of plots){
  let P=loc(x,0,z,.18);box(P,0,.066,0,2.04,.135,1.82,'#8a502e');
  texFace(P(-1,.142,-.894),P(1,.142,-.894),P(1,.142,.894),P(-1,.142,.894),dirtTex);
  for(let i of [-1,1])for(let j of [-1,1])beam(P(.99*i,.075,.875*j),P(.99*i,.237,.875*j),.045,bark)
 }
}
function grow(){
 let s=seed;seed=3820;props.clear();props.sent=false;b=props;
 state.beds.forEach((p,i)=>{
  if(!p.stage)return;
  seed=3820+4177*i; // keep neighbouring beds unchanged as crops mature
  let [x,_,z]=plots[i],P=loc(x,0,z,.18);
  let ready=p.stage===3,kind=p.kind;
  let m=ready?[4,6,3][kind]:4,n=ready?[3,5,3][kind]:3;
  for(let a=0;a<m;a++)for(let j=0;j<n;j++){
   let q=P(((a+.5)/m-.5)*1.93+rand(-.05,.05),.151,((j+.5)/n-.5)*1.714+rand(-.043,.043));
   let w=rand(.88,1.12)*(ready?[.55,.58,.68][kind]:p.stage===1?.295:.454);
   oval(q[0],.153,q[2],w*.431,w*.32,'#714527',7);
   sprite(q,w,w*(ready?[1.16,1.58,1.09][kind]:.85),pick(ready?plants[kind]:tufts),tint(white,rand(.91,1.03)),0,.012)
  }
 });
 seed=s;b=live;dirty=true
}
let fox=[-.75,0,1.57],route=[],look=1,petJumps={},duckPos=[],fishPos=[];
const pets=[[-3.19,0,-.66,'cat'],[-.59,0,3.63,'bun'],[6.61,0,1.19,'bun'],[.82,0,-1.92,'bun'],[-8.58,0,1.68,'bun']];
function cast(x,z){
 if(abs(z-.64)<.69&&x>=1.96&&x<=6.1)return bridgeY(x);
 if(abs(z-4.82)<.64&&abs(x-1.88)<.94)return .112;
 return .002
}
function go(x,z){
 route=findPath(fox[0],fox[2],x,z)
}
// Steps are indexed by travelled distance, so slower devices don't change the gait.
let stride=0,runPose=0;
const feedTimes=new Map(), duckDirection=[1,1,1];
function fed(i,t){
 feedTimes.set(i,t);
 if(i<5)petJumps[i+1]=t
}
function walkFox(dt){
 let movement=4.8*dt;
 while(route.length&&movement>0){
  let d=route[0],a=d[0]-fox[0],c=d[2]-fox[2],l=hypot(a,c);
  if(l<.0001){route.shift();continue}
  let dx=a*cs-c*sn,depthStep=a*sn+c*cs;
  if(abs(dx)>.14*l)look=dx>0?1:-1;
  runPose=depthStep<-.55*l?2:depthStep>.78*l?0:1;
  let n=min(movement,l);stride=(stride+n/1.57)%1;
  fox[0]+=a*n/l;fox[2]+=c*n/l;movement-=n;
  if(n===l)route.shift();
  fox[1]=cast(fox[0],fox[2])
 }
}
function fishAt(t,i){
 const z=(i<4?-4.31:2.19)+(i%4)*.91+sin(t*.86+i)*.49;
 return [river(z)+sin(t*.68+i*4)*wide(z)*.59,z]
}
function lively(t,dt){
 live.clear();b=live;wheel(-t*.31);walkFox(dt);
 function animal(p,name,s,i,face=1){
  let [x,y,z]=p,walk=i===0&&route.length,floorY=y+.017;
  let jump=walk?abs(sin(stride*tau))*.072:max(0,1-(t-(petJumps[i]||-10))*1.85);
  let v=walk?jump:sin(jump*PI)*.35;
  oval(x,floorY,z,s*.293,s*.19,'#657146',13);oval(x,floorY+.006,z,s*.216,s*.14,'#455338',10);
  let pos=[x,y+.026+v,z];
  let pic=walk?critters.gait[runPose][floor(stride*8)]:critters[name][(t+i*2.014)%4.55<.16?1:0];
  sprite(pos,s*.98*face,s*(1.077+.017*sin(t*3.16+i*1.8)),pic,white,.16,.034)
 }
 animal(fox,'fox',1.265,0,look);
 pets.forEach((p,i)=>animal(p,p[3],i===0?.898:.816,i+1,i%2?1:-1));
 for(let i=0;i<3;i++){
  let z=3.12+i*.61+.34*sin(t*.65-i),x=river(z)+.613*sin(.72*t-.94*i);
  duckPos[i]=[x,-.168,z];let s=i===0?.84:.58;
  oval(x,-.154,z,s*.478,s*.33,'#358686');
  let dz=.221*cos(t*.65-i),dx=.58448*cos(.562*z+.26)*dz+.44136*cos(.72*t-.94*i);
  if(abs(dx*cs-dz*sn)>.042)duckDirection[i]=dx*cs-dz*sn>0?1:-1;
  let bite=clamp((t-(feedTimes.get(i+5)??-100))*1.8);
  sprite([x,-.147,z],s*duckDirection[i],s*(1.11-.205*sin(PI*bite)),critters.duck[0],white,.12,.17);
  let r=s*.51+.105*sin(t*2.2-i);
  for(let j=0;j<12;j++){let a=tau*j/12;beam([x+r*sin(a),-.143,z+r*.67*cos(a)],[x+r*sin(a+.44),-.143,z+r*.67*cos(a+.44)],.011,'#dbf2d0',3)}
 }
 for(let [i,start] of feedTimes){
  let f=clamp((t-start)/1.93);
  if(f===1){feedTimes.delete(i);continue}
  let p=i<5?pets[i]:duckPos[i-5],s=.34*min(1,f*7,(1-f)*4);
  sprite(add(p,[.33*cs,0,-.33*sn]),s,s,heartArt,white,.91,-((i<5?.82:.50)+f*.76)/max(s,.001))
 }
 for(let i=0;i<7;i++){
  let [x,z]=fishAt(t,i),[nx,nz]=fishAt(t+.02,i);
  let P=loc(x,-.155,z,atan2(nx-x,nz-z));
  let k=i%3===0?'#ffc17a':'#ff7339';fishPos[i]=[x,-.16,z];
  face(P(0,0,.25),P(.078,0,.097),P(0,0,-.133),P(-.072,0,.097),k,k,'#db632e',k);
  tri(P(0,0,-.104),P(-.094,0,-.24),P(.1,0,-.24),k);
  if(i%2===0)beam(P(-.053,.006,.1),P(.056,.006,.1),.026,'#fff9c2',4)
 }
 for(let i=0;i<78;i++){
  let z=-5.27+((i*1.667+.42*t)%12.636);
  let x=river(z)+sin(i*569)*wide(z)*.85;
  let s=.085+.066*sin(t*2+i);
  beam([x,-.147,z],[x+s,-.147,z+.015],.007+.006*cos(i*7+t*2),'#e6ffeb',3);
  if(i<32){
   let a=bank(z1,-1),w=bank(z1,1)-a;
   let p=(u)=>[a+(i+.5)*w/32+(i/32-.5)*u*.35,-.18-u*u*8,z1+min(1,u*3)*.48+.66*u+.026*sin(62*(i+.5)/32)+.053];
   let u=(t*.63+i*2.62)%.95;
   beam(p(u),p(u+.069),.012,'#dbfff8',3);
   const h=(t*2.6+i*2.54)%1.84, X=river(-6.1)+mix(-.78,.81,i/32);
   const ribbon=d=>[X,1.72-d,-5.625+.237*d];
   beam(ribbon(h),ribbon(min(1.85,h+.255)),.014,'#efffeb',3)
  }
 }
 state.beds.forEach((p,i)=>{if(p.stage===1)sprite(add(plots[i],Y,.73+.07*sin(t*3)),.36,.44,dropArt,white,.86)});
 if(state.reward){
  for(let i=0;i<9;i++){
   let z=-4.5+(t*.39+i*1.276)%11.62,x=river(z)+sin(i*6.86)*wide(z)*.64;
   let P=loc(x,-.089,z,t*.18+i*1.03);
   box(P,0,0,0,.381,.116,.381,'#da7037',.88);box(P,0,.147,0,.289,.254,.289,'#ffdd83',1);
   for(let j of [-1,1])for(let k of [-1,1])box(P,.137*j,.15,.137*k,.018,.286,.018,cedar)
  }
 }
}

// Mark paths on land, keeping the bridge deck and fishing pier traversable.
function passable(x,z){
 if(z<-5.37||z>6.61||x<edge(z,-1)+.92||x>edge(z,1)-.9)return false;
 if(x>1.62&&x<6.5&&abs(z-.64)<.33)return true;
 if(x>.84&&x<2.29&&abs(z-4.81)<.4)return true;
 if(x>bank(z,-1)-.33&&x<bank(z,1)+.33)return false;
 function rect(X,Z,w,d,a){
  let u=x-X,v=z-Z;return abs(u*cos(a)-v*sin(a))<w&&abs(v*cos(a)+u*sin(a))<d
 }
 if(rect(-4.99,-3.67,2.79,2.033,.34)||rect(8.13,-1.3,2.04,1.59,-.38)||rect(-.08,-5.51,1.62,1.78,.097)||rect(7.79,1.72,1.24,.59,-.24))return false;
 for(let [u,y,v] of plots)if(rect(u,v,1.123,1.014,.18))return false;
 for(let [u,v,r] of treeList)if((x-u)**2+(z-v)**2<(.25*r)**2)return false;
 return true
}
let groundGrid;
function findPath(x,z,endX,endZ){
 const nx=123,nz=65,len=nx*nz;
 const px=i=>((i%nx)-61)/5,pz=i=>(floor(i/nx)-28)/5;
 if(!groundGrid)groundGrid=Uint8Array.from({length:len},(_,i)=>passable(px(i),pz(i))?1:0);
 let queue=new Int32Array(len),parent=new Int32Array(len).fill(-1),root=0,dist=Infinity;
 for(let i=0;i<len;i++)if(groundGrid[i]){
  let d=(px(i)-x)**2+(pz(i)-z)**2;if(d<dist){root=i;dist=d}
 }
 queue[0]=root;parent[root]=root;
 let closest=root,best=Infinity;
 for(let head=0,tail=1;head<tail;head++){
  let i=queue[head],d=(px(i)-endX)**2+(pz(i)-endZ)**2;
  if(d<best){best=d;closest=i;if(best<.018)break}
  for(let dir of [1,-1,nx,-nx,nx+1,nx-1,-nx+1,-nx-1]){
   let j=i+dir;if(!groundGrid[j]||parent[j]!==-1||abs(px(i)-px(j))>.22)continue;
   if(abs(dir)>1&&abs(dir)!==nx&&(!groundGrid[i+Math.sign(dir)*nx]||!groundGrid[j-Math.sign(dir)*nx]))continue;
   queue[tail++]=j;parent[j]=i
  }
 }
 let steps=[],out=[];
 for(let i=closest;i!==root;i=parent[i])steps.push([px(i),0,pz(i)]);
 steps.reverse();
 function clear(a,b){
  let n=Math.ceil(hypot(a[0]-b[0],a[2]-b[2])/.105);
  for(let j=1;j<n;j++)if(!passable(mix(a[0],b[0],j/n),mix(a[2],b[2],j/n)))return false;
  return true
 }
 for(let i=0;i<steps.length;){
  let j=steps.length-1;while(j>i&&!clear(out.length?out[out.length-1]:[x,0,z],steps[j]))j--;
  out.push(steps[j]);i=j+1
 }
 return out
}


// Three hand-drawn directions. Four paws alternate in opposite pairs.
function drawFoxGaits(){
 critters.gait=[[],[],[]];
 for(let dir=0;dir<3;dir++)for(let j=0;j<8;j++){
  critters.gait[dir].push(paint(152,168,(c)=>{
   let a=tau*j/8,side=dir===1,back=dir===2;
   const disc=(x,y,w,h,k,r=0,edge=ink)=>oval2(c,x,y,w,h,k,r,edge,2.2);
   function tail(){
    c.save();c.translate(back?77:62,132);c.rotate(.16*sin(a+.55)+(back?.57:0));
    path2(c,[[3,12],[-41,31,-66,-7,-47,-43],[-41,-32,-21,-34,-14,-17],[-8,-4,0,-8,3,12]],ink,2.2,coral);
    path2(c,[[-48,-40],[-41,-31,-23,-31,-17,-20],[-30,-22],[-26,-14],[-39,-19],[-43,-11],[-51,-16],[-54,-26,-51,-35,-48,-40]],null,0,fur);
    c.restore()
   }
   if(!back)tail();
   for(let i of [-1,1]){
    let u=i*sin(a),v=max(0,i*cos(a));
    disc(80+i*(side?9:16)+u*(side?20:6),143-10*v,10,13,ink,-u*.66)
   }
   disc(80,119,31,28,coral);
   if(!back)disc(side?89:80,121,19,21,fur,0,false);
   for(let i of [-1,1]){
    let angle=i*.24+i*sin(a)*.84;
    let x=80+i*(side?17:26)-18*sin(angle);
    if(side&&i===1)continue;
    disc(x,116,9,17,coral,angle);
    disc(x-9*sin(angle),116+9*cos(angle),8,9,ink,angle,false)
   }
   c.save();c.translate(side?90:80,73+cos(a*2)*1.8);c.rotate(sin(a)*.046+(side?.072:0));
   for(let i of [-1,1]){
    path2(c,[[i*20,-30],[i*57,-74,i*59,-61,i*51,-8]],ink,2.3,coral);
    if(!back)path2(c,[[i*33,-25],[i*51,-52,i*51,-49,i*48,-18]],null,0,'#ffb394')
   }
   disc(0,0,54,43,coral);
   if(!back){
    path2(c,[[-53,1],[-32,3,-16,20,0,13],[22,2,32,17,53,1],[43,56,-41,56,-53,1]],null,0,fur);
    for(let i of [-1,1]){
     let x=i*(side?18:23)+(side?17:0);
     disc(x,1,side&&i>0?6:9,12,ink,0,false);
     disc(x-1,-3,3.5,4,'#fffcef',0,false);disc(x,5,3.1,2.3,'#b7652f',0,false);
     disc(x,16,8,4,'#ffaf85',0,false);
     disc(x,-17,5.5,1.8,fur,i*.24,false)
    }
    let k=side?25:0;disc(k,14,6,4.4,ink,0,false);
    path2(c,[[k-7,20],[k,25,k+7,20]],ink,1.9)
   }
   c.restore();if(back)tail()
  }))
 }
}
