// Brushwork for the scenery. All textures are generated at startup.
function oval2(c,x,y,w,h,k,r=0,stroke=false,line=1){
 c.beginPath();c.ellipse(x,y,w,h,r,0,tau);if(k){c.fillStyle=k;c.fill()}if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
}
function path2(c,pts,k,width=1,fill=false){
 c.beginPath();let p=pts[0];c.moveTo(p[0],p[1]);for(let i=1;i<pts.length;i++){
  p=pts[i];if(p.length===6)c.bezierCurveTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.lineTo(...p)
 }
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(k){c.lineWidth=width;c.strokeStyle=k;c.stroke()}
}
function grad(c,x,y,r,inner,outer){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);return g}
function wash(c,x,y,w,h,color,ang=0){c.save();c.translate(x,y);c.rotate(ang);c.scale(w,h);c.fillStyle=grad(c,0,0,1,color,color[0]==='#'?color.slice(0,7)+'00':color.replace(/,[^,]*\)$/,',0)'));c.fillRect(-1,-1,2,2);c.restore()}
function rand2(x,y){let t=Math.imul(x,198491317)+Math.imul(y,6542989);t=Math.imul(t^t>>>15,2246822519);return ((t^t>>>13)>>>0)/4294967296}
function noise(x,y){let i=floor(x),j=floor(y);x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);return mix(mix(rand2(i,j),rand2(i+1,j),x),mix(rand2(i,j+1),rand2(i+1,j+1),x),y)}
function fb(x,y){return noise(x,y)*.56+noise(x*2.5,y*2.5)*.27+noise(x*7.5,y*7.5)*.12+noise(x*15,y*15)*.05}
const river=z=>3.45+1.04*sin(.562*z+.26),wide=z=>1.16+.29*cos(.93*z+1.7)+.54*Math.exp(-pow(z-4.95,2)*.33),
 bank=(z,i)=>river(z)+i*(wide(z)+.088*sin(z*4+i)+.069*cos(7*z+i*1.4));
const edge=(z,i)=>i*(12.46*sqrt(max(.015,1-(z/9.04)**2))+.29*sin(z*1.6+i)+.25*cos(.9*z+2*i))+.23*cos(z*1.7);
const plots=[];
for(let j=0;j<2;j++)for(let i=0;i<3;i++)plots.push([-6.86+i*2.19+.42*j,0,1.38+j*2.16-.4*(i-1)]);
const paths=[
 [[-4.1,-1.8],[-3.6,-.55],[-1.5,-.12],[.3,.48],[2.8,.57]],
 [[-.75,.2],[-.28,2],[-.69,3.6],[.13,4.91],[1.92,5.4]],
 [[-.5,3.9],[-2.8,5.02],[-4.5,5.7],[-6.72,5.82]],
 [[-1.31,0],[-.36,-1.32],[.16,-2.68],[.02,-4.51]],
 [[4.7,.6],[6.3,.68],[7.94,.9],[8.6,-.26]],
 [[6.4,.74],[6.06,2.31],[6.47,3.96],[6.15,5.58]]
];
let groundTex,waterTex,dirtTex,wallTex,woodTex,roofTex,leafTex={},stones=[],tufts=[],blooms=[],bambooTex,windowTex,scrollTex,lanternTex,gearSign;
function makeGround(){
 const r=paint(1664,1152,(c,w,h)=>{
  let im=c.createImageData(w,h),d=im.data;
  for(let j=0,p=0;j<h;j++)for(let i=0;i<w;i++,p+=4){
   let x=i/64-13,z=j/64-9,u=fb(x*.72,z*.72),v=fb(x*4,z*4),n=fb(x*21,z*21)*.19;
   let l=clamp((u-.2)*1.37+(v-.5)*.48+n-.08+.14-.17*((x/11)**2+(z/8)**2)),s=rand(-5,5);
   d[p]=91+116*l+s;d[p+1]=138+65*l+s;d[p+2]=84+13*l+s;d[p+3]=255;
  }
  c.putImageData(im,tx,ty);c.translate(832,576);c.scale(64,64);
  for(let i=0;i<2800;i++)wash(c,rand(-12.5,12.5),rand(-8,8),rand(.08,.7),rand(.06,.5),pick(['#ddeb7c52','#e5d77658','#36654a31','#6898523c']));
  for(let ps of paths){
   for(let i=1;i<ps.length;i++){
    let [x,z]=ps[i-1],[X,Z]=ps[i],l=hypot(X-x,Z-z);
    for(let j=0;j<l*28;j++){let a=j/(l*28),r=rand(.44,.98),p=mix(x,X,a)+rand(-.27,.27),q=mix(z,Z,a)+rand(-.28,.28);wash(c,p,q,r,r,'#ebc98447')}
    for(let j=0;j<l*13;j++){let a=rand(),p=mix(x,X,a)+rand(-.54,.54),q=mix(z,Z,a)+rand(-.56,.56);oval2(c,p,q,rand(.035,.16),rand(.019,.095),pick(['#bf955b56','#ffe6ab75','#ab915646']),rand(-.6,.6))}
   }
  }
  for(let i=0;i<50000;i++){
   let x=rand(-12.4,12.4),z=rand(-8,8);oval2(c,x,z,rand(.007,.06),rand(.006,.026),pick(['#fff1a64a','#2e6f533f','#f8de943f','#31503431']),rand(-2,2))
  }
  function ao(x,z,w,d,n=.44){
   wash(c,x+.15,z+.05,w,d,'rgba(21,62,42,'+n+')');wash(c,x+w*.24,z+d*.16,w,d,'#233d243b',-.18)
  }
  for(let [x,y,z] of plots)ao(x,z,1.83,1.57);
  for(let [x,z,w,h] of [[-4.92,-3.91,4.5,3.65],[-6.19,-2.25,2.54,2.18],[.04,-5.21,2.48,1.92],[8.34,-1.94,3.24,2.31],[7.65,1.12,1.95,1.22],[2,-3.02,1.2,1.27],[1.4,4.83,1.44,1.39],[-9.2,.6,2.6,2],[-2.1,5.47,1.38,.83]])ao(x,z,w,h,.79);
  for(let [x,z,s] of treeList)ao(x,z,s*1.49,s*1.12,.74);
  for(let i of [-1,1])for(let z=-7.8;z<7.75;z+=.1){
   wash(c,bank(z,i),z,.49,.63,'#22573e42');
   wash(c,edge(z,i),z,1.1,1.26,'#244a3d47')
  }
  for(let i=0;i<200;i++){let a=tau*i/200;ao(12*cos(a),8*sin(a),.63,.64,.34)}
 });
 return r
}
function canopy(c,w,h,palette,type){
 let [dark,base,bright,light]=palette,points=[];
 for(let j=0;j<44;j++){
  let a=j*2.4,r=sqrt(j/44),x=w*.5+w*.34*r*sin(a),y=h*.5+h*.275*r*cos(a),s=rand(.65,1.15);
  points.push([x,y,s])
 }
 points.sort((a,b)=>b[1]-a[1]);let ink=css(blend(dark,'#312820',.28));
 for(let [x,y,s] of points){
  oval2(c,x,y,w*.104*s+2,h*.129*s+2,ink);
  for(let k=0;k<14;k++){let a=k/14*tau;oval2(c,x+cos(a)*w*.112*s,y+sin(a)*h*.125*s,w*.031,h*.044,ink,a)}
 }
 for(let [x,y,s] of points){
  let t=clamp((.79-y/h)*1.68+(.48-x/w)*.24+rand(-.22,.14));
  let C=blend(dark,base,clamp(t*2+.09)),D=blend(C,bright,clamp(t*1.6-.29)),L=blend(D,light,.47);
  oval2(c,x,y,w*.118*s,h*.139*s,css(C));
  for(let k=0;k<50;k++){
   let a=k*2.42,r=sqrt(k/50),dx=cos(a)*w*.11*r*s,dy=sin(a)*h*.129*r*s,rad=rand(.012,.042)*w;
   let color=css(blend(D,dy<0?L:C,rand()),rand(.85,1.08));
   oval2(c,x+dx,y+dy,rad,rad*rand(.39,.94),color,rand(-1,1))
  }
  for(let k=0;k<8;k++){
   let a=rand(0,tau),x0=x+w*.1*cos(a)*rand(),y0=y+h*.11*sin(a)*rand(),r=rand(.005,.014)*w;
   if(type==='pink'&&k<3){
    for(let t=0;t<5;t++)oval2(c,x0+r*cos(t*tau/5),y0+r*sin(t*tau/5),r*.82,r*.85,pick(['#ffefdc','#ffe3ca','#fff6e0']));
    oval2(c,x0,y0,r*.52,r*.52,'#d07246')
   }else oval2(c,x0,y0,r*1.4,r*.74,css(pick([light,L,C,bright])),rand(-1,1));
  }
 }
}
function makeBrushes(){
 groundTex=makeGround();
 waterTex=paint(320,928,(c,w,h)=>{
  let im=c.createImageData(w,h);
  for(let j=0,p=0;j<h;j++)for(let i=0;i<w;i++,p+=4){
   let x=i/w,z=j/h*15-7.5,f=fb(i/72,j/24),b=clamp(1-abs(x-.5)*1.97),l=(b*.49+f*.43+.1)*(.96-.54*Math.exp(-pow((z-.68)*1.8,2))-.22*Math.exp(-pow((z+5.95)*.92,2)));
   im.data[p]=19+107*l;im.data[p+1]=102+117*l;im.data[p+2]=103+106*l;im.data[p+3]=255
  }
  c.putImageData(im,tx,ty);
  for(let i=0;i<3100;i++){let x=rand(0,w),y=rand(0,h);oval2(c,x,y,rand(1,10),rand(.25,1.4),pick(['#d7f5c45a','#17858560','#dcfbee46']),rand(-.28,.29))}
  for(let i of [0,1]) for(let j=0;j<h;j+=3){oval2(c,i*w+(1-2*i)*rand(1,17),j,rand(2,8),rand(4,14),'#e1ffd652')}
 });
 dirtTex=paint(256,230,(c,w,h)=>{
  c.fillStyle='#805032';c.fillRect(0,0,w,h);
  for(let i=0;i<5;i++){
   let x=i*48+30;
   let g=c.createLinearGradient(x-23,0,x+23,0);['#77422e','#bd7941','#ce8a4e','#b96637','#89442b'].forEach((k,j)=>g.addColorStop(j/4,k));
   c.fillStyle=g;c.fillRect(x-24,3,48,h-6)
  }
  for(let j=0;j<3600;j++)oval2(c,rand(0,w),rand(0,h),rand(.5,4),rand(.6,3),pick(['#341e143e','#ffe2974a','#ac6027a0']),rand(-1,1))
 });
 woodTex=paint(480,120,(c,w,h)=>{
  c.fillStyle='#ca8443';c.fillRect(0,0,w,h);
  for(let j=0;j<400;j++){let y=rand(0,h);path2(c,[[rand(-120,w),y],[w*.5,y+rand(-10,10),rand(0,w+140),y]],pick(['#ffeab056','#67402f50']),rand(.4,2))}
 });
 roofTex=paint(512,384,(c,w,h)=>{
  for(let i=0;i<16;i++){
   let x=i*32;let g=c.createLinearGradient(x,0,x+32,0);
   ['#1d3234','#365151','#507375','#629192','#7fa6a0','#3e6363','#28474a','#253f45'].forEach((k,j)=>g.addColorStop([0,.08,.35,.62,.72,.84,.94,1][j],k));
   c.fillStyle=g;c.fillRect(x,0,32,h);
   for(let j=0;j<9;j++){
    let y=j*h/9;c.fillStyle=pick(['#00223619','#eeef9614','#dfecf007']);c.fillRect(x,y,32,h/9);
    path2(c,[[x,y],[x+12,y+6,x+22,y-2],[x+31,y+3]],'#172c31ba',2.3);path2(c,[[x+2,y-2],[x+16,y+1,x+26,y-1]],'#c2e4cc86',1.6)
   }
  }
  for(let i=0;i<8000;i++)oval2(c,rand(0,w),rand(0,h),rand(.2,1.25),rand(.6,3),pick(['#ffffff30','#182d2235']))
 });
 windowTex=paint(240,204,(c,w,h)=>{
  c.fillStyle=grad(c,102,119,169,'#fff4b9','#dda460');c.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
   c.fillStyle='#482b20';c.fillRect(i*60,0,7,h);c.fillRect(i*60+32,0,3,h);
   for(let j=0;j<3;j++){
    let y=68*j;c.fillRect(0,y,w,5);c.strokeStyle='#6a3923';c.lineWidth=3;c.strokeRect(i*60+16,y+15,34,38)
   }
  }
  c.strokeStyle='#3d2920';c.lineWidth=11;c.strokeRect(0,0,w,h);
 });
 lanternTex=paint(100,152,(c,w,h)=>{
  path2(c,[[50,6],[50,146]],'#67351f',4);
  for(let i=0;i<12;i++)path2(c,[[50,103],[rand(42,60),rand(128,148)]],pick(['#ea5625','#a32610','#e3882b']),3);
  for(let y of [14,94]){c.fillStyle='#652d1e';c.fillRect(29,y,42,11);c.fillStyle='#efae47';c.fillRect(30,y+5,40,4)}
  oval2(c,50,59,40,39,grad(c,42,52,45,'#ffbf58','#d0220f'),0,'#862e1c',3);
  for(let i=-2;i<=2;i++)path2(c,[[50+8*i,22],[50+19*i,58,50+7*i,96]],'#a52d128c',2);
  oval2(c,36,42,5,8,'#ffdb93',.5)
 });
 gearSign=paint(104,163,(c,w,h)=>{
  c.fillStyle='#713d22';c.fillRect(0,0,w,h);c.fillStyle='#f7d994';c.fillRect(5,6,w-10,h-12);
  c.strokeStyle='#ab5b2a';c.lineWidth=3;c.strokeRect(9,10,w-18,h-20);c.fillStyle='#452d20';c.font='84px Brush,serif';c.textAlign='center';c.fillText('茶',52,111)
 });
 const palettes={pink:['#aa4851','#f88789','#ffb4ad','#ffe2cd'],gold:['#91451f','#e98727','#ffbc36','#ffeb7a'],red:['#913322','#d84c26','#ff893a','#ffbd42'],spring:['#365c36','#7da53a','#bdd347','#ffec7b'],green:['#214833','#478040','#82ad41','#d1dd66'],pine:['#153f3a','#306b46','#68a057','#b4cd65']};
 for(let k in palettes){leafTex[k]=[];for(let j=0;j<3;j++)leafTex[k].push(paint(192,144,(c,w,h)=>canopy(c,w,h,palettes[k],k)))}
 for(let j=0;j<8;j++)stones.push(paint(136,100,(c,w,h)=>{
  let ps=[[6,78],[13,50],[26,rand(14,37)],[rand(49,80),9],[104,rand(11,27)],[128,57],[131,82],[76,93],[33,91]];
  let g=c.createLinearGradient(50,8,70,90);g.addColorStop(0,'#bad19d');g.addColorStop(.36,'#6d9d86');g.addColorStop(.62,'#4a8479');g.addColorStop(1,'#315b53');
  path2(c,ps,'#324c3d',2,g);path2(c,[ps[2],ps[3],ps[4],[84,31],[42,39]],'#547261',1,'#a9bc7d');
  path2(c,[[75,92],[100,64],[105,23],[128,57],[131,82]],null,1,'#18393878');
  for(let i=0;i<40;i++){let x=rand(26,111),y=rand(13,34);oval2(c,x,y,rand(1,7),rand(.8,4),pick(['#416e38','#7e9e37','#a8bf48','#d1d85d']))}
 }));
 for(let j=0;j<12;j++){
  let f=j>=5,arr=f?blooms:tufts;
  arr.push(paint(96,92,(c,w,h)=>{
   let K=pick(['#fff3c7','#fffdef','#ffbb21','#ff804b','#fff5be','#ffd827']);
   for(let i=0;i<22;i++){
    let x=rand(6,90),y=rand(f?28:12,85),x0=rand(32,66);
    path2(c,[[x0,92],[x0-5,74,x,y],[x0+9,64,x0,92]],'#44672a',.55,pick(['#417137','#638a2b','#437239','#8eb32e','#bbcd3a']))
   }
   if(f)for(let i=0;i<6;i++){
    let x=rand(11,84),y=rand(12,61),s=rand(3.2,6.4);
    path2(c,[[47,90],[x,63,x,y]],'#3c6e29',2.2);
    for(let j=0;j<5;j++)oval2(c,x+cos(j*tau/5)*s,y+sin(j*tau/5)*s,s*.79,s*.86,K,0,'#955a232e',1);
    oval2(c,x,y,s*.64,s*.64,'#f8a320')
   }
  }))
 }
 bambooTex=paint(192,288,(c,w,h)=>{
  for(let i=0;i<6;i++){
   let x=rand(70,131),l=rand(-33,25),h0=rand(32,116),col=pick(['#2b6439','#638635','#497a35']);
   path2(c,[[x,h],[x+l,h0]],col,4);
   for(let y=h0;y<278;y+=35){
    let X=x+l*(h-y)/(h-h0);path2(c,[[X-3,y],[X+3,y]],'#264c26',2.2);
    if(y>208)continue;
    let dx=clamp(X+rand(23,55)*pick([1,-1]),32,160),dy=y-rand(0,25);
    path2(c,[[X,y],[dx,dy]],'#386929',1.4);
    for(let k=0;k<10;k++){let t=rand(-2,1.3),s=rand(9,20);oval2(c,dx+s*cos(t)*1.02* Math.sign(dx-X),dy+s*sin(t),s,rand(1.4,3.1),pick(['#355831','#2a5f39','#477b3f','#9db648','#75952d']),t*Math.sign(dx-X))}
   }
  }
 })
}

