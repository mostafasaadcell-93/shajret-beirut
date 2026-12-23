import * as T from './three.js';
export const U={uT:{value:0},uLit:{value:-1},uPx:{value:900},uPulse:{value:0}};
export function rand(s){return()=>(s=(s*16807)%2147483647)/2147483647}
export function canvas(w,h,draw,alpha){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=8;if(alpha)t.colorSpace=T.SRGBColorSpace;return t}
export const M4=(x,y,z,ry=0,s=1)=>new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationY(ry)).multiply(new T.Matrix4().makeScale(s,s,s));
/* emissive light only appears once the switch-on wave has passed that height */
export function litPatch(m,kind){m.onBeforeCompile=s=>{s.uniforms.uLit=U.uLit;s.uniforms.uT=U.uT;s.uniforms.uPulse=U.uPulse;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec4 q=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   q=instanceMatrix*q;
   #endif
   vWP=(modelMatrix*q).xyz;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vWP;uniform float uLit,uT,uPulse;float hh(vec3 p){return fract(sin(dot(p,vec3(12.7,78.2,37.7)))*43758.5);}
   float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
   .replace('#include <emissivemap_fragment>',kind==='leaf'?`#include <emissivemap_fragment>
     {float on=smoothstep(uLit+.6,uLit-.6,vWP.y);float n=nn(vWP*3.1)*.65+nn(vWP*8.)*.55;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.24)*on*(.10+1.35*n*n)*(1.+uPulse*.5);}`
     :`#include <emissivemap_fragment>
     totalEmissiveRadiance*=smoothstep(uLit+.4,uLit-.4,vWP.y)*(1.+uPulse*.6);`)};return m}
/* a thin tube with mitred corners along a polyline */
export function sweep(p,closed,r,n){p=p.filter((v,i)=>!i||v.distanceToSquared(p[i-1])>1e-6);if(closed&&p[0].distanceToSquared(p[p.length-1])<1e-6)p.pop();const N=p.length,pos=[],nor=[];const A=new T.Vector3(),B=new T.Vector3(),t=new T.Vector3();
  const nrm=new T.Vector3();for(let i=0;i<N;i++){const a=p[i],b=p[(i+1)%N];nrm.x+=(a.y-b.y)*(a.z+b.z);nrm.y+=(a.z-b.z)*(a.x+b.x);nrm.z+=(a.x-b.x)*(a.y+b.y)}if(nrm.lengthSq()<1e-9){nrm.subVectors(p[1],p[0]).normalize();nrm.set(nrm.y,nrm.z,nrm.x+.3)}nrm.normalize();
  const rings=p.map((v,i)=>{const a=closed?p[(i-1+N)%N]:p[Math.max(0,i-1)],b=closed?p[(i+1)%N]:p[Math.min(N-1,i+1)];A.subVectors(v,a);B.subVectors(b,v);if(A.lengthSq()<1e-9)A.copy(B);if(B.lengthSq()<1e-9)B.copy(A);A.normalize();B.normalize();const cs=Math.max(.35,Math.sqrt((1+A.dot(B))/2));t.addVectors(A,B).normalize();const sd=new T.Vector3().crossVectors(t,nrm).normalize().multiplyScalar(1/cs),up=nrm.clone();
    return Array.from({length:n},(_,k)=>{const a=k/n*6.2832,d=sd.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a));return[v.clone().addScaledVector(d,r),d.normalize()]})});
  const M=closed?N:N-1;for(let i=0;i<M;i++){const a=rings[i],b=rings[(i+1)%N];for(let k=0;k<n;k++){const l=(k+1)%n;for(const q of[a[k],a[l],b[k],b[k],a[l],b[l]]){pos.push(q[0].x,q[0].y,q[0].z);nor.push(q[1].x,q[1].y,q[1].z)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));return g}
/* box-projected UVs in metres, so stone blocks keep their size on every wall */
export function boxUV(g,s){g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));let a,b;if(Y>X&&Y>Z){a=p.getX(i);b=p.getZ(i)}else if(X>Z){a=p.getZ(i);b=p.getY(i)}else{a=p.getX(i);b=p.getY(i)}uv[i*2]=a/s;uv[i*2+1]=b/s}g.setAttribute('uv',new T.BufferAttribute(uv,2));for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g}
