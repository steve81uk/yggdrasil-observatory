/* worldfriends.js: the zodiac friends become real 3D animals in Midgard, lend you abilities, and you can build things.
   VOICE: a friendly guide. PICTURE: low-poly toon animals padding about the hills, a column of ability buttons, a tray of things to place.
   Runs after worldplus.js and shares world.html's globals (up, fwd, scene, gnd, alt, vy, step, minimap ...). */
(function(){
"use strict";
if(typeof up==="undefined"||!window.YGG3D||!window.WP||!window.WP.NP)return;
const Z=window.YGG3D,WP=window.WP,NP=WP.NP,FOL=WP.FOL,FRI=WP.FRI,C=window.YGG_CREATURES,T=THREE,E=SK.esc,$=id=>document.getElementById(id);
const LS=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const SU=(id,px)=>"data:image/svg+xml;utf8,"+encodeURIComponent(C.svg(id,px).replace("<svg ","<svg xmlns=\"http://www.w3.org/2000/svg\" "));
const Y=new V3(0,1,0),ZZ=new V3(0,0,1);
const basis=(u,f)=>{const x=new V3().crossVectors(u,f).normalize(),z=new V3().crossVectors(x,u).normalize();return new T.Matrix4().makeBasis(x,u.clone().normalize(),z)};
const tang=(u,d)=>{d=d.clone();d.sub(u.clone().multiplyScalar(d.dot(u)));return d.lengthSq()<1e-10?null:d.normalize()};
const night=()=>{const h=new Date().getHours();return h>=20||h<6};
const busy=()=>($("cc")&&$("cc").style.display==="grid")||($("atlas")&&$("atlas").style.display==="grid")||window.SKPORTAL||(typeof SKY!=="undefined"&&SKY.on);

/* ---------- 1. real 3D bodies for the walkers ---------- */
const SCALE={snake:.55,dragon:.65};let made=0;
function ensure(n){if(n.m3)return n.m3;if(made>0)return null;made++;
 const g=Z.make(n.id),b=g.userData.box,S=Math.max(b.h,b.l*.7),k=SCALE[n.id]||Math.max(1,Math.min(3.2,2/S));
 g.scale.setScalar(k);const w=new T.Group();w.add(g);w.userData={g,k,R:g.userData.R*k};w.position.copy(n.sp.position);scene.add(w);n.m3=w;n.t0=Math.random()*60;n.fresh=true;return w}
const NEAR=62;
function bodies(now,dt){made=0;
 for(const n of NP){const d=up.distanceTo(n.u)*R,mounted=MOUNT&&MOUNT.id===n.id;
  if(d<NEAR&&!n.m3&&!mounted)ensure(n);
  const w=n.m3;if(!w)continue;
  const show=d<NEAR+8&&!mounted;w.visible=show;n.sp.visible=!show&&!mounted;if(!show)continue;
  w.position.copy(n.sp.position);
  const[e,nn]=tangentFrame(n.u);let dir=e.clone().multiplyScalar(Math.cos(n.dir)).addScaledVector(nn,Math.sin(n.dir));
  if(!n.mv&&d<7)dir=up.clone().sub(n.u);
  if(n.rally>now)dir=up.clone().sub(n.u);
  dir=tang(n.u,dir);if(dir){const q=new T.Quaternion().setFromRotationMatrix(basis(n.u,dir));if(n.fresh){w.quaternion.copy(q);n.fresh=false}else w.quaternion.slerp(q,Math.min(1,dt*7))}
  const st=n.cheer>now?"cheer":n.rest?"sleep":n.mv?(n.id==="rabbit"?"hop":"walk"):"idle";
  Z.pose(w.userData.g,st,now/1000+n.t0,Math.max(.6,Math.min(1.8,(n.spd||2)/2.6)))}}

/* ---------- 2. campfires and rallying: gentle pulls on the walkers ---------- */
function pull(n,to,speed,dt){const d=to.distanceTo(n.u)*R;if(d<.01)return d;const dir=tang(n.u,to.clone().sub(n.u));if(!dir)return d;const nu=n.u.clone().addScaledVector(dir,Math.min(d,speed*dt)/R).normalize();if(gnd(nu)-R>.55){n.u.copy(nu)}return d}
let fireToast=false;
function friendsTick(now,dt){const fires=PLACED.filter(p=>p.k==="campfire");
 for(const n of NP){n.rest=false;
  if(n.rally>now){const d=pull(n,up,9,dt);if(d<4){n.rally=0;n.cheer=now+1400}continue}
  if(n.follow||MOUNT&&MOUNT.id===n.id)continue;
  for(const f of fires){const d=f.u.distanceTo(n.u)*R;if(d<26){if(d>3.9)pull(n,f.u,1.7,dt);else{n.idle=Math.max(n.idle||0,1.2);n.rest=night();if(!fireToast&&up.distanceTo(n.u)*R<18){fireToast=true;SK.toast("<b>Your friends gather round the fire.</b> They rest here at night.",4200)}}break}}}}

/* ---------- 3. the ability bar ---------- */
const AB={boost:1,bUntil:0,flt:0,light:0,trail:null,tUntil:0,shake:0};let MOUNT=null,PING=null,CD={};
const toast=(h,ms)=>SK.toast(h,ms||2600);
function nearestUnmet(){return NP.filter(n=>!FRI.has(n.id)).sort((a,b)=>up.distanceTo(a.u)-up.distanceTo(b.u))[0]}
function say(label,u){return`<b>${label}</b>: ${Math.round(up.distanceTo(u)*R)} steps, ${E(WP.dirWords(u))}`}
function doPing(u,col,sec,text){PING={u:u.clone(),until:performance.now()+sec*1000,col};beam.material.color.setHex(col);ring2.material.color.setHex(col);toast(text,3600)}
function boost(k,sec){AB.boost=k;AB.bUntil=performance.now()+sec*1000}
function mount(id,sec,mh,sc,fly){const n=NP.find(x=>x.id===id);const g=Z.make(id);g.scale.setScalar(sc);const w=new T.Group();w.add(g);scene.add(w);dropMount();MOUNT={id,until:performance.now()+sec*1000,mh,w,g,fly:!!fly,tAlt:fly?8:mh};if(n&&n.m3)n.m3.visible=false}
function dropMount(){if(!MOUNT)return;scene.remove(MOUNT.w);if(MOUNT.fly)AB.flt=performance.now()+3200;MOUNT=null}
function trail(kind,sec){AB.trail=kind;AB.tUntil=performance.now()+sec*1000;trSince=0}
function cheerFor(id,ms){const n=NP.find(x=>x.id===id);if(n)n.cheer=performance.now()+(ms||1500)}
const ABIL={
 rat:{n:"Scout",d:"A beam of light to the nearest friend you have not met.",cd:15,fn(){const n=nearestUnmet();if(!n){toast("You have met every friend. Well done.");return false}doPing(n.u,0xffd35c,12,say("A new friend is that way",n.u))}},
 ox:{n:"Blossom trail",d:"Wild flowers bloom behind you for 25 seconds.",cd:25,fn(){trail("flower",25);toast("<b>Flowers follow your feet.</b>")}},
 tiger:{n:"Night light",d:"A warm glow lights the ground around you for 25 seconds.",cd:25,fn(){AB.light=performance.now()+25000;toast("<b>The tiger's glow lights your way.</b>")}},
 rabbit:{n:"Moon leap",d:"A huge jump with a slow, floaty landing.",cd:12,fn(){vy=15;AB.flt=performance.now()+5200;toast("<b>Moon leap!</b> The Moon's gravity is a sixth of Earth's.")}},
 dragon:{n:"Dragon flight",d:"Ride the dragon high above Midgard for 10 seconds.",cd:26,fn(){mount("dragon",10,1.0,.85,true);boost(1.6,10);toast("<b>Hold on.</b> Wings take the weight.")}},
 snake:{n:"Glow trail",d:"A line of cool light follows you for 25 seconds.",cd:25,fn(){trail("glow",25);toast("<b>A glowing trail.</b> Easy to follow back.")}},
 horse:{n:"Gallop",d:"Ride the horse at double speed for 12 seconds.",cd:20,fn(){mount("horse",12,1.5,1,false);boost(2,12);toast("<b>Gallop!</b>")}},
 sheep:{n:"Cloud float",d:"Leap, then drift down slowly like a cloud.",cd:20,fn(){vy=8;AB.flt=performance.now()+8000;toast("<b>Soft as a cloud.</b>")}},
 monkey:{n:"Big swing",d:"A high swing and a quick dash forward.",cd:10,fn(){vy=13;boost(2.4,1.3);cheerFor("monkey");toast("<b>Wheee!</b>")}},
 rooster:{n:"Dawn crow",d:"Crows toward the nearest place you have not visited.",cd:20,fn(){const s=SITES.filter(s=>!VIS.has(s.h)).sort((a,b)=>up.distanceTo(a.up)-up.distanceTo(b.up))[0];if(!s){toast("You have visited every place.");return false}cheerFor("rooster",1800);doPing(s.up,0x7fd6ff,14,say("Cock-a-doodle! "+E(s.n),s.up))}},
 dog:{n:"Sniff out",d:"Sniffs out the nearest rune you have not found.",cd:20,fn(){const r=(typeof runeObjs!=="undefined"?runeObjs:[]).filter(r=>!r.done).sort((a,b)=>up.distanceTo(a.u)-up.distanceTo(b.u))[0];if(!r){toast("All nine runes found.");return false}cheerFor("dog",1800);doPing(r.u,0xc6f27b,14,say("A rune is that way",r.u))}},
 boar:{n:"Charge",d:"A fast dash forward for 4 seconds.",cd:12,fn(){boost(2.4,4);cheerFor("boar");toast("<b>Charge!</b>")}},
 lion:{n:"Roar",d:"Calls every friend nearby to your side.",cd:30,fn(){const t=performance.now();let k=0;for(const n of NP)if(n.id!=="lion"&&up.distanceTo(n.u)*R<130){n.rally=t+6000;k++}cheerFor("lion",1800);AB.shake=t+450;try{cv.animate([{transform:"translate(0,0)"},{transform:"translate(-7px,3px)"},{transform:"translate(6px,-4px)"},{transform:"translate(-4px,2px)"},{transform:"translate(0,0)"}],{duration:450})}catch(e){}toast(`<b>ROAR.</b> ${k} friends come running.`)}},
 unicorn:{n:"Rainbow dash",d:"Ride the unicorn fast, leaving a rainbow, for 12 seconds.",cd:26,fn(){mount("unicorn",12,1.45,1,false);boost(1.8,12);trail("rainbow",12);toast("<b>Rainbow dash!</b> Light splits into seven colours.")}}
};
function use(id){const a=ABIL[id];if(!a||busy())return;const now=performance.now();
 if(typeof ride!=="undefined"&&ride){toast("Hop off your vehicle first.");return}
 if(CD[id]&&CD[id].until>now){toast(`${E(a.n)} needs ${Math.ceil((CD[id].until-now)/1000)} more seconds.`,1400);return}
 if(a.fn()===false)return;CD[id]={until:now+a.cd*1000,total:a.cd*1000};SK.sfx&&SK.sfx("pop");SK.buzz&&SK.buzz(40);try{dispatchEvent(new CustomEvent("ygg-ability",{detail:{id}}))}catch(e){}}

const css=document.createElement("style");css.textContent=`#abil{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(max(16px,env(safe-area-inset-bottom)) + 156px);z-index:6;display:none;flex-direction:column;gap:8px}
body:not(.touch) #abil{bottom:18px}body.lefty #abil{right:auto;left:max(14px,env(safe-area-inset-left))}
#abil button{position:relative;width:54px;height:54px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(10,14,22,.58);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:0;overflow:hidden;touch-action:manipulation;cursor:pointer}
#abil img{width:36px;height:36px;display:block;margin:6px auto 0}#abil .an{position:absolute;left:5px;top:2px;font:700 11px Sora;color:#cdd6e6}#abil .cd{position:absolute;left:0;right:0;bottom:0;height:0;background:rgba(0,0,0,.66);pointer-events:none}
#abil button.rdy{border-color:#5dffa8}#abil button.on{border-color:#ffd35c;box-shadow:0 0 0 2px rgba(255,211,92,.4)}
#btray{position:fixed;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));z-index:11;display:none;gap:6px;overflow-x:auto;white-space:nowrap;padding:8px;border-radius:14px;background:rgba(8,11,18,.86);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);align-items:center;-webkit-overflow-scrolling:touch}
#btray .btn{flex:0 0 auto;min-height:44px;padding:0 12px;font-size:13px}#btray .mut{flex:0 0 auto;font-size:12px;padding:0 6px}`;document.head.appendChild(css);
const AB_EL=document.createElement("div");AB_EL.id="abil";AB_EL.setAttribute("role","group");AB_EL.setAttribute("aria-label","Friend abilities");document.body.appendChild(AB_EL);
let lastKey="";
function barPaint(){const ids=[...FOL].filter(i=>ABIL[i]),key=ids.join();if(key===lastKey)return;lastKey=key;
 AB_EL.innerHTML=ids.map((id,i)=>`<button type="button" data-a="${id}" title="${E(ABIL[id].n)}: ${E(ABIL[id].d)}" aria-label="${E(ABIL[id].n)}, key ${i+1}"><img alt="" src="${SU(id,72)}"><span class="an">${i+1}</span><span class="cd"></span></button>`).join("");AB_EL.style.display=ids.length?"flex":"none";
 if(ids.length&&!LS("midgard-abil-hint",0)){SV("midgard-abil-hint",1);setTimeout(()=>toast("<b>Friends lend you their gifts.</b> Tap a round button on the side (or press 1, 2, 3) to use one.",6000),900)}}
AB_EL.addEventListener("click",e=>{const b=e.target.closest("button");if(b)use(b.dataset.a)});
addEventListener("keydown",e=>{if(/input|textarea|select/i.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const i="123".indexOf(e.key);if(i>=0){const id=[...FOL].filter(x=>ABIL[x])[i];if(id)use(id)}if(e.key.toLowerCase()==="b")trayToggle()});
function barTick(now){for(const b of AB_EL.children){const id=b.dataset.a,c=CD[id],cd=b.querySelector(".cd");const left=c&&c.until>now?(c.until-now)/c.total:0;cd.style.height=Math.round(left*100)+"%";b.classList.toggle("rdy",!left);
  const live=(MOUNT&&MOUNT.id===id)||(AB.trail&&now<AB.tUntil&&((id==="ox"&&AB.trail==="flower")||(id==="snake"&&AB.trail==="glow")||(id==="unicorn"&&AB.trail==="rainbow")))||(id==="tiger"&&now<AB.light);b.classList.toggle("on",!!live)}}

/* ---------- 4. beams, trails, light ---------- */
const beam=new T.Mesh(new T.CylinderGeometry(.22,.22,20,10,1,true),new T.MeshBasicMaterial({color:0xffd35c,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));beam.visible=false;scene.add(beam);
const ring2=new T.Mesh(new T.RingGeometry(1.1,1.5,28),new T.MeshBasicMaterial({color:0xffd35c,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));ring2.visible=false;scene.add(ring2);
const glow=new T.PointLight(0xffd9a0,0,18,1.6);scene.add(glow);
const TR=[],trMat=new Map(),trGeo=new T.SphereGeometry(.17,6,5);let trSince=0,trIdx=0;
function tm(c,add){const k=c+(add?"a":"s");if(!trMat.has(k))trMat.set(k,new T.MeshBasicMaterial({color:c,transparent:add,opacity:add?.85:1,blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:false}));return trMat.get(k)}
function trailSpawn(now){const kind=AB.trail,lat=new V3().crossVectors(fwd,up).normalize().multiplyScalar((Math.random()-.5)*(kind==="rainbow"?1.8:1.5)/R);const u=up.clone().addScaledVector(fwd,-1.1/R).add(lat).normalize();if(gnd(u)-R<.2)return;
 let col,add=false,y=.12,sc=1;if(kind==="flower"){col=[0xf783ac,0xffe066,0xffffff,0xff9ec4][trIdx%4];sc=.9}else if(kind==="glow"){col=[0x5dffd0,0x2fe0b0][trIdx%2];add=true;y=.3;sc=1.2}else{col=Z.RAINBOW[trIdx%7];add=true;y=.25;sc=1.1}
 trIdx++;let p;if(TR.length<90){p={m:new T.Mesh(trGeo,tm(col,add))};scene.add(p.m);TR.push(p)}else{p=TR.reduce((a,b)=>a.born<b.born?a:b);p.m.material=tm(col,add)}
 p.born=now;p.life=kind==="flower"?9000:5000;p.sc=sc;p.flat=kind==="flower";p.m.position.copy(u).multiplyScalar(gnd(u)+y);p.m.visible=true}
function trailTick(now,dt){if(AB.trail&&now<AB.tUntil&&speedNow>.2){trSince+=dt;if(trSince>.1){trSince=0;trailSpawn(now)}}else if(AB.trail&&now>=AB.tUntil)AB.trail=null;
 for(const p of TR){if(!p.m.visible)continue;const a=(now-p.born)/p.life;if(a>=1){p.m.visible=false;continue}const s=p.sc*Math.min(1,a*8)*(a>.7?(1-a)/.3:1);p.m.scale.set(s,p.flat?s*.55:s,s)}}
function beamTick(now){if(PING&&now<PING.until){const g=gnd(PING.u);beam.visible=ring2.visible=true;beam.position.copy(PING.u).multiplyScalar(g+10);beam.quaternion.setFromUnitVectors(Y,PING.u);ring2.position.copy(PING.u).multiplyScalar(g+.2);ring2.quaternion.setFromUnitVectors(ZZ,PING.u);const p=.5+.5*Math.sin(now/230);beam.material.opacity=.3+.3*p;ring2.scale.setScalar(1+.35*p)}else{PING=null;beam.visible=ring2.visible=false}}
const _mm=minimap;minimap=function(){_mm();try{if(!PING)return;const w=mm.clientWidth,h=mm.clientHeight,right=new V3().crossVectors(fwd,up).normalize(),sc=w/2/.55,d=PING.u.clone().sub(up);let x=d.dot(right),y=d.dot(fwd);const l=Math.hypot(x,y);if(l>.5){x*=.5/l;y*=.5/l}const p=.5+.5*Math.sin(performance.now()/230);mg.strokeStyle="#"+PING.col.toString(16).padStart(6,"0");mg.lineWidth=2;mg.beginPath();mg.arc(w/2+x*sc,h/2-y*sc,4+4*p,0,7);mg.stroke()}catch(e){}};

/* ---------- 5. the step wrapper: boosts, flight, floating ---------- */
let t0=performance.now();const _st=step;
step=function(now){const dt=Math.min(.05,(now-t0)/1000);t0=now;const pn=performance.now();
 if(!busy()){
  if(MOUNT){if(pn>MOUNT.until)dropMount();else{vy=0;alt=MOUNT.fly?Math.min(MOUNT.tAlt,alt+7*dt):Math.max(alt,MOUNT.mh)}}
  if(AB.flt>pn&&vy<-1.5)vy=-1.5}
 _st(now);
 try{
  if(AB.boost>1){if(pn>AB.bUntil)AB.boost=1;else if(speedNow>.15&&!(typeof ride!=="undefined"&&ride)){const ang=(AB.boost-1)*9*dt*Math.min(1,speedNow)/R,axis=new V3().crossVectors(up,fwd).normalize(),su=up.clone(),sf=fwd.clone();up.applyAxisAngle(axis,ang).normalize();fwd.applyAxisAngle(axis,ang);
   let bad=gnd(up)<R+.12;if(!bad)for(const c of COLL){if(c.gone)continue;const dd=up.clone().sub(c.up);if(dd.length()*R<c.r*.8){bad=true;break}}if(bad){up.copy(su);fwd.copy(sf)}}}
  if(MOUNT){const m=MOUNT;m.w.position.copy(hero.position).addScaledVector(up,-m.mh);m.w.quaternion.setFromRotationMatrix(basis(up,fwd));Z.pose(m.g,m.fly?"fly":(speedNow>.15?"walk":"idle"),pn/1000,.5+speedNow*1.3)}
  if(AB.light>pn||glow.intensity>.02){glow.intensity+=((AB.light>pn?1.7:0)-glow.intensity)*Math.min(1,dt*4);glow.position.copy(hero.position).addScaledVector(up,2.4)}
  bodies(pn,dt);friendsTick(pn,dt);trailTick(pn,dt);beamTick(pn);barPaint();barTick(pn);propsTick(pn)
 }catch(e){if(!step.warned){step.warned=1;console.warn("worldfriends",e)}}};

/* ---------- 6. build mode: place things in Midgard ---------- */
const PLACED=[],MAXP=16,SOLID={campfire:.9,cairn:.7,boat:1.2,tent:1.3,telescope:.5,flag:.3,lantern:.3,kite:.3},ICON={campfire:"🔥",lantern:"🏮",cairn:"🪨",flag:"🚩",telescope:"🔭",kite:"🪁",boat:"⛵",tent:"⛺"};
function addProp(k,u,yaw,silent){const g=Z.prop(k),o=new T.Group();o.add(g);g.rotation.y=yaw||0;o.position.copy(u).multiplyScalar(gnd(u));o.quaternion.setFromUnitVectors(Y,u);scene.add(o);
 const p={k,u:u.clone(),yaw:yaw||0,o,g,coll:null};if(SOLID[k]){p.coll={up:u.clone(),r:SOLID[k],gone:false};COLL.push(p.coll)}PLACED.push(p);return p}
function removeProp(p){scene.remove(p.o);if(p.coll)p.coll.gone=true;const i=PLACED.indexOf(p);if(i>=0)PLACED.splice(i,1)}
function savePlaced(){SV("midgard-built",PLACED.map(p=>({k:p.k,u:p.u.toArray().map(v=>+v.toFixed(5)),y:+p.yaw.toFixed(2)})))}
function place(k){if(PLACED.length>=MAXP){toast(`That is ${MAXP} things. Undo one to place another.`);return}
 const u=up.clone().addScaledVector(fwd,3.6/R).normalize();
 if(gnd(u)-R<.5){toast("Too wet to build there. Face the land.");return}
 if(SITES.some(s=>s.up.distanceTo(u)*R<4)||PLACED.some(p=>p.u.distanceTo(u)*R<1.7)){toast("Too close to something. Step back and try again.");return}
 addProp(k,u,Math.random()*6.28);savePlaced();SK.sfx&&SK.sfx("pop");SK.buzz&&SK.buzz(25);trayPaint();
 if(k==="campfire")toast("<b>Campfire lit.</b> Friends nearby will gather round it.");}
function propsTick(now){const t=now/1000;for(const p of PLACED){const d=up.distanceTo(p.u)*R;p.o.visible=d<95;if(p.o.visible&&p.g.userData.update)p.g.userData.update(t)}}
const TRAY=document.createElement("div");TRAY.id="btray";TRAY.setAttribute("role","group");TRAY.setAttribute("aria-label","Build tray");document.body.appendChild(TRAY);
let clearArm=0;
function trayPaint(){TRAY.innerHTML=`<span class="mut"><b>Build</b> ${PLACED.length} of ${MAXP}<br>Tap to place ahead</span>`+Z.PROPS.map(p=>`<button type="button" class="btn pe" data-k="${p[0]}">${ICON[p[0]]||""} ${p[1]}</button>`).join("")+`<button type="button" class="btn pe" data-x="undo">Undo</button><button type="button" class="btn pe" data-x="clear">${clearArm>performance.now()?"Sure?":"Clear all"}</button><button type="button" class="btn pe" data-x="close">Done</button>`}
function trayToggle(force){const on=force!==undefined?force:TRAY.style.display!=="flex";if(on&&busy())return;TRAY.style.display=on?"flex":"none";if(on)trayPaint();const b=$("bbuild");if(b)b.classList.toggle("on",on)}
TRAY.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.k){place(b.dataset.k);return}
 if(b.dataset.x==="close")trayToggle(false);
 if(b.dataset.x==="undo"){const p=PLACED[PLACED.length-1];if(p){removeProp(p);savePlaced();trayPaint()}}
 if(b.dataset.x==="clear"){if(clearArm>performance.now()){while(PLACED.length)removeProp(PLACED[0]);savePlaced();clearArm=0}else clearArm=performance.now()+3000;trayPaint();if(clearArm)setTimeout(trayPaint,3100)}});
const ba=$("batlas");if(ba){ba.insertAdjacentHTML("afterend",'<button class="btn pe" id="bbuild" type="button" style="min-height:34px;padding:0 12px;font-size:13px">Build</button>');$("bbuild").onclick=()=>trayToggle()}
addEventListener("keydown",e=>{if(e.key==="Escape")trayToggle(false)});
for(const r of LS("midgard-built",[]).slice(0,MAXP)){try{if(Z.PROPS.some(p=>p[0]===r.k)){const u=new V3().fromArray(r.u).normalize();if(gnd(u)-R>.4)addProp(r.k,u,r.y||0)}}catch(e){}}

/* ---------- find a friend: the nearest one you have not met, with a walk-there offer ---------- */
function nearestFriend(){let best=null,bd=1e9;for(const n of NP){if(FRI.has(n.id))continue;const d=up.distanceTo(n.u)*R;if(d<bd){bd=d;best=n}}
  if(!best)for(const n of NP){const d=up.distanceTo(n.u)*R;if(d<bd){bd=d;best=n}}return best&&{n:best,d:bd}}
function findFriend(){const r=nearestFriend();if(!r){SK.toast("No friends are about right now.",3000);return}
  const n=r.n,met=FRI.has(n.id);SK.sfx&&SK.sfx("chime",{i:3});
  SK.toast(`<b>${E(n.c.name)}</b> ${met?"(a friend already)":"(not met yet)"} is about <b>${Math.round(r.d)} m</b> ${WP.dirWords(n.u)}.<br><button class="btn" id="fwalk" type="button" style="min-height:36px;margin-top:6px">Walk there</button>`,7000);
  setTimeout(()=>{const b=document.getElementById("fwalk");if(b)b.onclick=()=>{autoT=n.u.clone();autoT.run=false;b.closest(".sktoast")&&b.closest(".sktoast").click()}},60)}
{const b=$("bfriend");if(b)b.onclick=findFriend}
/* one gentle nudge the first time, because friends are easy to miss on a small screen */
if(!LS("midgard-friendnudge",false)){SV("midgard-friendnudge",true);setTimeout(()=>{const r=nearestFriend();if(r&&!busy())SK.toast(`Friends live in Midgard. <b>${E(r.n.c.name)}</b> is about ${Math.round(r.d)} m ${WP.dirWords(r.n.u)}. The <b>🐾 Friend</b> button always shows the nearest.`,7000)},9000)}

/* ---------- daily quest: the live data picks the place, a friend's ability does the job ---------- */
const DQK="midgard-dq",dayKey=()=>{const t=new Date();return t.getFullYear()+"-"+(t.getMonth()+1)+"-"+t.getDate()};
function dqPlan(){const D=SK.data||{},now=Date.now(),kp=((D.space&&D.space.kp)||[]).filter(r=>r[2]!=="p"),k=kp.length?kp[kp.length-1][1]:0,
 Q=(D.quakes||[]).filter(q=>now-q[4]<2*864e5).sort((a,b)=>b[0]-a[0])[0];
 let h,why;if(k>=4){h="aurora.html";why=`Earth's magnetic field is stirred up right now (Kp ${k.toFixed(1)}).`}else if(Q&&Q[0]>=5){h="quake.html";why=`A magnitude ${Q[0].toFixed(1)} earthquake happened in the last two days.`}else{h="sea.html";why="The seas never stop moving, and today's wave data is fresh."}
 const site=SITES.find(s=>s.h===h);const mine=[...FRI].filter(i=>ABIL[i]).sort(),n=[...dayKey()].reduce((a,c)=>a+c.charCodeAt(0),0);
 return{site,why,id:mine.length?mine[n%mine.length]:null}}
function dqState(){let o=LS("midgard-dq",{});if(o.d!==dayKey())o={d:dayKey(),done:false};return o}
function dqHTML(){try{const P=dqPlan(),st=dqState();if(!P.site)return"";
 if(!P.id)return`<div style="margin-top:8px;padding:8px;border-radius:10px;background:rgba(255,255,255,.07);font-size:12.5px"><b style="color:#7fd6ff">Daily quest</b><br>Meet a zodiac friend and follow them to unlock quests.</div>`;
 const a=ABIL[P.id],c=C.list.find(x=>x.id===P.id),nm=c?c.name:P.id,d=Math.round(up.distanceTo(P.site.up)*R);
 return`<div style="margin-top:8px;padding:8px;border-radius:10px;background:rgba(255,255,255,.07);font-size:12.5px"><b style="color:#7fd6ff">Daily quest</b> ${st.done?"✅ done":""}<br>${E(P.why)} Go to <b>${E(P.site.n)}</b> and use <b>${E(a.n)}</b> (${E(nm)}) within 40 steps.${st.done?"":`<br><span class="mut">${d<=40?"You are in range. Follow "+E(nm)+" and use the ability.":d+" steps away, "+E(WP.dirWords(P.site.up))+"."}</span>`}</div>`}catch(e){return""}}
const _qq=quest;quest=function(){_qq();try{const q=$("quest");if(q&&!q.querySelector(".dq"))q.insertAdjacentHTML("beforeend",`<div class="dq">${dqHTML()}</div>`)}catch(e){}};
addEventListener("ygg-ability",ev=>{try{const P=dqPlan(),st=dqState();if(st.done||!P.site||ev.detail.id!==P.id)return;if(up.distanceTo(P.site.up)*R>40)return;SV("midgard-dq",{d:dayKey(),done:true});toast(`<b>Daily quest complete.</b> ${E(P.site.n)} and ${E(ABIL[P.id].n)}, done.`,5000);SK.sfx&&SK.sfx("rune");quest()}catch(e){}});
setInterval(()=>{try{quest()}catch(e){}},30000);try{quest()}catch(e){}

window.WF={abil:ABIL,use,AB,cd:CD,placed:()=>PLACED.map(p=>p.k),place,addProp,build:trayToggle,mount:()=>MOUNT&&MOUNT.id,models:()=>NP.filter(n=>n.m3&&n.m3.visible).length,ping:()=>!!PING};
})();
