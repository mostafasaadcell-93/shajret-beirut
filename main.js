import * as T from './three.js';
import {U, rand, canvas} from './util.js';
import {buildTree, H} from './tree.js';
import {buildSquare, buildSky} from './square.js';

const $=s=>document.querySelector(s),body=document.body;
const phone=Math.min(innerWidth,innerHeight)<700,q={hi:!phone&&(navigator.hardwareConcurrency||4)>4};
const REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t,cl=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,powerPreference:'high-performance'})}catch(e){body.classList.add('nogl','ready')}
if(renderer)start();

async function start(){
  const tick=()=>new Promise(r=>setTimeout(r,16)),prog=(p,s=.3)=>{const b=$('#bar').style;b.transitionDuration=s+'s';b.transform=`scaleX(${p})`};
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  let dpr=Math.min(devicePixelRatio||1,phone?2:1.75);
  const scene=new T.Scene();scene.fog=new T.FogExp2(0x0d0b10,.0052);
  const cam=new T.PerspectiveCamera(36,1,.3,900);
  prog(.12);await tick();

  // image-based light: night sky + the glow of the tree
  {const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,24,12),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=mix(vec3(.13,.085,.05),vec3(.022,.034,.075),smoothstep(-.1,.6,v.y));c+=vec3(1.4,.8,.3)*exp(-pow((v.y-.05)*7.,2.))*.12;gl_FragColor=vec4(c,1.);}'})));const p=new T.PMREMGenerator(renderer);scene.environment=p.fromScene(e,.035).texture;scene.environmentIntensity=.9;p.dispose()}
  scene.add(new T.HemisphereLight(0x33456e,0x1a120a,.42));const moon=new T.DirectionalLight(0x8fa9e0,.34);moon.position.set(-40,70,50);scene.add(moon);
  const warm=[];for(const[x,y,z,i]of[[10.5,3,11,42],[-11,3.5,10,42],[0,12,12.5,34],[1,3,-13,42],[0,H+1.5,0,30]]){const l=new T.PointLight(0xffb050,0,64,1.55);l.position.set(x,y,z);l.userData.i=i;warm.push(l);scene.add(l)}
  scene.add(buildSky());prog(.3);await tick();
  const square=buildSquare(q);scene.add(square);prog(.62);await tick();
  const tree=buildTree(q);scene.add(tree);prog(.9);await tick();

  // wet stone paving with a real mirrored render of the scene
  const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const mcam=new T.PerspectiveCamera(),mTex=new T.Matrix4();
  const R0=rand(31),cells=[];for(let j=0;j<8;j++)for(let i=0;i<4;i++)cells.push([i*128+(j%2)*64,j*64,R0()]);
  const pave=canvas(512,512,(x,w,h)=>{x.fillStyle='#4b4641';x.fillRect(0,0,w,h);for(const[a,b,v]of cells)for(const o of[0,-512]){const g=92+v*42|0;x.fillStyle=`rgb(${g+6},${g},${g-8})`;x.fillRect(a+o+2,b+2,124,60)}for(let i=0;i<9000;i++){x.fillStyle=`rgba(${R0()<.55?'0,0,0':'255,244,225'},${R0()*.13})`;x.fillRect(R0()*w,R0()*h,1+R0()*3,1+R0()*3)}});pave.colorSpace=T.SRGBColorSpace;
  const bump=canvas(512,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(const[a,b,v]of cells)for(const o of[0,-512]){const g=170+v*60|0;x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(a+o+3,b+3,122,58)}for(let i=0;i<4000;i++){x.fillStyle=`rgba(0,0,0,${R0()*.16})`;x.fillRect(R0()*w,R0()*h,2+R0()*5,2+R0()*4)}});
  for(const t of[pave,bump]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(110,110)}
  const gm=new T.MeshStandardMaterial({map:pave,bumpMap:bump,bumpScale:1.4,roughness:.62,metalness:0,color:0x8d857c,envMapIntensity:.4});
  gm.onBeforeCompile=s=>{Object.assign(s.uniforms,{tR:{value:rt.texture},mR:{value:mTex},uLit:U.uLit});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 mR;varying vec4 vR;varying vec3 vP;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 gw=modelMatrix*vec4(transformed,1.);vP=gw.xyz;vR=mR*gw;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      uniform sampler2D tR;uniform float uLit;varying vec4 vR;varying vec3 vP;float g1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float g2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(g1(i),g1(i+vec2(1,0)),f.x),mix(g1(i+vec2(0,1)),g1(i+vec2(1,1)),f.x),f.y);}`)
     .replace('#include <emissivemap_fragment>',`{float d=length(vP.xz);float pud=smoothstep(.40,.72,g2(vP.xz*.16)*.62+g2(vP.xz*.55)*.38);vec2 uv=vR.xy/vR.w;vec3 vd=normalize(cameraPosition-vP);float fr=.05+.95*pow(1.-max(0.,vd.y),4.);
      float tile=texture2D(bumpMap,vBumpMapUv).r;vec2 jit=(vec2(g2(vP.xz*9.),g2(vP.xz*9.+7.))-.5)*mix(.020,.004,pud)+(tile-.7)*.006;float lod=mix(3.6,.9,pud);vec3 rf=vec3(0.);for(int i=0;i<5;i++){float t=float(i)-2.;rf+=textureLod(tR,uv+jit+vec2(t*.0012,t*mix(.0105,.0022,pud)),lod).rgb;}rf/=5.;
      totalEmissiveRadiance+=min(rf,vec3(6.))*fr*mix(.40,1.05,pud)*mix(.35,1.,smoothstep(.3,.8,tile));
      float ao=smoothstep(4.8,8.6,d);diffuseColor.rgb*=mix(.25,1.,ao)*mix(1.,.55,pud);float on=smoothstep(-.5,5.,uLit);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.60,.23)*on*1.5*exp(-max(0.,d-6.5)*.115)*ao;}`)};
  const ground=new T.Mesh(new T.CircleGeometry(230,72).rotateX(-Math.PI/2),gm);{const u=ground.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1,u.getY(i)*1)}scene.add(ground);

  // soft air: drifting specks of light around the tree
  {const r=rand(8),n=phone?160:260,p=[],s=[];for(let i=0;i<n;i++){const a=r()*6.283,d=8+r()*24;p.push(Math.sin(a)*d,r()*26,Math.cos(a)*d);s.push(r())}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('s',new T.Float32BufferAttribute(s,1));
   const m=new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute float s;uniform float uT,uPx,uLit;varying float a;void main(){vec3 p=position;p.y=mod(p.y+uT*(.12+s*.25),26.);p.x+=sin(uT*.3+s*40.)*.9;p.z+=cos(uT*.23+s*60.)*.9;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(uPx*(.05+s*.06)/-v.z,1.5,16.);a=(.25+.75*pow(.5+.5*sin(uT*(.5+s)+s*90.),3.))*smoothstep(0.,14.,uLit)*smoothstep(26.,20.,p.y)*smoothstep(3.,8.,-v.z);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.72,.34)*exp(-d*d*4.)*a*.55,1.);}'}));m.frustumCulled=false;scene.add(m)}

  // film pipeline
  const hdr=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});const comp=new T.EffectComposer(renderer,hdr);comp.addPass(new T.RenderPass(scene,cam));
  const bloom=new T.UnrealBloomPass(new T.Vector2(4,4),.3,.5,1.0);comp.addPass(bloom);comp.addPass(new T.OutputPass());
  comp.addPass(new T.ShaderPass({uniforms:{tDiffuse:{value:null},uT:U.uT},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float uT;varying vec2 v;void main(){vec2 c=v-.5;float r=dot(c,c);vec2 o=c*r*.0065;vec3 x=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);x*=1.-.62*smoothstep(.12,.62,r);float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;x+=g*.018;gl_FragColor=vec4(x,1.);}`}));

  const ctl=new T.OrbitControls(cam,$('#gl'));Object.assign(ctl,{enableDamping:true,dampingFactor:.055,enablePan:false,rotateSpeed:.55,zoomSpeed:.7,minPolarAngle:.62,maxPolarAngle:1.605,autoRotateSpeed:.32});ctl.enabled=false;
  let W,Hh,port;const home={p:new T.Vector3(),t:new T.Vector3()};
  function size(){W=innerWidth;Hh=innerHeight;port=W/Hh<.9;const a=W/Hh;cam.aspect=a;const d=port?38:37.4;let oy=Hh*.022;
    if(port){const free=Math.max(Hh*.42,$('.hero').getBoundingClientRect().top),k=Math.max(30*Hh/free/76,21/(a*76));cam.fov=2*Math.atan(k)*180/Math.PI;oy=Hh/2*(1+.31/k)-free-4}else cam.fov=45;
    home.t.set(0,port?10.6:11.1,0);home.p.set(-Math.sin(.11)*d,port?2.6:2.1,Math.cos(.11)*d);ctl.minDistance=port?13:11;ctl.maxDistance=38;
    cam.setViewOffset(W,Hh,port?0:-W*.115,oy,W,Hh);renderer.setPixelRatio(dpr);renderer.setSize(W,Hh,false);comp.setPixelRatio(dpr);comp.setSize(W,Hh);bloom.setSize(W*dpr/2,Hh*dpr/2);const k=phone?.5:.6;rt.setSize(Math.round(W*dpr*k),Math.round(Hh*dpr*k));U.uPx.value=Hh*dpr/(2*Math.tan(cam.fov*Math.PI/360));cam.updateProjectionMatrix()}
  await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,700))]);size();addEventListener('resize',()=>{size();if(!intro&&!touched){cam.position.copy(home.p);ctl.target.copy(home.t)}});

  const v1=new T.Vector3(),v2=new T.Vector3(),up=new T.Vector3();
  function mirror(){cam.updateMatrixWorld();mcam.position.copy(cam.position);mcam.position.y*=-1;v1.set(0,0,-1).applyQuaternion(cam.quaternion);v1.y*=-1;up.set(0,1,0).applyQuaternion(cam.quaternion);up.y*=-1;mcam.up.copy(up);mcam.lookAt(v2.copy(mcam.position).add(v1));mcam.projectionMatrix.copy(cam.projectionMatrix);mcam.updateMatrixWorld();mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert();
    mTex.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
    ground.visible=false;const tm=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;mcam.projectionMatrixInverse.copy(mcam.projectionMatrix).invert();renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,mcam);renderer.setRenderTarget(null);renderer.toneMapping=tm;ground.visible=true}

  /* ---- the intro: a dark square, then the switch ---- */
  const D=10.6,ON=2.7;let intro=true,t0=0,touched=false,now=0,last=0,idle=0;
  const path=new T.CatmullRomCurve3([[-7.4,1.25,14.2],[-6.2,1.7,13.4],[-1.5,5.5,14.6],[8.5,13.5,16.6],[10.5,21.6,15.5],[3.5,18.5,29]].map(p=>new T.Vector3(...p)),false,'centripetal'),look=new T.CatmullRomCurve3([[-1.2,4.6,0],[-.8,5.2,0],[0,8,0],[0,15.5,0],[0,21,0],[0,14,0]].map(p=>new T.Vector3(...p)),false,'centripetal');
  function state(t){ // t = seconds since the intro began
    const lit=t<ON?-1:lerp(-.2,H+4,Math.pow(ss(ON,ON+4.5,t),.92));U.uLit.value=lit;const f=cl(lit/H);const flick=t<ON+.5&&t>ON?.5+.5*Math.sin(t*70):1;for(const l of warm)l.intensity=l.userData.i*cl((lit-l.position.y+4)/6)*flick;
    const s=ss(ON+3.75,ON+4.15,t),burst=Math.exp(-Math.max(0,t-ON-4.0)*1.5)*s;tree.userData.star(s+burst*1.6);U.uPulse.value=burst*.9;bloom.strength=.24+burst*.45;
    renderer.toneMappingExposure=1.12*lerp(.75,1,f);
    if(intro){const e=ss(0,1,cl((t-.2)/(D-.2))),k=ss(ON+4.3,D,t);path.getPoint(cl(e*1.0),v1);look.getPoint(cl(e),v2);if(REDUCE){cam.position.copy(home.p);ctl.target.copy(home.t)}else{cam.position.lerpVectors(v1,home.p,k);ctl.target.lerpVectors(v2,home.t,k)}cam.lookAt(ctl.target);
      run||body.classList.remove('free');body.classList.toggle('cap',t>.5&&t<ON-.15);body.classList.toggle('titled',t>D-2.1);if(t>=D)endIntro()}}
  function endIntro(){if(!intro)return;intro=false;body.classList.add('titled','free');body.classList.remove('cap');cam.position.copy(home.p);ctl.target.copy(home.t);ctl.enabled=true;ctl.update();ctl.autoRotate=!REDUCE}
  const play=()=>{fly=null;intro=true;touched=false;ctl.enabled=false;ctl.autoRotate=false;t0=now;body.classList.remove('titled','free','roam')};
  const VIEWS={square:()=>[home.p,home.t],base:()=>[v1.set(port?-7:-9,2,port?21:17).clone(),new T.Vector3(0,port?4.6:4.4,0)],star:()=>[v1.set(port?4.5:7,H-1.5,port?17:13.5).clone(),new T.Vector3(0,H-3.2,0)],mosque:()=>[v1.set(-27,3.4,26).clone(),new T.Vector3(3,port?10:11.5,-4)]};let fly=null;
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{if(intro)return;const[p,t]=VIEWS[b.dataset.view]();fly={a:cam.position.clone(),b:p.clone(),c:ctl.target.clone(),d:t.clone(),t:now};touched=b.dataset.view!=='square';body.classList.toggle('roam',touched);document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x===b))}));
  $('#again').addEventListener('click',play);$('#skip').addEventListener('click',()=>{t0=now-D});
  ctl.addEventListener('start',()=>{fly=null;touched=true;idle=now;ctl.autoRotate=false;body.classList.add('moved','roam')});ctl.addEventListener('end',()=>idle=now);

  function frame(ms,manual){now=ms/1000;const dt=Math.min(.05,now-last);last=now;U.uT.value=now;state(now-t0);
    if(!intro){if(fly){const k=cl((now-fly.t)/2.2),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;const r0=v1.copy(fly.a).sub(fly.c),r1=v2.copy(fly.b).sub(fly.d);const s0=new T.Spherical().setFromVector3(r0),s1=new T.Spherical().setFromVector3(r1);let dth=s1.theta-s0.theta;dth=Math.atan2(Math.sin(dth),Math.cos(dth));ctl.target.lerpVectors(fly.c,fly.d,e);cam.position.setFromSphericalCoords(lerp(s0.radius,s1.radius,e),lerp(s0.phi,s1.phi,e),s0.theta+dth*e).add(ctl.target);cam.lookAt(ctl.target);if(k>=1){fly=null;ctl.update()}}
      else{if(!REDUCE&&!ctl.autoRotate&&now-idle>7)ctl.autoRotate=true;ctl.update(dt)}if(cam.position.y<.7)cam.position.y=.7}
    if(manual||!(frameN++%(slow?2:1)))mirror();comp.render()}
  let frameN=0,slow=false,cnt=0,acc=0,run=true;
  /* get every shader, texture and mesh onto the graphics chip while the loader still shows,
     so the intro never starts on a phone that is not ready to draw it */
  prog(.97,6);await tick();
  renderer.debug.checkShaderErrors=false;
  renderer.setRenderTarget(comp.renderTarget1);
  try{await Promise.race([renderer.compileAsync(scene,cam),new Promise(r=>setTimeout(r,15000))])}catch(e){}
  renderer.setRenderTarget(null);
  {const culled=[];scene.traverse(o=>{if(o.frustumCulled){culled.push(o);o.frustumCulled=false}});
   frame(0,true);culled.forEach(o=>o.frustumCulled=true);
   const gl=renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
  prog(1,.25);await tick();
  window.__tree={seek(t){run=false;t0=0;intro=true;now=0;frame(Math.min(t,D-.001)*1000,true);if(t>=D){intro=true;endIntro();ctl.autoRotate=false;frame(t*1000,true)}},free(a){run=false;if(a.p){intro=false;cam.position.set(...a.p);ctl.target.set(...a.t);cam.lookAt(ctl.target)}now=20;t0=0;U.uT.value=20;state(20);mirror();comp.render()},info:()=>renderer.info.render};
  /* The page has its own clock: it only moves with frames that were really drawn, at most 0.25 s each.
     A stall, a slow phone or a hidden tab pauses the intro instead of skipping it. */
  let prev=0,clock=0,calm=0,waited=0,started=false;const loop=ms=>{if(!run)return;requestAnimationFrame(loop);
    const gap=prev?ms-prev:0;prev=ms;if(document.hidden)return;
    if(!started){waited+=Math.min(gap,500);calm=gap>0&&gap<120?calm+1:0;frame(0);if(calm>=4||waited>1500){started=true;body.classList.add('ready');cnt=acc=0}return}
    clock+=Math.min(gap,250);
    acc+=Math.min(gap,400);if(++cnt===(acc>1500?20:50)||(cnt>20&&acc>1500)){const a=acc/cnt;if(a>27){if(a>60)slow=true;if(dpr>.8){dpr=Math.max(.8,dpr*(a>60?.65:.82));size()}else slow=true}cnt=acc=0}frame(clock)};
  if(window.__hold)body.classList.add('ready');
  if(!window.__hold)requestAnimationFrame(loop);
}
