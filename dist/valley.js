// The ridge, stream and orchard are built in world coordinates (y up).
const treeList=[
 [-9.16,-3.26,2.24,'pink'],[-9.96,-1.7,1.55,'spring'],[-7.61,-5.13,2.13,'gold'],
 [-2.47,-5.65,1.95,'red'],[-1.88,-3.38,1.18,'gold'],[1.63,-4.28,1.23,'green'],
 [6.34,-3.45,2.32,'pink'],[9.34,-3.32,1.88,'spring'],[10.42,-1.45,1.66,'gold'],
 [10.42,2.05,1.72,'pink'],[8.34,4.91,1.33,'spring'],[6.49,5.67,1.02,'gold'],
 [-9.34,4.63,1.57,'gold'],[-7.31,5.86,.93,'green'],[-10.39,2.12,1.79,'green'],
 [-1.47,6.98,1.11,'pink'],[-4.13,6.79,.88,'spring']
];
const lights=[],petalSources=[];
function makeSky(){
 let c=sky.getContext('2d'),s0=seed;seed=18088;
 let w=sky.width=round(W*min(1.6,dpr)),h=sky.height=round(H*min(1.6,dpr));
 let g=c.createLinearGradient(0,0,0,h);
 let pal=night?['#132844','#315979','#7d9bac','#243e60']:['#f8ebc5','#fff4d6','#f7edc7','#fff2ce'];
 for(let i=0;i<4;i++)g.addColorStop([0,.34,.65,1][i],pal[i]);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 const u=max(w/1600,h/980);c.scale(u,u);w/=u;h/=u;
 if(night)for(let j=0;j<230;j++)oval2(c,rand(0,w),rand(0,h*.48),rand(.4,1.6),1,'#ffefafae');
 let x=w*.775,y=h*(W/H>1.95?.208:W/H<.79?.18:.119);
 wash(c,x,y,100,100,night?'#ffeda647':'#ffd47672');
 oval2(c,x,y,W/H<.79?31:37,W/H<.79?31:37,night?'#fff4ba':'#e88158');
 for(let j=0;j<6;j++)oval2(c,x+rand(-57,99),y+rand(-21,45),rand(36,111),rand(.8,2.4),night?'#fce3b46c':'#fff1c3b5');
 for(let layer=0;layer<4;layer++){
  let y0=[.44,.59,.8,1.06][layer]*h,factor=[.33,.39,.34,.36][layer]*h;
  let col=(night?['#406082','#254d6e','#173c5c','#112e48']:['#bcc6a8','#8eaf9a','#6a9f8d','#478787'])[layer];
  for(let i=0;i<14;i++){
   let x0=(i/12-.05)*w+rand(-88,88),a=rand(100,265),ht=rand(.36,1)*factor;
   let y1=y0-ht;
   let gr=c.createLinearGradient(0,y1,0,y0);
   gr.addColorStop(0,col+'b9');gr.addColorStop(.42,col+'7b');gr.addColorStop(1,col+'00');
   let pts=[[x0-a,y0]];
   for(let j=-60;j<=60;j++){
    let f=j/60,d=abs(f),n=fb(2*f+200*i,layer*54.33);
    let q=y0-ht*(1-d**1.42)**2-ht*(.27*n-.16)*(.5+sin(PI*d));
    pts.push([x0+f*a,q])
   }
   pts.push([x0+a,y0+12]);path2(c,pts,null,0,gr);
   c.save();c.clip();
   for(let j=0;j<140;j++){
    let x=x0+rand(-a,a),y=y1+rand(0,ht*.63);
    path2(c,[[x,y],[x+rand(-10,10),y+rand(20,125)]],col+'19',rand(.5,3))
   }
   c.restore()
  }
  for(let j=0;j<80;j++)wash(c,rand(0,w),rand(y0-h*.12,y0+h*.15),rand(60,310),rand(18,56),night?'#7594b12f':'#fff8db85')
 }
 for(let j=0;j<26;j++){
  let x=rand(0,w),y=rand(0,h),l=rand(36,143);
  path2(c,[[x,y],[x+l,y],[x+l+32,y-2,x+l+24,y-22,x+l+10,y-18],[x+l,y-17,x+l+3,y-6,x+l+10,y-10],[x+l+14,y-11,x+l+12,y-14]],night?'#afcbcc26':'#fff8dc98',1.6)
 }
 for(let [x,y,r] of [[.23,.132,9],[.244,.11,7],[.26,.116,5],[.806,.19,9],[.824,.179,6],[.84,.193,5],[.798,.202,4]]){
  x*=w;y*=h;path2(c,[[x-r,y-r*.37],[x-.4*r,y-.65*r,x,y],[x+.23*r,y-.55*r,x+r*.78,y-.62*r],[x+.29*r,y-.38*r,x+.04*r,y+r*.34],[x-r*.33,y-.27*r,x-r,y-r*.37]],null,1,night?'#bfcdc0':'#4d6558')
 }
 seed=s0
}
function scenery(){
 // Fine fibres stay on the paper as the camera moves.
 let p=canvas(230,230),c=p.getContext('2d'),im=c.createImageData(230,230);
 for(let i=0;i<im.data.length;i+=4){let k=rand(0,255);im.data[i]=im.data[i+1]=im.data[i+2]=k;im.data[i+3]=255}
 c.putImageData(im,0,0);for(let i=0;i<580;i++){let x=rand(0,230),y=rand(0,230);path2(c,[[x,y],[x+rand(-5,6),y+rand(-4,4)]],pick(['#27190e78','#fffce075']),.65)}
 document.getElementById('fibre').style.backgroundImage='url('+p.toDataURL()+')';
 island();backridge();landmarks();orchard();fields();edges();flowers();pond();trailingVines()
}
const z0=-7.48,z1=7.48;
function island(){
 let a=[],d=[];
 function land(p){return [groundTex[0]+(p[0]+13)*64,groundTex[1]+(p[2]+9)*64]}
 function ground(start,end,u,v){
  let p=[start,0,u],q=[end,0,u],r=[v[1],0,v[2]],s=[v[0],0,v[2]];
  for(let point of [p,q,s,q,r,s])vtx(point,white,...land(point))
 }
 for(let i=0;i<120;i++){
  let z=mix(z0,z1,i/120),Z=mix(z0,z1,(i+1)/120);
  let L=edge(z,-1),R=edge(z,1),l=bank(z,-1),r=bank(z,1),l2=bank(Z,-1),r2=bank(Z,1);
  a.push([L,0,z]);d.push([R,0,z]);
  ground(L,l,z,[edge(Z,-1),l2,Z]);ground(r,R,z,[r2,edge(Z,1),Z]);
  for(let [x,X] of [[l,l2],[r,r2]]){
   face([x,0,z],[X,0,Z],[X,-.32,Z],[x,-.32,z],'#92a257','#a9ae5a','#3f6249','#365944');
   if(rand()<.59){let w=rand(.09,.32);sprite([x,-.192,z],w*1.8,w,pick(stones))}
  }
  let [u,v,w,h]=waterTex;
  texFace([l,-.18,z],[r,-.18,z],[r2,-.18,Z],[l2,-.18,Z],[u,v+i*h/120,w,h/120]);
 }
 function cliff(ps){
  let prev,C;
  for(let i=0;i<ps.length;i++){
   let [x,y,z]=ps[i],s=i/ps.length,k=.16*sin(129*s)+.09*cos(43*s)+.11*sin(66*s);
   let v=[],cs=[];
   for(let j=0;j<=33;j++){
    let t=min(1,j/22),h=j>22?9+(j-22)*2.8:9*t,l=noise(s*38,t*2.3),n=fb(s*63,3*t);
    let f=1+(.046*sin(t*PI*1.35)+k*.205+.056*(l-.6))*(1-Math.exp(-h*3))-.08*t*t-(j>22?(j-22)*.006:0);
    v.push([x*f,-h,z*f]);let m=t+.09*l+.025*cos(s*60)+.03*sin(t*19+n*.6);
    let col=blend('#558766','#247d76',clamp(m*4.2));
    col=blend(col,'#ab9c6c',clamp((m-.2)*5.8));col=blend(col,'#ad6a52',clamp((m-.39)*2.6));col=blend(col,'#e7c68d',clamp((m-.57)*2.2));
    if(!j)col=blend('#4b7339','#a7bd54',l);
    cs.push(tint(col,.67+.32*n+.31*l+.103*sin(s*119+3*l)+.089*cos(s*158+t*7)+.038*sin(s*266+n*5)+.038*cos(m*53)))
   }
   if(i)for(let j=0;j<33;j++)face(prev[j],v[j],v[j+1],prev[j+1],C[j],cs[j],cs[j+1],C[j+1]);
   prev=v;C=cs
  }
 }
 function lip(z,p,q){return Array.from({length:36},(_,i)=>[mix(p,q,i/35),0,z])}
 cliff([...lip(z0,bank(z0,-1),edge(z0,-1)),...a,...lip(z1,edge(z1,-1),bank(z1,-1))]);
 cliff([...lip(z0,bank(z0,1),edge(z0,1)),...d,...lip(z1,edge(z1,1),bank(z1,1))]);
 for(let i=0;i<34;i++){
  let a=i/34,b=(i+1)/34,x=bank(z1,-1),w=bank(z1,1)-x;
  let p=(f,t)=>[x+f*w+(f-.5)*t*.35,-.18-t*t*8-max(0,t-1)*16,z1+min(1,t*3)*.48+.66*t+.026*sin(62*f)];
  let c=blend('#51b9b1','#e1f2cc',rand(.12,.88));for(let j=0;j<25;j++){
   let u=j/9,v=(j+1)/9;
   face(p(a,u),p(b,u),p(b,v),p(a,v),u<.25?tint(c,1.13):c,c,tint(c,.92),c)
  }
 }
}
function crag(x,y,z,w,h,d,pal=0,det=1){
 const n=det?44:13,m=det?28:7,phase=rand(0,20),bend=rand(-.32,.32);
 let prev=[],C=[];
 for(let j=0;j<=m;j++){
  let t=j/m,r=sqrt(max(0,1-t**2.75))*(1-.34*t),v=[],cs=[];
  for(let i=0;i<=n;i++){
   let a=tau*i/n,A=cos(a),B=sin(a),u=fb(phase+2*A+t*.27,2*B+t*.38);
   let knot=fb(phase*9+A*3+1.17*t,3*B-.32*t),s=r*(.67+.37*u+.29*knot+.085*sin(5*a+phase+t*2));
   // Curl the foot underneath the island. A flat open rim showed on side views.
   let H=det?t+(u-.5)*t*(1-t)*.48:t;
   let inset=det?1:1-.087*(1-t)**4;
   if(!det)s*=1.11*(1-(1-t)**3);
   let p=[x*inset+w*(A*s+bend*t),y+h*H,z*inset+d*B*s];v.push(p);
   // Stone pigments sample the actual surface, so adjacent faces meet at the crown.
   let grain=det?fb(p[0]*1.43+p[2]*.54,p[1]*2.63+p[2]*1.26):.5+(knot-.5)*r;
   let g=H+r*(.032*sin(5*a+phase+3*t)+.064*sin(8*t+u)+.14*(knot-.5))+.088*(grain-.5);
   let base=pal===1?'#bb8459':pal===2?'#42796c':'#998659',mid=pal===2?'#216579':pal===1?'#539e87':'#288781',top=pal===2?'#50969a':pal===1?'#62a989':'#579c7a';
   let c=blend(base,mid,clamp((g-.12)*2.55));c=blend(c,top,clamp((g-.57)*2.84));
   c=blend(c,pal===2?'#83bcad':'#a0c077',clamp((g-.84)*5.8));
   let band=.044*sin(g*32+grain*2)+.03*sin(g*56+grain*3);
   let f=.916+.082*t+r*((knot-.5)*.31+(u-.5)*.23-.193*A+.078*B)+band+(grain-.5)*.24;
   cs.push(tint(c,f))
  }
  if(j)for(let i=0;i<n;i++){
   if(j===m)tri(prev[i],prev[i+1],v[i],C[i],C[i+1],cs[i]);
   else if(!det&&j===1)tri(prev[i],v[i+1],v[i],C[i],cs[i+1],cs[i]);
   else face(prev[i],prev[i+1],v[i+1],v[i],C[i],C[i+1],cs[i+1],cs[i]);
  }
  C=cs;prev=v;
 }
}
function backridge(){
 for(let [x,z,w,h,d,type] of [
 [-9.64,-5.47,2.28,2.58,1.96,2],[-8.13,-6.47,2.3,3.72,2.02,0],[-6.13,-7.36,2.7,3.3,2,2],[-3.95,-8.16,3,4.61,2.29,1],[-1.62,-8.49,2.39,3.37,2.13,2],[.68,-8.57,2.46,4.18,2.35,0],[2.68,-7.96,1.84,3.48,2.1,2],[4.24,-7.57,1.84,2.88,2.15,0],[5.98,-7.09,2.19,4.18,2.08,1],[7.63,-6.29,2.57,3.25,2.03,2],[9.18,-5.47,1.88,2.01,1.46,0]
 ])crag(x,-.48,z,w,h+.48,d,type);
 for(let [x,z,w,h,t] of [[-10.87,-3.79,1.63,1.86,0],[-5.83,-5.91,1.6,1.69,0],[-2.1,-5.78,1.54,2.31,2],[1.78,-6.24,1.51,1.89,0],[5.94,-5.42,2.06,2.41,2],[10.49,-4.2,1.52,1.66,1]])crag(x,-.22,z,w,h,w*.76,t);
 // A continuous sheet tucked under the headwater stones, with a curved lip and foamy foot.
 function cascade(i,j){
  const [y,z]=[[1.86,-6.62],[1.79,-5.88],[1.735,-5.715],[1.56,-5.626],[.41,-5.36],[-.13,-5.225]][j];
  let f=i/19;
  return [river(-6.1)+mix(-.843,.886,f)+(f-.5)*.11*j/5,y+.034*cos(2*i)*(j<3?1:0),z+.018*cos(i*1.46)]
 }
 for(let i=0;i<19;i++){
  let col=pick(['#67b6b0','#85ccbd','#c2e5cc']);
  let tones=['#529f97','#8cd2bf','#e3f9db',col,tint(col,.93),'#d5f4db'];
  for(let j=0;j<5;j++){
   face(cascade(i,j),cascade(i+1,j),cascade(i+1,j+1),cascade(i,j+1),
    tones[j],tones[j],tones[j+1],tones[j+1])
  }
 }
 for(let side of [-1,1]){
  for(let j=0;j<5;j++){
   let x=river(-6.1)+side*(.89+.09*sin(j*4)), y=1.41-.335*j;
   let z=-5.67+j*.12;
   ball([x,y,z],.29,.45,.27,j%2?'#488777':'#38756b',6,4);
   sprite([x,y+.21,z+.08],.53,.31,leafTex[j%2?'pine':'green'][j%3],white,0,.27)
  }
 }
 for(let j=0;j<28;j++){let x=river(-5.33)+rand(-.99,1.07);ball([x,-.133,rand(-5.36,-5.1)],.25,rand(.07,.19),.18,pick(['#d1f3d5','#9edccc','#c6f8e6']),5,3)}
}
function tree(x,z,s,type='pink',y=0){
 let a=rand(0,tau),X=x+rand(-.15,.15)*s;
 let r=[x,y-.06,z],p=[X,y+.61*s,z+.024],q=[X+.16*s,y+1.15*s,z-.1];
 let K=type==='pine'?'#553d28':'#683b26';
 beam(r,p,s*.12,K,8,s*.075);beam(p,q,s*.086,K,7,s*.04);
 for(let i=0;i<5;i++)beam(lerp3(r,p,.22),[x+.29*s*cos(a+i*1.26),y+.007,z+.29*s*sin(a+i*1.26)],s*.069,K,5,.01);
 let pine=type==='pine';
 for(let j=0;j<(pine?6:9);j++){
  let angle=a+j*2.4,v=(pine?j/6:j/9),w=rand(.46,.75)*(1-v*.52)*s;
  let dx=cos(angle)*w,dz=sin(angle)*w;
  let base=lerp3(p,q,v*.98),k=add(base,[dx*.68,.14*s,dz*.63]),end=add(base,[dx,(pine?.29:.34)*s,dz]);
  beam(base,k,.052*s,K,6,.035*s);beam(k,end,.035*s,K,5,.02*s);
  for(let j=0;j<3;j++){
   let tip=add(end,[rand(-.29,.29)*s,rand(.01,.24)*s,rand(-.27,.27)*s]);
   beam(k,tip,.025*s,K,4,.009*s);
   let W=rand(.57,.86)*s;let ht=W*(pine?.42:.68);
   sprite(tip,W,ht,pick(leafTex[type]),tint(white,rand(.82,1.04)),0,.38);
  }
 }
 sprite(add(q,[0,.42*s,0]),.99*s,(pine?.39:.64)*s,pick(leafTex[type]),white,0,.28);
 if(type==='pink')petalSources.push([x,y+1.69*s,z])
}
function orchard(){
 for(let [x,z,s,k] of treeList)tree(x,z,s,k);
 for(let [x,z,s,y] of [[-9.8,-5.65,1.25,1.88],[-3.18,-7.03,.93,2.56],[2.22,-7.26,.93,2.35],[6.17,-6.72,.99,3.22],[9.24,-4.88,1.24,1.07]])tree(x,z,s,'pine',y);
 for(let [x,z,s] of [[-8.7,-2.1,3.16],[-9.36,-.63,2.72],[9.68,-.2,1.95],[6.5,-2.92,3],[-2.78,-4.59,3.68],[-.99,-4.64,2.65],[1.5,-5.5,3.1],[9.63,3,2.25],[-7.97,5.12,1.75]]){
  for(let i=0;i<4;i++){let h=rand(.62,1)*s;sprite([x+rand(-.6,.6),0,z+rand(-.4,.4)],h*.76,h,pick([bambooTex]),tint(white,rand(.76,1.04)))}
 }
}
function shrub(x,y,z,w,k){
 let h=rand(.42,.67)*w;
 sprite([x,y,z],w,h,pick(leafTex[k||pick(['green','spring','pine'])]),tint(white,rand(.78,1)),0,.14)
}
function edges(){
 for(let i of [-1,1]){
  for(let z=-6;z<7.46;z+=rand(.49,1.07)){
   let x=edge(z,i),w=rand(.47,1.23),h=rand(.48,1.21);
   crag(x,-1.26,z,w,h+1.27,w*1.25,pick([0,0,1,2]),0);
   shrub(x-.36*i,.17,z,w*1.3);shrub(x,.64*h,z,w*.96)
  }
  for(let x=min(edge(z1,i),bank(z1,i));x<max(edge(z1,i),bank(z1,i));x+=rand(.42,.81)){
   let h=rand(.28,.73),w=rand(.48,.97);crag(x,-1.49,z1+rand(-.26,.023),w*1.3,h+1.49,w, pick([2,0,2,1]),0);
   if(rand()<.81)shrub(x,h*.48,7.19,w*1.2)
  }
  for(let z=-5.2;z<7.34;z+=rand(.19,.78)){
   if(abs(z-.6)<1||i<0&&abs(z-4.76)<1)continue;
   let x=bank(z,i)+.13*i,w=rand(.15,.48);
   sprite([x,-.074,z],w*1.42,w,pick(stones));if(rand()<.48)shrub(x+.28*i,0,z,w*1.92);
   for(let j=0;j<4;j++)sprite([x+rand(.05,.34)*i,0,z+rand(-.26,.25)],.39,rand(.26,.64),pick(tufts))
  }
 }
}
function flowers(){
 for(let i=0;i<330;i++){
  let x=rand(-11.4,11.4),z=rand(-5.79,7.25),k=pick(blooms);
  if(x<edge(z,-1)+.05||x>edge(z,1)-.05||abs(x-river(z))<wide(z)+.3)continue;
  if(plots.some(p=>abs(p[0]-x)<1.19&&abs(p[2]-z)<1.12))continue;
  if(abs(x)<1.2&&z>-3&&z<5||abs(z-.57)<.67&&x>-2.8&&x<9)continue;
  if(x< -2.1&&x>-7&&z<.35&&z>-4.83||x>5.9&&x<9.7&&z<1.72&&z>-3.11)continue;
  let n=rand(2,8);
  for(let j=0;j<n;j++){
   let r=rand(.17,.49)*(n>5?1:.65);
   sprite([x+rand(-.5,.5),.005,z+rand(-.4,.4)],r*1.14,r,n>4.8&&rand()<.56?k:pick(tufts),tint(white,rand(.76,1.03)),0,.05)
  }
 }
 for(let x of [-8.34,-6.47,-4.03,-2.53,.76,5.82,9.58]){
  let z=x>2?3.4:6.31;if(x<-7)z=4.42;
  for(let i=0;i<20;i++){let r=rand(.25,.61);sprite([x+rand(-.72,.72),0,z+rand(-.42,.42)],r,r,pick(blooms))}
 }
}
function pond(){
 for(let j=0;j<30;j++){
  let z=pick([rand(-4.4,-1.68),rand(2.3,6.8)]),x=river(z)+pick([-1,1])*wide(z)*rand(.64,.96);
  let r=rand(.09,.23);
  oval(x,-.157,z,r,r*.83,pick(['#549141','#76a83d','#80ae4c','#98b852']));
  beam([x,-.15,z],[x+r*.93,-.15,z-.02],.012,'#276548',3);
  if(j%5===0){
   for(let k=0;k<6;k++)ball([x+cos(k)*.065,-.08,z+sin(k)*.065],.066,.089,.06,pick(['#f6a69e','#ffe2d7']),5,3);
   ball([x,-.04,z],.065,.086,.066,'#ffd14c',5,3)
  }
 }
}


// Low trailing plants break the edge where the stone meets the moss.
function trailingVines(){
 for(let i of [-1,1]){
  let p=edge(z1,i),q=bank(z1,i);
  for(let x=min(p,q)+.22;x<max(p,q)-.1;x+=rand(.45,1.13)){
   let z=z1+rand(.04,.29),y=rand(.06,.27),r=rand(.33,.77);
   for(let j=0;j<3;j++)shrub(x+rand(-.2,.2),y,z+rand(.02,.16),r*rand(.72,1.2),pick(['spring','green','pine']));
   if(rand()>.78)continue;
   for(let k=0;k<2;k++){
    let l=rand(.45,1.56),prev=[x+.2*k,y,z-.21];
    for(let v=0;v<l;v+=.17){
     let b=[x+.2*k+.059*sin(6*v+x),y-v,z+.132+.34*min(1,v*2.15)];
     beam(prev,b,.012,'#44603a',3);prev=b;
     let w=rand(.125,.25)*(1-v/l*.67);
     sprite(b,w,w*.77,pick(leafTex[pick(['spring','green'])]),white,0,.5)
    }
   }
  }
 }
}

