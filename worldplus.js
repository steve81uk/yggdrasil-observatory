/* worldplus.js: the zodiac friends who wander Midgard, the Atlas, warp, rank and lore.
   VOICE: a friendly guide. PICTURE: small painted animals hopping about the hills, a glass atlas that lists everything.
   It runs after world.html's own script and shares its globals (up, fwd, scene, gnd, SITES, ...). */
(function(){
"use strict";
if(typeof up==="undefined"||!window.YGG_CREATURES)return;
const C=window.YGG_CREATURES,$=id=>document.getElementById(id),E=SK.esc;
const SU=(id,px)=>"data:image/svg+xml;utf8,"+encodeURIComponent(window.YGG_CREATURES.svg(id,px).replace("<svg ","<svg xmlns=\"http://www.w3.org/2000/svg\" "));
const LS=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const FRI=new Set(LS("midgard-friends",[])),FOL=new Set(LS("midgard-follow",[]));
const f1=(v,d=1)=>Number.isFinite(+v)?(+v).toFixed(d):"n/a";
const Dx=SK.data||{};
/* ---------- live lines: each animal carries one real number from the feeds ---------- */
function moonPct(){const ph=(((Date.now()-Date.UTC(2000,0,6,18,14))/864e5/29.530588)%1+1)%1;return Math.round((1-Math.cos(2*Math.PI*ph))/2*100)}
function sunAlt(){try{const L=SK.loc(),s=SK.sun(new Date()),r=Math.PI/180,H=(L.lon-s.lon)*r,p=L.lat*r,d=s.lat*r;return Math.asin(Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H))/r}catch(e){return null}}
function xclass(v){if(!(v>0))return"n/a";const c=v<1e-7?"A":v<1e-6?"B":v<1e-5?"C":v<1e-4?"M":"X",b=c==="A"?1e-8:c==="B"?1e-7:c==="C"?1e-6:c==="M"?1e-5:1e-4;return c+(v/b).toFixed(1)}
const last=a=>a&&a.length?a[a.length-1]:null;
const LIVE={
 rat:()=>{const q=Dx.quakes||[];return[`${q.length} earthquakes of 2.5 or more this week, the biggest M${f1(Math.max(0,...q.map(x=>x[0])))}.`,"quake.html","Seismic Hut"]},
 ox:()=>{const g=(Dx.gmarine||[]).filter(r=>r[2]>0);return[`Ocean waves average ${f1(g.reduce((a,r)=>a+r[2],0)/(g.length||1))} m, the biggest ${f1(Math.max(0,...g.map(r=>r[2])))} m.`,"sea.html","Lighthouse"]},
 tiger:()=>[`Satellites see ${(Dx.fires||[]).length.toLocaleString()} fire hotspots in today's feed.`,"hazards.html","Wave Buoy"],
 rabbit:()=>[`The Moon is about ${moonPct()} percent lit tonight.`,"sky.html","Stargazer's Hill"],
 dragon:()=>{const k=((Dx.space||{}).kp||[]).filter(r=>r[2]!=="p"),v=last(k);return[`Space weather Kp is ${v?f1(v[1]):"n/a"} out of 9.`,"aurora.html","Aurora Observatory"]},
 snake:()=>{const s=(Dx.gmarine||[]).map(r=>+r[4]).filter(Number.isFinite);return[`The sea surface averages ${f1(s.reduce((a,b)=>a+b,0)/(s.length||1))} °C across the ocean points.`,"thalassa.html","Drop Pool"]},
 horse:()=>{const n=(Dx.sky||{}).now||{};return[`The wind at the weather feed is ${f1(n.wind_speed_10m,0)} km/h.`,"earth.html","Living Earth Plinth"]},
 sheep:()=>{const n=(Dx.sky||{}).now||{};return[`Cloud cover is ${f1(n.cloud_cover,0)} percent.`,"forecast.html","Weather Tower"]},
 monkey:()=>{const t=Date.now()-864e5,N=(Dx.neo||[]).filter(r=>Date.parse(r[1].replace(/-/g," ")+" UTC")>=t).sort((a,b)=>Date.parse(a[1].replace(/-/g," ")+" UTC")-Date.parse(b[1].replace(/-/g," ")+" UTC"))[0];return[N?`Next listed asteroid: ${N[0]}, ${N[1].slice(0,11)}, at ${f1(N[2]*149597870.7/384400)} Moon distances.`:"No asteroid listed.","reality.html","Reality Dish"]},
 rooster:()=>{const a=sunAlt();return[a==null?"The Sun is up somewhere.":a>0?`The Sun is ${f1(a,0)} degrees above the horizon at the feed's place.`:`The Sun is ${f1(-a,0)} degrees below the horizon at the feed's place.`,"sky.html","Stargazer's Hill"]},
 dog:()=>{const s=Dx.sats||{};return[`${(s.stations||[]).length} space stations and ${(s.starlink||[]).length.toLocaleString()} Starlink satellites are in the lists.`,"orbit.html","Antenna Field"]},
 boar:()=>{const v=last(Dx.xray||[]);return[`The Sun's X-ray level is class ${xclass(v&&v[1])} right now.`,"links.html","Chain Obelisk"]},
 lion:()=>{const c=last(Dx.cycle||[]),f=last(Dx.f107||[]);return[`Sunspot number ${c?c[1]:"n/a"}, radio flux ${f?f[1]:"n/a"} units.`,"links.html","Chain Obelisk"]},
 unicorn:()=>{const E_=window.SKOLL_EXO;return[E_&&E_.rows?`${E_.rows.length.toLocaleString()} worlds around other stars in the open list.`:"Thousands of worlds circle other stars.","voyage.html","Launch Pad"]}
};
const LORE={
 rat:"In the Great Race the Rat rode the Ox and leapt off at the finish to arrive first.",
 ox:"In Norse tales the cow Auðumbla licked the first god out of salty ice.",
 tiger:"A tiger's stripes are unique, like fingerprints. In East Asian art it guards the west.",
 rabbit:"Across Asia and Mesoamerica people see a rabbit in the Moon. In Japan it pounds mochi.",
 dragon:"Thuban, in Draco, was the pole star when the pyramids were built. Earth's axis wobbles round in 26,000 years.",
 snake:"Jörmungandr circles Midgard in Norse myth. The real ocean covers about 71 percent of Earth.",
 horse:"Árvakr and Alsviðr pull the Sun's chariot in the Norse tales. Odin's horse Sleipnir had eight legs.",
 sheep:"Clouds are called sheep in many languages. A small fluffy cloud holds hundreds of tonnes of water.",
 monkey:"Sun Wukong, the Monkey King, leaps huge distances in one somersault. Asteroids tumble too, left over from when the planets formed.",
 rooster:"In Shinto myth a crowing rooster helped lure the Sun goddess Amaterasu out of her cave.",
 dog:"Garmr guards the gate of Hel in Norse myth. The watchdogs overhead are satellites, each circling about every 90 minutes.",
 boar:"Gullinbursti, Freyr's golden boar, lit the dark with its bristles. The Sun bristles with flares.",
 lion:"The lion is a Sun animal from Egypt to India. Find Leo by its backwards question mark, the Sickle.",
 unicorn:"The unicorn is on Scotland's royal arms. The sea's 'unicorn' is the narwhal, whose tusk is a tooth."
};
window.WP={C,FRI,FOL,LIVE,LORE};
/* ---------- the walkers ---------- */
const NP=[];let card=null,cardFor=null;
const tex=(c)=>{const cv=document.createElement("canvas");cv.width=cv.height=160;const g=cv.getContext("2d"),t=new THREE.CanvasTexture(cv);const im=new Image();im.onload=()=>{g.clearRect(0,0,160,160);g.drawImage(im,8,8,144,144);t.needsUpdate=true};im.src=SU(c.id,144);return t};
function landSpot(from,minU,maxU){const[e,n]=tangentFrame(from);for(let k=0;k<90;k++){const a=Math.random()*6.2832,d=(minU+Math.random()*(maxU-minU))/R,u=from.clone().addScaledVector(e,Math.cos(a)*Math.sin(d)).addScaledVector(n,Math.sin(a)*Math.sin(d)).addScaledVector(from,Math.cos(d)-1).normalize();if(gnd(u)-R>.6)return u}return null}
function spawn(c,i){const u=landSpot(up,i<4?10:20,i<4?34:130)||landSpot(up,6,60);if(!u)return;
 const m=new THREE.SpriteMaterial({map:tex(c),transparent:true,depthWrite:false});const sp=new THREE.Sprite(m);sp.scale.set(2.5,2.5,1);sp.center.set(.5,0);sp.renderOrder=5;scene.add(sp);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1.1,24),new THREE.MeshBasicMaterial({color:0xffd35c,transparent:true,opacity:.0,side:THREE.DoubleSide,depthWrite:false}));scene.add(ring);
 const n={c,id:c.id,u,sp,ring,dir:Math.random()*6.28,sp0:.7+Math.random()*.6,t:Math.random()*10,turn:0,idle:0,follow:FOL.has(c.id)};NP.push(n)}
C.list.forEach(spawn);
/* followers start next to you */
NP.filter(n=>n.follow).forEach((n,i)=>{const u=landSpot(up,3+i*1.5,6+i*1.5);if(u)n.u.copy(u)});
function place(n,hop){const g=gnd(n.u);n.sp.position.copy(n.u).multiplyScalar(g+hop);n.ring.position.copy(n.u).multiplyScalar(g+.12);n.ring.quaternion.setFromUnitVectors(new V3(0,0,1),n.u)}
function walkNP(n,dt,now){
 const[e,nn]=tangentFrame(n.u);let moving=false,sp=n.sp0;
 if(n.follow){const d=up.clone().sub(n.u);d.sub(n.u.clone().multiplyScalar(d.dot(n.u)));const dist=d.length()*R,want=3.6+[...FOL].indexOf(n.id)*1.4;
  if(dist>want){d.normalize();n.dir=Math.atan2(d.dot(nn),d.dot(e));sp=Math.min(7,2+(dist-want)*1.2);moving=true}}
 else{n.idle-=dt;if(n.idle>0){}else{moving=true;n.turn-=dt;if(n.turn<=0){n.dir+=(Math.random()-.5)*2.2;n.turn=1.5+Math.random()*3;if(Math.random()<.25)n.idle=1.5+Math.random()*3}}
  const dh=up.distanceTo(n.u)*R;if(dh<4.2){/* shy but curious: slow down near the player */sp*=.35}}
 if(moving){const dir=e.clone().multiplyScalar(Math.cos(n.dir)).addScaledVector(nn,Math.sin(n.dir)),nu=n.u.clone().addScaledVector(dir,sp*dt/R).normalize();
  if(gnd(nu)-R>.55&&SITES.every(s=>s.up.distanceTo(nu)*R>2.6)){n.u.copy(nu)}else{n.dir+=Math.PI*(.6+Math.random()*.8);n.turn=1}}
 n.mv=moving;n.spd=sp;if(n.m3){n.t+=dt*(moving?5:1.5);place(n,0)}else{n.t+=dt*(moving?(n.follow?9:5):1.5);const hop=Math.abs(Math.sin(n.t))*(moving?.35:.06);place(n,hop)}}
/* ---------- meeting card ---------- */
function ensureCard(){if(card)return card;card=document.createElement("div");card.className="hud card pe";card.id="npc";card.style.cssText="left:10px;bottom:max(210px,calc(env(safe-area-inset-bottom) + 200px));width:min(300px,calc(100vw - 20px));font-size:13px;line-height:1.45;padding:12px 14px;display:none;z-index:8";document.body.appendChild(card);return card}
function pg(n){const l=LIVE[n.id]();return l}
function showCard(n){ensureCard();cardFor=n;const l=pg(n),c=n.c,met=FRI.has(n.id);
 card.innerHTML=`<div style="display:flex;gap:10px;align-items:center"><img alt="" width="56" height="56" src="${SU(c.id,112)}"><div><b style="font:700 17px Sora">${E(c.name)}</b> <span class="mut">${E(c.kanji)} ${E(c.jp)}</span><div class="mut">${E(c.trait)}</div></div></div>
 <div style="margin-top:8px;color:var(--acc)">Live: ${E(l[0])}</div><div style="margin-top:6px">${E(LORE[n.id]||c.fact)}</div>${window.WF&&met?`<div style="margin-top:6px;font-size:12.5px;color:#cdb67a">Gift when they walk with you: <b>${E(WF.abil[n.id].n)}</b>. ${E(WF.abil[n.id].d)}</div>`:""}
 <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn pe" id="npcf" type="button" style="min-height:38px;padding:0 12px">${n.follow?"Stay here":"Walk with me"}</button><button class="btn pe" id="npco" type="button" style="min-height:38px;padding:0 12px">Visit ${E(l[2])}</button><button class="btn pe" id="npcx" type="button" style="min-height:38px;padding:0 12px" aria-label="Close">Close</button></div>`;
 card.style.display="block";
 $("npcf").onclick=()=>{if(n.follow){n.follow=false;FOL.delete(n.id)}else{if(FOL.size>=3){const first=[...FOL][0];FOL.delete(first);const o=NP.find(x=>x.id===first);if(o)o.follow=false}n.follow=true;FOL.add(n.id);SK.sfx&&SK.sfx("pop")}SV("midgard-follow",[...FOL]);showCard(n)};
 $("npco").onclick=()=>{if(SK.portal)SK.portal(l[1],l[2]);else location.href=l[1]};
 $("npcx").onclick=()=>{card.style.display="none";cardFor=null;n.dismiss=performance.now()+20000};
 if(!met){FRI.add(n.id);SV("midgard-friends",[...FRI]);SK.buzz&&SK.buzz([30,50,80]);SK.sfx&&SK.sfx("rune");SK.toast(`<b>New friend: ${E(c.name)}</b> (${FRI.size} of ${C.list.length})<br>${E(c.fact)}`,6500);if(FRI.size===C.list.length)setTimeout(()=>SK.toast("<b>The whole Zodiac Circle is yours.</b> Fourteen friends, one sky.",8000),1200);quest()}}
/* ---------- warp, rank, hints ---------- */
function warpTo(u,steps){const[e]=tangentFrame(u),w=u.clone().addScaledVector(e,(steps||4)/R).normalize();ride=null;up.copy(w);fwd.copy(u).sub(w);fwd.sub(up.clone().multiplyScalar(fwd.dot(up)));if(fwd.length()<1e-6)fwd.copy(e);fwd.normalize();pupPos.copy(up);yawOff=0;vy=0;alt=0;autoT=null;try{savePos()}catch(e2){}SK.sfx&&SK.sfx("warp");SK.buzz&&SK.buzz(30)}
function dirWords(u){const left=new V3().crossVectors(up,fwd),d=u.clone().sub(up);d.sub(up.clone().multiplyScalar(d.dot(up)));const a=Math.atan2(d.dot(left),d.dot(fwd))*180/Math.PI;const p=Math.abs(a);return p<25?"straight ahead":p>155?"behind you":(a>0?"to your left":"to your right")+(p>110?", behind":"")}
const READ=()=>new Set(LS("ygg-read",[]));
function rankInfo(){const nPlaces=SITES.length,runes=got.size,pl=VIS.size,fr=FRI.size,rd=READ().size,fd=Math.min(foundSet.size,40);
 const pts=runes*3+pl*2+fr*2+rd*3+fd*.5,max=9*3+nPlaces*2+C.list.length*2+11*3+40*.5,f=pts/max;
 const R_=[[.95,"Keeper of Yggdrasil"],[.7,"Cosmographer"],[.45,"Navigator"],[.25,"Wayfarer"],[.1,"Stargazer"],[0,"Wanderer"]];const nx=[...R_].reverse();
 const name=R_.find(r=>f>=r[0])[1],nextR=nx.find(r=>r[0]>f);return{pts,max,f,name,next:nextR?nextR[1]:null,need:nextR?Math.ceil(nextR[0]*max-pts):0,runes,pl,fr,rd,fd,nPlaces}}
window.WP.rank=rankInfo;window.WP.NP=NP;window.WP.landSpot=landSpot;window.WP.warpTo=warpTo;window.WP.dirWords=dirWords;window.WP.walkNP=walkNP;
const _q=quest;quest=function(){_q();try{const r=rankInfo();$("quest").insertAdjacentHTML("afterbegin",`<div style="margin-bottom:6px"><b style="font-family:Sora;color:#ffd35c">${E(r.name)}</b><span class="mut" style="font-size:12px"> ${Math.round(r.f*100)}%${r.next?`, ${r.need} points to ${E(r.next)}`:""}</span></div>`);$("quest").insertAdjacentHTML("beforeend",`<div class="kv" style="margin:6px 0 0;font-size:12.5px"><span class="mut">Zodiac friends</span><b>${FRI.size} of ${C.list.length}</b><span class="mut">Chapters read</span><b>${READ().size} of 11</b></div>`)}catch(e){}};
/* ---------- lore on landmark cards ---------- */
const PL={"index.html":"Yggdrasil joined nine worlds with one tree. Here, one tree joins nine kinds of data.","mimir.html":"Odin gave an eye for a drink from Mímir's well. Here the price is only curiosity.","planet.html":"From Voyager 1 in 1990, Earth was less than one pixel wide, a pale blue dot.","deeptime.html":"Rock layers are pages in a book. Each page took thousands of years to write.","aurora.html":"The Norse saw armour and bridges. It is solar particles striking air about 100 km up.","sky.html":"Every culture drew pictures in the same stars. The pictures differ; the stars do not.","orbit.html":"A satellite is a cannonball fired sideways so fast that it keeps missing the ground.","voyage.html":"The first world round a Sun-like star was found in 1995. There are thousands now.","ragnarok.html":"Ragnarök ends a world and begins another. Earth has had five great extinctions and recovered each time.","quake.html":"Norse tellers blamed Loki thrashing in his chains. Plates of rock slide a few centimetres a year, then snap.","sea.html":"Jörmungandr ringed the world. The real ocean covers about seven tenths of it.","radar.html":"Odin's ravens flew the world each day and reported back. Radar listens to planes doing the same.","links.html":"The Norns wove fate from threads. Sun, wind, field and aurora are threads too.","hazards.html":"Fimbulwinter was three winters with no summer. In 1816, after Tambora, people nearly lived it.","flight.html":"Icarus fell in the myth. Real wings need air, and air runs out near 100 km.","riddles.html":"Odin beat a giant in a riddle contest. Asking questions is older than writing.","creatures.html":"The twelve animals may count Jupiter's 11.86-year lap round the Sun.","satview.html":"Astronauts call the feeling of seeing Earth whole the overview effect.","skim.html":"Spin keeps a stone steady, the same trick that keeps a top and a planet's axis steady.","protect.html":"Níðhöggr gnaws the roots of Yggdrasil. Tending the roots is everyone's work.","accretion.html":"Stars and planets form as dust falls together. Old creation myths said something similar about chaos.","slingshot.html":"Voyager 2 used Jupiter, Saturn, Uranus and Neptune to cross the solar system.","reader.html":"Eleven chapters where myth and measurement sit side by side.","genesis.html":"Every culture asks how it began. Here are the stories and the numbers.","xray.html":"Earth is a ball of rock with a core of iron about as hot as the Sun's surface.","skymachine.html":"The planets were the wanderers, and the word planet means wanderer."};
const _si=showInfo;showInfo=function(s,el,sticky){_si(s,el,sticky);try{const t=PL[s.h];if(t){const b=INFO.querySelector(".bt");if(b)b.insertAdjacentHTML("beforebegin",`<div style="margin-top:6px;font-style:italic;color:#cdb67a">${E(t)}</div>`)}}catch(e){}};
/* ---------- minimap dots ---------- */
const _mm=minimap;minimap=function(){_mm();try{const w=mm.clientWidth,h=mm.clientHeight,right=new V3().crossVectors(fwd,up).normalize(),sc=w/2/.55;for(const n of NP){const d=n.u.clone().sub(up),x=d.dot(right),y=d.dot(fwd);if(Math.hypot(x,y)>.55||n.u.dot(up)<0)continue;mg.fillStyle=FRI.has(n.id)?"#c6f27b":"#ff8fb3";mg.beginPath();mg.arc(w/2+x*sc,h/2-y*sc,3,0,7);mg.fill()}}catch(e){}};
/* ---------- tick ---------- */
let t0=performance.now();const _st=step;
step=function(now){_st(now);const dt=Math.min(.05,(now-t0)/1000);t0=now;
 let best=null,bd=1e9;for(const n of NP){walkNP(n,dt,now);const d=n.u.distanceTo(up)*R;n.ring.material.opacity=d<4?.6:FRI.has(n.id)?.0:0;if(d<bd){bd=d;best=n}}
 const busy=$("cc").style.display==="grid"||AT.style.display==="grid"||($("btray")&&$("btray").style.display==="flex");
 if(best&&bd<3.6&&!best.follow&&!busy&&!(best.dismiss&&now<best.dismiss)&&!window.SKPORTAL&&!(typeof near!=="undefined"&&near)){if(cardFor!==best){showCard(best)}}
 else if(cardFor&&(bd>7||near)){card.style.display="none";cardFor=null}};
/* ---------- the Atlas ---------- */
const AT=document.createElement("div");AT.id="atlas";AT.style.cssText="position:fixed;inset:var(--bar-h) 0 0 0;z-index:13;display:none;place-items:center;background:rgba(3,4,8,.6);backdrop-filter:blur(4px)";
AT.innerHTML=`<div class="card" style="width:min(560px,calc(100vw - 20px));max-height:calc(100dvh - 70px);display:flex;flex-direction:column;padding:14px"><div style="display:flex;align-items:center;gap:8px"><h2 style="font:700 22px Sora;margin:0;flex:1">Atlas</h2><button class="btn pe" id="atx" type="button" style="min-height:38px">Close</button></div>
<div id="attabs" style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"></div><div id="atb" style="overflow:auto;flex:1;min-height:0"></div></div>`;
document.body.appendChild(AT);
let tab="places",q="";
const TABS=[["places","Places"],["friends","Friends"],["today","Today"],["journey","Journey"]];
function aTabs(){$("attabs").innerHTML=TABS.map(t=>`<button type="button" class="btn pe ${t[0]===tab?"on":""}" data-t="${t[0]}" style="min-height:38px;padding:0 12px;font-size:13px">${t[1]}</button>`).join("")}
function distTxt(u){return Math.round(up.distanceTo(u)*R)}
function aPlaces(){const items=SITES.map((s,i)=>({s,i,v:VIS.has(s.h)})).filter(x=>!q||(x.s.n+" "+(KIND[x.s.h]||"")+" "+(x.s.tag||"")).toLowerCase().includes(q.toLowerCase()));
 items.sort((a,b)=>a.v-b.v||distTxt(a.s.up)-distTxt(b.s.up));
 return `<input id="atq" placeholder="Search places" value="${E(q)}" style="width:100%;min-height:42px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(5,7,13,.6);padding:0 10px;margin-bottom:8px;color:inherit"><div class="mut" style="font-size:12px;margin-bottom:6px">${VIS.size} of ${SITES.length} visited. Unvisited first, nearest first.</div>`+items.map(x=>`<div style="display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px solid rgba(255,255,255,.08)"><span style="width:22px;text-align:center;color:${x.v?"#5dffa8":"#6b7585"}">${x.v?"✓":"○"}</span><div style="flex:1;min-width:0"><b style="font-size:14px">${E(x.s.n)}</b><div class="mut" style="font-size:12px">${E(KIND[x.s.h]||"")}${x.s.tag&&x.s.tag!==KIND[x.s.h]?" · "+E(x.s.tag):""} · ${distTxt(x.s.up)} steps, ${E(dirWords(x.s.up))}</div></div><button class="btn pe" data-w="${x.i}" type="button" style="min-height:36px;padding:0 10px;font-size:12px">Warp</button><button class="btn pe" data-o="${x.i}" type="button" style="min-height:36px;padding:0 10px;font-size:12px">Open</button></div>`).join("")}
function aFriends(){const yr=C.etoFor(new Date().getFullYear());return `<div class="mut" style="font-size:13px;margin-bottom:8px">${FRI.size} of ${C.list.length} met. This year is the year of the <b style="color:var(--ink)">${E(yr.name)}</b>. They wander the hills; walk close to say hello. Friends you have met can be called to you.</div>`+C.list.map(c=>{const n=NP.find(x=>x.id===c.id),met=FRI.has(c.id);return `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid rgba(255,255,255,.08)"><img alt="" width="44" height="44" style="${met?"":"filter:grayscale(1) brightness(.5)"}" src="${SU(c.id,88)}"><div style="flex:1;min-width:0"><b>${met?E(c.name):"???"}</b><div class="mut" style="font-size:12px">${met?E(LIVE[c.id]()[0]):n?distTxt(n.u)+" steps away, "+E(dirWords(n.u)):""}</div>${met&&window.WF?`<div style="font-size:12px;color:#cdb67a">Gift: ${E(WF.abil[c.id].n)}. ${E(WF.abil[c.id].d)}</div>`:""}</div>${met?`<button class="btn pe" data-c="${c.id}" type="button" style="min-height:36px;padding:0 10px;font-size:12px">Call</button>`:""}</div>`}).join("")}
function row(a,b,pg){return `<div style="display:flex;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.08);font-size:13px"><span class="mut" style="flex:1">${E(a)}</span><b style="text-align:right;max-width:55%">${E(b)}</b></div>`}
function ageOf(k){const s=(Dx.stamps||{})[k];return s?SK.ago(s):"n/a"}
function aToday(){const kp=last(((Dx.space||{}).kp||[]).filter(r=>r[2]!=="p")),w=last((Dx.space||{}).wind||[]),x=last(Dx.xray||[]),f=last(Dx.f107||[]),cy=last(Dx.cycle||[]),dn=last(Dx.donki||[]),al=last(Dx.alerts||[]),q=Dx.quakes||[],ev=Dx.eonet||[],gd=Dx.gdacs||[],gm=(Dx.gmarine||[]).filter(r=>r[2]>0),gw=Dx.gweather||[],fl=Dx.gflights||Dx.flights||{},sh=Dx.ships||[],sa=Dx.sats||{},ne=Dx.neo||[],se=Dx.sentry||[],la=(Dx.launches||[])[0],ex=window.SKOLL_EXO;
 const T=gw.map(r=>+r[2]).filter(Number.isFinite);
 return `<div class="mut" style="font-size:12px;margin-bottom:6px">One line from every feed in this build. Each was fetched, not invented. Ask Mímir or open the Data Quality gauge for sources.</div>`+
 row("Space weather Kp ("+ageOf("space")+")",kp?f1(kp[1]):"n/a")+row("Solar wind speed",w?f1(w[1],0)+" km/s":"n/a")+row("Sun X-ray class ("+ageOf("xray")+")",x?xclass(x[1]):"n/a")+row("Radio flux F10.7",f?f[1]+" sfu":"n/a")+row("Sunspot number, last month",cy?cy[1]:"n/a")+row("Latest CME on record",dn?String(dn[0]).slice(0,10):"n/a")+row("Latest space-weather alert",al?al[1]+", "+String(al[0]).slice(0,10):"n/a")+
 row("Earthquakes 2.5 or more ("+ageOf("quakes")+")",q.length+", biggest M"+f1(Math.max(0,...q.map(r=>r[0]))))+row("Open natural events (NASA)",ev.length)+row("Disaster alerts (GDACS)",gd.length)+row("Fire hotspots",(Dx.fires||[]).length.toLocaleString())+
 row("Waves, mean of "+gm.length+" sea points",f1(gm.reduce((a,r)=>a+r[2],0)/(gm.length||1))+" m")+row("Temperature across "+T.length+" points",T.length?f1(Math.min(...T),0)+" to "+f1(Math.max(...T),0)+" °C":"n/a")+
 row("Aircraft in the feed ("+ageOf("flights")+")",((fl.ac||[]).length).toLocaleString())+row("Ships in the feed",sh.length.toLocaleString())+row("Satellites in the lists",["stations","visual","gps-ops","weather","starlink"].reduce((a,k)=>a+(sa[k]||[]).length,0).toLocaleString())+
 row("Asteroid approaches listed",ne.length)+row("Sentry watch-list objects",se.length)+row("Next launch",la?String(la[0]).slice(0,34)+", "+String(la[1]).slice(0,10):"n/a")+row("Known worlds around other stars",ex&&ex.rows?ex.rows.length.toLocaleString():"loading")}
function aJourney(){const r=rankInfo(),un=SITES.filter(s=>!VIS.has(s.h)).sort((a,b)=>up.distanceTo(a.up)-up.distanceTo(b.up))[0],fr=NP.filter(n=>!FRI.has(n.id)).sort((a,b)=>up.distanceTo(a.u)-up.distanceTo(b.u))[0],rd=READ(),nc=11-rd.size;
 const bar=(a,b)=>`<div style="height:6px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden"><i style="display:block;height:100%;width:${Math.round(a/b*100)}%;background:linear-gradient(90deg,#5dffa8,#ffd35c)"></i></div>`;
 const line=(a,v,t)=>`<div style="padding:6px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><span class="mut">${a}</span><b>${v} of ${t}</b></div>${bar(v,t)}</div>`;
 return `<div style="text-align:center;padding:6px 0 10px"><div style="font:700 24px Sora;color:#ffd35c">${E(r.name)}</div><div class="mut" style="font-size:13px">${Math.round(r.f*100)}% of the way${r.next?`. ${r.need} points to ${E(r.next)}`:". You have seen all of it."}</div></div>`+
 line("Runes",r.runes,9)+line("Places visited",r.pl,r.nPlaces)+line("Zodiac friends",r.fr,C.list.length)+line("Chapters read",r.rd,11)+
 `<div style="margin-top:10px;font-weight:600">What next</div><ul style="margin:4px 0 0;padding-left:18px;font-size:13px">${un?`<li>Nearest place you have not visited: <b>${E(un.n)}</b>, ${distTxt(un.up)} steps ${E(dirWords(un.up))}.</li>`:"<li>Every place visited. Try the games for new bests.</li>"}${fr?`<li>An unmet friend is ${distTxt(fr.u)} steps ${E(dirWords(fr.u))}.</li>`:"<li>Every friend met. Ask one to walk with you.</li>"}${nc>0?`<li>${nc} chapter${nc>1?"s":""} unread in the Cosmos Library.</li>`:"<li>Every chapter read.</li>"}<li>Runes glow green on the minimap. ${9-r.runes} to find.</li></ul>
 <div class="mut" style="font-size:12px;margin-top:10px;font-style:italic">The iron in you was forged in a star. You are a way for the cosmos to look around.</div>`}
function aPaint(){aTabs();$("atb").innerHTML=tab==="places"?aPlaces():tab==="friends"?aFriends():tab==="today"?aToday():aJourney();const qi=$("atq");if(qi)qi.oninput=e=>{q=e.target.value;const pos=e.target.selectionStart;aPaint();const n=$("atq");n.focus();n.setSelectionRange(pos,pos)}}
AT.addEventListener("click",e=>{if(e.target===AT){AT.style.display="none";return}const t=e.target.closest("button");if(!t)return;
 if(t.id==="atx"){AT.style.display="none";return}
 if(t.dataset.t){tab=t.dataset.t;aPaint();return}
 if(t.dataset.w!==undefined){const s=SITES[+t.dataset.w];AT.style.display="none";warpTo(s.up,4.2);SK.toast("Warped to <b>"+E(s.n)+"</b>");return}
 if(t.dataset.o!==undefined){const s=SITES[+t.dataset.o];AT.style.display="none";visit(s);quest();if(SK.portal)SK.portal(s.h,s.n);else location.href=s.h;return}
 if(t.dataset.c){const n=NP.find(x=>x.id===t.dataset.c);if(n){const u=landSpot(up,3,4.5);if(u){n.u.copy(u);n.dismiss=0}AT.style.display="none";SK.sfx&&SK.sfx("pop");SK.toast(E(n.c.name)+" trots over.")}}});
$("batlas").onclick=()=>{aPaint();AT.style.display="grid"};
addEventListener("keydown",e=>{if(/input|textarea/i.test(e.target.tagName))return;if(e.key.toLowerCase()==="m"){AT.style.display=AT.style.display==="grid"?"none":"grid";if(AT.style.display==="grid")aPaint()}if(e.key==="Escape")AT.style.display="none"});
addEventListener("portalclose",()=>{quest()});
quest();
window.MIDX={npl:()=>NP.map(n=>[n.id,n.u.toArray()]),friends:()=>[...FRI],np:()=>NP.length,atlas:()=>{aPaint();AT.style.display="grid"},warp:i=>warpTo(SITES[i].up,4),rank:rankInfo};
})();
