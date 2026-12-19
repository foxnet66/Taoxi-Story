// Orthographic ink renderer. Mesh and cutout vertices share an atlas and a depth buffer.
const PI=Math.PI, tau=PI*2, {sin,cos,sqrt,abs,min,max,floor,round,hypot,atan2,pow}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
let seed=32651;
function rand(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*(seed/4294967296)}
function pick(a){return a[floor(rand(0,a.length))]}
const colors={}, rgb=c=>typeof c!='string'?c:(colors[c]??=[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]);
function tint(c,n=1){let p=rgb(c);return [min(255,p[0]*n),min(255,p[1]*n),min(255,p[2]*n)]}
function blend(c,d,t){let a=rgb(c),b=rgb(d);return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
function css(c,n=1){return 'rgb('+tint(c,n).map(round).join(',')+')'}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const AT=4096,AH=2048,atlas=canvas(AT,AH),ac=atlas.getContext('2d',{willReadFrequently:true});
let tx=2,ty=2,atlasRow=0;
// Keep recipes, not a second 32 MiB texture, for WebGL context restoration.
const inkRecipes=[];
function paintTile(w,h,fn){
 ac.save();ac.translate(tx,ty);ac.beginPath();ac.rect(0,0,w,h);ac.clip();ac.lineJoin='round';ac.lineCap='round';fn(ac,w,h);ac.restore();
}
function paint(w,h,fn){
 if(tx+w+3>AT){tx=2;ty+=atlasRow+4;atlasRow=0}
 if(ty+h+1>AH)throw Error('Atlas size exceeded at '+ty);
 inkRecipes.push([tx,ty,seed,w,h,fn]);paintTile(w,h,fn);
 let r=[tx+.5,ty+.5,w-1,h-1];tx+=w+4;atlasRow=max(atlasRow,h);return r
}
function repaintAtlas(){
 const previous=[tx,ty,seed];
 atlas.width=AT;atlas.height=AH;
 try{for(const [x,y,r,w,h,fn] of inkRecipes){tx=x;ty=y;seed=r;paintTile(w,h,fn)}}
 finally{[tx,ty,seed]=previous}
}
const N=11;
class Batch{
 constructor(count=4096){this.v=new Float32Array(count*N);this.n=0}
 clear(){this.n=0}
}
// Reserve just over one village (~476k vertices). Avoid two large array
// copies and retaining an almost half-empty 840k-vertex buffer on phones.
let fixed=new Batch(524288),props=new Batch(12000),live=new Batch(16384),b=fixed;
const white=[255,255,255], shadowInk='#3e382a';
function vtx(p,c,u=-1,v=0,s=0,t=0,e=0){
 let i=b.n,a=b.v;if(i+N>a.length){let q=new Float32Array(a.length*2);q.set(a);b.v=a=q}
 let col=rgb(c);a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2];a[i+3]=col[0];a[i+4]=col[1];a[i+5]=col[2];a[i+6]=u;a[i+7]=v;a[i+8]=s;a[i+9]=t;a[i+10]=e;b.n+=N;
}
function tri(a,b,c,k,l=k,m=k,e=0){vtx(a,k,-1,0,0,0,e);vtx(b,l,-1,0,0,0,e);vtx(c,m,-1,0,0,0,e)}
function face(a,b,c,d,k,l=k,m=k,n=k,e=0){tri(a,b,d,k,l,n,e);tri(b,c,d,l,m,n,e)}
function texFace(a,b,c,d,r,col=white,e=0){
 let [u,v,w,h]=r;vtx(a,col,u,v,0,0,e);vtx(b,col,u+w,v,0,0,e);vtx(d,col,u,v+h,0,0,e);vtx(d,col,u,v+h,0,0,e);vtx(c,col,u+w,v+h,0,0,e);vtx(b,col,u+w,v,0,0,e);
}
function sprite(p,w,h,r,tone=white,e=0,bottom=0){
 let [u,v,W,H]=r,L=-w*.5,R=w*.5,T=h*(bottom-1),B=h*bottom;
 vtx(p,tone,u,v,L,T,e);vtx(p,tone,u+W,v,R,T,e);vtx(p,tone,u,v+H,L,B,e);
 vtx(p,tone,u,v+H,L,B,e);vtx(p,tone,u+W,v+H,R,B,e);vtx(p,tone,u+W,v,R,T,e)
}
function add(p,v,k=1){return [p[0]+v[0]*k,p[1]+v[1]*k,p[2]+v[2]*k]}
function sub(p,q){return add(p,q,-1)}
function lerp3(p,q,t=.5){return add(p,sub(q,p),t)}
function cross(p,q){return [p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]}
function unit(p,n=1){n/=hypot(...p)||1;return p.map(x=>x*n)}
const Y=[0,1,0],X=[1,0,0];
function beam(a,b,r,c,n=5,R=r){
 let v=sub(b,a),d=unit(cross(v,abs(v[1])>.85*hypot(...v)?X:Y)),f=unit(cross(v,d)),last,k;
 for(let i=0;i<=n;i++){
  let t=tau*i/n,p=add(d.map(x=>x*cos(t)),f,sin(t)),A=add(a,p,r),B=add(b,p,R),m=tint(c,.87+.19*p[1]-.14*p[0]+.05*p[2]);
  if(i){face(last[0],last[1],B,A,k,k,m,m);tri(b,B,last[1],c);tri(a,A,last[0],c)}
  last=[A,B];k=m
 }
}
function line3(ps,r,c,n=4){for(let i=1;i<ps.length;i++)beam(ps[i-1],ps[i],r,c,n)}
function loc(x,y,z,a=0){let ca=cos(a),sa=sin(a);return (i,j,k)=>[x+ca*i+sa*k,y+j,z+ca*k-sa*i]}
function box(P,x,y,z,w,h,d,k,e=0){
 let l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2,f=z+d/2,j=z-d/2;
 let a=P(l,t,j),c=P(r,t,j),g=P(r,t,f),o=P(l,t,f),A=P(l,b,j),C=P(r,b,j),G=P(r,b,f),O=P(l,b,f);
 for(let [aa,bb,cc,dd,s] of [[a,c,g,o,1.1],[A,C,G,O,.58],[o,g,G,O,.94],[a,o,O,A,.81],[c,g,G,C,.72],[a,c,C,A,.87]]){
 let q=tint(k,s);face(aa,bb,cc,dd,q,q,q,q,e)}
}
const pos=(x,y,z)=>[x,y,z];
function oval(x,y,z,w,d,c,n=10){
 let q;for(let i=0;i<=n;i++){let a=i*tau/n,p=[x+w*cos(a),y,z+d*sin(a)];if(i)tri([x,y,z],p,q,c);q=p}
}
function ball(p,w,h,d,c,n=7,m=5,e=0){
 let prev=[],cols=[];
 for(let j=0;j<=m;j++){
  let a=PI*(j/m-.5),v=[],cs=[];
  for(let i=0;i<=n;i++){
   let t=tau*i/n,u=cos(t)*cos(a),z=sin(t)*cos(a);
   v.push(add(p,[w*u,h*sin(a),d*z]));cs.push(tint(c,.89+.21*sin(a)-.14*u+.05*z));
   if(j&&i)face(prev[i-1],prev[i],v[i],v[i-1],cols[i-1],cols[i],cs[i],cs[i-1],e)
  }
  prev=v;cols=cs
 }
}
const screen=document.getElementById('world'),sky=document.getElementById('sky');
let W=1,H=1,dpr=1,S=1,night=false,dirty=true,texels,sw,gl;
const cam={x:0,y:.24,z:0,yaw:0,pitch:.715,zoom:1},aim={...cam};
let cs=1,sn=0,cp=.8,sp=.6,OX=0,OY=0;
function updateView(){
 cs=cos(cam.yaw);sn=sin(cam.yaw);cp=cos(cam.pitch);sp=sin(cam.pitch);
 S=min(W/(W/H<.79?18.6:W/H<1.12?25.6:30.2),H/17.2)*cam.zoom;
 OX=W*.5-S*(cs*cam.x-sn*cam.z);OY=H*(W/H<.79?.483:.535)-S*(sp*(sn*cam.x+cs*cam.z)-cp*cam.y);
}
function project(p){
 let d=p[0]*sn+p[2]*cs;return [OX+S*(p[0]*cs-p[2]*sn),OY+S*(sp*d-p[1]*cp),d*cp+p[1]*sp]
}
function worldAt(x,y,h=0){let a=(x-OX)/S,d=((y-OY)/S+h*cp)/sp;return [cs*a+sn*d,h,cs*d-sn*a]}
function useSoftware(){
 let surface=screen;
 if(gl){
  // Once a WebGL context has been acquired, the same canvas cannot become
  // a 2D surface. Keep it in place as the pointer target for all controls.
  surface=canvas(screen.width,screen.height);
  surface.setAttribute('aria-hidden','true');
  surface.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  screen.before(surface);screen.style.opacity='0';
  const failed=gl;gl=null;
  failed.getExtension('WEBGL_lose_context')?.loseContext()
 }
 sw=surface.getContext('2d');texels=new Uint32Array(ac.getImageData(0,0,AT,ty+atlasRow+1).data.buffer);
 inkRecipes.length=0;dirty=true
}
function prepareRenderer(){
 try{
  if(!gl)return useSoftware();
  if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<AT)throw Error('Atlas exceeds WebGL texture limit');
  setupGL();
  if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL allocation failed')
 }catch(err){
  if(!gl)throw err;
  console.warn('Using software renderer',err);useSoftware()
 }finally{atlas.width=atlas.height=1}
}
function initRenderer(){
 try{gl=screen.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false})}catch{gl=null}
 if(gl){
  screen.addEventListener('webglcontextlost',e=>{if(gl)e.preventDefault()});
  screen.addEventListener('webglcontextrestored',()=>{if(gl){repaintAtlas();prepareRenderer()}})
 }
 prepareRenderer()
}
function setupGL(){
 const vs=`#version 300 es
 uniform vec4 rot;uniform vec2 off,res;uniform float sc,night;
 in vec3 pt,col;in vec2 uv,flatOffset;in float glow;
 out vec3 ink;out vec2 tex;
 void main(){
  float w=pt.x*rot.y+pt.z*rot.x;
  vec2 p=vec2(pt.x*rot.x-pt.z*rot.y,w*rot.w-pt.y*rot.z)+flatOffset;
  gl_Position=vec4(((off+p*sc)/res*2.-1.)*vec2(1.,-1.),-(w*rot.z+pt.y*rot.w)/64.,1.);
  ink=col/255.*mix(vec3(1.),mix(vec3(.37,.55,.79),vec3(1.36,1.08,.72),glow),night);tex=uv;
 }`;
 const fs=`#version 300 es
 precision highp float;
 in vec3 ink;in vec2 tex;out vec4 outC;
 uniform sampler2D atlas;
 void main(){vec4 v=tex.x<0.?vec4(1.):texture(atlas,tex/vec2(4096.,2048.));if(v.a<.36) discard;outC=vec4(ink*v.rgb/v.a,1.);}`;
 let program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(program,s)}
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,5);gl.generateMipmap(gl.TEXTURE_2D);
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 for(const m of [fixed,props,live]){
  m.sent=false;
  m.va=gl.createVertexArray();gl.bindVertexArray(m.va);m.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);
  // Detect static buffer allocation failure while the CPU atlas still exists.
  if(m!==live){gl.bufferData(gl.ARRAY_BUFFER,m.v.subarray(0,m.n),gl.STATIC_DRAW);m.sent=true}
  for(const [name,off,len] of [['pt',0,3],['col',3,3],['uv',6,2],['flatOffset',8,2],['glow',10,1]]){
   let i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,len,gl.FLOAT,false,N*4,off*4)
  }
 }
 const uniforms={};let un=name=>uniforms[name]??(uniforms[name]=gl.getUniformLocation(program,name));
 gl.drawWorld=()=>{
  gl.viewport(0,0,screen.width,screen.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(un('rot'),cs,sn,cp,sp);gl.uniform2f(un('off'),OX,OY);gl.uniform1f(un('sc'),S);gl.uniform1f(un('night'),+night);gl.uniform2f(un('res'),W,H);
  for(const m of [fixed,props,live]){
   gl.bindVertexArray(m.va);if(m===live||!m.sent){gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.bufferData(gl.ARRAY_BUFFER,m.v.subarray(0,m.n),m===live?gl.STREAM_DRAW:gl.STATIC_DRAW);m.sent=true}
   gl.drawArrays(gl.TRIANGLES,0,m.n/N)
  }
 }
}
let frame,pixels,depth,backPixels,backZ,rw,rh;
function raster(batch){
 let a=batch.v,k=S*dpr,cx=OX*dpr,cy=OY*dpr;
 for(let i=0;i<batch.n;i+=3*N){
 let A=a[i]*sn+a[i+2]*cs,B=a[i+11]*sn+a[i+13]*cs,C=a[i+22]*sn+a[i+24]*cs;
 let x=cx+k*(a[i]*cs-a[i+2]*sn+a[i+8]),y=cy+k*(sp*A-a[i+1]*cp+a[i+9]),
 x1=cx+k*(a[i+11]*cs-a[i+13]*sn+a[i+19]),y1=cy+k*(sp*B-a[i+12]*cp+a[i+20]),
 x2=cx+k*(a[i+22]*cs-a[i+24]*sn+a[i+30]),y2=cy+k*(sp*C-a[i+23]*cp+a[i+31]);
 let xlo=max(0,Math.ceil(min(x,x1,x2))),xhi=min(rw-1,floor(max(x,x1,x2))),ylo=max(0,Math.ceil(min(y,y1,y2))),yhi=min(rh-1,floor(max(y,y1,y2)));
 if(xhi<xlo||yhi<ylo)continue;
 let l=x1-x,h=y1-y,m=x2-x,n=y2-y,D=l*n-h*m;
 if(abs(D)<.006)continue;
 let u=n/D,v=-m/D,U=-h/D,V=l/D;
 let z=A*cp+a[i+1]*sp,dz=B*cp+a[i+12]*sp-z,ez=C*cp+a[i+23]*sp-z;
 let R=a[i+3],G=a[i+4],F=a[i+5],dR=a[i+14]-R,dG=a[i+15]-G,dF=a[i+16]-F,eR=a[i+25]-R,eG=a[i+26]-G,eF=a[i+27]-F;
 let t=a[i+6],s=a[i+7],dt=a[i+17]-t,ds=a[i+18]-s,et=a[i+28]-t,es=a[i+29]-s;
 let glow=a[i+10],fr=night?.37+.99*glow:1,fg=night?.55+.53*glow:1,fb=night?.79-.07*glow:1;
 let w=(xlo-x)*u+(ylo-y)*v,q=(xlo-x)*U+(ylo-y)*V;
 // A rotated ribbon of ground may cross the viewport yet cover only a
 // handful of pixels per row. Clip that row by the three barycentric edges.
 const span=xhi-xlo,clip=span>24&&span*(yhi-ylo)>abs(D)*1.6;
 for(let j=ylo;j<=yhi;j++,w+=v,q+=V){
   let lo=0,hi=span;
   if(clip){
    if(u>0)lo=max(lo,(-.00002-w)/u);else if(u<0)hi=min(hi,(-.00002-w)/u);
    if(U>0)lo=max(lo,(-.00002-q)/U);else if(U<0)hi=min(hi,(-.00002-q)/U);
    if(u+U>0)hi=min(hi,(1.00002-w-q)/(u+U));else if(u+U<0)lo=max(lo,(1.00002-w-q)/(u+U));
    lo=floor(lo);hi=Math.ceil(hi);
    if(lo>hi)continue
   }
   let base=j*rw+xlo,off=base+lo,end=base+hi;
   for(let j1=w+lo*u,j2=q+lo*U;off<=end;++off,j1+=u,j2+=U){
    if(j1<-.00002||j2<-.00002||j1+j2>1.00002)continue;
    let dep=z+dz*j1+ez*j2;if(dep<depth[off])continue;
    let r=(R+dR*j1+eR*j2)*fr,g=(G+dG*j1+eG*j2)*fg,f=(F+dF*j1+eF*j2)*fb;
    if(t>=0){
     let col=texels[((s+ds*j1+es*j2)|0)*4096+((t+dt*j1+et*j2)|0)];if((col>>>24)<99)continue;
     r=r*(col&255)/255;g=g*((col>>8)&255)/255;f=f*((col>>16)&255)/255
    }
    depth[off]=dep;pixels[off]=0xff000000|(min(255,r)|0)|((min(255,g)|0)<<8)|((min(255,f)|0)<<16)
   }
 }
 }
}
function drawScene(){
 if(gl){if(!gl.isContextLost())gl.drawWorld();dirty=false;return}
 if(rw!==screen.width||rh!==screen.height){
  if(sw.canvas!==screen){sw.canvas.width=screen.width;sw.canvas.height=screen.height}
  rw=screen.width;rh=screen.height;frame=sw.createImageData(rw,rh);pixels=new Uint32Array(frame.data.buffer);
  depth=new Float32Array(rw*rh);backPixels=new Uint32Array(rw*rh);backZ=new Float32Array(rw*rh);dirty=true
 }
 if(dirty){depth.fill(-100);pixels.fill(0);raster(fixed);raster(props);backPixels.set(pixels);backZ.set(depth);dirty=false}
 else {pixels.set(backPixels);depth.set(backZ)}
 raster(live);sw.putImageData(frame,0,0)
}
