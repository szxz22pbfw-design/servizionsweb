/* Project windows: blurred scenes behind ribbed glass, drawn in the Servizions colours. */
(function(){
'use strict';
const wins=[...document.querySelectorAll('canvas.win')];if(!wins.length)return;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,src=document.createElement('canvas'),gl=src.getContext('webgl',{antialias:false,preserveDrawingBuffer:true});
if(!gl)return;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform vec2 res,m;uniform float t,k,o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float box(vec2 p,vec2 c,vec2 s,float r){vec2 q=abs(p-c)-s+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
const vec3 NAVY=vec3(.078,.051,.31),PUR=vec3(.353,.169,.84),LIL=vec3(.80,.79,.975),PALE=vec3(.945,.945,.985);
vec3 put(vec3 c,vec3 k,float a,float b,vec2 p,vec2 o,vec2 z,float r){return mix(c,k,a*smoothstep(b,-b,box(p,o,z,r)));}
vec3 room(vec2 p,float b){
 vec3 c=mix(mix(PUR,LIL,.35),LIL,smoothstep(-.7,.6,p.y)),W=vec3(.985,.985,1.);
 c=put(c,NAVY,.45,.11,p,vec2(.02,-.05),vec2(.40,.50),.05);
 c=put(c,W,1.,b,p,vec2(0.,0.),vec2(.41,.52),.045);
 c=put(c,NAVY,1.,b,p,vec2(-.315,0.),vec2(.095,.52),.045);
 for(int i=0;i<5;i++){float f=float(i);c=put(c,i==1?mix(PUR,LIL,.35):LIL,i==1?1.:.55,b,p,vec2(-.315,.31-f*.10),vec2(.055,i==1?.026:.013),.012);}
 c=put(c,LIL,.95,b,p,vec2(-.315,.44),vec2(.03,.03),.03);
 c=put(c,NAVY,.95,b,p,vec2(-.04,.43),vec2(.13,.022),.015);
 c=put(c,PUR,1.,b,p,vec2(.30,.43),vec2(.07,.032),.03);
 c=put(c,PUR,1.,b,p,vec2(-.06,.27),vec2(.115,.085),.025);
 c=put(c,LIL,1.,b,p,vec2(.245,.27),vec2(.125,.085),.025);
 c=put(c,NAVY,.85,b,p,vec2(.215,.285),vec2(.07,.018),.01);
 c=put(c,vec3(.925,.92,.985),1.,b,p,vec2(.095,-.01),vec2(.275,.145),.025);
 for(int i=0;i<6;i++){float f=float(i),hh=.045+.05*(.5+.5*sin(f*1.9+t*.45));c=put(c,mod(f,2.)<.5?NAVY:PUR,1.,b,p,vec2(-.115+f*.084,-.125+hh),vec2(.022,hh),.012);}
 for(int i=0;i<4;i++){float f=float(i),y=-.225-f*.072,l=.10+.04*sin(f*2.4);c=put(c,NAVY,.75,b,p,vec2(-.165+l,y),vec2(l,.013),.01);c=put(c,i==1?PUR:LIL,1.,b,p,vec2(.325,y),vec2(.04,.018),.016);}
 return c;}
vec3 lobes(vec2 p){vec2 q=p*vec2(1.,.82);float y=.03*sin(t*.3);vec3 c=mix(LIL,PALE,smoothstep(-.8,.8,p.y));
 float a=exp(-dot(q-vec2(.03,.36+y),q-vec2(.03,.36+y))*6.5),b=exp(-dot(q-vec2(-.03,-.36-y),q-vec2(-.03,-.36-y))*6.5);
 float g=1.-exp(-q.y*q.y*95.);c=mix(c,PUR,clamp((a+b)*1.25,0.,1.)*g);c=mix(c,NAVY,smoothstep(.42,.98,max(a,b))*g);return c;}
vec3 orb(vec2 p){vec2 c0=vec2(.10+.03*sin(t*.25),-.04+.03*cos(t*.3));float d=length(p-c0);vec3 c=mix(mix(PUR,LIL,.35),PALE,smoothstep(-.7,.6,p.y));
 c=mix(c,NAVY,smoothstep(.56,.16,d));c=mix(c,PUR,.75*smoothstep(.2,.5,d)*smoothstep(.66,.42,d));float a=dot(normalize(p-c0),vec2(-.6,.8));c=mix(c,vec3(1.),.95*exp(-pow((d-.40)*9.,2.))*smoothstep(.35,1.,a));return c;}
void main(){vec2 u=gl_FragCoord.xy/res,p=(u-.5)*vec2(res.x/res.y,1.)*1.28;
 float N=floor(res.x/res.y*13.+.5);float x=u.x*N,f=fract(x)-.5,id=floor(x);
 float w=k<.5?mix(.085,.03,o):mix(.20,.07,o);vec2 q=p;q.x+=(f*w+f*f*f*w*1.4)*1.05+(h(vec2(id,k))-.5)*.02;q+=m*.03;
 q+=(vec2(n(gl_FragCoord.xy*.16),n(gl_FragCoord.xy*.16+40.))-.5)*(k<.5?.0035:.016);
 float b=mix(.095,.04,o);vec3 c=k<.5?room(q*.80+vec2(.055,-.055),mix(.030,.013,o)):k<1.5?lobes(q):orb(q);
 float e=.5-abs(f);c*=1.-.10*smoothstep(.16,0.,e)*step(0.,f);c+=.12*smoothstep(.12,0.,e)*step(f,0.);
 c+=(h(gl_FragCoord.xy)-.5)*.02;gl_FragColor=vec4(c,1.);}`));
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');const l=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
const u={};for(const n of['res','m','t','k','o'])u[n]=gl.getUniformLocation(pr,n);
let run=false,t=4,last=0,mx=0,my=0,tx=0,ty=0;const S=wins.map((c,i)=>({c,x:c.getContext('2d'),i,o:0,to:0,on:false}));
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2},{passive:true});
function frame(ms){const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;if(!calm){t+=dt;mx+=(tx-mx)*.05;my+=(ty-my)*.05}let any=false;
  for(const s of S){if(!s.on)continue;any=true;const d=Math.min(devicePixelRatio||1,1.5),w=Math.round(s.c.clientWidth*d),h=Math.round(s.c.clientHeight*d);if(!w||!h)continue;if(s.c.width!==w||s.c.height!==h){s.c.width=w;s.c.height=h}if(src.width!==w||src.height!==h){src.width=w;src.height=h}gl.viewport(0,0,w,h);s.o+=(s.to-s.o)*(calm?1:.06);
    gl.uniform2f(u.res,w,h);gl.uniform2f(u.m,mx,my);gl.uniform1f(u.t,t);gl.uniform1f(u.k,s.i);gl.uniform1f(u.o,s.o);gl.drawArrays(gl.TRIANGLES,0,3);s.x.drawImage(src,0,0)}
  if(any&&!calm)requestAnimationFrame(frame);else run=false}
const kick=()=>{if(!run){run=true;last=0;requestAnimationFrame(frame)}};
const io=new IntersectionObserver(es=>{for(const e of es)S.find(s=>s.c===e.target).on=e.isIntersecting;kick()});
for(const s of S){io.observe(s.c);const b=s.c.closest('.fen');b.addEventListener('pointerenter',()=>{s.to=1;kick()});b.addEventListener('pointerleave',()=>{s.to=0;kick()})}
addEventListener('resize',kick);
})();
