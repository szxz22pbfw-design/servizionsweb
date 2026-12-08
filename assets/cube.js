/* Servizions cube: a ray-traced glass cube holding the letters, with people and future-scenario layers. */
(function(){
'use strict';
const cv=document.getElementById('gl'),hd=document.getElementById('hd'),tags=document.getElementById('tags'),story=document.getElementById('story'),h1=document.getElementById('h1');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const NAVY=0x140d4f,PURPLE=0x5a2bd6;
/* H is the largest screen height, SH the height of one scroll section: on phones they differ while the address bar is visible */
const tallScreen=()=>Math.max(cv.clientHeight,1),oneScreen=()=>human.offsetHeight/1.5,sideways=matchMedia('(max-width:900px) and (max-aspect-ratio:13/10)');
let W=innerWidth,H=innerHeight,raw=0,T=0,past=false,left=1;
const open=document.getElementById('open'),says=[...open.querySelectorAll('p')],human=document.getElementById('human');
function onScroll(){
  const SH=oneScreen(),r=story.getBoundingClientRect(),s=-r.top,hT=human.offsetTop;
  T=cl((s-.04*SH)/(hT-.6*SH),0,1);raw=cl(1+(s-hT)/(SH*1.5),1,4.2);past=r.bottom<0;left=cl((r.bottom-SH*.75)/(SH*.2),0,1);
  hd.classList.toggle('dark',raw>3.62&&r.bottom>60);
  hd.classList.toggle('solid',r.bottom<60);
  const n=says.length,a0=.27,st=.56/n;says.forEach((e,k)=>{const q=cl((T-a0-k*st)/(st*1.45),0,1),mid=q<.36?-2.3*Math.pow(1-q/.36,1.6):q<.64?(q-.36)*.25:.07+3.1*Math.pow((q-.64)/.36,1.7);e.style.opacity=q<=0||q>=1?0:sm(.02,.26,q)*(1-sm(.70,.93,q));e.style.transform=calm?'none':`scale(${Math.exp(mid).toFixed(4)})`;e.style.visibility=q>0&&q<1?'visible':'hidden'});
}
addEventListener('scroll',onScroll,{passive:true});

let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){h1.classList.remove('sr');onScroll();return}
const small=Math.min(W,H)<600;R.autoClear=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,60),CZ=7.4,WZ=-1.5;cam.position.set(0,0,CZ);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

/* ---------- shared values ---------- */
const U={t:{value:0},dark:{value:0},asp:{value:1},res:{value:new THREE.Vector2()},bg:{value:null},lt:{value:null},vp:{value:new THREE.Matrix4()},lc:{value:V(0,0,0)},vn:{value:V(0,0,1)},mw:{value:new THREE.Matrix4()},al:{value:1}};

/* ---------- background ---------- */
const back=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 u;uniform float t,dark,asp;
 float b(vec2 p,vec2 c,float r){return exp(-dot(p-c,p-c)/(r*r));}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 p=(u-.5)*vec2(asp,1.);
 vec3 l=vec3(.968,.968,.974);
 vec3 d=vec3(.0784,.0510,.3098);
 vec3 c=mix(l,d,dark);gl_FragColor=vec4(c,1.);}`}));
back.frustumCulled=false;back.renderOrder=-20;scene.add(back);

/* ---------- words behind the cube ---------- */
const textPlane=()=>{const c=document.createElement('canvas'),tx=new THREE.CanvasTexture(c);tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{map:{value:tx},dark:U.dark,al:{value:1}},
   vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 u;uniform sampler2D map;uniform float dark,al;void main(){float a=texture2D(map,u).a;gl_FragColor=vec4(mix(vec3(.05,.035,.2),vec3(.93,.93,1.),dark),a*al);}'}));
  m.position.z=WZ;m.renderOrder=-5;scene.add(m);return{c,tx,m}};
const FONT='"Archivo Wide","Arial Black",Arial,sans-serif';
const words=[null,'HUMAN','ENVIRONMENT','SYSTEM','FUTURE',''].map(w=>Object.assign(textPlane(),{w}));
let vw=1,vh=1,tall=false,G=20,hero={};
function paint(){
  const d=Math.min(devicePixelRatio||1,2);
  words.forEach((o,q)=>{const x=o.c.getContext('2d');o.tx.dispose();o.c.width=Math.round(W*d);o.c.height=Math.round(H*d);x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);
    const set=s=>{x.font=`800 ${s}px ${FONT}`;try{x.letterSpacing=(-.045*s)+'px'}catch(e){}};
    x.fillStyle='#000';x.strokeStyle='#000';x.lineJoin='round';
    if(q&&q<5){set(100);const s=Math.min((W-2*G)/x.measureText('ENVIRONMENT').width*100,H*.19);set(s);x.textAlign='center';const y=(tall?Math.max(118,H*.165):Math.max(104,H*.175))+s*.7;x.fillText(o.w,W/2,y);hero.b=y;hero.c=s*.7}
    else{const A=['WE ARE PROUD OF','WHAT YOU ACHIEVE'],B=['WE ARE PROUD OF','WHAT IS COMING'];set(100);const m=x.measureText(A[1]).width/100;
      const s=tall?Math.min((W-2*G)/m,H*.085):Math.min((W-2*G)*.66/m,H*.112);set(s);hero.s=s;const lh=s*1.06,y0=tall?Math.max(92,H*.115):H*.135;
      x.textAlign='left';if(!q)A.forEach((l,i)=>x.fillText(l,G,y0+s*.74+i*lh));
      const yb=tall?H*.635:H*.825;x.textAlign='right';x.lineWidth=Math.max(1.1,s*.017);if(q)B.forEach((l,i)=>x.strokeText(l,W-G,yb-(1-i)*lh));
      hero.y=(y0+s*.74+lh+yb-lh-s*.74)/2}
    o.tx.needsUpdate=true});
}

/* ---------- light for solid parts ---------- */
{const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 d=normalize(p);vec3 c=mix(vec3(.3,.26,.6),vec3(.95,.96,1.),smoothstep(-.7,.6,d.y));c+=vec3(2.4)*smoothstep(.8,.9,dot(d,normalize(vec3(-.5,.6,.7))));gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'})));
 const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(s,.02).texture;pm.dispose()}
const sun=new THREE.DirectionalLight(0xffffff,.9);sun.position.set(-2,3,5);scene.add(sun);sun.layers.enable(1);
/* ---------- cube ---------- */
const B=.82,RAD=.1,cube=new THREE.Group();scene.add(cube);
function roundBox(){const n=17,g=new THREE.BoxGeometry(2,2,2,n,n,n),p=g.attributes.position,I=B-RAD;
  const map=v=>{const k=Math.round((v+1)/2*n),s=k<=8?-1:1,j=k<=8?8-k:k-9;return[s,Math.tan(j/8*Math.PI/4)]};
  for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],c=[0,0,0],d=[0,0,0];
    q.forEach((v,a)=>{const[s,t]=map(v);c[a]=s*I;d[a]=s*t});const l=Math.hypot(...d);p.setXYZ(i,...c.map((v,a)=>v+d[a]/l*RAD))}
  return g}
const glass=new THREE.Mesh(roundBox(),new THREE.ShaderMaterial({uniforms:U,transparent:true,defines:{N:small?7:9,BB:B.toFixed(3),RR:RAD.toFixed(3)},
 vertexShader:'varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 q;uniform sampler2D bg,lt;uniform mat4 vp,mw;uniform vec3 lc,vn;uniform float dark,t,al;
 float sd(vec3 p){vec3 a=abs(p)-(BB-RR);return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-RR;}
 vec3 nr(vec3 p){vec3 a=max(abs(p)-(BB-RR),0.);return sign(p)*normalize(a+vec3(1e-5));}
 vec3 studio(vec3 d){
  vec3 c=mix(vec3(.60,.61,.72),vec3(1.),smoothstep(-.5,.7,d.y));
  c=mix(c,vec3(.07,.05,.22),smoothstep(.10,.0,abs(d.x*.8+d.y*.35-.42))*.85);
  c=mix(c,vec3(.10,.07,.30),smoothstep(.07,.0,abs(d.y*.9-d.x*.2+.52))*.8);
  c+=vec3(.9)*smoothstep(.75,.9,dot(d,normalize(vec3(-.6,.65,.45))));
  vec3 k=vec3(.05,.04,.19)+vec3(.20,.16,.75)*smoothstep(.1,.9,d.y)+vec3(.75,.85,1.5)*smoothstep(.80,.93,dot(d,normalize(vec3(-.6,.65,.45))))+vec3(.55,.2,1.)*smoothstep(.72,.95,dot(d,normalize(vec3(.9,-.2,.3))));
  return mix(c,k,dark);}
 vec3 look(vec3 p,vec3 d){vec3 w=(mw*vec4(p,1.)).xyz,e=normalize(mat3(mw)*d);vec3 s=studio(e);
  if(e.z>-.12)return s;vec3 x=w+e*((min(-1.5,w.z-1.6)-w.z)/e.z);vec4 c=vp*vec4(x,1.);vec2 u=c.xy/c.w*.5+.5;
  vec2 m=smoothstep(vec2(-.06),vec2(.02),u)*smoothstep(vec2(1.06),vec2(.98),u);
  return mix(s,texture2D(bg,clamp(u,.002,.998)).rgb,m.x*m.y*smoothstep(-.12,-.42,e.z));}
 vec3 spec(float x){return clamp(vec3(1.5-abs(4.*x-.6),1.5-abs(4.*x-2.),1.5-abs(4.*x-3.4)),0.,1.);}
 void main(){vec3 n=nr(q),v=normalize(q-lc);float f=pow(1.-max(dot(-v,n),0.),5.);f=.04+.96*f;
  vec3 sum=vec3(0.),wt=vec3(0.);float face=smoothstep(.965,.998,max(abs(n.x),max(abs(n.y),abs(n.z)))),jit=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  for(int i=0;i<N;i++){float x=(float(i)+.32+.36*jit)/float(N);float io=1.27+.085*x;vec3 d=refract(v,n,1./io),p=q-n*.004;vec3 o=d;float at=1.;
   for(int b=0;b<4;b++){float s=0.;for(int k=0;k<18;k++){float h=-sd(p+d*s);if(h<.0015&&k>1)break;s+=max(h,.004);}
    p+=d*s;vec3 m=nr(p);o=refract(d,-m,io);if(dot(o,o)>.01)break;d=reflect(d,-m);p-=m*.006;o=d;at*=.96;}
   vec3 w=spec(x);vec3 g=look(p,o)*at;g=mix(g,vec3(.965,.965,.985),face*(1.-dark)*.52);g=mix(g,vec3(.07,.05,.27),face*dark*.3);sum+=g*w;wt+=w;}
  vec3 c=sum/wt;vec4 sc=vp*mw*vec4(q,1.);vec2 su=sc.xy/sc.w*.5+.5;c=mix(c,texture2D(bg,su-(mat3(mw)*n).xy*.006).rgb,face*.66*smoothstep(.15,.6,((mw*vec4(q,1.)).y-mw[3].y)/length(mw[0].xyz)));c*=mix(vec3(.985,.985,1.),vec3(1.06,1.06,1.18),dark);
  vec3 r=studio(normalize(mat3(mw)*reflect(v,n)));{float e=.0011;vec4 k=texture2D(lt,su);vec3 ka=vec3(texture2D(lt,su-vec2(e,0.)).a,k.a,texture2D(lt,su+vec2(e,0.)).a);c=c*(1.-ka)+k.rgb;}c=mix(c,r,f*.8);
  vec3 a=abs(q)-(BB-RR);float edge=smoothstep(.0,RR*.6,min(max(a.x,a.y),max(min(a.x,a.y),a.z))*step(0.,max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z)))));
  float hl=pow(max(dot(normalize(mat3(mw)*reflect(v,n)),normalize(vec3(-.5,.7,.6))),0.),60.);c+=hl*mix(.75,.6,dark)+edge*.03;
  gl_FragColor=vec4(c,al);}`}));
glass.renderOrder=5;cube.add(glass);

/* ---------- letters inside: SER / VIZI / ONS ---------- */
const mats=[NAVY,PURPLE].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.32,metalness:.1,envMapIntensity:.55}));
const name=new THREE.Group();scene.add(name);const letters=[],C0=[NAVY,PURPLE,PURPLE,PURPLE].map(c=>new THREE.Color(c));R.setClearColor(0,0);
{const shape=ch=>{const p=new THREE.ShapePath();for(const c of SV_LETTERS[ch]){if(c[0]==='m')p.moveTo(c[1],c[2]);else if(c[0]==='l')p.lineTo(c[1],c[2]);else if(c[0]==='q')p.quadraticCurveTo(c[1],c[2],c[3],c[4]);else p.bezierCurveTo(...c.slice(1))}return p.toShapes()};
 const rows=['SER','VIZI','ONS'],wide=1.12,gap=.045,built=rows.map(r=>{const L=[...r].map(ch=>{const g=new THREE.ExtrudeGeometry(shape(ch),{depth:150,bevelEnabled:true,bevelSize:6,bevelThickness:10,bevelSegments:3,curveSegments:8});g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,-75);return{g,w:b.max.x-b.min.x,h:b.max.y-b.min.y}});const tw=L.reduce((a,l)=>a+l.w,0),s=(wide-gap*(L.length-1))/tw;return{L,s,h:Math.max(...L.map(l=>l.h))*s}});
 const tot=built.reduce((a,r)=>a+r.h,0)+2*gap,fit=Math.min(1,1.16/tot);let y=tot/2,i=0;
 for(const r of built){let x=-wide/2;for(const l of r.L){const m=new THREE.Mesh(l.g,mats[(i*2+(i>4?1:0))%3===1||i===9?1:0]);m.scale.setScalar(r.s*fit);const home=V((x+l.w*r.s/2)*fit,(y-r.h/2)*fit,0);x+=l.w*r.s+gap;
   const a=i*2.4;m.layers.set(1);name.add(m);letters.push({m,home,from:V(Math.cos(a)*3.4,Math.sin(a*1.3)*2.4,1.5+Math.sin(a)*1.2),loose:V(Math.sin(i*4.1)*.4,Math.cos(i*2.7)*.4,Math.sin(i*1.9+1)*.4),spin:V(Math.sin(i*3.3)*1.6,Math.cos(i*2.1)*1.9,Math.sin(i*5.2)*.9),i});i++}y-=r.h+gap}}

/* ---------- people and places ---------- */
const tag=n=>{const s=document.createElement('span');s.textContent=n;tags.appendChild(s);return s};
const ball=(r,c)=>new THREE.Mesh(new THREE.SphereGeometry(r,24,16),new THREE.MeshBasicMaterial({color:c,transparent:true}));
const net=new THREE.Group();scene.add(net);
const nodes=[['Patient',-.66,.10],['Clinicians',.66,.10],['Environment',-.78,-.20],['Ergonomics',.78,-.20],['Design',-.50,-.46],['Engineering',.56,-.46],['Innovation',.06,-.64]].map(([n,x,y],i)=>{
  const dot=ball(.042,NAVY),pulse=ball(.026,PURPLE),l=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x8d89b8,transparent:true}));l.renderOrder=-8;net.add(dot,pulse,l);const s=tag(n);s.className='who';return{x,y,s,dot,pulse,l,i}});

/* ---------- future scenarios: a cone of possible paths ---------- */
const fut=new THREE.Group();scene.add(fut);
const coneM=new THREE.LineBasicMaterial({color:0x8d86e8,transparent:true}),ringM=coneM.clone(),cone=new THREE.Group();fut.add(cone);
const paths=[['Scenario A',.62,0x8a5cff],['Scenario B',.02,0xffffff],['Scenario C',-.62,0xb79bff]].map(([n,k,c],i)=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:c})),end=ball(.07,c),halo=new THREE.Mesh(new THREE.RingGeometry(.13,.137,56),new THREE.MeshBasicMaterial({color:c,transparent:true})),pulse=ball(.052,0xffffff);fut.add(m,end,halo,pulse);return{k,m,end,halo,pulse,s:tag(n),i}});
const today=tag('Today'),futC=document.querySelector('#future .c');
let FP={},FS=.4;
function buildFuture(){
  const a=tall?V(0,-vh*.05,0):V(-vw*.215,.02,0),b=tall?V(0,vh*(W>600?.175:.225),-.4):V(vw*.335,-.17,-.4),ax=b.clone().sub(a),n=tall?V(1,0,0):V(0,1,0),R1=tall?vw*.40:vh*.285;FP={a};
  cone.children.slice().forEach(c=>{c.geometry.dispose();cone.remove(c)});
  const sq=.26,at=(t,ph)=>{const r=mix(.3*(tall?.6:1),R1,Math.pow(t,.8)),p=a.clone().addScaledVector(ax,t);p.addScaledVector(n,Math.cos(ph)*r);tall?p.y+=Math.sin(ph)*r*sq:p.x+=Math.sin(ph)*r*sq;p.z+=Math.sin(ph)*r*.5;return p};
  for(let i=1;i<=6;i++){const q=[];for(let j=0;j<=80;j++)q.push(at(i/6,j/80*6.2832));cone.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(q),ringM))}
  for(const ph of[0,Math.PI]){const q=[];for(let j=0;j<=30;j++)q.push(at(j/30,ph));cone.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(q),coneM))}
  for(const p of paths){const e=b.clone().addScaledVector(n,p.k*R1*(tall?-1.05:1)),q=new THREE.CatmullRomCurve3([a.clone().addScaledVector(ax.clone().normalize(),FS),a.clone().addScaledVector(ax,.32).addScaledVector(n,p.k*R1*.1*(tall?-1:1)),a.clone().addScaledVector(ax,.68).addScaledVector(n,p.k*R1*.62*(tall?-1:1)),e]);
    p.curve=q;p.m.geometry.dispose();p.m.geometry=new THREE.TubeGeometry(q,90,tall?.009:.013,8);p.n=p.m.geometry.index.count;p.end.position.copy(e);p.halo.position.copy(e)}
}

/* ---------- layout ---------- */
let rt,lrt,K,quality=1;
function layout(){
  W=innerWidth;H=tallScreen();tall=sideways.matches;G=Math.max(W*.04,20);const dpr=Math.min(devicePixelRatio||1,small?1.75:1.6)*quality;
  R.setPixelRatio(dpr);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();cam.updateMatrixWorld();U.vp.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  if(rt)rt.dispose();rt=new THREE.WebGLRenderTarget(Math.round(W*dpr),Math.round(H*dpr));U.bg.value=rt.texture;if(lrt)lrt.dispose();lrt=new THREE.WebGLMultisampleRenderTarget(Math.round(W*dpr),Math.round(H*dpr));U.lt.value=lrt.texture;U.asp.value=W/H;
  vh=2*Math.tan(cam.fov*Math.PI/360)*CZ;vw=vh*W/H;const z=(CZ-WZ)/CZ;
  for(const o of words)o.m.scale.set(vw*z,vh*z,1);paint();
  const px=vh/H,cy=(H/2-hero.y)*px,S=tall?Math.min(vw*.5,vh*.235)/1.75:Math.min(vh*.44,vw*.34)/1.75,top=(H/2-(hero.b-hero.c*.56))*px,fitY=(k,rx)=>top-S*k*(.82+(tall?.27:.30));const up=tall?fitY(.95):fitY(.86);
  FS=S*(tall?.55:.56)*.86;buildFuture();
  K={x:[0,0,0,0,FP.a.x],y:[cy,up,up,fitY(tall?.56:.62)+(tall?0:.0),FP.a.y],s:[S*(tall?1:.8),S*(tall?.95:.86),S*(tall?.95:.86),S*(tall?.56:.62),S*(tall?.5:.56)],rx:[.2,.24,.16,.24,.2],ry:[-.42,-.42+Math.PI/2,-.42+Math.PI,-.42+Math.PI*1.5,-.42+Math.PI*2],rz:[-.1,.06,-.04,.05,0]};
  if(tall)K.s[4]=S*.55;
  for(const n of nodes){const q=V((tall?Math.sign(n.x)*[.60,.60,.72,.72,.60,.62,.08][n.i]:n.x*.86)*vw*.5,K.y[3]+n.y*vh*.5*(tall?.62:1),0),c=V(0,K.y[3],0);n.dot.position.copy(q);n.c=c;n.q=q;n.l.geometry.setFromPoints([c,q]);n.z=tall?.72:1}
  onScroll();
}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(innerWidth!==W||Math.abs(tallScreen()-H)>2)layout();else onScroll()},120)});
/* slower devices get fewer pixels, so the movement stays smooth */
let slow=0,seen=0;const watch=d=>{if(quality<.5||d>.4)return;seen++;slow+=d;if(seen===50){if(slow/seen>.030){quality*=.78;layout()}seen=slow=0}};

/* ---------- motion ---------- */
let Ts=0,mx=0,my=0,tx=0,ty=0,p=0,intro=calm?1:0,t0=0,last=0,drag=null,dx=0,dy=0,vx=0,vy=0;
addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=e.clientY/H*2-1;if(drag){vx=(e.clientX-drag[0])*.008;vy=(e.clientY-drag[1])*.008;dx+=vx;dy=cl(dy+vy,-1.2,1.2);drag=[e.clientX,e.clientY]}},{passive:true});
cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cv.classList.add('drag')});
for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>{drag=null;cv.classList.remove('drag')});
const place=(s,v,a,off)=>{s.style.opacity=a;if(a>0){const q=v.clone().project(cam),hw=s.offsetWidth/2+8;s.style.transform=`translate(${cl((q.x+1)*W/2,hw,W-hw)}px,${(1-q.y)*H/2+off}px) translateX(-50%)`}};
const inv=new THREE.Matrix4(),tv=V(0,0,0);
function frame(ms){
  requestAnimationFrame(frame);if(past||document.hidden)return;
  if(!t0)t0=last=ms;const gap=(ms-last)/1000,dt=Math.min(.05,gap);last=ms;watch(gap);const t=calm?0:(ms-t0)/1000;U.t.value=t;
  Ts+=(T-Ts)*(calm?1:1-Math.exp(-dt*8));if(Math.abs(T-Ts)<.0004)Ts=T;const fl=Math.min(4,Math.floor(raw)),goal=Math.min(4,fl+sm(.3,.95,raw-fl));if(Ts<.999)p=Ts>.5?1:0;else p+=(goal-p)*(calm?1:1-Math.exp(-dt*7));
  const go=sm(.02,.36,Ts),come=Ts>.5?sm(.74,1,Ts):1;
  mx+=(tx-mx)*.05;my+=(ty-my)*.05;if(intro<1)intro=Math.min(1,intro+dt/2.6);
  if(!drag){dx+=vx;vx*=.94;vy*=.9;const k=Math.round(dx/(Math.PI*2))*Math.PI*2;dx+=(k-dx)*(1-Math.exp(-dt*1.4));dy*=Math.exp(-dt*1.4)}
  const i=Math.min(3,Math.floor(p)),f=p-i,k=a=>mix(a[i],a[i+1],f),ease=1-Math.pow(1-intro,3);
  U.dark.value=sm(3.2,3.85,p);
  cube.position.set(k(K.x),k(K.y)+(calm?0:Math.sin(t*.8)*.025),0);cube.scale.setScalar(k(K.s)*mix(.86,1,ease));if(Ts<=.5){cube.position.x*=1-go;cube.position.y*=1-go;cube.position.z=Math.pow(go,2.5)*(CZ+3)}else if(Ts<1){cube.position.y*=come;cube.position.z=mix(-20,0,come)}U.al.value=Ts<=.5?1-sm(.27,.32,Ts):sm(.74,.82,Ts);const lv=Ts<=.5?Ts<.4:Ts>.76;name.visible=lv;
  cube.rotation.set(k(K.rx)+my*.14+dy,k(K.ry)+mx*.22+(calm?0:Math.sin(t*.4)*.07)+dx-(1-ease)*1.4+(Ts<=.5?go*1.2:(come-1)*2.4),k(K.rz));
  name.position.copy(cube.position);name.scale.copy(cube.scale);name.rotation.set(cube.rotation.x*.35+dy*.1,Math.sin(dx)*.5-.12+mx*.3+(calm?0:Math.sin(t*.4)*.12),cube.rotation.z*.5);name.updateMatrixWorld(true);
  cube.updateMatrixWorld(true);U.mw.value.copy(cube.matrixWorld);U.lc.value.copy(cam.position).applyMatrix4(inv.copy(cube.matrixWorld).invert());U.vn.value.copy(U.lc.value).normalize();
  const tumble=Math.sin(Math.PI*f)*.85;
  for(const l of letters){const a=1-sm(l.i*.045,.55+l.i*.045,intro)+(Ts<=.5?sm(.08,.36,Ts)*.55:0);l.m.position.copy(l.home).lerp(l.loose,tumble*.75).addScaledVector(l.from,a);l.m.position.z+=(l.i%2?.05:-.05)+(calm?0:Math.sin(t*.7+l.i*1.3)*.025);const r=tumble+a*2;l.m.rotation.set(l.spin.x*r,l.spin.y*r,l.spin.z*r)}
  for(let q=1;q<5;q++){const o=words[q];o.m.position.x=(q-p)*o.m.scale.x*1.04;o.m.visible=Ts>.8&&Math.abs(q-p)<1;o.m.material.uniforms.al.value=q===1?sm(.84,.99,Ts):1}
  {const e=sm(.015,.27,Ts);for(const[q,d]of[[0,-1],[5,1]]){const o=words[q];o.m.position.x=d*e*o.m.scale.x*1.05;o.m.visible=Ts<.3}}
  const nv=sm(2.35,3,p)*(1-sm(3.02,3.4,p));net.visible=nv>.01;
  for(const n of nodes){const a=sm(n.i*.06,n.i*.06+.55,nv);n.dot.scale.setScalar(a*n.z+.001);n.l.material.opacity=a*.8;n.l.geometry.setFromPoints([n.c,tv.lerpVectors(n.c,n.q,a)]);const u=(t*.16+n.i*.31)%1;n.pulse.visible=a>.98&&!calm;if(n.pulse.visible){n.pulse.position.lerpVectors(n.c,n.q,n.i%2?u:1-u);n.pulse.scale.setScalar(Math.min(1,Math.min(u,1-u)*10)*n.z+.001)}place(n.s,n.dot.position,a*left,tall?9:13)}
  const fv=sm(3.4,4,p);fut.visible=fv>.01;coneM.opacity=fv*.42;ringM.opacity=fv*.15;cone.children.forEach((c,q)=>c.visible=fv>q*.1);
  for(const q of paths){const a=sm(q.i*.1,.75+q.i*.1,fv);q.m.geometry.setDrawRange(0,Math.floor(q.n*a/48)*48);const e=sm(.85,1,a);q.end.scale.setScalar(e*(tall?.7:1)+.001);const run=(t*.2+q.i*.3)%1,ride=sm(0,.74,run),hit=sm(.72,.76,run)*(1-sm(.78,1,run));q.halo.scale.setScalar(e*(tall?.7:1)*(1+.32*hit)+.001);q.end.scale.multiplyScalar(1+.3*hit);q.pulse.visible=e>.95&&!calm;if(q.pulse.visible)q.pulse.position.copy(q.curve.getPoint(ride));q.pulse.scale.setScalar((tall?.7:1)*sm(0,.1,run)*(1-sm(.72,.78,run))+.001);place(q.s,q.end.position,e*left,tall?-42:30)}
  {const v=V(cube.position.x,cube.position.y-cube.scale.x*1.16,0),y=(1-v.clone().project(cam).y)*H/2;place(today,v,y+34<futC.getBoundingClientRect().top?sm(.7,1,fv)*left:0,0)}
  mats[0].color.copy(C0[0]).lerp(C0[2],U.dark.value);mats[1].color.copy(C0[1]).lerp(C0[3],U.dark.value);
  glass.visible=false;cam.layers.set(0);R.setRenderTarget(rt);R.clear();R.render(scene,cam);
  cam.layers.set(1);R.setRenderTarget(lrt);R.clear();R.render(scene,cam);cam.layers.enable(0);
  glass.visible=U.al.value>.004;R.setRenderTarget(null);R.clear();R.render(scene,cam);
}
layout();
const ff=document.fonts;if(ff&&ff.load)ff.load('800 100px "Archivo Wide"').then(layout,()=>{});
requestAnimationFrame(frame);
})();
