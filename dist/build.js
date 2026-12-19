// Timber frames, swept hip roofs and a working undershot wheel
const bark='#673a24',cedar='#a65628',oak='#bc7739',dark='#372a24',tile='#294649',ridge='#304f4f',plaster='#ffedc0';
function lantern(p,s=.74){sprite(p,s*.71,s,lanternTex,white,1,.67);lights.push(p)}
function roof(P,w,d,y,h,hip=.25,mode=0){
 let W=w/2,D=d/2,F=W*(1-hip),slope=mode?.24:.25;
 function pt(i,t,sign,k=0){
  let a=abs(i),lift=h*slope*a**4*(.23+.77*t**1.6);
  return P(i*mix(F,W,t),y+k+h*max(0,1-t)**1.62+lift,sign*t*D)
 }
 let n=max(10,round(w*5.6)),m=9;
 for(let sign of [-1,1]){
  for(let j=0;j<m;j++){
   let t=j/m,u=(j+1)/m;
   for(let i=0;i<n;i++){
    let a=i/n*2-1,q=(i+1)/n*2-1;
    let [x,z,s,f]=roofTex;
    let uv=[x+(i%16)*s/16,z+t*f,s/16,f/m];
    let k=sign===1?1.03:.77;
    texFace(pt(a,t,sign),pt(q,t,sign),pt(q,u,sign),pt(a,u,sign),uv,tint(white,k*rand(.95,1.05)));
    if(j===m-1){
     let l=pt(a,1,sign),r=pt(q,1,sign);
     beam(l,r,.068,tile,6);
     beam(add(l,[0,-.12,0]),add(r,[0,-.12,0]),.071,bark,5);
     beam(pt(a,.932,sign,.012),pt(a,1.025,sign,.015),.056,'#506969',7);
     if(i%3===1){beam(pt(a,.84,sign,-.105),pt(a,1,sign,-.164),.054,'#b96b32')}
    }
   }
  }
  for(let I of [-1,1]){
   let ps=[],qs=[];
   for(let j=0;j<=m;j++){ps.push(pt(I,j/m,sign,.04));qs.push(pt(I*.972,j/m,sign,.089))}
   line3(ps,.069,ridge,6);line3(qs,.027,'#9bb2a1');
   let a=pt(I,1,sign,.02),q=add(a,sub(a,pt(I,.93,sign)),1.1);q[1]+=.16;
   beam(a,q,.093,tile,6,.046);ball(q,.059,.095,.059,'#699893',5,3)
  }
 }
 for(let I of [-1,1]){
  for(let j=0;j<m;j++){
   let t=j/m,u=(j+1)/m;
   for(let i=0;i<14;i++){
    let a=i/7-1,q=(i+1)/7-1;
    function p(a,t){let o=pt(I,t,a);o[1]-=h*slope*(1-abs(a)**4)*(.85*t**1.3);return o}
    let [x,z,s,f]=roofTex;
    texFace(p(a,t),p(q,t),p(q,u),p(a,u),[x+i*s/16,z+t*f,s/16,f/m],tint(white,I===-1?.9:.68));
    if(j===m-1)beam(p(a,u),p(q,u),.086,tile)
   }
  }
 }
 let top=[];for(let i=-9;i<=9;i++)top.push(pt(i/9,0,1,.055));line3(top,.102,tile,7);line3(top.map(o=>add(o,[0,.083,0])),.035,'#658681');
 for(let i of [-1,1]){
  let a=pt(i,0,1,.06),d=P(F*i*1.075,y+h+.32,0);
  beam(a,d,.116,tile,6,.056);ball(d,.065,.08,.064,'#567376')
 }
}
function stairs(P,w,z,h,n=3){
 for(let j=0;j<n;j++){
  let a=h*(n-j)/n;
  box(P,0,a/2,z+j*.247,w,a,.264,'#b6a17d');box(P,0,a-.019,z+j*.247,w+.055,.053,.31,'#e5c999')
 }
}
function fence(p,q,h=.62,n=4,r=.059,c=cedar){
 for(let i=0;i<=n;i++){
  let a=lerp3(p,q,i/n),t=add(a,Y,h);
  beam(a,t,r,c,6);beam(t,add(t,Y,.071),r*1.3,oak,6,r*.63);
 }
 for(let f of [.33,.78])beam(add(p,Y,h*f),add(q,Y,h*f),r*.69,oak,5)
}
function home(){
 let P=loc(-4.99,0,-3.67,.34);
 box(P,0,.15,0,4.9,.31,3.5,'#89765a');box(P,0,.33,0,5,.125,3.6,'#d1b584');
 box(P,0,1.41,-.22,4.5,2.02,2.42,plaster);
 for(let i of [-1,1]){
  box(P,0,.61,i*1.218-.22,4.56,.37,.09,bark);
  for(let t of [.8,2.05,2.34])box(P,0,t,i*1.226-.22,4.53,.093,.101,bark);
  for(let x of [-2.18,-.69,.69,2.18])box(P,x,1.36,i*1.248-.22,.108,2.1,.1,bark);
  for(let x of [-1.43,1.43])texFace(P(x-.548,1.89,i*1.277-.22),P(x+.548,1.89,i*1.277-.22),P(x+.548,.96,i*1.277-.22),P(x-.548,.96,i*1.277-.22),windowTex,white,.86);
  for(let z of [-1.46,.07,1.54])box(P,i*2.245,1.49,z,.148,2.25,.154,bark);
  for(let t of [.68,2.1])box(P,i*2.256,t,-.04,.083,.155,2.92,bark);
  texFace(P(i*2.27,1.91,-1.2),P(i*2.27,1.91,-.199),P(i*2.27,1.02,-.199),P(i*2.27,1.02,-1.2),windowTex,white,.75);
  fence(P(i*.81,.4,1.742),P(i*2.38,.4,1.742),.54,4);
  fence(P(i*2.38,.4,1.742),P(i*2.38,.4,-1.57),.54,6);
  lantern(P(i*1.98,1.93,1.716),.96);
  for(let t of [1.54,-1.5]){
   box(P,i*.746,1.47,t,.14,2.24,.14,bark);
   for(let x of [.746,2.23]){box(P,i*x,.504,t,.2,.24,.21,'#887358');box(P,i*x,2.32,t,.37,.125,.32,cedar)}
  }
 }
 box(P,0,1.21,1.044,1.2,1.71,.11,dark);
 for(let i of [-1,1]){
  box(P,i*.282,1.217,1.114,.531,1.66,.07,cedar);box(P,i*.278,.783,1.16,.39,.52,.04,bark);
  texFace(P(i*.278-.2,1.9,1.16),P(i*.278+.2,1.9,1.16),P(i*.278+.2,1.12,1.16),P(i*.278-.2,1.12,1.16),windowTex,white,.83);
  ball(P(i*.1,1.09,1.205),.049,.05,.042,'#ffc65e',6,3);
  box(P,i*.751,1.5,1.627,.107,1.31,.027,'#c53419');
  for(let j=0;j<7;j++)box(P,i*.753,.98+j*.163,1.646,.059,.066,.015,'#ffcf67')
 }
 box(P,0,2.29,1.54,4.87,.16,.17,bark);box(P,0,2.24,1.687,1.13,.34,.076,'#c88b38');box(P,0,2.24,1.734,1.05,.28,.024,'#35251b');
 for(let i=-1;i<=1;i++)box(P,i*.26,2.249,1.753,.122,.133,.017,'#f2bf62');
 stairs(P,1.46,1.94,.37);
 roof(P,5.89,4.08,2.46,1.38,.234);
 box(P,-1.56,3.54,-.66,.43,1.03,.49,'#a07d5b');box(P,-1.56,4.02,-.66,.58,.13,.61,'#573f36');
 for(let i=0;i<2;i++)pot(P(1.11+i*.54,.01,2.07),.42+i*.1,i);
 for(let i=0;i<4;i++)box(P,-2.17+i*.4,.13,1.96,.36,.28,.41,oak);
}
function pot(p,s,k=0){
 let [x,y,z]=p,col=['#874024','#b05a32','#3b6f69','#654032'][k];
 beam(p,[x,y+s*.63,z],s*.33,col,9,s*.49);
 beam([x,y+s*.63,z],[x,y+s*.85,z],s*.49,col,9,s*.29);
 beam([x,y+s*.85,z],[x,y+s,z],s*.36,col,10,s*.37);oval(x,y+s*1.01,z,s*.27,s*.27,'#36291d');
 if(k!==3)sprite([x,y+s*.95,z],s*1.4,s*1.23,pick(blooms))
}
function teaHouse(){
 const P=loc(8.13,0,-1.3,-.38);
 box(P,0,.13,0,3.58,.28,2.45,'#8c643f');box(P,0,.28,0,3.69,.083,2.62,'#deb678');
 for(let i of [-1,1]){
  for(let j of [-1,1]){
   box(P,i*1.54,1.25,j,.146,2.07,.146,bark);box(P,i*1.54,.478,j,.255,.29,.255,'#726d51');
   box(P,i*1.54,2.06,j,.365,.14,.36,cedar)
  }
  box(P,0,2.14,i,3.48,.175,.14,bark);lantern(P(i*1.46,1.81,1.32),.78);
  fence(P(i*1.686,.29,1.16),P(i*1.686,.29,-1.15),.66,5)
 }
 box(P,0,1.18,-1.05,3.19,1.81,.084,'#e3af67');
 for(let i=-1;i<=1;i++){
  texFace(P(i-.43,1.89,-.995),P(i+.43,1.89,-.995),P(i+.43,.85,-.995),P(i-.43,.85,-.995),windowTex,tint(white,.78),.72)
 }
 box(P,-.16,.587,.76,2.72,.58,.59,'#7e3c1c');box(P,-.16,.895,.76,2.92,.107,.77,oak);
 for(let i=0;i<8;i++)box(P,-1.38+.349*i,.59,1.06,.047,.55,.037,oak);
 for(let i=0;i<3;i++){
  let x=-.91+i*.78;
  beam(P(x,.94,.79),P(x,1.034,.79),.31,'#e7ae52',10,.34);
  for(let j=0;j<4;j++)ball(P(x+cos(j*1.57)*.153,1.095,.79+sin(j*1.57)*.153),.118,.103,.12,['#fbd9a1','#b6cc6a','#ed9c2c'][i],7,4)
 }
 for(let i of [-1,1]){box(P,i*.4,1.894,1.117,.782,.54,.047,'#245857');box(P,i*.4,1.675,1.15,.733,.032,.012,'#c49a58')}
 // Hang the sign at the public side of the counter, clear of the peach tree.
 for(let i of [-1,1])beam(P(.87+i*.212,2.17,1.466),P(.87+i*.212,1.962,1.52),.019,bark,4);
 box(P,.87,1.539,1.534,.589,.887,.048,bark);
 texFace(P(.58,1.979,1.561),P(1.16,1.979,1.561),P(1.16,1.099,1.561),P(.58,1.099,1.561),gearSign,white,.48);
 roof(P,4.36,3.15,2.25,1.11,.29);pot(P(-1.68,0,1.62),.58,3);
 let T=loc(7.79,0,1.72,-.24);
 box(T,0,.34,0,1.25,.116,.84,'#bc7134');
 for(let i of [-1,1]){
  for(let j of [-1,1])box(T,i*.5,.167,j*.32,.111,.326,.106,bark);
  box(T,i*.88,.24,0,.36,.113,.85,oak);
  for(let j of [-1,1])box(T,i*.88,.12,j*.26,.22,.24,.09,bark);
  beam(T(i*.42,.413,.12),T(i*.42,.56,.12),.06,plaster,8,.106)
 }
 ball(T(0,.547,0),.207,.175,.192,'#445f45');ball(T(0,.733,0),.084,.05,.072,oak);beam(T(0,.52,0),T(-.288,.663,-.05),.093,'#49694c',6,.05)
}
function gazebo(){
 const P=loc(-.08,.01,-5.27,.097);
 box(P,0,.4,0,2.76,.83,2.27,'#867b56');box(P,0,.878,0,2.87,.12,2.39,'#c7a072');
 for(let i=-5;i<=5;i++)box(P,i*.217,.943,0,.205,.022,2.17,abs(i)%2?'#9e6337':'#ac7041');
 stairs(P,1.22,1.31,.87,5);
 for(let i of [-1,1]){
  for(let j of [-1,1]){box(P,i*1.04,1.798,j*.9,.15,1.988,.15,'#9c4123');box(P,i*1.04,2.643,j*.9,.39,.12,.31,'#79341f')}
  lantern(P(i*1.06,2.256,1.133),.68);
  box(P,0,2.658,i*.93,2.48,.15,.16,bark);
  fence(P(1.243*i,.94,-1.07),P(1.243*i,.94,1.04),.49,5,.05,'#a94122');
  fence(P(i*.722,.956,1.103),P(i*1.24,.956,1.103),.44,2,.044,'#a94122');
  box(P,i*.75,1.067,1.107,.151,.311,.151,'#9f4726')
 }
 fence(P(-1.23,.94,-1.061),P(1.23,.94,-1.061),.51,6,.05,'#a94122');
 roof(P,3.52,2.75,2.768,.899,.75,1);
 box(P,0,3.801,0,1.08,.463,.99,cedar);
 for(let i=-1;i<=1;i++){box(P,.284*i,3.831,.518,.164,.309,.047,'#ffd984',1)}
 roof(P,2.39,2.09,4.023,.865,.89,1);
 beam(P(0,4.8,0),P(0,5.49,0),.08,bark,7,.013);ball(P(0,5.15,0),.111,.16,.111,'#eba43d')
}
const bridgeY=x=>.088+.479*max(0,1-((x-4)/1.98)**2);
function bridge(){
 let start=1.96,end=6.09,z=.64;
 for(let i=0;i<20;i++){
  let x=mix(start,end,i/20),X=mix(start,end,(i+1)/20)-.009,y=bridgeY(x),Y=bridgeY(X);
  texFace([x,y,z-.639],[x,y,z+.639],[X,Y,z+.639],[X,Y,z-.639],woodTex,tint(white,rand(.94,1.21)));
  for(let q of [-1,1]){
   let Z=z+q*.638;face([x,y,Z],[X,Y,Z],[X,Y-.211,Z],[x,y-.211,Z],cedar,oak,bark,bark);
   for(let v of [.56,.27])beam([x,y+v,Z],[X+.011,Y+v,Z],v>.43?.048:.03,v>.43?'#9a391e':'#d57a34');
   if(!(i%2)||i===19){
    let s=i%10===0||i===19;
    beam([x,y-.08,Z],[x,y+.659,Z],s?.079:.053,'#914225',6);
    ball([x,y+.691,Z],.078,.086,.078,'#e5a94b',5,3)
   }
  }
 }
 for(let x of [start,end]){
  let p=[x,.01,z-.692],q=add(p,Y,1.72);beam(p,q,.064,bark,6);beam(add(q,X,-.35),add(q,X,.35),.051,bark,5);lantern(add(q,[(x<3?.243:-.243),-.31,0]),.644)
 }
}
function dock(){
 const P=loc(1.88,0,4.82,-.17);
 for(let i=0;i<10;i++){
  let x=-.93+i*.203;box(P,x,.038,0,.196,.116,1.36+rand(-.04,.03),tint('#c08545',rand(.78,1.17)))
 }
 for(let i of [-1,1])for(let j of [-1,1]){beam(P(i*.88,-.37,j*.6),P(i*.88,.37,j*.6),.084,bark,7);beam(P(i*.88,.23,j*.6),P(i*.88,.312,j*.6),.094,'#e3b363',8)}
 pot(P(-.56,.1,.35),.43,3);
 beam(P(-.07,.122,-.32),P(1.32,.83,-.6),.035,bark,5,.018);
 beam(P(1.32,.83,-.6),P(1.31,-.183,-.61),.009,'#f0e3aa',3);
 ball(P(1.31,-.146,-.61),.066,.081,.066,'#ff5535')
}
// The axle, both rims and the paddles rotate in one local frame.
const mill=loc(2.32,.841,-2.76,.226);
function wheel(t){
 for(let i=0;i<20;i++){
  let a=t+i*tau/20,b=t+(i+1)*tau/20;
  let F=(j,k)=>mill(cos(a)*j,sin(a)*j,k);
  for(let d of [-.215,.215]){
   let p=F(.985,d);
   beam(p,mill(cos(b)*.985,sin(b)*.985,d),.064,oak,5);
   if(i%2===0)beam(mill(0,0,d),p,.043,'#964a23',4)
  }
  face(F(.903,-.26),F(1.128,-.26),F(1.128,.26),F(.903,.26),bark,oak,oak,cedar)
 }
}
function wheelStand(){
 beam(mill(0,0,-.555),mill(0,0,.555),.166,bark,9);
 for(let side of [-1,1]){
  let z=side*.402;
  box(mill,0,-.877,z,1.393,.167,.218,'#724025');
  for(let i of [-1,1]){
   box(mill,i*.5,-.998,z,.256,.327,.267,'#795037');
   beam(mill(0,.012,z),mill(.523*i,-.814,z),.075,oak,6)
  }
  box(mill,0,-.355,z,.565,.082,.106,cedar);
  beam(mill(0,0,side*.548),mill(0,0,side*.577),.135,'#c18136',10);
  beam(mill(0,0,side*.574),mill(0,0,side*.61),.062,'#603719',6)
 }
}
function landmarks(){
 home();gazebo();teaHouse();bridge();dock();
 wheelStand();
 for(let ps of paths)for(let i=1;i<ps.length;i++){
  let [x,z]=ps[i-1],[X,Z]=ps[i],n=round(hypot(X-x,Z-z)/.43);
  for(let k=0;k<n;k++){
   let X0=mix(x,X,k/n)+rand(-.087,.087),Z0=mix(z,Z,k/n)+rand(-.086,.086);
   if(abs(X0-river(Z0))<wide(Z0)+.15)continue;
   let r=rand(.148,.276),P=loc(X0,.002,Z0,rand(-.25,.25));box(P,0,.012,0,r*1.93,.05,rand(.187,.381),pick(['#ceb282','#e1c896','#af996a','#ead5a0','#cebc8f']))
  }
 }
 for(let [x,z] of [[-8.12,-.69],[-2.32,4.718],[.26,5.78],[6.68,3.19]]){
  let P=loc(x,0,z,.17);box(P,0,.436,0,.126,1.04,.124,bark);box(P,.083,.826,0,.738,.352,.123,oak);
  for(let i=-1;i<=1;i++)box(P,i*.185+.093,.836,.065,.087,.068,.013,bark)
 }
 let P=loc(-8.93,.014,.05,.57);
 for(let i of [-1,1])box(P,i*1.04,.682,0,.1,1.396,.11,cedar);
 box(P,0,1.31,0,2.46,.091,.084,bark);
 for(let j=0;j<10;j++){
  let p=P(j*.194-.868,1.29,.033);
  for(let k=0;k<5;k++){ball(add(p,[sin(k*3.7)*.049,-.1-k*.096,.017]),.076,.127,.063,j<5?'#dc4220':'#ffbd31',5,3)}
 }
 pot(P(-.65,0,.34),.56,3);pot(P(-.08,0,.29),.36,1);
 for(let i=0;i<4;i++){let p=plots[i];fence([p[0]-1,0,p[2]-1.015],[p[0]+1,0,p[2]-1.015],.368,4,.037)}
 for(let [x,z,n] of [[-5.81,5.73,6],[-.46,6.56,3],[7.45,3.06,4]]){
  fence([x,0,z],[x+.46*n,0,z-.13*n],.49,n,.045)
 }
}

