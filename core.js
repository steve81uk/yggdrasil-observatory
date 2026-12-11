/* Sköll Earth OS core: shared location, data, sun maths, maps and nav for every module.
   Each page works alone; open several and they follow one location through a BroadcastChannel. */
(function(){
const R=Math.PI/180;
/* Nine realms of Yggdrasil, grouped so the bar stays simple: Earth (Midgard), Space (Asgard), What if (Ragnarök). */
const GROUPS=[["Earth","Midgard",[["planet.html","Planet","the living globe, today"],["deeptime.html","Deep time","750 million years of moving continents"],["sea.html","Sea","waves and ships"],["quake.html","Pulse","earthquakes, volcanoes, analysis"],["radar.html","Sky radar","planes overhead"]]],
["Space","Asgard",[["aurora.html","Aurora","northern lights and the AI forecast"],["links.html","Links","Sun to Earth chain, impact watch"],["sky.html","Sky","stars, planets and myths over you"],["orbit.html","Orbit","1,000+ live satellites"],["voyage.html","Voyage","6,000+ exoplanets, two suns, lightspeed"]]],
["What if","Ragnarök",[["ragnarok.html","Ragnarök lab","impacts, superstorms, supervolcanoes"],["outbreak.html","Outbreak","zombies, anywhere you click"]]],
["Play","Valhalla",[["flight.html","Bifröst Flight","fly the real solar system, invaders, tube"],["drift.html","Neon Drift","midnight city, speed = solar wind"],["lab.html","Mímir's Lab","glass charts and real analysis"],["studio.html","Film Studio","plan a film, watch it as a grey box"]]]];
const MODS=[["index.html","Hub"],["world.html","World"],["mimir.html","Ask Mímir"],["riddles.html","Riddles"]].concat(...GROUPS.map(g=>g[2]));
const PLACES=[["Greenwich",51.4769,-0.0005],["England",51.4769,-0.0005],["Edinburgh",55.953,-3.189],["Shetland",60.39,-1.2],["Helsinki",60.17,24.94],["Reykjavík",64.146,-21.942],["Tromsø",69.649,18.956],["Tokyo",35.68,139.69],["New York",40.71,-74.0]];
const SK=window.SK={R,PLACES,data:window.SKOLL_DATA||{},land:window.SKOLL_LAND||[]};
let loc={name:"Greenwich",lat:51.4769,lon:-0.0005};
try{const s=JSON.parse(localStorage.getItem("skoll-loc"));if(s&&isFinite(s.lat))loc=s}catch(e){}
let bc=null;try{bc=new BroadcastChannel("skoll-eos")}catch(e){}
const subs=[];
SK.loc=()=>loc;
SK.onLoc=f=>subs.push(f);
SK.setLoc=(l,quiet)=>{loc=l;try{localStorage.setItem("skoll-loc",JSON.stringify(l))}catch(e){}subs.forEach(f=>f(l));if(!quiet&&bc)bc.postMessage({t:"loc",l});paintLoc()};
if(bc)bc.onmessage=e=>{if(e.data&&e.data.t==="loc")SK.setLoc(e.data.l,true);if(e.data&&e.data.t==="ping")subs.forEach(f=>f(loc,e.data))};
SK.shout=msg=>{if(bc)bc.postMessage({t:"ping",...msg})};
SK.esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
SK.ago=sec=>{const m=Math.round((Date.now()/1000-sec)/60);return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" days ago"};
SK.sun=d=>{const n=(d-Date.UTC(2000,0,1,12))/864e5;const L=(280.46+.9856474*n)%360,g=(357.528+.9856003*n)*R;const lam=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,eps=(23.439-4e-7*n)*R;const dec=Math.asin(Math.sin(eps)*Math.sin(lam));const ra=Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam));const gmst=(280.46061837+360.98564736629*n)%360;let lon=(ra/R-gmst)%360;if(lon>180)lon-=360;if(lon<-180)lon+=360;return{lat:dec/R,lon}};
SK.elev=(la,lo,d=new Date())=>{const s=SK.sun(d);return Math.asin(Math.sin(la*R)*Math.sin(s.lat*R)+Math.cos(la*R)*Math.cos(s.lat*R)*Math.cos((lo-s.lon)*R))/R};
SK.dist=(a,b,c,d)=>{const x=Math.sin((c-a)*R/2)**2+Math.cos(a*R)*Math.cos(c*R)*Math.sin((d-b)*R/2)**2;return 12742*Math.asin(Math.sqrt(x))};
SK.bearing=(a,b,c,d)=>{const y=Math.sin((d-b)*R)*Math.cos(c*R),x=Math.cos(a*R)*Math.sin(c*R)-Math.sin(a*R)*Math.cos(c*R)*Math.cos((d-b)*R);return (Math.atan2(y,x)/R+360)%360};
/* three.js style sphere coords, matching SphereGeometry UVs */
SK.ll=(la,lo,r=1)=>{const p=(lo+180)*R,t=la*R;return[-Math.cos(p)*Math.cos(t)*r,Math.sin(t)*r,Math.sin(p)*Math.cos(t)*r]};
/* 2D map helpers: equirectangular box */
SK.proj=(W,H,box=[-180,-70,180,80])=>{const [x0,y0,x1,y1]=box;const k=Math.min(W/(x1-x0),H/(y1-y0));const ox=(W-(x1-x0)*k)/2,oy=(H-(y1-y0)*k)/2;const f=(la,lo)=>[ox+(lo-x0)*k,oy+(y1-la)*k];f.k=k;f.inv=(x,y)=>[y1-(y-oy)/k,x0+(x-ox)/k];return f};
SK.landPath=pr=>SK.land.map(r=>{let d="",lx=null;for(const [lo,la] of r){const [x,y]=pr(la,lo);d+=(lx===null||Math.abs(x-lx)>pr.k*90?"M":"L")+x.toFixed(1)+" "+y.toFixed(1);lx=x}return d+"Z"}).join("");
SK.drawLand=(ctx,pr,fill,stroke)=>{ctx.beginPath();for(const r of SK.land){let lx=null;for(const [lo,la] of r){const [x,y]=pr(la,lo);if(lx===null||Math.abs(x-lx)>pr.k*90)ctx.moveTo(x,y);else ctx.lineTo(x,y);lx=x}ctx.closePath()}if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}};
SK.fit=(cv,cb)=>{const ro=new ResizeObserver(()=>{const r=cv.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2);cv.width=Math.max(1,r.width*dp);cv.height=Math.max(1,r.height*dp);cb&&cb(r.width,r.height,dp)});ro.observe(cv);return ro};
SK.reducedMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* live fetch with snapshot fallback */
SK.live=async(url,ms=12000)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}};
SK.made=()=>SK.data.made||0;
/* reload data/feeds.js every 10 minutes so a running collector shows up without refreshing */
SK.watchFeeds=cb=>{setInterval(()=>{const s=document.createElement("script");s.src="data/feeds.js?"+Date.now();s.onload=()=>{SK.data=window.SKOLL_DATA||SK.data;cb&&cb();s.remove()};s.onerror=()=>s.remove();document.head.appendChild(s)},10*60*1000)};

/* silly vs actual: one switch for every module (UFOs, ducks, zombies' jokes) */
let silly=true;try{const v=localStorage.getItem("skoll-silly");if(v!==null)silly=v==="1"}catch(e){}
const sillySubs=[];
SK.silly=()=>silly;SK.onSilly=f=>sillySubs.push(f);
SK.setSilly=(v,quiet)=>{silly=!!v;try{localStorage.setItem("skoll-silly",silly?"1":"0")}catch(e){}document.documentElement.dataset.silly=silly?"on":"off";sillySubs.forEach(f=>f(silly));if(!quiet&&bc)bc.postMessage({t:"silly",v:silly});const b=document.getElementById("sksilly");if(b){b.textContent=silly?"Silly on":"Actual only";b.setAttribute("aria-pressed",silly)}};
if(bc){const prev=bc.onmessage;bc.onmessage=e=>{if(e.data&&e.data.t==="silly")SK.setSilly(e.data.v,true);else if(prev)prev(e)}}
document.documentElement.dataset.silly=silly?"on":"off";
/* pan and zoom for any 2D map: base space BW x BH, screen = base*k + t */
SK.panzoom=(el,BW,BH,onChange,opt={})=>{const st={z:1,k:1,tx:0,ty:0,W:0,H:0,moved:false,max:opt.max||40};let s0=1;
  const clamp=()=>{st.z=Math.max(1,Math.min(st.max,st.z));st.k=s0*st.z;const w=BW*st.k,h=BH*st.k;if(w<=st.W)st.tx=(st.W-w)/2;else st.tx=Math.min(0,Math.max(st.W-w,st.tx));if(h<=st.H)st.ty=(st.H-h)/2;else st.ty=Math.min(0,Math.max(st.H-h,st.ty))};
  st.resize=(W,H)=>{const bx=st.W?(st.W/2-st.tx)/st.k:BW/2,by=st.H?(st.H/2-st.ty)/st.k:BH/2;st.W=W;st.H=H;s0=Math.min(W/BW,H/BH);st.k=s0*st.z;st.tx=W/2-bx*st.k;st.ty=H/2-by*st.k;clamp();onChange&&onChange(st)};
  st.toBase=(x,y)=>[(x-st.tx)/st.k,(y-st.ty)/st.k];st.toScreen=(x,y)=>[x*st.k+st.tx,y*st.k+st.ty];
  st.zoomAt=(f,x,y)=>{const [bx,by]=st.toBase(x,y);st.z*=f;clamp();st.k=s0*st.z;st.tx=x-bx*st.k;st.ty=y-by*st.k;clamp();onChange&&onChange(st)};
  st.reset=()=>{st.z=1;st.k=s0;clamp();onChange&&onChange(st)};
  st.focus=(bx,by,z)=>{st.z=z;st.k=s0*z;st.tx=st.W/2-bx*st.k;st.ty=st.H/2-by*st.k;clamp();onChange&&onChange(st)};
  el.addEventListener("wheel",e=>{e.preventDefault();const r=el.getBoundingClientRect();st.zoomAt(e.deltaY<0?1.18:1/1.18,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  const ptrs=new Map();let start=null,pinch0=null;
  el.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest(".pe,.skzoom"))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});st.moved=false;start={x:e.clientX,y:e.clientY,tx:st.tx,ty:st.ty};if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0={d:Math.hypot(a.x-b.x,a.y-b.y),z:st.z}}});
  addEventListener("pointermove",e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptrs.size===2&&pinch0){const [a,b]=[...ptrs.values()],r=el.getBoundingClientRect(),d=Math.hypot(a.x-b.x,a.y-b.y);st.zoomAt(pinch0.z*d/pinch0.d/st.z,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);st.moved=true;return}
    if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.hypot(dx,dy)>4)st.moved=true;if(st.moved){st.tx=start.tx+dx;st.ty=start.ty+dy;clamp();onChange&&onChange(st)}});
  addEventListener("pointerup",e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch0=null;if(!ptrs.size)start=null});
  const ui=document.createElement("div");ui.className="skzoom";ui.innerHTML=`<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Show everything">⤢</button>`;
  (opt.host||el.parentElement).appendChild(ui);const [bi,bo,br]=ui.querySelectorAll("button");bi.onclick=()=>st.zoomAt(1.6,st.W/2,st.H/2);bo.onclick=()=>st.zoomAt(1/1.6,st.W/2,st.H/2);br.onclick=()=>st.reset();
  return st};

/* nav */
function paintLoc(){const b=document.getElementById("sklocb");if(b)b.textContent="Location: "+loc.name}
SK.nav=(cur,accent)=>{
  if(accent)document.documentElement.style.setProperty("--acc",accent);
  const bar=document.createElement("nav");bar.className="skbar";bar.setAttribute("aria-label","Sköll Earth OS modules");
  bar.innerHTML=`<a class="brand" href="index.html" title="Yggdrasil: the tree that joins every world">Yggdrasil <b>ᛉ</b></a><a class="m" href="index.html"${cur==="index.html"?' aria-current="page"':""}>Hub</a><a class="m" href="world.html"${cur==="world.html"?' aria-current="page"':""}>World</a><a class="m" href="mimir.html"${cur==="mimir.html"?' aria-current="page"':""}>Ask Mímir</a><a class="m" href="riddles.html"${cur==="riddles.html"?' aria-current="page"':""}>Riddles</a>`+GROUPS.map((g,i)=>{const here=g[2].find(m=>m[0]===cur);return`<button type="button" class="m grp" data-g="${i}" aria-expanded="false"${here?' aria-current="page"':""}>${g[0]}${here?`: ${here[1]}`:""} <span aria-hidden="true">▾</span></button>`}).join("")+`<span class="loc"><button id="sksilly" type="button" aria-pressed="${silly}" title="Turn the jokes, UFOs and ducks on or off">${silly?"Silly on":"Actual only"}</button> <button id="sklocb" type="button"></button></span>`;
  document.body.prepend(bar);
  const menu=document.createElement("div");menu.className="skmenu";document.body.appendChild(menu);let openG=null;
  const closeM=()=>{menu.classList.remove("on");openG=null;bar.querySelectorAll(".grp").forEach(b=>b.setAttribute("aria-expanded","false"))};
  bar.querySelectorAll(".grp").forEach(b=>b.onclick=e=>{e.stopPropagation();const i=+b.dataset.g;if(openG===i){closeM();return}openG=i;bar.querySelectorAll(".grp").forEach(x=>x.setAttribute("aria-expanded",x===b));const g=GROUPS[i],r=b.getBoundingClientRect();
    menu.innerHTML=`<div class="realm">${g[1]}</div>`+g[2].map(([h,n,d])=>`<a href="${h}"${h===cur?' aria-current="page"':""}><b>${n}</b><span>${d}</span></a>`).join("");menu.style.left=Math.max(8,Math.min(innerWidth-300,r.left))+"px";menu.style.top=(r.bottom+6)+"px";menu.classList.add("on")});
  addEventListener("click",e=>{if(!menu.contains(e.target))closeM()});addEventListener("keydown",e=>{if(e.key==="Escape")closeM()});addEventListener("scroll",closeM,{passive:true});
  const dl=document.createElement("div");dl.className="skdlg";dl.innerHTML=`<form><h3>Where are you?</h3><p class="mut" style="margin:0">Every open module follows this place.</p><div class="chips">${PLACES.map(p=>`<button type="button" data-n="${p[0]}">${p[0]}</button>`).join("")}</div><div class="row"><input id="sklat" inputmode="decimal" placeholder="Latitude" aria-label="Latitude"><input id="sklon" inputmode="decimal" placeholder="Longitude" aria-label="Longitude"></div><div class="row"><button type="button" class="btn" id="skx">Close</button><button class="go" type="submit">Use this spot</button></div></form>`;
  document.body.appendChild(dl);
  bar.querySelector("#sksilly").onclick=()=>SK.setSilly(!silly);
  bar.querySelector("#sklocb").onclick=()=>{dl.classList.add("on");dl.querySelector("#sklat").value=loc.lat.toFixed(2);dl.querySelector("#sklon").value=loc.lon.toFixed(2)};
  dl.querySelector("#skx").onclick=()=>dl.classList.remove("on");
  dl.addEventListener("click",e=>{if(e.target===dl)dl.classList.remove("on");const b=e.target.closest("[data-n]");if(b){const p=PLACES.find(x=>x[0]===b.dataset.n);SK.setLoc({name:p[0],lat:p[1],lon:p[2]});dl.classList.remove("on")}});
  dl.querySelector("form").onsubmit=e=>{e.preventDefault();const la=parseFloat(dl.querySelector("#sklat").value),lo=parseFloat(dl.querySelector("#sklon").value);if(Math.abs(la)<=90&&Math.abs(lo)<=180){SK.setLoc({name:"My spot",lat:la,lon:lo});dl.classList.remove("on")}};
  {const wb=document.createElement("button");wb.type="button";wb.className="m";wb.id="skwb";wb.textContent="Warp ᛉ";wb.title="Jump to a page, place or time (Ctrl K)";wb.onclick=e=>{e.stopPropagation();warpMenu()};const lc=bar.querySelector(".loc");if(lc)lc.prepend(wb);else bar.appendChild(wb)}
  paintLoc();secrets();
  {const f=dl.querySelector("form"),g=document.createElement("button");g.type="button";g.className="go";g.textContent="Use my device location";g.style.background="#0b1019";g.style.color="var(--ink)";g.style.border="1px solid var(--acc)";g.onclick=()=>SK.geo(()=>dl.classList.remove("on"));f.insertBefore(g,f.querySelector(".chips"))}
  setTimeout(()=>SK.panels(),0);
  /* installable app: manifest + offline shell, only when served over http(s) (GitHub Pages), not from a double-clicked file */
  if(!document.querySelector('link[rel=manifest]')){const l=document.createElement("link");l.rel="manifest";l.href="manifest.webmanifest";document.head.appendChild(l);const t=document.createElement("meta");t.name="theme-color";t.content="#05070d";document.head.appendChild(t);const i=document.createElement("link");i.rel="icon";i.href="icons/icon-192.png";document.head.appendChild(i)}
  if("serviceWorker" in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(()=>{});
};
/* ---- phones and tablets: panels that tuck away, sensors, haptics ---- */
SK.compact=()=>matchMedia("(max-width:760px), (pointer:coarse)").matches;
SK.buzz=p=>{try{if(navigator.vibrate&&!SK.reducedMotion)navigator.vibrate(p)}catch(e){}};
/* GPS: asks the browser, keeps the answer on this device only (localStorage), never sent anywhere */
SK.geo=(done)=>{if(!navigator.geolocation){toast("This browser can't share its location. Pick a place instead.");return}
  navigator.geolocation.getCurrentPosition(p=>{const l={name:"My spot",lat:+p.coords.latitude.toFixed(3),lon:+p.coords.longitude.toFixed(3)};SK.setLoc(l);SK.buzz(30);toast(`Location set from your device: ${l.lat}°, ${l.lon}°. It stays on this device.`,4000);done&&done(l)},
    e=>toast(e.code===1?"Location permission was refused. You can still pick a place by hand.":"Couldn't get a fix just now. Try again outside or pick a place.",5000),{enableHighAccuracy:false,timeout:15000,maximumAge:600000})};
/* compass and tilt: one listener, works on Android Chrome (absolute event) and iOS Safari (permission + webkitCompassHeading) */
const oriSubs=[];let oriOn=false;SK.ori={alpha:null,beta:null,gamma:null,heading:null,abs:false};
SK.onOrient=f=>oriSubs.push(f);
SK.startOrient=async()=>{if(oriOn)return true;let ok=true;
  try{if(typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function"){const r=await DeviceOrientationEvent.requestPermission();if(r!=="granted")ok=false}}catch(e){ok=false}
  try{if(typeof DeviceMotionEvent!=="undefined"&&typeof DeviceMotionEvent.requestPermission==="function")await DeviceMotionEvent.requestPermission()}catch(e){}
  let lastAbs=0;
  const h=(e,abs)=>{if(e.alpha==null&&e.webkitCompassHeading==null)return;if(!abs&&Date.now()-lastAbs<1000)return;if(abs)lastAbs=Date.now();const o=SK.ori;o.beta=e.beta;o.gamma=e.gamma;
    if(e.webkitCompassHeading!=null){o.heading=e.webkitCompassHeading;o.alpha=(360-e.webkitCompassHeading)%360;o.abs=true}else{o.alpha=e.alpha;o.abs=abs||!!e.absolute;o.heading=o.abs?(360-e.alpha)%360:null}
    oriSubs.forEach(f=>f(o))};
  addEventListener("deviceorientationabsolute",e=>h(e,true));addEventListener("deviceorientation",e=>h(e,false));
  oriOn=true;if(!ok)setTimeout(()=>{if(SK.ori.beta==null)toast("Motion sensors look switched off or refused, so drag to look around instead.",4000)},1500);return ok};
SK.screenAngle=()=>(screen.orientation&&screen.orientation.angle)||window.orientation||0;
/* shake: any module can listen; fires at most once every 2 s */
const shakeSubs=[];let shakeOn=false,lastShake=0;SK.onShake=f=>{shakeSubs.push(f);if(shakeOn)return;shakeOn=true;let px=0,py=0,pz=0;
  addEventListener("devicemotion",e=>{const a=e.accelerationIncludingGravity;if(!a)return;const d=Math.abs(a.x-px)+Math.abs(a.y-py)+Math.abs(a.z-pz);px=a.x;py=a.y;pz=a.z;const t=Date.now();if(d>32&&t-lastShake>2000){lastShake=t;shakeSubs.forEach(g=>g())}})};
/* panels: every HUD block gets a tuck-away button. On phones they tuck themselves away after a few seconds,
   and tapping the map or world tucks open ones away again. Cards that show a tap result pop open when it changes. */
const POP=["probe","pick","sel","info"];
SK.panels=(root=document)=>{const T=new Set();
  root.querySelectorAll(".hud").forEach(h=>{if(h.dataset.keep!==undefined||h.classList.contains("skzoom"))return;let t=h;const kids=[...h.children];if(kids.length===1&&kids[0].classList.contains("card"))t=kids[0];
    if(t.children.length<2||t.dataset.keep!==undefined||/^(mm|prompt|joy)$/.test(t.id))return;T.add(t)});
  const list=[...T];
  for(const t of list){if(getComputedStyle(t).position==="static")t.style.position="relative";const b=document.createElement("button");b.type="button";b.className="skmb";b.setAttribute("aria-label","Tuck this panel away");b.textContent="–";t.prepend(b);
    t.style.pointerEvents="auto";
    const set=min=>{t.classList.toggle("skmin",min);b.textContent=min?"+":"–";b.setAttribute("aria-label",min?"Open this panel":"Tuck this panel away");b.setAttribute("aria-expanded",!min);if(!min)arm(t)};
    t._skset=set;b.onclick=e=>{e.stopPropagation();set(!t.classList.contains("skmin"))};
    t.addEventListener("click",e=>{if(t.classList.contains("skmin")&&e.target!==b){set(false)}else arm(t)});
    t.addEventListener("pointerdown",()=>arm(t));t.addEventListener("scroll",()=>arm(t),true);
    const pop=t.id&&POP.includes(t.id)?t:t.querySelector(POP.map(i=>"#"+i).join(","));
    if(pop)new MutationObserver(()=>{if(t.classList.contains("skmin")&&!t._busy){set(false)}}).observe(pop,{childList:true,subtree:true,characterData:true})}
  function arm(t){clearTimeout(t._skt);if(!SK.compact())return;t._skt=setTimeout(()=>t._skset&&t._skset(true),15000)}
  addEventListener("pointerdown",e=>{if(!SK.compact())return;if(e.target.closest(".skbar,.skmenu,.skdlg,.sktoast,.skzoom,button,a,input,select,textarea,label"))return;for(const t of list)if(!t.contains(e.target)&&!t.classList.contains("skmin"))t._skset(true)},true);
  if(SK.compact())setTimeout(()=>list.forEach(t=>{if(!t.matches(":focus-within"))t._skset(true)}),6000);
  return list};
/* ---- Bifröst: travel between pages through the rainbow bridge, and a Warp menu for places, pages and times ---- */
function bifrost(href){if(SK.reducedMotion){location.href=href;return}const c=document.createElement("canvas");c.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:120;pointer-events:none";document.body.appendChild(c);
  const g=c.getContext("2d"),W=c.width=innerWidth,H=c.height=innerHeight,t0=performance.now(),cols=["#ff3d3d","#ff9a3d","#ffe23d","#5dffa8","#3dd2ff","#6f5dff","#d85dff"];
  (function f(now){const k=Math.min(1,(now-t0)/520);g.fillStyle=`rgba(3,4,10,${.15+k*.5})`;g.fillRect(0,0,W,H);const cx=W/2,cy=H/2;
    for(let i=0;i<42;i++){const a=i/42*Math.PI*2+k*2,r0=(1-k)*40+k*30,r1=Math.hypot(W,H)*(.2+k*.9);g.strokeStyle=cols[i%7];g.lineWidth=2+k*6;g.globalAlpha=.4+k*.5;g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a+k*.6)*r1,cy+Math.sin(a+k*.6)*r1);g.stroke()}
    g.globalAlpha=1;if(k<1)requestAnimationFrame(f);else location.href=href})(t0)}
SK.go=bifrost;
document.addEventListener("click",e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target||a.hasAttribute("download"))return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/\.html$/.test(u.pathname)||u.pathname===location.pathname&&u.hash)return;e.preventDefault();bifrost(u.href)});
function warpMenu(){let d=document.getElementById("skwarp");if(!d){d=document.createElement("div");d.id="skwarp";d.className="skdlg";d.innerHTML=`<form style="width:min(520px,94vw)"><h3>Warp ᛉ</h3><p class="mut" style="margin:0;font-size:13px">Jump to a page, a place or a time. Type to filter. Ctrl K or / opens this anywhere.</p><input id="skwq" placeholder="Try aurora, Tokyo, 250 million, surprise…" autocomplete="off" aria-label="Warp to"><div id="skwl" style="max-height:52vh;overflow:auto;display:grid;gap:4px"></div></form>`;document.body.appendChild(d);
   const items=[...MODS.map(([h,n])=>({t:n,s:"page",go:()=>bifrost(h)})),...GROUPS.flatMap(g=>g[2].map(([h,n,ds])=>({t:n,s:ds,go:()=>bifrost(h)}))),
     ...PLACES.map(p=>({t:p[0],s:"place: every module follows",go:()=>{SK.setLoc({name:p[0],lat:p[1],lon:p[2]});d.classList.remove("on");toast("Now following "+p[0],2000)}})),
     {t:"My device location",s:"place: GPS, kept on this device",go:()=>{SK.geo();d.classList.remove("on")}},
     {t:"A random place on Earth",s:"place",go:()=>{const la=+(Math.asin(Math.random()*2-1)*180/Math.PI).toFixed(2),lo=+(Math.random()*360-180).toFixed(2);SK.setLoc({name:`Somewhere (${la}°, ${lo}°)`,lat:la,lon:lo});d.classList.remove("on");toast(`Teleported to ${la}°, ${lo}°`,2500)}},
     ...[["Today, live","index.html"],["Pangaea, 250 million years ago","deeptime.html"],["The dinosaurs' last day, 66 million years ago","ragnarok.html"],["Snowball Earth, 650 million years ago","deeptime.html"],["Ragnarök: the end of the world","ragnarok.html"],["The planets in 10 years","flight.html"],["The night sky right now","sky.html"],["275 years of sunspots","lab.html"]].map(([t,h])=>({t,s:"time",go:()=>bifrost(h)})),
     {t:"Surprise me",s:"anywhere",go:()=>{const m=MODS[Math.random()*MODS.length|0];bifrost(m[0])}}];
   const seen=new Set(),list=items.filter(i=>{const k=i.t+i.s;if(seen.has(k))return false;seen.add(k);return true});
   const paint=q=>{const Q=q.toLowerCase().trim(),L=list.filter(i=>!Q||(i.t+" "+i.s).toLowerCase().includes(Q)).slice(0,40);d.querySelector("#skwl").innerHTML=L.map((i,k)=>`<button type="button" class="go" data-k="${list.indexOf(i)}" style="text-align:left;background:#070b13;color:var(--ink);border:1px solid var(--line);font-weight:400"><b>${SK.esc(i.t)}</b> <span class="mut" style="font-size:12px">${SK.esc(i.s)}</span></button>`).join("")};
   d.querySelector("#skwq").oninput=e=>paint(e.target.value);d.querySelector("form").onsubmit=e=>{e.preventDefault();const b=d.querySelector("#skwl button");if(b)list[+b.dataset.k].go()};
   d.addEventListener("click",e=>{if(e.target===d)d.classList.remove("on");const b=e.target.closest("[data-k]");if(b)list[+b.dataset.k].go()});paint("")}
  d.classList.add("on");const q=d.querySelector("#skwq");q.value="";q.dispatchEvent(new Event("input"));setTimeout(()=>q.focus(),30)}
SK.warp=warpMenu;
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"||e.key==="/"&&!/input|textarea|select/i.test(e.target.tagName)){e.preventDefault();warpMenu()}if(e.key==="Escape"){const d=document.getElementById("skwarp");if(d)d.classList.remove("on")}});
/* ---- hidden things. They only wake when Silly is on. Hint: the brand rune. ---- */
function toast(html,ms=7000){const t=document.createElement("div");t.className="sktoast";t.innerHTML=html;document.body.appendChild(t);requestAnimationFrame(()=>t.classList.add("on"));setTimeout(()=>{t.classList.remove("on");setTimeout(()=>t.remove(),600)},ms)}
SK.toast=toast;SK.dragon=()=>{if(silly)dragon()};
function dragon(){if(SK.reducedMotion)return toast("<b>Níðhöggr</b> stirs under the roots, but you asked for less motion, so it stays put.");
  const c=document.createElement("canvas");c.className="skdragon";document.body.appendChild(c);const g=c.getContext("2d"),dp=Math.min(devicePixelRatio,2);c.width=innerWidth*dp;c.height=innerHeight*dp;g.scale(dp,dp);
  const W=innerWidth,H=innerHeight,N=46,seg=[];for(let i=0;i<N;i++)seg.push([-200-i*14,H*.55]);const t0=performance.now();
  toast("<b>Níðhöggr</b> rises from the roots of Yggdrasil. <span class='mut'>The dragon that gnaws the world tree, from Grímnismál and Völuspá.</span>");
  (function f(now){const s=(now-t0)/1000,x=-200+s*(W+600)/7,y=H*.5+Math.sin(s*1.6)*H*.18;seg[0]=[x,y];for(let i=1;i<N;i++){const [px,py]=seg[i-1],[qx,qy]=seg[i],d=Math.hypot(px-qx,py-qy)||1;seg[i]=[px+(qx-px)/d*12,py+(qy-py)/d*12]}
    g.clearRect(0,0,W,H);
    for(let i=N-1;i>=0;i--){const [a,b]=seg[i],r=Math.max(2,18*(1-i/N)+(i<4?4:0));const gr=g.createRadialGradient(a,b,0,a,b,r*1.6);gr.addColorStop(0,i%2?"#ff8a3d":"#ff5d3d");gr.addColorStop(1,"rgba(120,20,10,0)");g.fillStyle=gr;g.beginPath();g.arc(a,b,r*1.6,0,7);g.fill();g.fillStyle=i%3?"#3a0f0a":"#5a1a10";g.beginPath();g.arc(a,b,r,0,7);g.fill()}
    // wings beat at segment 8
    const [wx,wy]=seg[8],flap=Math.sin(s*7)*.9;for(const sd of [-1,1]){g.beginPath();g.moveTo(wx,wy);g.quadraticCurveTo(wx-60,wy+sd*(-90*flap-40),wx-140,wy+sd*(-60*flap-10));g.quadraticCurveTo(wx-90,wy+sd*(-20),wx-30,wy+sd*6);g.closePath();g.fillStyle="rgba(90,25,15,.85)";g.fill();g.strokeStyle="rgba(255,140,80,.5)";g.stroke()}
    // eye and fire breath
    const [hx,hy]=seg[0];g.fillStyle="#ffe680";g.beginPath();g.arc(hx+6,hy-5,3,0,7);g.fill();if(Math.sin(s*2)>.6){for(let k=0;k<26;k++){const d=k*7,a=(Math.random()-.5)*.5;g.fillStyle=`rgba(255,${120+k*5},40,${.8-k/30})`;g.beginPath();g.arc(hx+20+d,hy+Math.sin(a)*d,3+k/3,0,7);g.fill()}}
    if(s<7.5)requestAnimationFrame(f);else c.remove()})(t0)}
function ragna(){document.documentElement.classList.add("skquake");setTimeout(()=>document.documentElement.classList.remove("skquake"),1800);toast(`<i style="font-family:Georgia,serif">"Surt from the south comes with flickering flame; shines from his sword the Val-gods' sun."</i><br><span class="mut">Völuspá 51 (trans. Thorpe, 1866). The Ragnarök lab runs the real physics.</span> <a href="ragnarok.html">Open it</a>`,9000)}
function huginn(){const D=SK.data,k=(D.space&&D.space.kp)||[],q=(D.quakes||[]).slice().sort((a,b)=>(b.mag||b[0]||0)-(a.mag||a[0]||0))[0],w=D.space&&D.space.wind&&D.space.wind[D.space.wind.length-1];
  const bits=[];if(w)bits.push(`the solar wind blows at ${Math.round(w[1])} km/s`);if(k.length)bits.push(`the planetary K-index stands at ${k[k.length-1][1]}`);if(D.flights&&D.flights.length)bits.push(`${D.flights.length} aircraft fly near ${SK.loc().name}`);if(D.sats)bits.push(`${Object.values(D.sats).reduce((a,b)=>a+(b?b.length:0),0)} satellites circle Midgard`);
  toast(`<b>Huginn</b>, Odin's raven of thought, returns: ${bits.join("; ")||"the feeds are quiet"}.<br><span class="mut">Every morning Odin's ravens fly over the world and bring back news. These numbers are today's real feeds.</span>`,9000)}
function stillness(){toast("<b>Stillness.</b> The Shaolin say the mind is like water: let it settle and it shows the moon. Everything is hidden for 20 seconds. Breathe with the ring: in for four, out for six.",6000);const o=document.createElement("div");o.className="skstill";o.innerHTML="<i></i>";document.body.appendChild(o);setTimeout(()=>o.remove(),20000);o.onclick=()=>o.remove()}
function secrets(){let buf="";const K=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];let ki=0;
  addEventListener("keydown",e=>{if(/input|textarea|select/i.test(e.target.tagName))return;if(!silly)return;ki=e.key===K[ki]?ki+1:e.key===K[0]?1:0;if(ki===K.length){ki=0;dragon()}
    if(e.key.length===1){buf=(buf+e.key.toLowerCase()).slice(-12);if(/nidhogg$|dragon$/.test(buf)){buf="";dragon()}else if(/ragnarok$/.test(buf)){buf="";ragna()}else if(/odin$|huginn$/.test(buf)){buf="";huginn()}else if(/shaolin$|zen$/.test(buf)){buf="";stillness()}}});
  const b=document.querySelector(".skbar .brand b");if(b)b.addEventListener("click",e=>{if(!silly)return;e.preventDefault();toast("ᛉ <b>Algiz</b>, the rune of protection and of the world tree. <span class='mut'>Some words wake things here. Try typing the name of the dragon under the roots, the end of the gods, Odin's name, or where the monks train. Old gamers know another way.</span>",10000)})}
})();
