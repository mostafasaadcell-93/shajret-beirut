// The tree itself: 25 m, green garland cone, three rings of cream facades, free-standing gates, LED outlines, star.
import * as T from './three.js';
import {U, litPatch, sweep, rand, canvas, M4} from './util.js';

export const H = 23.4;
const KEY = [[0,6.25],[3,5.95],[5.6,5.5],[6.3,5.55],[8.5,4.95],[11.4,4.25],[12.2,4.3],[14.5,3.65],[17,2.95],[17.7,2.98],[19.6,2.35],[21.4,1.55],[22.8,.72],[H,.16]];
export function R(y){ for(let i=1;i<KEY.length;i++) if(y<=KEY[i][0]){const a=KEY[i-1],b=KEY[i];let t=(y-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t} return .1 }
const tilt = y => Math.atan((R(Math.max(0,y-1.6))-R(Math.min(H,y+2.2)))/3.8);

/* ---------- 2D outlines ---------- */
function arc(out,cx,cy,r,a0,a1,n=18){for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;out.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}}
function arch(cx,y0,w,h,pointed){ // closed outline starting bottom-left, clockwise
  const p=[[cx-w/2,y0]];
  if(pointed){const s=y0+h-w*.86;arc(p,cx+w/2,s,w,Math.PI,Math.PI*2/3,14);arc(p,cx-w/2,s,w,Math.PI/3,0,14)}
  else arc(p,cx,y0+h-w/2,w/2,Math.PI,0,26);
  p.push([cx+w/2,y0]);return p}
function ring(w,h,t,pointed){const o=arch(0,0,w,h,pointed),i=arch(0,0,w-2*t,h-t*1.05,pointed);return{out:[...o,...i.slice().reverse()],leds:[[o,0],[i,0]]}}
const circ=(x,y,r)=>{const p=[];arc(p,x,y,r,0,Math.PI*2,18);p.pop();return p};
const box=(x,y,w,h)=>[[x-w/2,y],[x-w/2,y+h],[x+w/2,y+h],[x+w/2,y]];
function bez(p0,p1,p2,n=14){const o=[];for(let i=1;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]])}return o}
const mir=l=>[...l,...l.slice().reverse().map(p=>[-p[0],p[1]])];

const P={
  gable5(){const l=[[-1.8,0],[-1.8,2.5],[-1.98,2.5],[-1.98,2.68]];return{out:[...l,[0,3.66],...l.slice().reverse().map(p=>[-p[0],p[1]])],
    holes:[-.75,-.25,.25,.75].map(x=>arch(x,.42,.36,1.72)).concat([-1.4,1.4].flatMap(x=>[arch(x,.5,.28,.5),arch(x,1.38,.28,.5)]),[circ(0,3.02,.16)])}},
  gable3(){const l=[[-1.35,0],[-1.35,2.55],[-1.52,2.55],[-1.52,2.72]];return{out:[...l,[0,3.5],...l.slice().reverse().map(p=>[-p[0],p[1]])],
    holes:[-.45,0,.45].map(x=>arch(x,.35,.32,1.75)).concat([-1.02,1.02].flatMap(x=>[arch(x,.45,.24,.46),arch(x,1.35,.24,.46)]),[circ(0,2.92,.2)])}},
  slab2(){return{out:mir([[-.82,0],[-.82,3.12],[-.98,3.12],[-.98,3.42]]),holes:[arch(-.35,.4,.42,2),arch(.35,.4,.42,2),box(-.45,2.68,.17,.2),box(0,2.68,.17,.2),box(.45,2.68,.17,.2)]}},
  slabDome(){const l=[[-.8,0],[-.8,2.35],[-.94,2.35],[-.94,2.5],[-.62,2.5]];return{out:mir([...l,...bez([-.62,2.5],[-.66,3.18],[-.05,3.42],10)]),holes:[arch(-.3,.4,.34,1.5),arch(.3,.4,.34,1.5)]}},
  small(){return{out:[[-.85,0],[-.85,1.55],[-1,1.55],[0,2.3],[1,1.55],[.85,1.55],[.85,0]],holes:[arch(-.28,.3,.26,1),arch(.28,.3,.26,1)]}},
  round:()=>({...ring(2.7,3.5,.3)}), tall:()=>({...ring(1.95,4.1,.27)}),
  pointed(){const r=ring(2.75,3.95,.3,true);return{...r,back:arch(0,1.75,2.15,1.86,true)}},
  tallP:()=>({...ring(1.8,3.7,.24)}),
  baroque(){const l=[[-1.75,0],[-1.75,2.35],[-1.9,2.35],[-1.9,2.55],[-1.62,2.55],[-1.62,2.95],[-1.38,2.95],[-1.38,2.6]];
    return{out:mir([...l,...bez([-1.38,2.6],[-.9,2.75],[-.78,3.35],8),[-.62,3.35],...bez([-.62,3.35],[-.5,3.86],[-.03,3.9],8)]),holes:[arch(0,0,1.02,2.05),circ(0,3.3,.14),circ(-.36,3.02,.09),circ(.36,3.02,.09)],doorLed:1}},
  justice(){const l=[[-2.1,0],[-2.1,.28],[-1.95,.28],[-1.95,2.2],[-2.15,2.2],[-2.15,2.5]];return{out:[...l,[0,3.3],...l.slice().reverse().map(p=>[-p[0],p[1]])],holes:[-1.5,-.9,-.3,.3,.9,1.5].map(x=>box(x,.36,.36,1.72))}},
  mosque(){const l=[[-2,0],[-2,3.1],[-1.86,3.62],[-1.72,3.1],[-1.72,1.7],[-1.05,1.7],[-1.05,2.02]];return{out:mir([...l,...bez([-1.05,2.02],[-1.1,3],[-.05,3.24],12)]),holes:[arch(-.72,0,.5,1.25,true),arch(0,0,.62,1.5,true),arch(.72,0,.5,1.25,true)]}},
  cedar(){const o=[[-.16,0],[-.16,.42]];const t=[[1.35,.42],[1.2,1],[1,1.55],[.78,2.05],[.55,2.5],[.32,2.92]];t.forEach(([w,y],i)=>{o.push([-w*.55,y-.02],[-w,y+.06],[-w*.8,y+.2],[-w*.86,y+.3],[-w*.45,y+.46])});return{out:mir([...o,[-.02,3.5]]),holes:[]}},
  // free-standing pieces at the base
  arcade(){const o=[[-3.1,0],[-3.1,4.55],[-3.28,4.55],[-3.28,4.9]];const out=[...o,...o.slice().reverse().map(p=>[-p[0],p[1]])];const a=arch(-1.5,0,2.3,3.85),b=arch(1.5,0,2.3,3.85);
    return{out:[...out.slice(0,-1),[3.1,0],...b.slice().reverse(),...a.slice().reverse()],leds:[[out,0],[a,0],[b,0]],deep:.7}},
  bigP(){return{...ring(4,5.7,.52,true),deep:.8}},
  mission(){const l=[[-2.05,0],[-2.05,3.35],[-2.24,3.35],[-2.24,3.6],[-1.9,3.6],[-1.9,4.15],[-1.62,4.15],[-1.62,3.68]];const a=arch(0,0,1.75,2.95);
    const out=mir([...l,...bez([-1.62,3.68],[-1.1,3.9],[-.95,4.55],10),[-.76,4.55],...bez([-.76,4.55],[-.6,5.2],[-.03,5.26],10)]);
    return{out:[...out,...a.slice().reverse()],holes:[circ(0,4.5,.2),circ(-.5,4.12,.12),circ(.5,4.12,.12)],leds:[[out,0],[a,0]],deep:.7}},
  sail(){const o=[[-1.1,0],...bez([-1.1,0],[-1.05,4.1],[.95,6.2],20),[1.12,6.2],...bez([1.12,6.2],[.55,3.4],[.5,0],20)];return{out:o,holes:[],leds:[[o,0]],deep:.35}},
  fin(){const o=[[-1.35,0],...bez([-1.35,0],[-1.25,2.5],[.1,3.55],16),...bez([.1,3.55],[1.3,2.4],[1.35,0],16)];const i=[[-.72,0],...bez([-.72,0],[-.66,1.5],[.05,2.15],12),...bez([.05,2.15],[.68,1.5],[.72,0],12)];return{out:[...o,...i.slice().reverse()],leds:[[o,0],[i,0]],deep:.5}}
};
/* where every piece sits: [type, angle in degrees (0 = towards the mosque-side camera), scale] */
const LAY=[
  {y:.0,k:'base',p:[['sail',-66,1],['fin',-50,1],['mission',-27,1],['arcade',84,1],['bigP',122,1],['mission',158,.95],['fin',184,1],['arcade',214,1],['bigP',255,.95],['sail',284,-1]]},
  {y:6.45,k:'t3',p:[['baroque',-33,1.08],['round',5,1.12],['small',31,1.05],['slabDome',50,1.08],['tall',69,.95],['mosque',96,1],['slab2',122,1],['gable5',152,1],['slab2',181,.94],['cedar',203,.98],['small',222,1],['justice',250,1],['gable3',281,1],['slabDome',303,1]]},
  {y:12.35,k:'t2',p:[['round',-40,.98],['slab2',-9,.96],['pointed',24,1.02],['gable3',62,.98],['slab2',93,.96],['gable5',127,.92],['tallP',163,1.02],['round',190,.72],['slab2',213,.92],['gable5',246,.9],['slabDome',280,1]]},
  {y:17.75,k:'t1',p:[['tallP',22,1],['small',-22,.78],['tallP',-64,.92],['gable3',112,.86],['small',150,.75],['round',196,.84],['gable3',246,.84]]}
];

/* ---------- build ---------- */
export function buildTree(q){
  const G=new T.Group(),rnd=rand(77);
  // plaster facades with light from their own LED line baked into a glow map
  const plaster=canvas(512,512,(x,w,h)=>{x.fillStyle='#d9cfb8';x.fillRect(0,0,w,h);const r=rand(5);for(let i=0;i<5200;i++){x.fillStyle=`rgba(${r()<.5?'255,250,235':'120,104,78'},${r()*.06})`;const s=1+r()*9;x.fillRect(r()*w,r()*h,s,s*(.4+r()))}});
  plaster.wrapS=plaster.wrapT=T.RepeatWrapping;
  const ledGeo=[],byType={};
  const typeInfo={};
  for(const k in P){const d=P[k](),xs=d.out.map(p=>p[0]),ys=d.out.map(p=>p[1]);const w0=Math.min(...xs),w1=Math.max(...xs),h1=Math.max(...ys);d.holes??=[];
    d.leds??=[[d.out,0],...d.holes.filter(h=>h.length>8&&(d.doorLed||false)).slice(0,1).map(h=>[h,0])];
    const depth=d.deep||.26;const sh=new T.Shape(d.out.map(p=>new T.Vector2(...p)));sh.holes=d.holes.map(h=>new T.Path(h.map(p=>new T.Vector2(...p))));
    const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:2,curveSegments:8});
    const extra=[];
    if(d.back){const s2=new T.Shape(d.back.map(p=>new T.Vector2(...p)));extra.push(new T.ExtrudeGeometry(s2,{depth:.08,bevelEnabled:false}))}
    // raised mouldings: sills, cornice, frames around openings
    for(const h of d.holes){if(h.length<9)continue;const pts=h.map(p=>new T.Vector3(p[0],p[1],depth+.03));extra.push(sweep(pts,true,.03,4))}
    let geo=T.mergeGeometries([g,...extra].map(e=>{const n=e.index?e.toNonIndexed():e;for(const a of Object.keys(n.attributes))if(!['position','normal','uv'].includes(a))n.deleteAttribute(a);return n}));
    const pos=geo.attributes.position,uv=geo.attributes.uv,pad=.25,W=w1-w0+2*pad,HH=h1+2*pad;for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-w0+pad)/W,(pos.getY(i)+pad)/HH);
    const S=q.hi?384:256,ch=Math.round(S*Math.min(2,HH/W));
    const glow=canvas(S,ch,(x,cw,cH)=>{x.fillStyle='#120b03';x.fillRect(0,0,cw,cH);x.lineJoin='round';x.globalCompositeOperation='lighter';const sx=cw/W,sy=cH/HH;
      const N=11;for(let n=0;n<N;n++){const t=n/(N-1);x.lineWidth=(1.5*(1-t)*(1-t)+.09)*sx;x.strokeStyle=`rgba(255,${200+28*t|0},${92+60*t|0},${.045+.13*t*t})`;
        for(const[l]of d.leds){x.beginPath();l.forEach((p,i)=>{const X=(p[0]-w0+pad)*sx,Y=cH-(p[1]+pad)*sy;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()}}});
    glow.colorSpace=T.SRGBColorSpace;
    typeInfo[k]={d,geo,glow,depth,W};byType[k]=[];
  }
  const tmp=new T.Matrix4();
  for(const ring of LAY)for(const[k,deg,sc]of ring.p){
    const a=deg*Math.PI/180,flip=sc<0?-1:1,s=Math.abs(sc),y=ring.y+(ring.k==='base'?0:(rnd()-.5)*.35),info=typeInfo[k];
    let r,tl;if(ring.k==='base'){r=k==='sail'?7.7:k==='fin'?7.35:6.75;tl=k==='sail'?.10:0}else{tl=tilt(y+1.2)*.96;r=R(y)+.16-info.depth*.3}
    const m=new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0,y,r)).multiply(new T.Matrix4().makeRotationX(-tl)).multiply(new T.Matrix4().makeScale(s*flip,s,s));
    byType[k].push(m);
    for(const[l]of info.d.leds){let pts=l;const open=true;pts=pts.map(p=>new T.Vector3(p[0],p[1],info.depth+.055).applyMatrix4(m));ledGeo.push(sweep(pts,false,.036,5))}
  }
  const mats=[];
  for(const k in byType){if(!byType[k].length)continue;const gs=byType[k].map(m=>{const g=typeInfo[k].geo.clone().applyMatrix4(m);if(m.determinant()<0){const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array;for(let i=0;i<p.length/9;i++)for(const[A,s]of[[p,3],[n,3],[u,2]])for(let c=0;c<s;c++){const a=i*3*s+s+c,b=a+s;[A[a],A[b]]=[A[b],A[a]]}}return g});
    const mt=litPatch(new T.MeshStandardMaterial({color:0xcfc4aa,roughness:.82,emissive:0xffffff,emissiveMap:typeInfo[k].glow,emissiveIntensity:.95,envMapIntensity:.7}));mats.push(mt);
    G.add(new T.Mesh(T.mergeGeometries(gs),mt))}

  // the entrance block, right of the front: a real 3D gate with a pediment
  {const a=43*Math.PI/180,m=new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0,0,6.6));const gs=[];const add=(w,h,d,x,y,z)=>gs.push(new T.BoxGeometry(w,h,d).toNonIndexed().translate(x,y,z));
    add(.8,4.9,2.6,-1.55,2.45,.2);add(.8,4.9,2.6,1.55,2.45,.2);add(3.9,.75,2.6,0,5.25,.2);add(4.3,.18,3,0,5.68,.2);add(4.1,.12,2.8,0,4.86,.2);add(1,.35,2.8,-1.55,.17,.2);add(1,.35,2.8,1.55,.17,.2);
    for(const sx of[-1.55,1.55]){for(const x of[-.27,.27])add(.10,3.7,.10,sx+x,2.55,1.53);add(.64,.10,.10,sx,4.4,1.53);add(.64,.10,.10,sx,.72,1.53);add(.98,.14,2.8,sx,4.72,.2);for(let i=0;i<3;i++)add(.035,3.4,.05,sx-.12+i*.12,2.55,1.51)}
    for(let i=0;i<13;i++)add(.15,.13,.16,-1.8+i*.3,5.52,1.58);for(let i=0;i<8;i++)for(const x of[-2.03,2.03])add(.16,.13,.15,x,5.52,-.95+i*.32);for(const x of[-1.98,1.98]){add(.08,.1,1.7,x,4.1,.2);add(.08,.1,1.7,x,1,.2);add(.08,3.2,.1,x,2.55,-.6);add(.08,3.2,.1,x,2.55,1)}add(.34,.5,.2,0,5.2,1.52);
    const s=new T.Shape([[-2.1,0],[2.1,0],[0,1.15]].map(p=>new T.Vector2(...p)));gs.push(new T.ExtrudeGeometry(s,{depth:2.7,bevelEnabled:false}).toNonIndexed().translate(0,5.77,-1.1));gs.push(new T.CylinderGeometry(.3,.3,.1,24).toNonIndexed().rotateX(Math.PI/2).translate(0,6.18,1.62));
    const g=T.mergeGeometries(gs.map(e=>{const n=e;for(const k of Object.keys(n.attributes))if(!['position','normal','uv'].includes(k))n.deleteAttribute(k);return n}));
    const glow=canvas(8,64,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#c08a34');gr.addColorStop(.5,'#5a3b13');gr.addColorStop(1,'#a87428');x.fillStyle=gr;x.fillRect(0,0,w,h)});glow.colorSpace=T.SRGBColorSpace;
    const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,.5,Math.min(1,p.getY(i)/7));
    G.add(new T.Mesh(g.applyMatrix4(m),litPatch(new T.MeshStandardMaterial({color:0xcfc4aa,roughness:.82,emissive:0xffffff,emissiveMap:glow,emissiveIntensity:.5}))));
    const L=(pts)=>ledGeo.push(sweep(pts.map(v=>new T.Vector3(...v).applyMatrix4(m)),false,.036,5));
    L([[-1.97,0,1.55],[-1.97,4.9,1.55]]);L([[1.97,0,1.55],[1.97,4.9,1.55]]);L([[-1.13,0,1.55],[-1.13,4.85,1.55],[1.13,4.85,1.55],[1.13,0,1.55]]);L([[-2.15,5.8,1.72],[0,6.98,1.72],[2.15,5.8,1.72],[-2.15,5.8,1.72]]);L([[-1.97,0,-1.12],[-1.97,4.9,-1.12]])}

  // LED outlines
  const led=new T.Mesh(T.mergeGeometries(ledGeo),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform float uLit,uPulse;varying vec3 w;void main(){float m=smoothstep(uLit+.25,uLit-.25,w.y);float hot=exp(-pow((w.y-uLit)*.9,2.))*step(uLit,24.);vec3 c=vec3(1.,.74,.27)*(1.45+uPulse*1.3)*m+vec3(1.,.8,.42)*hot*2.2*m;gl_FragColor=vec4(mix(vec3(.10,.095,.075),c,m),1.);}`}));
  G.add(led);

  // foliage: a dark core and thousands of garland sprigs
  const core=new T.LatheGeometry(Array.from({length:60},(_,i)=>{const y=H*i/59;return new T.Vector2(Math.max(.01,R(y)-.28),y)}),72);
  G.add(new T.Mesh(core,litPatch(new T.MeshStandardMaterial({color:0x06120a,roughness:1}),'leaf')));
  const sprig=canvas(256,256,(x,w)=>{x.clearRect(0,0,w,w);const r=rand(9);x.lineCap='round';x.strokeStyle='#2b2a17';x.lineWidth=5;x.beginPath();x.moveTo(w/2,w);x.lineTo(w/2,20);x.stroke();
    for(let i=0;i<230;i++){const t=r(),y=w-8-t*(w-30),side=r()<.5?-1:1,l=(36+70*Math.sin(Math.PI*Math.min(1,t*.8+.22)))*(.6+.5*r()),a=-(.35+r()*.75);x.strokeStyle=`hsl(${118+r()*26},${32+r()*26}%,${16+r()*24}%)`;x.lineWidth=2.4+r()*3.2;x.beginPath();x.moveTo(w/2,y);x.quadraticCurveTo(w/2+side*l*.5,y+a*l*.35,w/2+side*l*Math.cos(a),y+a*l*.9);x.stroke()}},true);
  sprig.colorSpace=T.SRGBColorSpace;
  const quad=[0,1].map(i=>new T.PlaneGeometry(.78,.86,1,1).translate(0,.36,0).rotateY(i*Math.PI/2));const sg=T.mergeGeometries(quad);{const n=sg.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0)}
  const N=q.hi?15000:9500,im=new T.InstancedMesh(sg,litPatch(new T.MeshStandardMaterial({map:sprig,alphaTest:.42,side:T.DoubleSide,roughness:.75,envMapIntensity:.6}),'leaf'),N);im.material.alphaToCoverage=true;
  const cdf=[];let ac=0;for(let i=0;i<200;i++){const y=H*(i+.5)/200;ac+=R(y)+.15;cdf.push(ac)}
  const o=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3(),c=new T.Color(),qn=new T.Quaternion();
  const rings=[6.35,12.25,17.7];
  for(let i=0;i<N;i++){let y,ex=0;if(i<N*.16){y=rings[i%3]+(rnd()-.5)*.55;ex=.16+rnd()*.2}else{const u=rnd()*ac;let k=0;while(cdf[k]<u)k++;y=H*(k+rnd())/200}
    const a=rnd()*6.2832,r=Math.max(.03,R(y)-.16+ex+rnd()*.1);dir.set(Math.sin(a),-.25+rnd()*.75,Math.cos(a)).normalize();dir.x+=(rnd()-.5)*.9;dir.z+=(rnd()-.5)*.9;dir.normalize();
    o.position.set(Math.sin(a)*r,y,Math.cos(a)*r);qn.setFromUnitVectors(up,dir);o.quaternion.copy(qn);o.rotateY(rnd()*6.28);const s=(.62+rnd()*.5)*(y>21?.62:1);o.scale.set(s,s,s);o.updateMatrix();im.setMatrixAt(i,o.matrix);
    c.setHSL(.33+rnd()*.05,.38+rnd()*.25,.30+rnd()*.26);im.setColorAt(i,c)}
  im.frustumCulled=false;G.add(im);

  // curtain lights: warm bulbs on vertical strings
  const pts=[],sd=[];const step=q.hi?.235:.285;
  for(let y0=0;y0<H-.1;){const y1=Math.min(H-.1,y0+3.1);const n=Math.max(6,Math.round(2*Math.PI*R((y0+y1)/2)/(q.hi?.31:.37)));
    for(let s=0;s<n;s++){const a0=s/n*6.2832+rnd()*.05,ph=rnd();for(let y=y0+rnd()*step;y<y1;y+=step*(.8+rnd()*.4)){const a=a0+(rnd()-.5)*.03,r=R(y)+.13+rnd()*.16;pts.push(Math.sin(a)*r,y,Math.cos(a)*r);sd.push(rnd(),ph)}}y0=y1}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(pts,3));pg.setAttribute('sd',new T.Float32BufferAttribute(sd,2));
  const bulbs=new T.Points(pg,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec2 sd;uniform float uT,uLit,uPx,uPulse;varying float b;varying float k;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
      float m=smoothstep(uLit+.5,uLit-.5,position.y+sd.x*1.6);float tw=.62+.38*sin(uT*(1.1+sd.x*2.6)+sd.x*40.);float sp=pow(max(0.,sin(uT*.7+sd.y*62.+position.y*.55)),14.);
      float s=uPx*.105/-v.z;b=m*(tw+sp*1.6+uPulse*1.4)*min(1.,s*s/5.5+.10);k=sd.x;gl_PointSize=max(2.3,s*1.9);}`,
    fragmentShader:`varying float b;varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*4.5);vec3 c=mix(vec3(1.,.60,.20),vec3(1.,.80,.46),k);gl_FragColor=vec4((c*a+vec3(1.,.95,.8)*exp(-d*d*22.))*b*2.3,1.);}`}));
  bulbs.frustumCulled=false;G.add(bulbs);

  // star: a wire burst, slightly tilted like the real one
  const star=new T.Group();star.position.y=H+1.05;const bar=[];const D=[[0,1,0,1.25],[.95,.31,0,1.05],[-.95,.31,0,1.05],[.59,-.81,0,1.05],[-.59,-.81,0,1.05],[0,.3,.95,.85],[0,.3,-.95,.85],[.5,.62,.6,.6],[-.5,.62,-.6,.6],[.5,-.2,-.84,.6],[-.5,-.2,.84,.6]];
  for(const[x,y,z,l]of D){const g=new T.ConeGeometry(.085,l,6).translate(0,l/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,new T.Vector3(x,y,z).normalize()));bar.push(g.toNonIndexed())}
  bar.push(new T.IcosahedronGeometry(.2,1));bar.push(new T.CylinderGeometry(.05,.07,1.1,8).translate(0,-.85,0).toNonIndexed());
  const starMat=new T.MeshBasicMaterial({color:0xffffff});star.add(new T.Mesh(T.mergeGeometries(bar.map(g=>{g=g.index?g.toNonIndexed():g;return g})),starMat));
  const halo=new T.Sprite(new T.SpriteMaterial({map:canvas(256,256,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,236,180,.85)');g.addColorStop(.12,'rgba(255,214,130,.3)');g.addColorStop(.45,'rgba(255,180,80,.05)');g.addColorStop(1,'rgba(255,170,60,0)');x.fillStyle=g;x.fillRect(0,0,w,w);x.globalCompositeOperation='lighter';for(const[a,l]of[[0,1],[Math.PI/2,1],[.78,.45],[-.78,.45]]){x.save();x.translate(w/2,w/2);x.rotate(a);const s=x.createLinearGradient(-w/2*l,0,w/2*l,0);s.addColorStop(0,'rgba(255,220,150,0)');s.addColorStop(.5,'rgba(255,240,200,.75)');s.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=s;x.fillRect(-w/2,-1.3,w,2.6);x.restore()}},true),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
  halo.scale.setScalar(9);star.add(halo);star.rotation.set(.12,.25,.16);G.add(star);
  G.userData={star:v=>{starMat.color.setRGB(.10+3.4*v,.09+3*v,.07+1.9*v);halo.material.opacity=Math.min(1,v);halo.scale.setScalar(7+3*v)}};
  return G;
}
