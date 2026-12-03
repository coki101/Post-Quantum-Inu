/* PQ-001 sculpt: original parametric meshes. No reference-image pixels.
   Smooth union of anatomical volumes, sampled radially; all normals are
   calculated from the implicit surface so the muzzle and cheeks join naturally. */
const TAU=2*Math.PI;
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const center=[0,1.66,.08];
const volumes=[[[0,1.73,.015],[.565,.495,.515]],[[0,1.48,.06],[.55,.335,.455]],[[.26,1.54,.12],[.325,.28,.36]],[[-.26,1.54,.12],[.325,.28,.36]],[[0,1.54,.49],[.325,.215,.40]],[[0,1.395,.50],[.29,.135,.29]]];
function ellipsoid(p,c,s){return (Math.hypot(...p.map((v,i)=>(v-c[i])/s[i]))-1)*Math.min(...s)}
function union(a,b,k=.095){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
function sdf(p){let d=1e3;for(const [c,s] of volumes)d=union(d,ellipsoid(p,c,s));return d}
function surface(a,b){const dir=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];let low=0,high=1.4;for(let i=0;i<17;i++){const m=(low+high)*.5,p=center.map((v,k)=>v+dir[k]*m);if(sdf(p)>0)high=m;else low=m}const p=center.map((v,k)=>v+dir[k]*(low+high)*.5);const e=.002;const n=norm(p.map((_,k)=>{let l=p.slice(),r=p.slice();l[k]-=e;r[k]+=e;return sdf(r)-sdf(l)}));return [p,n]}
let cache;
function head(){if(cache)return cache;const nu=72,nv=48,grid=[];for(let i=0;i<=nu;i++){let row=[];for(let j=0;j<=nv;j++)row.push(surface(i*TAU/nu,j*Math.PI/nv));grid.push(row)}const out=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];for(const v of [a,b,c,a,c,d])out.push(...v[0],...v[1])}return cache=new Float32Array(out)}
function coat(){let seed=173;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};const mesh=head(),out=[];for(let i=0;i<22000;i++){const j=Math.floor(random()*(mesh.length/18))*18;let a=random(),b=random();if(a+b>1){a=1-a;b=1-b}const p=[0,1,2].map(k=>mesh[j+k]*(1-a-b)+mesh[j+k+6]*a+mesh[j+k+12]*b),n=norm([0,1,2].map(k=>mesh[j+3+k]*(1-a-b)+mesh[j+9+k]*a+mesh[j+15+k]*b));if(p[2]>.73||p[1]>2.19)continue;const width=.00065+random()*.0010,len=(p[1]<1.60?.065:.032)*(.55+random()), tangent=norm([n[2],0,-n[0]]),flow=norm([n[0]*n[1],n[1]*n[1]-1,n[2]*n[1]]);const base=p.map((v,k)=>v+n[k]*.001);const tip=base.map((v,k)=>v+n[k]*len+flow[k]*len*.50);for(const q of [base.map((v,k)=>v+tangent[k]*width),base.map((v,k)=>v-tangent[k]*width),tip])out.push(...q,...n)}return new Float32Array(out)}
function bevel(){const out=[],n=5,r=.18;const point=(axis,sign,a,b)=>{const p=[0,0,0];p[axis]=sign;p[(axis+1)%3]=a;p[(axis+2)%3]=b;const core=p.map(v=>Math.max(-1+r,Math.min(1-r,v))),normal=norm(p.map((v,i)=>v-core[i]));return [core.map((v,i)=>v+normal[i]*r),normal]};for(let axis=0;axis<3;axis++)for(const sign of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-1+2*i/n,y=-1+2*j/n,d=2/n,A=point(axis,sign,x,y),B=point(axis,sign,x+d,y),C=point(axis,sign,x+d,y+d),D=point(axis,sign,x,y+d);for(const v of [A,B,C,A,C,D])out.push(...v[0],...v[1])}return new Float32Array(out)}
export function sculptMesh(kind){if(kind==='head')return head();if(kind==='coat')return coat();if(kind==='bevel')return bevel();return null}
