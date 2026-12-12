/* creatures3d.js: original low-poly toon models for the 14 Yggdrasil friends, plus props.
   Everything is built from spheres, cones and cylinders with an ink outline, so it stays light and sharp.
   Models face +Z, stand on y=0, and are measured in world units (the wanderer is about 1.7 tall).
   API: YGG3D.make(id) -> Group, YGG3D.pose(g,state,t,speed), YGG3D.accessorise(g,name), YGG3D.tint(g,variant),
        YGG3D.prop(kind) -> Group with userData.update(t), YGG3D.list, YGG3D.PROPS, YGG3D.POSES, YGG3D.ACC, YGG3D.VARIANTS */
(function(){
"use strict";
const T=window.THREE;if(!T)return;
let GM=null,INK=null;
function init(){if(GM)return;const d=new Uint8Array([70,70,70,255,160,160,160,255,255,255,255,255]);GM=new T.DataTexture(d,3,1,T.RGBAFormat);GM.minFilter=GM.magFilter=T.NearestFilter;GM.needsUpdate=true;INK=new T.MeshBasicMaterial({color:0x10131c,side:T.BackSide})}
const mat=(c,o)=>{init();const m=new T.MeshToonMaterial(Object.assign({color:c,gradientMap:GM},o||{}));m.userData.c0=m.color.clone();return m};
const bas=c=>new T.MeshBasicMaterial({color:c});
function P(geo,col,k){init();const g=new T.Group(),m=new T.Mesh(geo,typeof col==="number"?mat(col):col);g.add(m);if(k!==0){const o=new T.Mesh(geo,INK);o.scale.setScalar(k||1.08);g.add(o)}return g}
const ell=(r,c,sx,sy,sz,k)=>{const g=P(new T.SphereGeometry(r,10,8),c,k);g.scale.set(sx||1,sy||1,sz||1);return g};
const cone=(r,h,c,k)=>P(new T.ConeGeometry(r,h,8),c,k);
const cyl=(a,b,h,c,k)=>P(new T.CylinderGeometry(a,b,h,8),c,k);
const box=(w,h,d,c,k)=>P(new T.BoxGeometry(w,h,d),c,k);
const tor=(R,r,c,k)=>P(new T.TorusGeometry(R,r,6,18),c,k);
const at=(p,o,x,y,z)=>{o.position.set(x||0,y||0,z||0);p.add(o);return o};
const G=()=>new T.Group();
function eyes(h,x,y,z,r,ud){const mk=s=>{const e=G();const b=new T.Mesh(new T.SphereGeometry(r,8,6),bas(0x0b0d14)),hl=new T.Mesh(new T.SphereGeometry(r*.36,6,4),bas(0xffffff));hl.position.set(r*.25,r*.38,r*.72);e.add(b,hl);e.position.set(s*x,y,z);h.add(e);return e};(ud.eyes=ud.eyes||[]).push(mk(1),mk(-1))}
function glowTex(){if(glowTex.t)return glowTex.t;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,"rgba(255,220,140,1)");r.addColorStop(.35,"rgba(255,150,60,.55)");r.addColorStop(1,"rgba(255,120,30,0)");g.fillStyle=r;g.fillRect(0,0,64,64);return glowTex.t=new T.CanvasTexture(c)}

/* ---------- ears and tails shared by the four-legged animals ---------- */
function ears(head,o,ud,H){const t=o.ear;if(!t)return;const c=o.earCol!=null?o.earCol:o.col,inn=o.earIn,S=o.earS||1;
 for(const s of[1,-1]){let e;
  if(t==="round"){e=ell(H*.34*S,c,1,1,.4);e.position.set(s*H*.62,H*.82,-H*.12);e.rotation.z=-s*.35;if(inn)at(e,ell(H*.2*S,inn,1,1,.3,0),0,0,H*.08)}
  else if(t==="cone"){e=cone(H*.26*S,H*.6*S,c);e.position.set(s*H*.5,H*.95,-H*.1);e.rotation.z=-s*.3}
  else if(t==="long"){e=ell(H*.2,c,.8,3.6,.5);e.position.set(s*H*.3,H*1.55,-H*.15);e.rotation.z=-s*.12;if(inn)at(e,ell(H*.14,inn,.6,3,.3,0),0,0,H*.06)}
  else if(t==="floppy"){e=ell(H*.3,c,.6,1.5,.45);e.position.set(s*H*.82,H*.15,-H*.05);e.rotation.z=s*.25}
  else{e=ell(H*.22,c,1,1,.5);e.position.set(s*H*.6,H*.8,-H*.1)}
  head.add(e);e.userData.r0=e.rotation.z;e.userData.s=s;ud.ears.push(e)}}
function tail(rig,o,ud,x,y,z,B){const t=G();t.position.set(x,y,z);rig.add(t);ud.tail=t;const c=o.tailCol!=null?o.tailCol:o.col,ty=o.tail;
 if(ty==="rat"){for(let i=0;i<6;i++)at(t,ell(.035,c,1,1,2.6,0),0,-.02*i*i*.5-.02,-.1-i*.17)}
 else if(ty==="tuft"){const a=o.tailA!=null?o.tailA:-2.36,len=o.tailL||B*1.4,dy=Math.cos(a),dz=Math.sin(a);const m=at(t,cyl(B*.11,B*.15,len,c),0,dy*len/2,dz*len/2);m.rotation.x=a;at(t,ell(B*.2,o.tailTip!=null?o.tailTip:c,1,1,1.2),0,dy*len,dz*len)}
 else if(ty==="fluff"){at(t,ell(B*.42,c,.8,.8,1.7),0,-B*.1,-B*.5)}
 else if(ty==="cotton"){at(t,ell(B*.45,c,1,1,1),0,0,-B*.2)}
 else if(ty==="curl"){let p=t;for(let i=0;i<5;i++){const q=G();q.position.set(0,i?B*.9:0,0);q.rotation.x=i===0?-.25:.55;p.add(q);at(q,cyl(B*.12,B*.12,B*.9,c),0,B*.45,0);p=q}}
 else if(ty==="flow"){const cc=o.tailCols||[c];for(let i=0;i<cc.length;i++){const f=at(t,cone(B*.2,B*1.7,cc[i]),(i-(cc.length-1)/2)*B*.17,-B*.85,-B*.15);f.rotation.z=Math.PI;f.rotation.x=.22}}
 else at(t,ell(B*.18,c,1,1,1),0,0,-B*.1)}

/* ---------- the generic four-legged builder ---------- */
function quad(id,o){const g=G(),rig=at(g,G()),ud=g.userData={id,rig,legs:[],ears:[],eyes:[],kind:"quad"};
 const B=o.B,L=o.L,H=o.H,legL=o.legL,by=legL+B*.25,hz=L*B;ud.legL=legL;ud.size=B*2;
 const body=at(rig,ell(B,o.col,L,.88,1),0,by,0);ud.body=body;
 if(o.belly)at(rig,ell(B*.96,o.belly,L*.85,.78,.93,0),0,by-B*.2,0);
 const lc=o.legCol!=null?o.legCol:o.col,hc=o.hoof!=null?o.hoof:lc;
 [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([sx,sz])=>{const p=at(rig,G(),sx*B*.62,legL,sz*hz*.58);at(p,cyl(o.legR,o.legR*.85,legL,lc),0,-legL/2,0);at(p,ell(o.legR*1.25,hc,1,.62,1.35),0,-legL+o.legR*.35,o.legR*.35);ud.legs.push(p)});
 const nA=o.neckA!=null?o.neckA:.5,nL=o.neck||0,nx=by+B*.35,nz=hz*.78;let hy,hzz;
 if(nL>0){const nr=o.neckR||B*.42;const neck=at(rig,ell(nr,o.neckCol!=null?o.neckCol:o.col,1,nL/nr/2+.3,1),0,nx+Math.cos(nA)*nL/2,nz+Math.sin(nA)*nL/2);neck.rotation.x=nA;ud.neck=neck;hy=nx+Math.cos(nA)*nL;hzz=nz+Math.sin(nA)*nL+H*.35}
 else{hy=by+B*.3;hzz=hz*.92+H*.3}
 const head=at(rig,G(),0,hy,hzz);ud.head=head;ud.hr=H;ud.hTop=H*.95;ud.hx0=0;
 const hc2=o.headCol!=null?o.headCol:o.col;at(head,ell(H,hc2,1,.95,1.05));
 if(o.snout){const sr=H*o.snout[1];at(head,ell(sr,o.snout[2],1,.85,o.snout[0]/2/sr),0,-.18*H,H*.55+o.snout[0]*.45);at(head,ell(sr*.42,o.noseCol!=null?o.noseCol:0x2a2024,1,.8,.7),0,-.1*H,H*.55+o.snout[0]*.92)}
 eyes(head,H*.5,H*.22,H*.78,H*.13,ud);ears(head,o,ud,H);
 tail(rig,o,ud,0,by+B*.25,-hz*.95,B);
 if(o.x)o.x({g,rig,ud,B,L,H,by,hz,head,body,o,nx,nz,nA,nL});
 return g}

const RAINBOW=[0xff6b8b,0xffa94d,0xffe066,0x69db7c,0x4dabf7,0x9775fa,0xf783ac];
const Q={
 rat:{col:0x9aa0ad,belly:0xe9e3dc,B:.3,L:1.5,legL:.17,legR:.05,H:.21,snout:[.3,.5,0xc4c8d2],noseCol:0xf0a8b8,ear:"round",earS:1.7,earIn:0xf0a8b8,tail:"rat",tailCol:0xf0a8b8,hoof:0xf0a8b8,
  x:c=>{for(const s of[1,-1])for(let i=0;i<3;i++){const w=at(c.head,cyl(.006,.006,.3,0xe8e8f0,0),s*c.H*.55,-.12*c.H-i*.02,c.H*1.0);w.rotation.z=s*(1.25+i*.15);w.position.x=s*c.H*.7}}},
 ox:{col:0x7b5233,belly:0xa07a50,B:.78,L:1.45,legL:.8,legR:.17,neck:.3,neckA:1.1,H:.46,snout:[.4,.72,0xd9b99a],ear:"cone",earS:.9,hoof:0x2a1e16,tail:"tuft",tailTip:0x2a1e16,
  x:c=>{for(const s of[1,-1]){const h=at(c.head,G(),s*c.H*.75,c.H*.7,-c.H*.1);h.rotation.z=-s*.9;at(h,cone(c.H*.16,c.H*.9,0xf1e6c8),0,c.H*.4,0).rotation.x=0;at(h,cone(c.H*.1,c.H*.4,0xf1e6c8),0,c.H*.95,c.H*.0)}
   at(c.rig,ell(c.B*.55,c.o.col,1.1,.9,1),0,c.by+c.B*.75,c.hz*.5);at(c.head,tor(c.H*.2,.025,0xe0b030,0),0,-.3*c.H,c.H*1.95).rotation.x=0}},
 tiger:{col:0xe8892c,belly:0xf6ecd8,B:.56,L:1.75,legL:.55,legR:.13,neck:.15,neckA:1.0,H:.43,snout:[.3,.62,0xf6ecd8],ear:"round",earIn:0xf6ecd8,hoof:0xf6ecd8,tail:"tuft",tailTip:0x1a1410,tailL:1.1,tailA:-2.5,
  x:c=>{for(let i=0;i<7;i++){const z=(-.85+i*.28)*c.hz*.9,k=Math.sqrt(Math.max(.05,1-(z/c.hz)*(z/c.hz)));const t=tor(1,.07,0x1a1410,0);t.scale.set(c.B*k*1.01,c.B*.88*k*1.01,1);at(c.rig,t,0,c.by,z)}
   for(let i=-1;i<=1;i++)at(c.head,box(.03,c.H*.35,.02,0x1a1410,0),i*c.H*.18,c.H*.62,c.H*.78).rotation.x=-.5}},
 rabbit:{col:0xf4efe8,belly:0xffffff,B:.4,L:1.15,legL:.24,legR:.09,H:.3,snout:[.14,.65,0xfff4f4],noseCol:0xf08aa0,ear:"long",earIn:0xf6b8c8,tail:"cotton",tailCol:0xffffff,hoof:0xf4efe8,
  x:c=>{for(const s of[1,-1])at(c.rig,ell(c.B*.62,c.o.col,.6,1.1,1.3),s*c.B*.72,c.by-c.B*.05,-c.hz*.5)}},
 horse:{col:0x9a5a32,belly:0xb06c40,B:.62,L:1.9,legL:1.15,legR:.1,neck:.95,neckA:.62,neckR:.26,H:.32,snout:[.6,.66,0xb06c40],ear:"cone",earS:.7,hoof:0x2a1e16,tail:"flow",tailCol:0x2a1a12,
  x:c=>{for(let i=0;i<6;i++){const f=i/5,m=at(c.rig,box(.07,.2,.22,0x2a1a12),0,c.nx+Math.cos(c.nA)*c.nL*f+.18,c.nz+Math.sin(c.nA)*c.nL*f-.17);m.rotation.x=c.nA}at(c.head,cone(.05,.16,0x2a1a12),0,c.H*.95,c.H*.3)}},
 sheep:{col:0xf3efe6,belly:0xf3efe6,B:.5,L:1.3,legL:.42,legR:.07,H:.26,headCol:0x3a3532,legCol:0x3a3532,hoof:0x2a2522,snout:[.2,.6,0x4a4440],ear:"floppy",earCol:0x3a3532,tail:"fluff",tailCol:0xf3efe6,
  x:c=>{const pts=[[0,1,0],[.9,.7,.2],[-.9,.7,.2],[.9,.5,-.5],[-.9,.5,-.5],[0,.9,-.8],[0,.9,.8],[1,.1,.6],[-1,.1,.6],[1,.1,-.6],[-1,.1,-.6],[.4,1,.5],[-.4,1,.5],[.4,1,-.5],[-.4,1,-.5]];for(const[x,y,z]of pts)at(c.rig,ell(c.B*.52,0xfbf8f0,1,1,1),x*c.B*.75,c.by+y*c.B*.7,z*c.hz*.7);at(c.head,ell(c.H*.7,0xfbf8f0,1,.7,.7),0,c.H*.85,-c.H*.2)}},
 monkey:{col:0x8a5a3a,belly:0xd8b48e,B:.33,L:1.2,legL:.52,legR:.075,H:.27,ear:"round",earS:1.4,earIn:0xe6c3a0,tail:"curl",tailCol:0x6e4528,hoof:0x6e4528,
  x:c=>{at(c.head,ell(c.H*.72,0xe6c3a0,1,.8,.6),0,-.12*c.H,c.H*.6);at(c.head,ell(c.H*.3,0x2a2024,1.4,.6,.5,0),0,-.3*c.H,c.H*1.05);at(c.head,ell(c.H*.5,0x6e4528,1.2,.45,.7),0,c.H*.62,c.H*.35)}},
 dog:{col:0xc99556,belly:0xf2e0c0,B:.42,L:1.4,legL:.46,legR:.1,neck:.16,neckA:1.0,H:.3,snout:[.34,.52,0xf2e0c0],ear:"floppy",earCol:0x7a4a26,tail:"tuft",tailTip:0xf2e0c0,tailA:-.9,tailL:.7,
  x:c=>{at(c.rig,ell(c.B*.5,0x7a4a26,.25,1,1.3),c.B*.95,c.by+c.B*.1,-c.hz*.1);const k=tor(c.B*.5,.03,0xd9433a,0);k.rotation.x=Math.PI/2-.4;at(c.rig,k,0,c.by+c.B*.55,c.hz*.7)}},
 boar:{col:0x5a4a44,belly:0x7a6a60,B:.56,L:1.45,legL:.36,legR:.12,H:.38,snout:[.42,.76,0x8a7468],noseCol:0xe8a0a8,ear:"cone",earS:.9,hoof:0x1a1410,tail:"short",
  x:c=>{for(let i=0;i<7;i++){const z=(.8-i*.26)*c.hz*.8;at(c.rig,cone(.07,.28,0x1a1410),0,c.by+c.B*(.88-(z/c.hz)*(z/c.hz)*.6)+.05,z)}
   for(const s of[1,-1]){const t=at(c.head,cone(.045,.3,0xfff4dc),s*c.H*.38,-.32*c.H,c.H*1.25);t.rotation.x=-.9;t.rotation.z=-s*.5}at(c.head,ell(c.H*.36,0xe8a0a8,1,.9,.4),0,-.12*c.H,c.H*2.05)}},
 lion:{col:0xd9a24a,belly:0xf0d9a0,B:.56,L:1.65,legL:.6,legR:.14,neck:.12,neckA:1.0,H:.4,snout:[.28,.6,0xf0d9a0],noseCol:0x6a3a2a,ear:"small",earCol:0xd9a24a,hoof:0xf0d9a0,tail:"tuft",tailTip:0x6a4018,tailL:1.2,tailA:-2.4,
  x:c=>{at(c.head,ell(c.H*1.3,0x8a5a22,1,1.05,.8),0,-.02*c.H,-.32*c.H);for(let i=0;i<12;i++){const a=i/12*6.283,k=at(c.head,cone(c.H*.3,c.H*.6,i%2?0x9a6528:0x7a4a18),Math.cos(a)*c.H*1.12,Math.sin(a)*c.H*1.12,-.2*c.H);k.rotation.z=a-Math.PI/2}}},
 unicorn:{col:0xfdf6ff,belly:0xf3e8fb,B:.58,L:1.7,legL:1.05,legR:.095,neck:.85,neckA:.56,neckR:.25,H:.3,snout:[.5,.64,0xf3e8fb],noseCol:0xe89ab8,ear:"cone",earS:.7,hoof:0xffd86a,tail:"flow",tailCols:[0xf783ac,0x9775fa,0x4dabf7],
  x:c=>{const h=at(c.head,G(),0,c.H*.85,c.H*.5);h.rotation.x=.5;at(h,cone(c.H*.13,c.H*1.0,0xffd86a),0,c.H*.5,0);for(let i=0;i<3;i++){const r=tor(c.H*(.1-i*.022),.012,0xffa94d,0);r.rotation.x=Math.PI/2;at(h,r,0,c.H*(.2+i*.22),0)}
   for(let i=0;i<7;i++){const f=i/6;at(c.rig,ell(.12,RAINBOW[i],.8,1.25,1.1),0,c.nx+Math.cos(c.nA)*c.nL*f+.1,c.nz+Math.sin(c.nA)*c.nL*f-.16)}at(c.head,ell(c.H*.28,RAINBOW[0],1,1,.3,0),c.H*.7,-.1*c.H,c.H*.5)}}
};

/* ---------- special bodies ---------- */
function snake(){const g=G(),rig=at(g,G()),ud=g.userData={id:"snake",rig,legs:[],ears:[],eyes:[],kind:"snake",segs:[],legL:0,size:1};const N=20;
 for(let i=0;i<N;i++){const r=.26*(1-i/N*.78),c=i%4===0?0xe2c85a:(i%2?0x5fae4a:0x3f8a38);const s=at(rig,ell(r,c,1,.95,1.25),0,r*.95,-i*.3);s.userData.i=i;ud.segs.push(s)}
 const head=at(rig,G(),0,.36,.34);ud.head=head;ud.hr=.26;ud.hTop=.24;ud.hx0=0;at(head,ell(.3,0x4aa040,1,.8,1.15));eyes(head,.17,.12,.2,.075,ud);
 const tg=at(head,G(),0,-.06,.36);ud.tongue=tg;for(const s of[1,-1]){const t=at(tg,box(.012,.012,.2,0xe03a4a,0),s*.03,0,.1);t.rotation.y=s*.3}
 for(let i=0;i<3;i++)at(head,ell(.04,0x2a5a22,1,.5,1,0),(i-1)*.1,.18,-.06);return g}
function dragon(){const g=G(),rig=at(g,G()),ud=g.userData={id:"dragon",rig,legs:[],ears:[],eyes:[],kind:"dragon",segs:[],wings:[],legL:.5,size:1.4};const N=14;
 for(let i=0;i<N;i++){const r=.42*(1-i/N*.7),y=.62+r*.4,s=at(rig,G(),0,y,-i*.38);s.userData.i=i;at(s,ell(r,0x3fbf8a,1,.95,1.25));at(s,ell(r*.78,0xf0c85a,1,.5,1.1,0),0,-r*.55,.02);at(s,cone(r*.28,r*.7,0xf0c85a),0,r*.98,0);ud.segs.push(s)}
 const head=at(rig,G(),0,1.0,.55);ud.head=head;ud.hr=.42;ud.hTop=.4;ud.hx0=0;at(head,ell(.42,0x3fbf8a,1,.9,1.1));at(head,ell(.26,0x4fd09a,1,.8,1.1),0,-.1,.42);at(head,ell(.1,0x1a3a2a,1,.7,.7,0),.09,-.04,.78);at(head,ell(.1,0x1a3a2a,1,.7,.7,0),-.09,-.04,.78);
 eyes(head,.22,.16,.34,.1,ud);for(const s of[1,-1]){const h=at(head,cone(.07,.5,0xf0c85a),s*.2,.38,-.1);h.rotation.x=-.8;h.rotation.z=-s*.2;for(let k=0;k<2;k++){const w=at(head,cyl(.012,.006,.9,0xf0c85a,0),s*.18,-.1,.65);w.rotation.z=s*(1.1+k*.35);w.rotation.x=.5;w.position.x=s*(.3+k*.0)}}
 for(let i=0;i<4;i++)at(head,cone(.09,.3,i%2?0xd9533f:0xf0c85a),0,.2-i*.04,-.3-i*.16).rotation.x=-1.9;
 [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([sx,sz])=>{const p=at(rig,G(),sx*.34,.5,sz>0?-.4:-2.6);at(p,cyl(.1,.07,.5,0x3fbf8a),0,-.25,0);at(p,ell(.13,0xf0c85a,1,.6,1.4),0,-.48,.06);ud.legs.push(p)});
 for(const s of[1,-1]){const w=G();w.scale.x=s;w.position.set(s*.12,1.05,-1.1);rig.add(w);at(w,cyl(.035,.03,2.4,0xd9533f),1.2,0,0).rotation.z=Math.PI/2;
  const gm=new T.BufferGeometry(),v=new Float32Array([0,0,.1, 2.4,.05,-.2, 1.7,-.05,-1.5, 0,0,-1.2, 0,0,.1, 1.7,-.05,-1.5]);gm.setAttribute("position",new T.BufferAttribute(v,3));gm.computeVertexNormals();
  const mem=new T.Mesh(gm,mat(0xe86a52,{side:T.DoubleSide}));w.add(mem);ud.wings.push(w)}
 return g}
function rooster(){const g=G(),rig=at(g,G()),ud=g.userData={id:"rooster",rig,legs:[],ears:[],eyes:[],kind:"bird",legL:.55,size:.9};
 const b=at(rig,ell(.42,0xb5472a,1,.9,1.25),0,.95,0);b.rotation.x=-.25;ud.body=b;at(rig,ell(.34,0xe8a23a,.95,.9,.8),0,.95,.28).rotation.x=-.25;
 for(const s of[1,-1]){const w=at(rig,ell(.3,0x8a2f1a,.35,.75,1.15),s*.4,.98,-.02);w.rotation.z=-s*.12;w.userData.s=s;ud.wings=ud.wings||[];ud.wings.push(w)}
 const neck=at(rig,ell(.2,0xe8a23a,1,1.4,1),0,1.32,.38);neck.rotation.x=.3;
 const head=at(rig,G(),0,1.65,.5);ud.head=head;ud.hr=.22;ud.hTop=.22;ud.hx0=0;at(head,ell(.22,0xf3d9a8,1,1,1.05));at(head,cone(.07,.2,0xf0c030),0,-.02,.26).rotation.x=Math.PI/2;at(head,ell(.06,0xd9272e,1,1.4,.8),0,-.14,.2);eyes(head,.13,.06,.16,.045,ud);
 for(let i=0;i<3;i++)at(head,cone(.06,.16+(i===1?.06:0),0xd9272e),0,.22,(i-1)*.1);
 for(let i=0;i<5;i++){const o=at(rig,G(),0,1.1,-.45);o.rotation.z=(i-2)*.3;const in2=at(o,G());in2.rotation.x=-.95;at(in2,cone(.1,.95,[0x2a8a5a,0x1f6fa8,0x2a8a5a,0xe8a23a,0xd9533f][i]),0,.48,0)}
 for(const s of[1,-1]){const p=at(rig,G(),s*.15,.55,.04);at(p,cyl(.035,.03,.55,0xe0b030),0,-.27,0);for(let k=-1;k<=1;k++){const t=at(p,cone(.025,.16,0xe0b030,0),k*.05,-.54,.07);t.rotation.x=Math.PI/2}ud.legs.push(p)}
 return g}

/* ---------- list, sizes, make ---------- */
const BUILD={rat:()=>quad("rat",Q.rat),ox:()=>quad("ox",Q.ox),tiger:()=>quad("tiger",Q.tiger),rabbit:()=>quad("rabbit",Q.rabbit),dragon,snake,horse:()=>quad("horse",Q.horse),sheep:()=>quad("sheep",Q.sheep),monkey:()=>quad("monkey",Q.monkey),rooster,dog:()=>quad("dog",Q.dog),boar:()=>quad("boar",Q.boar),lion:()=>quad("lion",Q.lion),unicorn:()=>quad("unicorn",Q.unicorn)};
const LIST=Object.keys(BUILD);
function make(id){const g=BUILD[id]();const ud=g.userData;g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());ud.box={w:sz.x,h:sz.y,l:sz.z,cx:c.x,cy:c.y,cz:c.z};ud.R=Math.max(sz.x,sz.y,sz.z)/2+.2;
 ud.base=ud.segs?ud.segs.map(s=>s.position.clone()):null;return g}

/* ---------- poses ---------- */
const POSES=["idle","walk","hop","sleep","cheer","fly"];
function pose(g,state,t,sp){const u=g.userData;if(!u||!u.rig)return;sp=sp||1;const s=Math.sin,sz=u.size||1;
 let y=0,rx=0,ry=0,rz=0,hx=0,legA=0,legTuck=0,legS=1,tailA=.25,tailS=2.5,earA=.06,wing=null,wave=.05,wspeed=2;
 const ph=[0,Math.PI,Math.PI,0];
 if(state==="walk"){const f=t*7*sp;legA=.62*Math.min(1.5,sp);y=Math.abs(s(f))*.05*sz;hx=s(f*2)*.05;tailA=.4;tailS=4;wave=.28*Math.min(1.5,sp);wspeed=4*sp;u._f=f}
 else if(state==="hop"){const f=t*5,a=Math.abs(s(f));y=a*sz*.62;rx=-(s(f)*.18);legTuck=a>.3?-.7:.35;tailA=.2;earA=.28;wave=.1;u._f=f}
 else if(state==="sleep"){y=-(u.legL||0)*.78;legS=.3;hx=.75;earA=.03;tailA=.05;tailS=.8;rx=0;u._sleep=1;wave=.02}
 else if(state==="cheer"){const f=t*6,a=Math.abs(s(f));y=a*sz*.5;ry=s(t*3)*.55;hx=-.3;tailA=.8;tailS=9;earA=.35;wing=.8*s(t*9);legTuck=-.4*a;wave=.2;wspeed=6}
 else if(state==="fly"){y=sz*.9+s(t*2.5)*.18;rx=-.12;legTuck=-.9;wing=.85*s(t*5);hx=-.1;tailA=.3;wave=.22;wspeed=3}
 else{y=s(t*2)*.012*sz;hx=s(t*1.3)*.05;wave=.05;tailA=.25;if(u.kind==="bird")hx=Math.max(0,s(t*.9))>.92?.45:0}
 const R=u.rig;R.position.y=y;R.rotation.set(rx,ry,rz);R.scale.y=state==="sleep"?.94:1+s(t*2)*.012;
 if(u.head)u.head.rotation.x=(u.hx0||0)+hx;
 if(u.legs&&u.legs.length){const two=u.legs.length===2;u.legs.forEach((l,i)=>{l.scale.y=legS;l.rotation.x=state==="walk"?s((u._f||0)+(two?[0,Math.PI][i]:ph[i%4]))*legA:state==="sleep"?0:legTuck})}
 if(u.tail)u.tail.rotation.y=s(t*tailS)*tailA;
 if(u.ears)for(const e of u.ears)e.rotation.z=e.userData.r0+e.userData.s*(s(t*(state==="cheer"?10:state==="hop"?6:2.2))*earA);
 if(u.wings){const open=state==="fly"||state==="cheer";u.wings.forEach((w,i)=>{if(u.kind==="dragon"){if(open)w.rotation.set(0,0,wing);else w.rotation.set(0,1.3,.2)}else{const sg=w.userData.s||1;w.rotation.z=-sg*(.12+(open?Math.abs(wing||0)*.8:0))}})}
 if(u.segs){u.segs.forEach((sg,i)=>{const k=i/u.segs.length;sg.position.x=s(t*wspeed-i*.55)*wave*(.25+k);sg.rotation.y=Math.cos(t*wspeed-i*.55)*wave*.8});if(u.head&&u.kind==="snake")u.head.position.x=s(t*wspeed+.5)*wave*.2;if(u.head&&u.kind==="dragon")u.head.position.x=s(t*wspeed+.5)*wave*.2;if(u.tongue)u.tongue.scale.z=Math.max(.2,s(t*6)>.6?1.5:.4)}
 if(u.eyes){const bl=(t%3.6)<.12||state==="sleep"?.1:1;u.eyes.forEach(e=>e.scale.y=bl)}}

/* ---------- accessories ---------- */
const ACC=["none","crown","party hat","scarf","bow","flower","glasses"];
function accessorise(g,name){const u=g.userData;if(!u||!u.head)return;if(u.acc){u.acc.parent&&u.acc.parent.remove(u.acc);u.acc=null}if(!name||name==="none")return;const H=u.hr,top=u.hTop,a=G();u.acc=a;
 if(name==="crown"){at(a,cyl(H*.42,H*.46,H*.22,0xffd86a),0,top+H*.05,0);for(let i=0;i<5;i++){const t=i/5*6.283;at(a,cone(H*.09,H*.28,0xffd86a),Math.cos(t)*H*.4,top+H*.3,Math.sin(t)*H*.4)}at(a,ell(H*.08,0xd9433a,1,1,1),0,top+H*.12,H*.44)}
 else if(name==="party hat"){const c=at(a,cone(H*.4,H*.95,0xf783ac),0,top+H*.4,0);c.rotation.x=-.12;at(a,ell(H*.1,0xffe066,1,1,1),0,top+H*.9,-H*.1);const st=tor(H*.3,.02,0x4dabf7,0);st.rotation.x=Math.PI/2;at(a,st,0,top+H*.22,0)}
 else if(name==="scarf"){const r=tor(H*.62,H*.17,0xd9433a,.0);r.rotation.x=Math.PI/2-.3;at(a,r,0,-H*.5,-H*.1);at(a,box(H*.22,H*.7,H*.08,0xd9433a),H*.4,-H*.95,H*.3)}
 else if(name==="bow"){at(a,ell(H*.12,0xf783ac,1,1,1),H*.55,top-H*.05,H*.2);for(const s of[1,-1])at(a,cone(H*.16,H*.3,0xf783ac),H*.55+s*H*.2,top-H*.05,H*.2).rotation.z=s*Math.PI/2}
 else if(name==="flower"){for(let i=0;i<6;i++){const t=i/6*6.283;at(a,ell(H*.1,0xfff1f5,1,1,.5),H*.55+Math.cos(t)*H*.14,top-H*.1+Math.sin(t)*H*.14,H*.25)}at(a,ell(H*.08,0xffd43b,1,1,1),H*.55,top-H*.1,H*.3)}
 else if(name==="glasses"){for(const s of[1,-1]){const r=tor(H*.2,.012,0x1a1410,0);at(a,r,s*H*.5,H*.22,H*.8)}at(a,box(H*.3,.02,.02,0x1a1410,0),0,H*.22,H*.84)}
 u.head.add(a)}

/* ---------- colour variants ---------- */
const VARIANTS={normal:[0,0,0],dawn:[.04,.05,.06],dusk:[-.07,-.05,-.08],jade:[.3,0,0],rose:[-.12,.1,.05],frost:[.02,-.35,.22]};
function tint(g,v){const d=VARIANTS[v]||VARIANTS.normal;g.traverse(o=>{if(!o.isMesh||!o.material||!o.material.userData||!o.material.userData.c0)return;o.material.color.copy(o.material.userData.c0).offsetHSL(d[0],d[1],d[2])})}

/* ---------- props ---------- */
const PROPS=[["campfire","Campfire"],["lantern","Lantern"],["cairn","Cairn"],["flag","Flag"],["telescope","Telescope"],["kite","Kite"],["boat","Boat"],["tent","Tent"]];
function prop(k){const g=G(),u=g.userData={kind:k,update:()=>{}};
 if(k==="campfire"){for(let i=0;i<7;i++){const a=i/7*6.283;at(g,ell(.17,0x8a8f98,1,.75,1),Math.cos(a)*.62,.1,Math.sin(a)*.62)}for(let i=0;i<3;i++){const l=at(g,cyl(.07,.07,.9,0x6a4527),0,.16,0);l.rotation.z=Math.PI/2;l.rotation.y=i*1.05}
  const f=[0xff6a2a,0xffa43a,0xffe27a].map((c,i)=>{const m=new T.Mesh(new T.ConeGeometry(.28-i*.07,.9-i*.2,7),bas(c));m.position.y=.5+i*.04;g.add(m);return m});const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.8}));sp.scale.set(3.2,3.2,1);sp.position.y=.7;g.add(sp);
  u.update=t=>{f.forEach((m,i)=>{m.scale.set(1+.1*Math.sin(t*9+i),1+.25*Math.sin(t*12+i*2),1+.1*Math.cos(t*10+i));m.rotation.y=t*2});sp.material.opacity=.65+.2*Math.sin(t*11)};u.r=.9}
 else if(k==="lantern"){at(g,cyl(.05,.07,1.7,0x4a3a2a),0,.85,0);at(g,box(.4,.05,.4,0x2a2a33),0,1.72,0);at(g,cone(.3,.3,0x2a2a33),0,2.0,0);const b=new T.Mesh(new T.SphereGeometry(.2,10,8),bas(0xffd98a));b.position.y=1.9;g.add(b);const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.7}));sp.scale.set(2.4,2.4,1);sp.position.y=1.9;g.add(sp);u.update=t=>{sp.material.opacity=.6+.12*Math.sin(t*3)};u.r=.3}
 else if(k==="cairn"){[[.55,0],[.42,.5],[.3,.9],[.2,1.2]].forEach(([r,y],i)=>at(g,ell(r,[0x8a8f98,0x9aa0a8,0x7a8088,0xaab0b8][i],1.2,.62,1),(i%2?.04:-.03),y+.2,0));u.r=.7}
 else if(k==="flag"){at(g,cyl(.04,.05,2.6,0xe8e0d0),0,1.3,0);const c=new T.Mesh(new T.PlaneGeometry(1.1,.7,6,1),mat(0xd9433a,{side:T.DoubleSide}));c.position.set(.58,2.2,0);g.add(c);at(g,ell(.09,0xffd86a),0,2.65,0);const p=c.geometry.attributes.position,o0=Float32Array.from(p.array);u.update=t=>{for(let i=0;i<p.count;i++){const x=o0[i*3];p.setZ(i,Math.sin(t*4+x*4)*.12*(x+.55))}p.needsUpdate=true};u.r=.3}
 else if(k==="telescope"){for(let i=0;i<3;i++){const a=i/3*6.283,l=at(g,cyl(.03,.03,1.3,0x4a3a2a),Math.cos(a)*.3,.62,Math.sin(a)*.3);l.rotation.z=-Math.cos(a)*.25;l.rotation.x=Math.sin(a)*.25}const t=at(g,cyl(.1,.14,1.3,0xc9a24a),0,1.3,0);t.rotation.x=-.9;at(t,cyl(.15,.15,.08,0x8a6a2a),0,.62,0);u.r=.5}
 else if(k==="kite"){at(g,cyl(.04,.05,2.2,0x6a4527),0,1.1,0);const d=at(g,box(.9,.9,.03,0xffa94d),.5,3.2,0);d.rotation.z=Math.PI/4;d.rotation.y=.4;at(d,box(.9,.03,.04,0xd9433a,0),0,0,0);const ln=at(g,cyl(.008,.008,1.8,0xe8e0d0,0),.25,2.0,0);ln.rotation.z=-.3;for(let i=0;i<3;i++)at(g,ell(.1,[0xf783ac,0x4dabf7,0xffe066][i],1,1,.4),.0+i*.1,2.6-i*.35-.3,0);u.update=t=>{d.rotation.y=.4+Math.sin(t*1.7)*.3;d.position.x=.5+Math.sin(t*1.3)*.08};u.r=.3}
 else if(k==="boat"){const h=at(g,ell(.6,0x8a5a2a,1.6,.45,.6),0,.28,0);at(g,cyl(.04,.04,1.8,0x4a3a2a),0,1.2,0);const s=new T.Mesh(new T.BufferGeometry(),mat(0xf3efe6,{side:T.DoubleSide}));s.geometry.setAttribute("position",new T.BufferAttribute(new Float32Array([0,.5,0, 0,1.9,0, .8,.6,0]),3));s.geometry.computeVertexNormals();g.add(s);u.update=t=>{g.rotation.z=Math.sin(t*1.4)*.05;g.rotation.x=Math.sin(t*1.1)*.03};u.r=1.1}
 else if(k==="tent"){const c=at(g,P(new T.ConeGeometry(1.15,1.7,4),0xe8a23a),0,.85,0);c.rotation.y=Math.PI/4;const d=at(g,box(.45,.8,.04,0x3a2a22,0),0,.4,.82);d.rotation.x=-.4;at(g,cyl(.03,.03,.5,0x4a3a2a),0,1.8,0);u.r=1.3}
 return g}

window.YGG3D={list:LIST,make,pose,accessorise,tint,prop,PROPS,POSES,ACC,VARIANTS:Object.keys(VARIANTS),RAINBOW};
})();
