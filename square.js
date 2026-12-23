// Martyrs' Square at night: Al-Amin mosque, St George's cathedral and its bell tower, the hotel, flag, masts, market huts, palms.
import * as T from './three.js';
import {U, rand, canvas, boxUV, sweep, litPatch} from './util.js';

const clean=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g};
const merge=l=>T.mergeGeometries(l.map(clean));
const B=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z);
const C=(r0,r1,h,x,y,z,n=24)=>new T.CylinderGeometry(r1,r0,h,n).translate(x,y+h/2,z);
const pathArch=(cx,y0,w,h)=>{const p=[[cx-w/2,y0]],s=y0+h-w*.80;for(let i=0;i<=10;i++){const a=Math.PI-(Math.PI/3.35)*i/10;p.push([cx+w/2+w*Math.cos(a),s+w*Math.sin(a)])}for(let i=10;i>=0;i--){const a=(Math.PI/3.35)*i/10;p.push([cx-w/2+w*Math.cos(a),s+w*Math.sin(a)])}p.push([cx+w/2,y0]);return p};
const V=p=>p.map(q=>new T.Vector2(...q));
function wall(out,holes,d){const s=new T.Shape(V(out));s.holes=holes.map(h=>new T.Path(V(h)));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})}

/* stone with real courses; light = warm floodlight that fades with height, baked in the shader */
function stoneTex(seed,base,course){const r=rand(seed);const mk=f=>canvas(512,512,f);const cells=[];const rows=8;for(let j=0;j<rows;j++){let x=-r()*90;while(x<512){const w=70+r()*70;cells.push([x,j*64,w,r()]);x+=w}}
  const col=mk((x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(const[a,b,c,v]of cells){x.fillStyle=v<.5?`rgba(60,38,14,${(.5-v)*.24})`:`rgba(255,236,196,${(v-.5)*.22})`;x.fillRect(a+1.5,b+1.5,c-3,61);x.fillStyle='rgba(40,26,12,.45)';x.fillRect(a,b,2,64)}x.fillStyle='rgba(40,26,12,.45)';for(let j=0;j<rows;j++)x.fillRect(0,j*64,w,2);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,240,210'},${r()*.09})`;x.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}});
  const bmp=mk((x,w,h)=>{x.fillStyle='#777';x.fillRect(0,0,w,h);for(const[a,b,c,v]of cells){const g=130+v*70|0;x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(a+2.5,b+2.5,c-5,59)}});
  for(const t of[col,bmp])t.wrapS=t.wrapT=T.RepeatWrapping;col.colorSpace=T.SRGBColorSpace;return{col,bmp}}
const flood=(m,c,y0,h,k)=>{m.onBeforeCompile=s=>{s.uniforms.fC={value:new T.Color(c)};s.uniforms.fP={value:new T.Vector3(y0,h,k)};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW2;varying vec3 vN2;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW2=(modelMatrix*q).xyz;vN2=normalize(mat3(modelMatrix)*objectNormal);}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW2;varying vec3 vN2;uniform vec3 fC,fP;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float up=exp(-max(0.,vW2.y-fP.x)/fP.y);float band=.55+.45*sin(dot(vW2.xz,vec2(.31,.27))*2.);float under=.55+.75*max(0.,-vN2.y);totalEmissiveRadiance+=diffuseColor.rgb*fC*fP.z*up*band*under*(1.-.75*max(0.,vN2.y));}`)};return m};

export function buildSquare(q){
  const G=new T.Group(),r=rand(2024);
  const st=stoneTex(3,'#d2b27c'),pale=stoneTex(8,'#cdbd9f');
  const stone=flood(new T.MeshStandardMaterial({map:st.col,bumpMap:st.bmp,bumpScale:1.3,roughness:.9,color:0xe6d6b8,envMapIntensity:.35}),0xffcf8c,0,27,1.25);
  const paleS=flood(new T.MeshStandardMaterial({map:pale.col,bumpMap:pale.bmp,bumpScale:2,roughness:.9,color:0xd8d0c0,envMapIntensity:.35}),0xffc88a,0,46,.55);
  const dark=new T.MeshStandardMaterial({color:0x120d08,roughness:1});
  const lampM=new T.MeshBasicMaterial({color:new T.Color(2.3,1.25,.42)}),winM=new T.MeshBasicMaterial({color:new T.Color(.62,.27,.065)});
  const gold=new T.MeshStandardMaterial({color:0xffc65c,metalness:1,roughness:.28,emissive:0x5a3508,emissiveIntensity:.8});
  const domeTex=canvas(1024,256,(x,w,h)=>{x.fillStyle='#3a7dbd';x.fillRect(0,0,w,h);const rr=rand(4);for(let i=0;i<48;i++){x.fillStyle='rgba(6,28,66,.75)';x.fillRect(i*w/48,0,3,h);x.fillStyle='rgba(150,205,255,.35)';x.fillRect(i*w/48+3,0,3,h)}for(let j=0;j<18;j++){x.fillStyle='rgba(8,34,74,.35)';x.fillRect(0,j*h/18,w,1.5)}for(let i=0;i<2600;i++){x.fillStyle=`rgba(${rr()<.5?'180,220,255':'4,20,50'},${rr()*.12})`;x.fillRect(rr()*w,rr()*h,8,6)}});domeTex.colorSpace=T.SRGBColorSpace;domeTex.wrapS=T.RepeatWrapping;
  const blue=new T.MeshStandardMaterial({map:domeTex,color:0xffffff,roughness:.42,metalness:.15,emissive:0x4c9ae0,emissiveMap:domeTex,emissiveIntensity:.62,envMapIntensity:.8});
  const domeG=(R0,h,x,y,z,n=64)=>new T.LatheGeometry(Array.from({length:26},(_,i)=>{const t=i/25*Math.PI/2;return new T.Vector2(Math.max(.01,R0*Math.cos(t)**.94),h*Math.sin(t))}),n).translate(x,y,z);
  const finial=(x,y,z,s)=>[C(.12*s,.05*s,2.4*s,x,y,z,8),new T.SphereGeometry(.34*s,12,8).translate(x,y+.5*s,z),new T.SphereGeometry(.22*s,12,8).translate(x,y+1.15*s,z),new T.TorusGeometry(.46*s,.075*s,8,24,5).rotateZ(-Math.PI/2+.65).translate(x,y+2.7*s,z)];

  /* ---- Mohammad Al-Amin mosque ---- */
  const mq=new T.Group(),S=[],W=[],D=[],BL=[],GO=[],LA=[];
  const bw=54,bd=52,bh=17.5;
  const side=(w,n)=>{const o=[[-w/2,0],[-w/2,bh],[w/2,bh],[w/2,0]],hs=[],sp=(w-7)/n;for(let i=0;i<n;i++)hs.push(pathArch(-w/2+3.5+sp*(i+.5),.02,sp*.70,12.4));
    const L=[wall(o,hs,1.7)];hs.forEach(h=>L.push(sweep(h.map(p=>new T.Vector3(p[0],p[1],1.76)),false,.2,5)));L.push(B(w+.9,.7,2.7,0,bh,.9),B(w+.5,.5,2.3,0,bh-1.6,.9),B(w,1.5,.7,0,bh+.7,1.4));for(let i=0;i<w/1.7;i++)L.push(B(.85,.9,.7,-w/2+.9+i*1.7,bh+2.2,1.4));
    return{L,hs,sp,n,w}};
  const put=(o,ry,x,z)=>{const m=new T.Matrix4().makeRotationY(ry).setPosition(x,0,z);o.L.forEach(g=>S.push(clean(g).applyMatrix4(m)));
    S.push(B(o.w-3,bh-.5,.3,0,0,-4).applyMatrix4(m));S.push(B(o.w-1,.5,4,0,bh-1.2,-2).applyMatrix4(m));
    for(let i=0;i<o.n;i++){const X=-o.w/2+3.5+o.sp*(i+.5);W.push(clean(new T.ShapeGeometry(new T.Shape(V(pathArch(X,0,2.1,4.4))))).translate(0,.1,-3.8).applyMatrix4(m));for(const s of[-1,1])LA.push(new T.SphereGeometry(.17,8,6).translate(X+s*2.05,3.4,-3.6).applyMatrix4(m));LA.push(new T.SphereGeometry(.3,10,8).translate(X,8.2,-2.2).applyMatrix4(m))}};
  put(side(bw,5),0,0,-1.7);put(side(bd,5),-Math.PI/2,-bw/2+1.7,-bd/2);put(side(bd,5),Math.PI/2,bw/2-1.7,-bd/2);put(side(bw,5),Math.PI,0,-bd+1.7);
  S.push(B(bw-6,.6,bd-6,0,bh+.1,-bd/2),B(bw-12,bh-1,bd-12,0,0,-bd/2));
  const cz=-bd/2; // upper body with a great lunette on each side
  S.push(B(33,7.4,33,0,bh+.5,cz));for(let k=0;k<4;k++){const m=new T.Matrix4().makeTranslation(0,bh+.5,cz).multiply(new T.Matrix4().makeRotationY(k*Math.PI/2));const o=[];for(let i=0;i<=28;i++){const a=Math.PI-Math.PI*i/28;o.push([13.4*Math.cos(a),13.4*Math.sin(a)*.86])}
    const hs=[];for(const[y,xs,hh]of[[1.2,[-7.5,-4.5,-1.5,1.5,4.5,7.5],2.7],[5,[-4.6,-1.55,1.55,4.6],2.6]])for(const x of xs)hs.push(pathArch(x,y,1.35,hh));
    S.push(clean(wall(o,hs,1.2)).translate(0,0,16.4).applyMatrix4(m),clean(sweep(o.map(p=>new T.Vector3(p[0],p[1],17.7)),false,.42,6)).applyMatrix4(m),clean(sweep(o.map(p=>new T.Vector3(p[0]*.9,p[1]*.9,17.65)),false,.16,5)).applyMatrix4(m));
    W.push(clean(new T.CircleGeometry(12.4,30,0,Math.PI)).scale(1,.86,1).translate(0,0,16.75).applyMatrix4(m));
    BL.push(clean(domeG(3.6,3.3,0,0,0,32)).applyMatrix4(new T.Matrix4().makeTranslation(-13.6*(k%3?1:-1),bh+9.6,cz+13.6*(k<2?1:-1))));S.push(C(3.9,3.9,2.1,-13.6*(k%3?1:-1),bh+7.6,cz+13.6*(k<2?1:-1),28));GO.push(...finial(-13.6*(k%3?1:-1),bh+12.8,cz+13.6*(k<2?1:-1),.55))}
  S.push(C(13.6,13.2,1.4,0,bh+11,cz,64),C(12.9,12.9,.7,0,bh+16.4,cz,64),C(13.3,13.3,.4,0,bh+17,cz,64));
  D.push(C(11.9,11.9,4.6,0,bh+12.2,cz,48));for(let i=0;i<32;i++){const a=i/32*6.2832,m=new T.Matrix4().makeTranslation(0,0,cz).multiply(new T.Matrix4().makeRotationY(a));W.push(clean(new T.ShapeGeometry(new T.Shape(V(pathArch(0,bh+12.6,1.35,3.4))))).translate(0,0,12.02).applyMatrix4(m));S.push(B(.95,4.6,1.1,0,bh+12.2,12.45).applyMatrix4(new T.Matrix4().makeTranslation(0,0,cz).multiply(new T.Matrix4().makeRotationY(a+Math.PI/32))))}
  BL.push(domeG(12.7,12.6,0,bh+17.3,cz,96));GO.push(...finial(0,bh+29.7,cz,1.25));
  for(const[x,z]of[[-bw/2+1,-2.5],[bw/2-1,-2.5],[-bw/2+1,-bd+2.5],[bw/2-1,-bd+2.5]]){ // four 65-70 m minarets
    S.push(B(6,24,6,x,0,z),B(6.7,.8,6.7,x,23.6,z),new T.CylinderGeometry(2.45,3.9,4,8).translate(x,26.4,z),C(2.35,2.2,17,x,28,z,16),C(2.3,3.4,1.3,x,44.4,z,16),C(3.4,3.4,1.05,x,45.7,z,16),C(1.95,1.85,11,x,46.7,z,16),C(1.9,2.9,1.2,x,57.2,z,16),C(2.9,2.9,1,x,58.4,z,16),C(1.55,1.5,6,x,59.4,z,16));
    for(let i=0;i<16;i++){const a=i/16*6.2832;S.push(B(.22,8,.22,x+2.3*Math.cos(a),30,z+2.3*Math.sin(a)))}for(const y of[46.2,58.8])for(let i=0;i<6;i++){const a=i/6*6.2832;LA.push(new T.SphereGeometry(.13,6,5).translate(x+3*Math.cos(a),y+.8,z+3*Math.sin(a)))}
    BL.push(new T.ConeGeometry(1.75,6,16).translate(x,68.3,z));GO.push(...finial(x,71.1,z,.6))}
  for(const[l,m]of[[S,stone],[W,winM],[D,dark],[BL,blue],[GO,gold],[LA,lampM]]){let g=merge(l);if(m===stone)g=boxUV(g,3.6);mq.add(new T.Mesh(g,m))}
  mq.position.set(37,0,-52);mq.rotation.y=-.16;G.add(mq);

  /* ---- St George's Maronite cathedral and the 72 m campanile ---- */
  {const S=[],W=[],D=[],GO=[],LA=[];const o=[[-10,0],[-10,14.5],[-10.8,14.5],[-10.8,15.4],[0,20.4],[10.8,15.4],[10.8,14.5],[10,14.5],[10,0]];const rnd=(cx,y,w,h)=>{const p=[[cx-w/2,y]];for(let i=0;i<=12;i++){const a=Math.PI-Math.PI*i/12;p.push([cx+w/2*Math.cos(a),y+h-w/2+w/2*Math.sin(a)])}p.push([cx+w/2,y]);return p};
    const hs=[rnd(0,.02,3.2,6.4),rnd(-6,.02,2.2,5),rnd(6,.02,2.2,5),rnd(0,8.6,2.6,4.6),rnd(-6,8.8,1.7,3.6),rnd(6,8.8,1.7,3.6)];S.push(wall(o,hs,1),B(21.6,.6,1.6,0,7.5,.6),B(20,14,38,0,0,-19.2));hs.forEach(h=>W.push(clean(new T.ShapeGeometry(new T.Shape(V(h)))).translate(0,0,.15)));
    for(const x of[-9.2,-3.6,3.6,9.2])S.push(C(.55,.48,6.6,x,.7,1.5,14),B(1.4,.7,1.4,x,0,1.5),B(1.3,.5,1.3,x,7.2,1.5),C(.45,.4,5.4,x,8.6,1.4,14),B(1.2,.5,1.2,x,14,1.4));
    S.push(new T.ExtrudeGeometry(new T.Shape(V([[-10.6,0],[10.6,0],[0,5]])),{depth:38,bevelEnabled:false}).translate(0,14.6,-38.2));GO.push(B(.18,2.4,.18,0,20.2,.6),B(1.2,.18,.18,0,21.6,.6));
    const tx=-17,tz=-6;S.push(B(7.6,44,7.6,tx,0,tz),B(8.5,.9,8.5,tx,43.6,tz),B(8.2,.6,8.2,tx,20,tz),B(8.2,.6,8.2,tx,32,tz));for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])S.push(B(1.7,11,1.7,tx+a*2.9,44.5,tz+b*2.9),B(1.1,6.5,1.1,tx+a*2.1,57.6,tz+b*2.1));S.push(B(8.4,1.3,8.4,tx,55.2,tz),B(7.2,.8,7.2,tx,56.6,tz),B(6,1,6,tx,64,tz),new T.ConeGeometry(3.9,6.4,4).rotateY(Math.PI/4).translate(tx,68.2,tz));
    for(let k=0;k<4;k++)for(const y of[25,37])W.push(clean(new T.ShapeGeometry(new T.Shape(V(rnd(0,y,1.1,4))))).applyMatrix4(new T.Matrix4().makeTranslation(tx,0,tz).multiply(new T.Matrix4().makeRotationY(k*Math.PI/2)).multiply(new T.Matrix4().makeTranslation(0,0,3.84))));
    LA.push(new T.SphereGeometry(.42,14,10).translate(tx,47,tz),new T.SphereGeometry(.3,12,8).translate(tx,59,tz));GO.push(B(.32,4.4,.32,tx,71,tz),B(2.3,.32,.32,tx,73.6,tz));
    const g=new T.Group();for(const[l,m]of[[S,paleS],[W,winM],[GO,gold],[LA,lampM]]){let x=merge(l);if(m===paleS)x=boxUV(x,5);g.add(new T.Mesh(x,m))}g.position.set(-26,0,-84);g.rotation.y=.12;G.add(g)}

  /* ---- the ring of downtown buildings ---- */
  const face=(sd,wall0,cols,rows,frame)=>{const rr=rand(sd),lit=[];for(let i=0;i<cols*rows;i++)lit.push(rr()<.30?.35+rr()*.65:0);const dr=(em)=>canvas(512,512,(x,w,h)=>{x.fillStyle=em?'#000':wall0;x.fillRect(0,0,w,h);const cw=w/cols,ch=h/rows;if(!em)for(let i=0;i<3000;i++){x.fillStyle=`rgba(${rr()<.5?'0,0,0':'255,255,255'},${rr()*.05})`;x.fillRect(rr()*w,rr()*h,1+rr()*7,1+rr()*4)}
      for(let j=0;j<rows;j++){if(!em){x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,j*ch,w,3);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,j*ch+3,w,2)}for(let i=0;i<cols;i++){const X=i*cw+cw*.24,Y=j*ch+ch*.22,ww=cw*.52,hh=ch*.60,v=lit[j*cols+i];if(em){if(v){const g=x.createLinearGradient(0,Y,0,Y+hh);const c=rr()<.75?[255,186,96]:[226,226,255];g.addColorStop(0,`rgba(${c},${v})`);g.addColorStop(1,`rgba(${c},${v*.45})`);x.fillStyle=g;x.fillRect(X,Y,ww,hh);x.fillStyle='rgba(0,0,0,.7)';x.fillRect(X+ww/2-1.5,Y,3,hh)}}else{x.fillStyle=frame;x.fillRect(X-4,Y-4,ww+8,hh+8);x.fillStyle='#0b1118';x.fillRect(X,Y,ww,hh)}}}});const a=dr(0),b=dr(1);for(const t of[a,b]){t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping}
    return new T.MeshStandardMaterial({map:a,emissiveMap:b,emissive:0xffffff,emissiveIntensity:1.05,roughness:.75,envMapIntensity:.5,color:0x9d978d})};
  const F=[face(1,'#b59a72',6,5,'#8d7756'),face(2,'#a9a59c',7,5,'#77756f'),face(3,'#c0aa86',5,5,'#957f5c'),face(4,'#8d9297',8,6,'#4d5257')],L=[[],[],[],[]];
  const bld=(k,w,h,d,x,z,ry)=>{const m=new T.Matrix4().makeRotationY(ry).setPosition(x,0,z);const g=boxUV(B(w,h,d,0,0,0),18).applyMatrix4(m);L[k].push(g);const c=boxUV(merge([B(w+.7,.8,d+.7,0,h,0),B(w*.3,2.6,d*.4,w*.18,h+.8,0),B(3,3.4,3,-w*.28,h+.8,d*.1)]),18).applyMatrix4(m);const uv=c.attributes.uv.array;for(let i=0;i<uv.length;i++)uv[i]=.01;L[k].push(c)};
  for(let i=0;i<34;i++){const a=i/34*6.2832+.06;const x=Math.sin(a),z=Math.cos(a);const inMosque=x>.05&&x<.86&&z<-.3,inChurch=x<-.05&&x>-.55&&z<-.6,far=inMosque||inChurch;if(Math.abs(a-Math.PI*.02)<.16)continue;const D0=(far?138:86)+r()*20;bld(r()*4|0,17+r()*13,(far?17:15)+r()*16,16+r()*8,x*D0,z*D0,a+Math.PI*(r()<.5?0:1)+(r()-.5)*.12)}
  L.forEach((l,i)=>l.length&&G.add(new T.Mesh(T.mergeGeometries(l),F[i])));
  // the hotel with white cubes above a glass grid, on the other side of the tree (seen in the daylight photos)
  {const g=new T.Group(),wh=[],gl=[],gr=[],be=[];for(let i=0;i<5;i++)wh.push(B(10,13-i*.9,17,-22+i*11,15.5,0));gl.push(B(54,13,15,0,15.5,-1.5),B(54,14.5,17,2,.5,0));be.push(B(13,15.5,18.5,-24,0,0),B(56,.7,19,0,15,0));for(let i=0;i<30;i++)gr.push(B(.22,14.5,.5,-16+i*1.52,.5,9.2));for(let j=0;j<8;j++)gr.push(B(45,.24,.5,6,1.4+j*1.85,9.2));
    const w=new T.MeshStandardMaterial({color:0xd9d9d6,roughness:.7,emissive:0x6e7ea0,emissiveIntensity:.05}),glm=F[3].clone();glm.emissiveIntensity=.8;g.add(new T.Mesh(merge(wh),w),new T.Mesh(boxUV(merge(gl),12),glm),new T.Mesh(merge(gr),new T.MeshStandardMaterial({color:0x59626b,metalness:.7,roughness:.4})),new T.Mesh(boxUV(merge(be),5),stone));g.position.set(-66,0,36);g.rotation.y=2.05;G.add(g)}

  /* ---- market huts ---- */
  {const wd=canvas(256,256,(x,w,h)=>{const rr=rand(6);for(let i=0;i<9;i++){const g=78+rr()*34|0;x.fillStyle=`rgb(${g+34},${g*.72|0},${g*.40|0})`;x.fillRect(0,i*h/9,w,h/9);x.fillStyle='rgba(20,10,4,.7)';x.fillRect(0,i*h/9,w,2);for(let k=0;k<40;k++){x.fillStyle=`rgba(30,14,4,${rr()*.25})`;x.fillRect(rr()*w,i*h/9+rr()*h/9,20+rr()*70,1)}}});wd.colorSpace=T.SRGBColorSpace;wd.wrapS=wd.wrapT=T.RepeatWrapping;const wood=new T.MeshStandardMaterial({map:wd,roughness:.85}),ws=[],ins=[],bl=[];
    const hut=(x,z,ry)=>{const m=new T.Matrix4().makeRotationY(ry).setPosition(x,0,z),a=(g,l)=>l.push(clean(g).applyMatrix4(m));a(B(3.4,1.05,2.3,0,0,0),ws);a(B(3.4,2.5,.12,0,0,-1.1),ws);for(const s of[-1,1]){a(B(.12,2.5,2.3,s*1.65,0,0),ws);a(new T.BoxGeometry(.1,2.05,3).rotateZ(s*.98).translate(s*.9,3,0),ws)}a(B(3.7,.12,.5,0,1.05,1.2),ws);a(new T.PlaneGeometry(3.1,1.4).translate(0,1.75,-1),ins);for(let i=0;i<=14;i++){const t=i/14*2-1;a(new T.SphereGeometry(.055,6,5).translate(t*1.72,3.58-Math.abs(t)*1.13,1.55),bl)}for(let i=0;i<9;i++)a(new T.SphereGeometry(.05,6,5).translate(-1.5+i*.375,2.35-.12*Math.sin(i/8*3.14*3)**2,1.22),bl)};
    for(let i=0;i<6;i++)hut(14+i*4.7,-40.5+i*1.5,-.3);for(let i=0;i<5;i++)hut(-11-i*4.8,-41+i*2.6,.42);for(let i=0;i<4;i++)hut(43-i*1.2,8+i*4.8,-1.8);
    G.add(new T.Mesh(merge(ws).applyMatrix4(new T.Matrix4()),wood),new T.Mesh(merge(ins),new T.MeshBasicMaterial({color:new T.Color(.66,.28,.07)})),new T.Mesh(merge(bl),lampM))}

  /* ---- palms ---- */
  {const fr=canvas(128,512,(x,w,h)=>{x.clearRect(0,0,w,h);const rr=rand(12);x.strokeStyle='#5c6a35';x.lineWidth=5;x.beginPath();x.moveTo(w/2,h);x.lineTo(w/2,6);x.stroke();for(let i=0;i<92;i++){const y=h-24-i*5.2,l=(w*.47)*Math.sin(Math.PI*Math.min(1,.18+i/112))*(.85+rr()*.2);for(const s of[-1,1]){x.strokeStyle=`hsl(${84+rr()*22},${30+rr()*16}%,${20+rr()*14}%)`;x.lineWidth=3;x.beginPath();x.moveTo(w/2,y);x.lineTo(w/2+s*l,y-20-rr()*14);x.stroke()}}},true);
    const fm=new T.MeshStandardMaterial({map:fr,alphaTest:.35,side:T.DoubleSide,roughness:.8,emissive:0xffb050,emissiveMap:fr,emissiveIntensity:.14}),fs=[],tr=[];const frond=()=>{const g=new T.PlaneGeometry(1.15,4.6,2,9).translate(0,2.3,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i);p.setXYZ(i,x,y*.80-y*y*.085-Math.abs(x)*.25,y*.83)}g.computeVertexNormals();return g};
    for(const[x,z,h]of[[-40,-13,9],[-42,2,10.5],[-39,17,8.6],[25,34,9.4],[8,43,10.2],[43,9,9.8],[43,-5,8.8],[-20,39,9.7],[46,-20,10],[-37,-23,10.4],[-31,32,9.2],[-8,43,8.9]]){tr.push(new T.CylinderGeometry(.2,.31,h,9,6).translate(x,h/2,z));for(let i=0;i<22;i++){const e=i<8?-.95:i<16?-.35:.25;fs.push(clean(frond()).applyMatrix4(new T.Matrix4().makeTranslation(x,h,z).multiply(new T.Matrix4().makeRotationY(i*2.39+x)).multiply(new T.Matrix4().makeRotationX(e+.2+r()*.2))))}}
    G.add(new T.Mesh(T.mergeGeometries(fs),fm),new T.Mesh(merge(tr),flood(new T.MeshStandardMaterial({color:0x6b5640,roughness:1}),0xffa447,0,7,.7)))}

  /* ---- flood-light masts, street lamps, barriers ---- */
  {const me=[],li=[];for(const[x,z]of[[40,-13],[-29,-31],[-34,28],[36,27]]){me.push(C(.16,.1,17,x,0,z,10));for(let i=0;i<6;i++){const a=i/6*6.2832;me.push(new T.BoxGeometry(.6,.42,.22).rotateX(.6).rotateY(a).translate(x+.95*Math.sin(a),17,z+.95*Math.cos(a)))}me.push(new T.TorusGeometry(.75,.05,6,20).rotateX(Math.PI/2).translate(x,16.9,z))}
    for(let i=0;i<14;i++){const a=i/14*6.2832+.2,R0=42+(i%2)*7,x=Math.sin(a)*R0,z=Math.cos(a)*R0;if(z<-34&&x>0)continue;me.push(C(.09,.06,6.4,x,0,z,8));li.push(new T.SphereGeometry(.24,10,8).translate(x,6.5,z))}
    G.add(new T.Mesh(merge(me),new T.MeshStandardMaterial({color:0x3b3d40,metalness:.75,roughness:.45})),new T.Mesh(merge(li),new T.MeshBasicMaterial({color:new T.Color(3.4,2.3,1.15)})))}

  /* ---- the Lebanese flag ---- */
  const flagT=canvas(1024,680,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#e01b22';x.fillRect(0,0,w,h/4);x.fillRect(0,h*3/4,w,h/4);x.fillStyle='#0b8a3c';const rr=rand(21),cx=w/2,b=h*.735,t=h*.265;x.fillRect(cx-9,b-70,18,70);
    const tier=[[t+4,24],[t+38,62],[t+82,104],[t+130,132],[t+180,150],[t+226,128]];for(const[y,l]of tier){x.beginPath();x.moveTo(cx,y-26);for(const s of[1,-1]){const n=7;for(let i=0;i<=n;i++){const u=s>0?i/n:1-i/n;x.lineTo(cx+s*l*u,y+10*u*u+(i%2?-9:3));}for(let i=n;i>=0;i--){const u=s>0?i/n:1-i/n;if(s>0)x.lineTo(cx+l*u,y+20+7*u+(i%2?6:0))}}x.closePath();x.fill();x.beginPath();x.ellipse(cx,y+6,l*.82,17,0,0,7);x.fill()}x.beginPath();x.moveTo(cx,t-22);x.lineTo(cx+26,t+20);x.lineTo(cx-26,t+20);x.fill()},true);
  const fg=new T.PlaneGeometry(7.2,4.8,48,24).translate(3.6,0,0),fmat=new T.MeshStandardMaterial({map:flagT,side:T.DoubleSide,roughness:.85,emissive:0xffffff,emissiveMap:flagT,emissiveIntensity:.42});
  fmat.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <beginnormal_vertex>',`float fx=position.x,fw=fx/7.2;float f1=fx*1.25-uT*3.1+position.y*.35,f2=fx*2.6-uT*4.7-position.y*.6;float dz=fw*(.62*1.25*cos(f1)+.20*2.6*cos(f2))+(.62*sin(f1)+.2*sin(f2))/7.2;vec3 objectNormal=normalize(vec3(-dz,-.12*fw,1.));`).replace('#include <begin_vertex>',`vec3 transformed=vec3(position.x*(1.-.07*fw),position.y-.55*fw*fw+.10*fw*sin(f1*.7),fw*(.62*sin(f1)+.2*sin(f2)));`)};
  const pole=new T.Group();pole.add(new T.Mesh(merge([C(.24,.13,24,0,0,0,14),new T.SphereGeometry(.28,12,8).translate(0,24.2,0),C(.9,.8,.6,0,0,0,20)]),new T.MeshStandardMaterial({color:0x33241c,metalness:.5,roughness:.5})));const fl=new T.Mesh(fg,fmat);fl.position.set(.1,21,0);pole.add(fl);pole.position.set(25,0,-35);pole.rotation.y=.12;G.add(pole);
  return G;
}

/* sky: low city glow, thin cloud, a few stars */
export function buildSky(){return new T.Mesh(new T.SphereGeometry(480,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uT:U.uT,uLit:U.uLit},vertexShader:`varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;gl_Position.z=p.w*.99999;}`,
  fragmentShader:`varying vec3 d;uniform float uT,uLit;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float y=max(0.,v.y);vec3 c=mix(vec3(.050,.042,.055),vec3(.0045,.0085,.024),pow(smoothstep(0.,.62,y),.6));c+=vec3(.10,.052,.020)*exp(-y*9.);
   vec2 p=v.xz/(y+.22)*1.5+uT*.006;float f=n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*9.)*.08;float cl=smoothstep(.46,.86,f)*smoothstep(.02,.25,y);c+=cl*mix(vec3(.050,.034,.026),vec3(.016,.018,.028),smoothstep(.1,.7,y));
   vec3 g=v*170.;vec2 q=vec2(atan(v.z,v.x)*95.,v.y*120.);float s=h(floor(q));vec2 o=fract(q)-.5;float st=step(.9905,s)*exp(-dot(o,o)*46.)*(1.-cl)*smoothstep(.1,.4,y);c+=st*vec3(.75,.82,1.)*(.35+.45*sin(uT*1.7+s*900.));gl_FragColor=vec4(c,1.);}`}))}
