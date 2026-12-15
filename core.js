/* Sköll Earth OS core: shared location, data, sun maths, maps and nav for every module.
   Each page works alone; open several and they follow one location through a BroadcastChannel. */
(function(){
const R=Math.PI/180;
/* Nine realms of Yggdrasil, grouped so the bar stays simple: Earth (Midgard), Space (Asgard), What if (Ragnarök). */
const GROUPS=[["Earth","Midgard",[["planet.html","Planet","the living globe, today"],["deeptime.html","Deep time","750 million years of moving continents"],["sea.html","Sea","waves and ships"],["quake.html","Pulse","earthquakes, volcanoes, analysis"],["radar.html","Sky radar","planes overhead"],["earth.html","Earth Alive","wind, cloud, waves, quakes, each with its source"],["thalassa.html","Thalassa","follow a drop of seawater"],["forecast.html","Forecast Lab","three weather models, scored"],["discover.html","Daily Discovery","one real event a day, and big questions"],["reality.html","Reality Lab","change Jupiter, watch the asteroid belt"],["connections.html","Connections","how sea, sun, air and rock link up"],["compare.html","Compare Worlds","two planets side by side"],["xray.html","Earth X-Ray","a slice through the planet"],["constellation.html","Constellation","every page as a star on one map"],["skymachine.html","Sky Machine","where every planet is, any time"],["quality.html","Data Quality","how fresh every feed is"],["protect.html","Guardian Hall","what changes Earth and how to help"]]],
["Space","Asgard",[["aurora.html","Aurora","northern lights and the AI forecast"],["links.html","Links","Sun to Earth chain, impact watch"],["sky.html","Sky","stars, planets and myths over you"],["orbit.html","Orbit","1,000+ live satellites"],["satview.html","View from a satellite","ride a real satellite and look at Earth"],["voyage.html","Voyage","6,000+ exoplanets, two suns, lightspeed"]]],
["What if","Ragnarök",[["ragnarok.html","Ragnarök lab","impacts, superstorms, supervolcanoes"],["outbreak.html","Outbreak","zombies, anywhere you click"],["hazards.html","Worldwide effects","tsunami, smoke, plastic, dust"]]],
["Play","Valhalla",[["flight.html","Bifröst Flight","fly the real solar system, invaders, tube"],["drift86.html","Drift 1986","the original synthwave drive"],["terminal.html","ASCII terminal","the classic globe and data tiles"],["drift.html","Neon Drift","midnight city, speed = solar wind"],["lab.html","Mímir's Lab","glass charts and real analysis"],["studio.html","Mission Rehearsal","block out a launch or fly-by shot by shot"],["reader.html","Cosmos Library","myth, science and today, to read or hear"],["unicornbus.html","Unicorn Bus","drive the route, pick up the year animals"],["creatures.html","Creature Grove","12 year animals, a lion and a unicorn"],["menagerie.html","Menagerie","the 14 friends in 3D, face and full body"],["tree.html","The World Tree","quakes, tides, the station and the sun's wind, as one tree"],["skim.html","Skimming Pond","skip stones across the water"],["accretion.html","Accretion","swipe to grow dust into a star"],["slingshot.html","Orbit Slingshot","use gravity to reach the target"],["companions.html","Companions","six friends made for this world"],["genesis.html","Genesis","a pixel history of the universe"],["credits.html","Sources & credits","open data and licences"]]]];
const MODS=[["index.html","Hub"],["world.html","World"],["mimir.html","Ask Mímir"],["riddles.html","Riddles"]].concat(...GROUPS.map(g=>g[2]));
const PLACES=[["Greenwich",51.4769,-0.0005],["Edinburgh",55.953,-3.189],["Shetland",60.39,-1.2],["Helsinki",60.17,24.94],["Reykjavík",64.146,-21.942],["Tromsø",69.649,18.956],["Tokyo",35.68,139.69],["New York",40.71,-74.0]];
const SK=window.SK={modules:MODS,groups:GROUPS,R,PLACES,data:window.SKOLL_DATA||{},land:window.SKOLL_LAND||[]};
let loc={name:"Greenwich",lat:51.4769,lon:-0.0005};
try{const s=JSON.parse(localStorage.getItem("skoll-loc"));if(s&&isFinite(s.lat))loc=s}catch(e){}
/* deep links: page.html#lat=..&lon=..&name=.. focuses this tab on a place without changing the saved location */
try{const h=new URLSearchParams(location.hash.slice(1)),la=parseFloat(h.get("lat")),lo=parseFloat(h.get("lon"));if(isFinite(la)&&isFinite(lo)&&Math.abs(la)<=90&&Math.abs(lo)<=180)loc={name:(h.get("name")||"Linked point").slice(0,40),lat:+la.toFixed(3),lon:+lo.toFixed(3),linked:true}}catch(e){}
let bc=null;try{bc=new BroadcastChannel("skoll-eos")}catch(e){}
const subs=[];
SK.loc=()=>loc;
SK.link=(page,la,lo,name)=>`${page}#lat=${(+la).toFixed(2)}&lon=${(+lo).toFixed(2)}&name=${encodeURIComponent(name||"Linked point")}`;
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
/* Keep pointer coordinates in CSS pixels. Only the backing store grows.
   At 16:9 the detail preset targets 3840 × 2160. Bound work on unusual
   aspect ratios and small devices, and honour higher native resolution. */
SK.ultra = false;
try { SK.ultra = localStorage.getItem("ygg-detail")==="4k"; } catch {}
SK.uiScale=()=>Number(getComputedStyle(document.documentElement).getPropertyValue("--ui"))||1;
// Skip the extra full-size render targets on low-core devices at UHD.
SK.bloomOK=()=>innerWidth*innerHeight*SK.pixelRatio()**2<6000000 || navigator.hardwareConcurrency>=8;
SK.pixelRatio = (limit=2) => {
  const native = Math.min(devicePixelRatio || 1, limit);
  if (!SK.ultra) return native;
  return Math.max(native, Math.min(3, 3840 / Math.max(innerWidth,innerHeight),
    Math.sqrt(3840*2160/Math.max(1,innerWidth*innerHeight))));
};
SK.fit = (cv,cb) => {
  const fit=()=>{
    const w=cv.clientWidth, h=cv.clientHeight, dp=SK.pixelRatio()*(cv.closest(".wrap, main:not(.observatory)")?SK.uiScale():1);
    if(!w||!h)return;
    cv.width=Math.round(w*dp); cv.height=Math.round(h*dp);
    cb?.(w,h,dp);
  };
  const ro=new ResizeObserver(fit);
  ro.observe(cv);
  addEventListener("detailchange",fit);
  return ro;
};
// Fixed-coordinate diagrams and games retain their original simulation units.
SK.diagram = (cv,redraw) => {
  const w=cv.width,h=cv.height;
  cv.logicalWidth=w; cv.logicalHeight=h;
  function fit(){
    const scale=Math.min(4,Math.max(1,cv.getBoundingClientRect().width*SK.pixelRatio()/w));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    if(!cv.clientWidth || (width===cv.width && height===cv.height))return;
    cv.width=width; cv.height=height;
    cv.getContext("2d").setTransform(width/w,0,0,height/h,0,0);
    redraw?.();
  }
  new ResizeObserver(fit).observe(cv);
  addEventListener("detailchange",fit);
};
// Show the bundled 2K maps immediately. Stream the higher resolution pair
// only when needed. The local data URIs still work on file:// and offline.
SK.earthTexture = (loader,key,renderer) => {
  const map=loader.load(SKOLL_TEX[key],upgrade);
  let started=false;
  function upgrade(){
    if(started || !map.image || location.protocol==="file:" ||
      renderer.capabilities.maxTextureSize<8192 ||
      (!SK.ultra && (innerWidth*devicePixelRatio<2560 || navigator.connection?.saveData)))return;
    started=true;
    const img=new Image();
    img.onload=()=>{map.image=img;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());map.needsUpdate=true;dispatchEvent(new Event("earthtexture"))};
    img.src="data/earth-"+key+".jpg";
  }
  addEventListener("resize",upgrade);
  addEventListener("detailchange",upgrade);
  return map;
};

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
function paintLoc(){const b=document.getElementById("sklocb");if(b)b.textContent=loc.name}
SK.nav=(cur,accent)=>{
  root.dataset.module=cur.replace(".html","");
  if(inFrame()){
    root.classList.add("skembed");
    if(accent)root.style.setProperty("--acc",accent);
    setTimeout(()=>SK.panels(),0);
    return;
  }
  if(accent)document.documentElement.style.setProperty("--acc",accent);
  const bar=document.createElement("nav");bar.className="skbar";bar.setAttribute("aria-label","Sköll Earth OS modules");
  bar.innerHTML=`<a class="brand" href="index.html" title="Yggdrasil: the tree that joins every world">Yggdrasil <b>ᛉ</b></a><a class="m" href="index.html"${cur==="index.html"?' aria-current="page"':""}>Hub</a><a class="m" href="world.html"${cur==="world.html"?' aria-current="page"':""}>World</a><a class="m" href="mimir.html"${cur==="mimir.html"?' aria-current="page"':""}>Ask Mímir</a><a class="m" href="riddles.html"${cur==="riddles.html"?' aria-current="page"':""}>Riddles</a>`+GROUPS.map((g,i)=>{const here=g[2].find(m=>m[0]===cur);return`<button type="button" class="m grp" data-g="${i}" aria-expanded="false"${here?' aria-current="page"':""}>${g[0]}${here?`: ${here[1]}`:""} <span aria-hidden="true">▾</span></button>`}).join("")+`<span class="loc"><button id="sksilly" type="button" aria-pressed="${silly}" title="Turn the jokes, UFOs and ducks on or off">${silly?"Silly on":"Actual only"}</button> <button id="sklocb" type="button"></button></span>`;
  document.body.prepend(bar);
  const menu=document.createElement("div");menu.className="skmenu";document.body.appendChild(menu);let openG=null;
  const closeM=()=>{menu.classList.remove("on");openG=null;bar.querySelectorAll(".grp").forEach(b=>b.setAttribute("aria-expanded","false"))};
  /* realm menus: open on hover (desktop) or tap, items arrive in a stagger with a live number each, a spotlight follows the pointer, arrow keys move */
  const RUNE=["ᚠ","ᚢ","ᚦ","ᚨ","ᚱ","ᚲ","ᚷ","ᚹ","ᚺ","ᚾ","ᛁ","ᛃ"];
  const live=h=>{const D=SK.data,sp=D.space||{},kp=(sp.kp||[]).filter(r=>r[2]!=="p").at(-1),w=(sp.wind||[]).at(-1),n=x=>(+x).toLocaleString(),sats=[].concat(...Object.values(D.sats||{}).map(a=>a||[])).length,wk=(D.quakes||[]).filter(q=>q[4]>Date.now()-7*864e5).length;
    return({"planet.html":D.gflights?n(D.gflights.n)+" aircraft":"live","deeptime.html":"750 Myr","sea.html":(D.ships||[]).length?n((D.ships||[]).length)+" ships":"waves","quake.html":n(wk)+" quakes","radar.html":n((D.flights?.ac||[]).length)+" tracked","aurora.html":kp?"Kp "+(+kp[1]).toFixed(1):"Kp","links.html":w?Math.round(w[1])+" km/s":"chain","sky.html":"5,044 stars","orbit.html":n(sats)+" sats","voyage.html":"6,000+ worlds","ragnarok.html":(D.sentry||[]).length+" threats","outbreak.html":"day 0","hazards.html":"4 sims","flight.html":(D.neo||[]).length+" rocks","drift.html":w?Math.round(140+Math.min(160,(w[1]-250)*.35))+" km/h":"go","lab.html":"7 charts","studio.html":"launch"})[h]||""};
  let hoverT=null;const hoverable=matchMedia("(hover:hover)").matches;
  function openMenu(b){const i=+b.dataset.g;openG=i;bar.querySelectorAll(".grp").forEach(x=>x.setAttribute("aria-expanded",x===b));const g=GROUPS[i],r=b.getBoundingClientRect();
    menu.innerHTML=`<div class="realm"><span>${g[1]}</span><i>${g[0]}</i></div>`+g[2].map(([h,n,d],k)=>`<a href="${h}" style="--k:${k}"${h===cur?' aria-current="page"':""}><em>${RUNE[(i*4+k)%RUNE.length]}</em><b>${n}</b><span>${d}</span><small>${SK.esc(live(h))}</small></a>`).join("");
    const z=parseFloat(getComputedStyle(menu).zoom)||1;
    menu.style.left=Math.max(8,Math.min(innerWidth/z-330,r.left/z-10))+"px";menu.style.top=(r.bottom/z+8)+"px";
    menu.style.setProperty("--ox",Math.max(20,(r.left+r.width/2)/z-parseFloat(menu.style.left))+"px");
    menu.classList.remove("on");void menu.offsetWidth;menu.classList.add("on");SK.sfx&&SK.sfx("open")}
  bar.querySelectorAll(".grp").forEach(b=>{b.onclick=e=>{e.stopPropagation();if(openG===+b.dataset.g&&!b._hov){closeM();return}b._hov=false;openMenu(b)};
    if(hoverable){b.addEventListener("pointerenter",()=>{clearTimeout(hoverT);hoverT=setTimeout(()=>{if(openG!==+b.dataset.g){b._hov=true;openMenu(b)}},openG===null?160:40)});b.addEventListener("pointerleave",()=>clearTimeout(hoverT))}
    b.addEventListener("keydown",e=>{if(e.key==="ArrowDown"){e.preventDefault();openMenu(b);setTimeout(()=>{const a=menu.querySelector("a");a&&a.focus()},30)}})});
  if(hoverable){let leaveT=null;menu.addEventListener("pointerleave",()=>{leaveT=setTimeout(closeM,350)});menu.addEventListener("pointerenter",()=>clearTimeout(leaveT));bar.addEventListener("pointerleave",e=>{if(!menu.contains(e.relatedTarget))leaveT=setTimeout(()=>{if(!menu.matches(":hover"))closeM()},450)})}
  menu.addEventListener("pointermove",e=>{const r=menu.getBoundingClientRect();menu.style.setProperty("--mx",e.clientX-r.left+"px");menu.style.setProperty("--my",e.clientY-r.top+"px")});
  menu.addEventListener("keydown",e=>{const L=[...menu.querySelectorAll("a")],i=L.indexOf(document.activeElement);if(e.key==="ArrowDown"){e.preventDefault();L[(i+1)%L.length].focus()}if(e.key==="ArrowUp"){e.preventDefault();L[(i-1+L.length)%L.length].focus()}});
  menu.addEventListener("pointerover",e=>{const a=e.target.closest("a");if(a&&a!==menu._last){menu._last=a;SK.sfx&&SK.sfx("tick")}});
  addEventListener("click",e=>{if(!menu.contains(e.target))closeM()});addEventListener("keydown",e=>{if(e.key==="Escape")closeM()});addEventListener("scroll",closeM,{passive:true});
  const dl=document.createElement("div");dl.className="skdlg";dl.innerHTML=`<form><h3>Where are you?</h3><p class="mut" style="margin:0">Every open module follows this place.</p><div class="chips">${PLACES.map(p=>`<button type="button" data-n="${p[0]}">${p[0]}</button>`).join("")}</div><div class="row"><input id="sklat" inputmode="decimal" placeholder="Latitude" aria-label="Latitude"><input id="sklon" inputmode="decimal" placeholder="Longitude" aria-label="Longitude"></div><div class="row"><button type="button" class="btn" id="skx">Close</button><button class="go" type="submit">Use this spot</button></div></form>`;
  document.body.appendChild(dl);
  bar.querySelector("#sksilly").onclick=()=>SK.setSilly(!silly);
  bar.querySelector("#sklocb").onclick=()=>{dl.classList.add("on");dl.querySelector("#sklat").value=loc.lat.toFixed(2);dl.querySelector("#sklon").value=loc.lon.toFixed(2)};
  dl.querySelector("#skx").onclick=()=>dl.classList.remove("on");
  dl.addEventListener("click",e=>{if(e.target===dl)dl.classList.remove("on");const b=e.target.closest("[data-n]");if(b){const p=PLACES.find(x=>x[0]===b.dataset.n);SK.setLoc({name:p[0],lat:p[1],lon:p[2]});dl.classList.remove("on")}});
  dl.querySelector("form").onsubmit=e=>{e.preventDefault();const la=parseFloat(dl.querySelector("#sklat").value),lo=parseFloat(dl.querySelector("#sklon").value);if(Math.abs(la)<=90&&Math.abs(lo)<=180){SK.setLoc({name:"My spot",lat:la,lon:lo});dl.classList.remove("on")}};
  {const wb=document.createElement("button");wb.type="button";wb.className="m";wb.id="skwb";wb.textContent="Explore";wb.title="Jump to a page, place or time (Ctrl K)";wb.onclick=e=>{e.stopPropagation();warpMenu()};const lc=bar.querySelector(".loc");if(lc)lc.prepend(wb);else bar.appendChild(wb)}

  {const sb=document.createElement("button");sb.type="button";sb.className="m sksound";sb.id="sksnd";sb.title="Sound: off, quiet cues, or cues plus a soft ambient pad";sb.onclick=e=>{e.stopPropagation();ac();if(!soundOn)setSound(true,false);else if(!ambOn)setSound(true,true);else setSound(false,false);SK.sfx("pop")};const lc=bar.querySelector(".loc");if(lc)lc.prepend(sb);setSound(soundOn,ambOn)}
  {const gl=document.createElement("i");gl.className="glide";bar.appendChild(gl);const put=el=>{if(!el?.offsetWidth){gl.style.opacity=0;return}gl.style.left=el.offsetLeft+10+"px";gl.style.width=Math.max(10,el.offsetWidth-20)+"px";gl.style.opacity=1};
   bar.addEventListener("pointerover",e=>{const m=e.target.closest(".m");if(m){put(m);if(m!==bar._last){bar._last=m;SK.sfx("tick")}}});bar.addEventListener("pointerleave",()=>{bar._last=null;put(bar.querySelector('[aria-current]'))});setTimeout(()=>put(bar.querySelector('[aria-current]')),60)}
  if(matchMedia("(hover:hover)").matches){addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".card");if(!c)return;const r=c.getBoundingClientRect();c.classList.add("skglow");c.style.setProperty("--gx",e.clientX-r.left+"px");c.style.setProperty("--gy",e.clientY-r.top+"px")},{passive:true});
   let tl=null;addEventListener("pointermove",e=>{const t=e.target.closest&&e.target.closest("a.tile,.sktile");if(tl&&tl!==t){tl.style.transform="";tl=null}if(!t)return;tl=t;t.classList.add("sktilt");const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;t.style.transform=`perspective(700px) rotateX(${-y*6}deg) rotateY(${x*8}deg) translateZ(4px)`},{passive:true})}
  if(!/world|flight|drift/.test(cur))SK.onShake(()=>warpMenu());
  const full=document.createElement("button");
  full.id="skfull";full.type="button";full.title="Fullscreen";
  full.setAttribute("aria-label","Fullscreen");
  full.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" stroke-width="1.8" fill="none"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>';
  full.onclick=()=>SK.fullscreen();
  bar.append(full);
  controls();immersive();
  document.querySelectorAll(".stagefill").forEach(e=>{["gesturestart","gesturechange"].forEach(t=>e.addEventListener(t,x=>x.preventDefault()))});
  /* ephemeral HUD: on the 3D viewing pages the panels fade after a few idle seconds and come back on any touch, key or mouse move */
  if(/^(planet|orbit|sky|voyage|deeptime|sea|quake|radar)\.html$/.test(cur)&&!SK.reducedMotion){let it=0;const wake=()=>{document.documentElement.classList.remove("skidle");clearTimeout(it);it=setTimeout(()=>{if(!document.querySelector(".skdlg.on,.skmenu.on")&&!document.activeElement.closest(".hud"))document.documentElement.classList.add("skidle")},7000)};["pointermove","pointerdown","keydown","wheel","touchstart"].forEach(e=>addEventListener(e,wake,{passive:true}));wake()}
  /* The Now ribbon links readings to the instruments behind them. */
  {const D=SK.data,sp=D.space||{},kp=(sp.kp||[]).filter(r=>r[2]!=="p").at(-1),w=(sp.wind||[]).at(-1),nl=(D.launches||[]).find(l=>Date.parse(l[1])>Date.now()),q=(D.quakes||[]).filter(x=>x[4]>Date.now()-864e5).sort((a,b)=>b[0]-a[0])[0],neo=(D.neo||[]).slice().sort((a,b)=>a[2]-b[2])[0];const gd=(D.gdacs||[]).filter(g=>g[1]==="Red"||g[1]==="Orange").sort((a,b)=>String(b[4]).localeCompare(String(a[4])))[0],al=(D.alerts||[]).find(a=>Date.parse(a[0].replace(" ","T")+"Z")>Date.now()-864e5),f7=(D.f107||[]).at(-1),fx=f7&&window.SCI&&SCI.decay?SCI.decay(420,+f7[1],kp?+kp[1]:2):null;
   const items=[kp&&["Kp "+(+kp[1]).toFixed(1),+kp[1]>=5?"#ff4f8b":"#5dffa8","aurora.html"],w&&["Solar wind "+Math.round(w[1])+" km/s","#ffd35c","links.html"],nl&&["Launch in "+(()=>{const m=(Date.parse(nl[1])-Date.now())/6e4;return m<60?Math.round(m)+" min":m<2880?Math.round(m/60)+" h":Math.round(m/1440)+" d"})()+": "+nl[0].split("|")[0].trim(),"#6cb8ff","studio.html"],q&&["Quake M"+(+q[0]).toFixed(1)+" today","#ff4f8b","quake.html"],neo&&[neo[0]+" at "+(neo[2]*389.17).toFixed(1)+" LD","#ffb547","flight.html"],gd&&[gd[1]+" alert: "+gd[2],gd[1]==="Red"?"#ff4f8b":"#ff9a3d","planet.html"],al&&["Space weather: "+al[2].replace(/^(CONTINUED |EXTENDED )?(ALERT|WARNING|WATCH|SUMMARY): /,"").slice(0,48),"#c08cff","lab.html#cl"],fx&&["ISS sinks ~"+Math.round(fx.mPerDay)+" m today","#6cb8ff","orbit.html"]].filter(Boolean);
   if(items.length){
     // Keep the ticker in Explore so it fits on narrow screens.
     const tk=document.createElement("a");
     tk.className="sknow";tk.title="Open the related instrument";
     let i=0;
     SK.showReading=()=>{
       const [t,c,h]=items[i++%items.length];
       tk.innerHTML=`<i style="background:${c};box-shadow:0 0 8px ${c}"></i>${SK.esc(t)}`;
       tk.href=h;
       document.querySelector("#skwarp .skextras")?.after(tk);
     };
     setInterval(()=>{if(tk.offsetWidth&&!tk.matches(":hover,:focus"))SK.showReading()},4500);
   }}
  {const nb=document.createElement("button");nb.type="button";nb.className="m";nb.id="sknorse";nb.title="Switch the Norse myth touches on or off. The science stays the same.";nb.onclick=e=>{e.stopPropagation();SK.setNorse(!norse);SK.sfx&&SK.sfx("pop")};const lc=bar.querySelector(".loc");if(lc)lc.prepend(nb);SK.setNorse(norse);setTimeout(ratatoskr,40000)}
  paintLoc();secrets();
  {const f=dl.querySelector("form"),g=document.createElement("button");g.type="button";g.className="go";g.textContent="Use my device location";g.style.background="#0b1019";g.style.color="var(--ink)";g.style.border="1px solid var(--acc)";g.onclick=()=>SK.geo(()=>dl.classList.remove("on"));f.insertBefore(g,f.querySelector(".chips"))}
  setTimeout(()=>SK.panels(),0);
  /* installable app: manifest + offline shell, only when served over http(s) (GitHub Pages), not from a double-clicked file */
  if(!document.querySelector('link[rel=manifest]')){const l=document.createElement("link");l.rel="manifest";l.href="manifest.webmanifest";document.head.appendChild(l);const t=document.createElement("meta");t.name="theme-color";t.content="#05070d";document.head.appendChild(t);const i=document.createElement("link");i.rel="icon";i.href="icons/icon-192.png";document.head.appendChild(i)}
  if("serviceWorker" in navigator&&/^https?:/.test(location.protocol)){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register("sw.js").catch(()=>{});navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!fullscreen()&&!portal()&&!sessionStorage.getItem("ygg-swreload")){sessionStorage.setItem("ygg-swreload","1");location.reload()}})}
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
    const set=min=>{t.classList.toggle("skmin",min);b.textContent=min?"+":"–";b.setAttribute("aria-label",min?"Open this panel":"Tuck this panel away");b.setAttribute("aria-expanded",!min);if(!min){arm(t);if(SK.compact()){const r=t.getBoundingClientRect();for(const o of list){if(o===t||o.classList.contains("skmin"))continue;const q=o.getBoundingClientRect();if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>8&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>8)o._skset(true)}}}};
    t._skset=set;b.onclick=e=>{e.stopPropagation();set(!t.classList.contains("skmin"))};
    t.addEventListener("click",e=>{if(t.classList.contains("skmin")&&e.target!==b){set(false)}else arm(t)});
    t.addEventListener("pointerdown",()=>arm(t));t.addEventListener("scroll",()=>arm(t),true);
    const pop=t.id&&POP.includes(t.id)?t:t.querySelector(POP.map(i=>"#"+i).join(","));
    if(pop)new MutationObserver(()=>{if(t.classList.contains("skmin")&&!t._busy){set(false)}}).observe(pop,{childList:true,subtree:true,characterData:true})}
  function arm(t){clearTimeout(t._skt);if(!SK.compact())return;t._skt=setTimeout(()=>t._skset&&t._skset(true),15000)}
  addEventListener("pointerdown",e=>{if(!SK.compact())return;if(e.target.closest(".skbar,.skmenu,.skdlg,.sktoast,.skzoom,button,a,input,select,textarea,label"))return;for(const t of list)if(!t.contains(e.target)&&!t.classList.contains("skmin"))t._skset(true)},true);
  if(SK.compact())setTimeout(()=>list.forEach(t=>{if(!t.matches(":focus-within"))t._skset(true)}),4500);
  return list};
/* ---- sound: tiny synthesised cues, no files. Quiet by default, off with one tap, remembered on this device.
   Browsers only allow sound after you touch or click, so nothing plays until then. ---- */
let AC=null,MASTER=null,soundOn=true,ambOn=false;try{const v=localStorage.getItem("ygg-sound");if(v!==null)soundOn=v==="1";ambOn=localStorage.getItem("ygg-amb")==="1"}catch(e){}
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();MASTER=AC.createGain();MASTER.gain.value=.5;const comp=AC.createDynamicsCompressor();MASTER.connect(comp);comp.connect(AC.destination)}if(AC.state==="suspended")AC.resume();return AC}
["pointerdown","keydown"].forEach(t=>addEventListener(t,()=>{if(soundOn)ac();if(ambOn&&ambF)ambF()},{once:true,capture:true}));
let noiseBuf=null;function noise(){if(!noiseBuf){const a=ac(),b=a.createBuffer(1,a.sampleRate*1.5,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noiseBuf=b}return noiseBuf}
function tone(f,dur,{type="sine",vol=.12,f2=null,at=.005,delay=0,pan=0}={}){const a=ac();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():null;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);if(p){p.pan.value=pan;g.connect(p);p.connect(MASTER)}else g.connect(MASTER);o.start(t);o.stop(t+dur+.05)}
function hiss(dur,{from=400,to=4000,vol=.08,q=1.2,delay=0}={}){const a=ac();if(!a)return;const t=a.currentTime+delay,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noise();f.type="bandpass";f.Q.value=q;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.3);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(MASTER);s.start(t);s.stop(t+dur+.05)}
const PENTA=[523.25,587.33,659.25,783.99,880,1046.5];
SK.sfx=(name,opt={})=>{if(!soundOn||!ac())return;switch(name){
  case"tick":tone(1900,.035,{vol:.025,type:"triangle"});break;
  case"open":tone(660,.12,{vol:.04});tone(990,.16,{vol:.03,delay:.05});break;
  case"close":tone(740,.1,{vol:.03,f2:520});break;
  case"whoosh":hiss(.55,{from:300,to:3500,vol:.07});tone(220,.5,{vol:.03,f2:880,type:"sine"});break;
  case"rune":PENTA.slice(0,4).forEach((f,i)=>tone(f*1.5,.5,{vol:.05,delay:i*.08,type:"triangle"}));break;
  case"chime":tone(PENTA[(opt.i||0)%6],.6,{vol:.05,type:"triangle"});break;
  case"jump":tone(330,.18,{vol:.04,f2:520});break;
  case"laser":tone(1400,.12,{vol:.035,f2:300,type:"square",pan:opt.pan||0});break;
  case"hit":tone(90,.35,{vol:.16,f2:40});hiss(.25,{from:2000,to:300,vol:.06});break;
  case"boom":tone(70,.6,{vol:.18,f2:30});hiss(.6,{from:1500,to:100,vol:.08});break;
  case"pop":tone(880,.08,{vol:.05,f2:1760,type:"triangle"});break;
  case"nitro":hiss(.8,{from:200,to:6000,vol:.08,q:.7});break;
  case"warp":hiss(.4,{from:6000,to:400,vol:.05});tone(1320,.25,{vol:.03,f2:330});break;
  case"toast":tone(1046.5,.18,{vol:.025,type:"triangle"});break;}};
/* continuous engine or wind beds that a page can steer: SK.bed("engine").set(0..1) */
const beds={};SK.bed=kind=>{if(beds[kind])return beds[kind];let drive=null;
  const build=()=>{const a=ac();if(!a)return null;const g=a.createGain();g.gain.value=0;g.connect(MASTER);
    if(kind==="engine"){const o1=a.createOscillator(),o2=a.createOscillator(),f=a.createBiquadFilter();o1.type="sawtooth";o2.type="square";f.type="lowpass";f.frequency.value=400;o1.connect(f);o2.connect(f);f.connect(g);o1.start();o2.start();
      return k=>{const t=a.currentTime;o1.frequency.setTargetAtTime(45+k*120,t,.1);o2.frequency.setTargetAtTime(45.7+k*121,t,.1);f.frequency.setTargetAtTime(250+k*1400,t,.1);g.gain.setTargetAtTime(k<0?0:.022+k*.03,t,.15)}}
    const s=a.createBufferSource(),f=a.createBiquadFilter();s.buffer=noise();s.loop=true;f.type=kind==="rain"?"highpass":"lowpass";f.frequency.value=kind==="rain"?2500:500;s.connect(f);f.connect(g);s.start();
    return k=>{const t=a.currentTime;if(kind!=="rain")f.frequency.setTargetAtTime(250+Math.max(0,k)*900,t,.4);g.gain.setTargetAtTime(k<0?0:(kind==="rain"?.012:.02)*(.3+k),t,.4)}};
  const api={set(k){if(!soundOn||!AC&&!navigator.userActivation?.hasBeenActive){if(drive)drive(-1);return}if(!drive)drive=build();if(drive)drive(k)},stop(){if(drive)drive(-1)}};
  addEventListener("visibilitychange",()=>{if(document.hidden)api.stop()});beds[kind]=api;return api};
/* ambient pad: two slow, quiet chords, only if switched on */
let ambF=null,ambG=null;function ambStart(){const a=ac();if(!a||ambG)return;ambG=a.createGain();ambG.gain.value=0;ambG.connect(MASTER);const f=a.createBiquadFilter();f.type="lowpass";f.frequency.value=900;f.connect(ambG);
  [[130.81,196,261.63],[110,164.81,220]].forEach((ch,ci)=>ch.forEach(fr=>{const o=a.createOscillator(),gg=a.createGain();o.type="sine";o.frequency.value=fr*(1+(Math.random()-.5)*.004);gg.gain.value=0;o.connect(gg);gg.connect(f);o.start();
    const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=1/24;lg.gain.value=.012;lfo.connect(lg);lg.connect(gg.gain);lfo.start(a.currentTime+ci*12);gg.gain.value=.012}));ambG.gain.setTargetAtTime(.5,a.currentTime,3)}
ambF=()=>{if(ambOn&&soundOn)ambStart()};
function setSound(on,amb){soundOn=on;if(amb!==undefined)ambOn=amb;try{localStorage.setItem("ygg-sound",soundOn?"1":"0");localStorage.setItem("ygg-amb",ambOn?"1":"0")}catch(e){}
  if(MASTER)MASTER.gain.setTargetAtTime(soundOn?.5:0,AC.currentTime,.05);if(ambG)ambG.gain.setTargetAtTime(ambOn&&soundOn?.5:0,AC.currentTime,1);if(soundOn&&ambOn)ambStart();const b=document.getElementById("sksnd");if(b){b.textContent=!soundOn?"Sound off":ambOn?"Sound + ambient":"Sound on";b.setAttribute("aria-pressed",soundOn)}}
SK.setSound=setSound;SK.soundOn=()=>soundOn;

/* Keep the original document in fullscreen. The same frame handles onward
   travel, and closing a landmark leaves Midgard's camera and player intact. */
const root=document.documentElement;
const inFrame=()=>!!window.frameElement?.matches(".sk-module,#rdf");
const portal=()=>document.getElementById("skportal");
const fullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement||root.classList.contains("skfallback"));
const home=location.pathname.split("/").pop()||"index.html";
function controls(){
  const d=document.createElement("div");
  d.id="skdock";
  d.innerHTML=`<button type="button" id="skfold" aria-label="Collapse controls" aria-expanded="true">⌃</button>
    <button type="button" id="skback">← Back</button>
    <button type="button" id="skfab" aria-label="Explore places and settings">Explore</button>
    <button type="button" id="skclean" aria-label="Hide panels">Hide panels</button>
    <button type="button" id="skfs" aria-label="Fullscreen"></button>`;
  document.body.append(d);
  const fold=d.querySelector("#skfold");
  fold.onclick=()=>{
    const closed=d.classList.toggle("folded");
    fold.textContent=closed?"☰":"⌃";
    fold.setAttribute("aria-expanded",!closed);
    fold.setAttribute("aria-label",closed?"Show controls":"Collapse controls");
  };
  d.querySelector("#skfab").onclick=warpMenu;
  d.querySelector("#skback").onclick=()=>{
    const child=portal()?.contentWindow;
    if(child?.SKPORTAL)child.SK.portalClose();
    else SK.portalClose();
  };
  d.querySelector("#skfs").onclick=()=>SK.fullscreen();
  d.querySelector("#skclean").onclick=()=>{
    const doc=visibleDoc();
    doc.documentElement.classList.toggle("skclean");
    updateDock()
  };
  updateDock();
}
function visibleDoc(){
  let doc=document;
  while(doc.getElementById("skportal")?.contentDocument)doc=doc.getElementById("skportal").contentDocument;
  return doc;
}
SK.updateDock=updateDock;
function updateDock(){
  if(inFrame())return parent.SK.updateDock();
  const dock=document.getElementById("skdock");
  if(!dock)return;
  const frame=portal(), doc=visibleDoc();
  if(!doc.documentElement)return;
  const clean=doc.documentElement.classList.contains("skclean");
  const b=dock.querySelector("#skclean");
  b.hidden=!doc.querySelector(".hud,.skzoom,#zoomctl");
  b.textContent=clean?"Show panels":"Hide panels";
  b.setAttribute("aria-label",b.textContent);
  dock.querySelector("#skback").hidden=!frame;
  dock.querySelector("#skfs").textContent=fullscreen()?"Exit":"Fullscreen";
  dock.classList.toggle("quiet",clean);
}
SK.portal=function(href,title){
  const u=new URL(href,location.href);
  if(u.origin!==location.origin || !/\.html$/.test(u.pathname))return;
  document.querySelector("#skwarp")?.classList.remove("on");
  let f=portal();
  if(!f){
    f=document.createElement("iframe");
    f.className="sk-module";f.id="skportal";
    f.allow="fullscreen;accelerometer;gyroscope;geolocation";
    f.onload=()=>{updateDock();f.focus()};
    window.SKPORTAL=true;
    root.classList.add("visiting");
    f.src=u.href;
    document.body.appendChild(f);
  }else f.src=u.href;
  f.title=title||MODS.find(m=>m[0]===u.pathname.split("/").pop())?.[1]||"Observatory";
  updateDock();
};
SK.portalClose=function(){
  if(!portal())return;
  portal().remove();
  root.classList.remove("visiting");
  window.SKPORTAL=false;
  updateDock();
  window.dispatchEvent(new Event("portalclose"));
};
function navigate(href){
  const u=new URL(href,location.href), file=u.pathname.split("/").pop();
  document.getElementById("skwarp")?.classList.remove("on");
  if(inFrame() && parent.frameElement?.matches(".sk-module") && file===parent.parent.SK?.page && !u.hash && !u.search){
    parent.parent.SK.portalClose();return
  }
  if(inFrame() && file===parent.SK.page && !u.hash && !u.search){
    parent.SK.portalClose();return
  }
  if((fullscreen()||portal()) && u.origin===location.origin){
    if(file===home&&!u.hash&&!u.search)SK.portalClose();
    else if(file==="world.html" && portal()?.contentWindow?.SK?.page===file)portal().contentWindow.SK.portalClose();
    else SK.portal(u.href);
    return
  }
  location.href=u.href;
}
SK.page=home;
SK.refreshView=()=>{
  if(!inFrame()&&(fullscreen()||portal())){
    const f=portal();
    if(f)f.contentWindow.location.reload();
    else SK.portal(location.href,document.title);
  }else location.reload();
};
/* ---- Bifröst: travel between pages through the rainbow bridge, and a Warp menu for places, pages and times ---- */
function bifrost(href){SK.sfx&&SK.sfx("whoosh");if(SK.reducedMotion||fullscreen()||portal()||inFrame()){navigate(href);return}
  /* each realm has its own crossing: Earth irises through a blue planet, Space streaks into a star warp, What if burns through embers, Play rides the rainbow */
  const h=new URL(href,location.href).pathname.split("/").pop();let realm="Play";for(const g of GROUPS)if(g[2].some(x=>x[0]===h))realm=g[0];if(/index|world|mimir|riddles/.test(h))realm="Home";
  const c=document.createElement("canvas");c.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:120;pointer-events:none";document.body.appendChild(c);
  const g=c.getContext("2d"),W=c.width=innerWidth,H=c.height=innerHeight,cx=W/2,cy=H/2,D=Math.hypot(W,H),t0=performance.now(),T=560,cols=["#ff3d3d","#ff9a3d","#ffe23d","#5dffa8","#3dd2ff","#6f5dff","#d85dff"];
  const stars=[...Array(220)].map(()=>({a:Math.random()*Math.PI*2,r:Math.random()*.3,s:.4+Math.random()}));const emb=[...Array(160)].map(()=>({x:Math.random()*W,y:Math.random()*H,v:.5+Math.random(),r:1+Math.random()*3}));
  (function f(now){const k=Math.min(1,(now-t0)/T),e=k*k*(3-2*k);
    if(realm==="Earth"){g.clearRect(0,0,W,H);const r=e*D*.62;const gr=g.createRadialGradient(cx-r*.2,cy-r*.25,r*.1,cx,cy,r);gr.addColorStop(0,"#5fb4ff");gr.addColorStop(.6,"#1b4f8f");gr.addColorStop(.97,"#0b1f3a");gr.addColorStop(1,"rgba(120,200,255,.9)");g.fillStyle=gr;g.beginPath();g.arc(cx,cy,r,0,7);g.fill();
      g.strokeStyle="rgba(140,255,190,.35)";g.lineWidth=2;for(let i=1;i<6;i++){g.beginPath();g.ellipse(cx,cy,r*Math.abs(Math.cos(i*.6+e*2)),r,0,0,7);g.stroke()}g.fillStyle=`rgba(5,7,13,${Math.max(0,e-.75)*4})`;g.fillRect(0,0,W,H)}
    else if(realm==="Space"||realm==="Home"){g.fillStyle=`rgba(2,3,8,${.25+e*.6})`;g.fillRect(0,0,W,H);for(const s of stars){const r0=(s.r+e*e*1.4)*D*.5,r1=r0+e*e*D*.18*s.s;g.strokeStyle=realm==="Home"?`rgba(93,255,168,${.3+e*.6})`:`rgba(200,225,255,${.3+e*.7})`;g.lineWidth=1+s.s;g.beginPath();g.moveTo(cx+Math.cos(s.a)*r0,cy+Math.sin(s.a)*r0);g.lineTo(cx+Math.cos(s.a)*r1,cy+Math.sin(s.a)*r1);g.stroke()}}
    else if(realm==="What if"){g.fillStyle=`rgba(20,4,2,${.12+e*.5})`;g.fillRect(0,0,W,H);for(const m of emb){m.y-=m.v*6;m.x+=Math.sin(m.y/40)*1.5;if(m.y<0)m.y=H;g.fillStyle=`rgba(255,${120+Math.random()*100|0},40,${.5+e*.5})`;g.beginPath();g.arc(m.x,m.y,m.r*(1+e*2),0,7);g.fill()}const rr=e*D*.6,gg=g.createRadialGradient(cx,cy,0,cx,cy,rr+1);gg.addColorStop(0,"rgba(255,90,40,.0)");gg.addColorStop(.85,"rgba(255,90,40,.25)");gg.addColorStop(1,"rgba(255,200,120,.0)");g.fillStyle=gg;g.fillRect(0,0,W,H)}
    else{g.fillStyle=`rgba(3,4,10,${.15+e*.5})`;g.fillRect(0,0,W,H);for(let i=0;i<42;i++){const a=i/42*Math.PI*2+e*2,r0=(1-e)*40+e*30,r1=D*(.2+e*.9);g.strokeStyle=cols[i%7];g.lineWidth=2+e*6;g.globalAlpha=.4+e*.5;g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a+e*.6)*r1,cy+Math.sin(a+e*.6)*r1);g.stroke()}g.globalAlpha=1}
    if(k<1)requestAnimationFrame(f);else {c.remove();navigate(href)}})(t0)}
SK.go=bifrost;
document.addEventListener("click",e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target||a.hasAttribute("download"))return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/\.html$/.test(u.pathname)||u.pathname===location.pathname&&u.hash)return;e.preventDefault();bifrost(u.href)});
function warpMenu(){if(inFrame())return parent.SK.warp();SK.sfx&&SK.sfx("warp");let d=document.getElementById("skwarp");if(!d){d=document.createElement("div");d.id="skwarp";d.className="skdlg";d.innerHTML=`<form style="width:min(920px,94vw)"><div style="display:flex;align-items:center"><h3 style="flex:1">Explore Yggdrasil</h3><button type="button" class="go" data-close style="background:#0b1019;color:var(--ink);border:1px solid var(--line);min-height:44px">Close</button></div><p class="mut" style="margin:0;font-size:13px">Search by topic, choose a destination or try a city. Press / to reopen this menu.</p><div class="skrealms">${[["Home","",MODS.slice(0,4).map(m=>[m[0],m[1]])],...GROUPS.map(g=>[g[0],g[1],g[2].map(x=>[x[0],x[1]])])].map(([t,sub,L])=>`<div><b>${t}</b>${L.map(([h,n])=>`<a href="${h}">${n}</a>`).join("")}</div>`).join("")}</div><div class="sktog"><button type="button" data-tg="detail" class="go">4K</button><button type="button" data-tg="prefs" class="go">Units & myths</button><button type="button" data-tg="snd" class="go">Sound</button><button type="button" data-tg="norse" class="go">ᚱ Norse</button><button type="button" data-tg="silly" class="go">Silly</button><button type="button" data-tg="loc" class="go">Location</button><button type="button" data-tg="fs" class="go">⛶ Fullscreen</button></div><input id="skwq" placeholder="Try aurora, Tokyo, 250 million, surprise…" autocomplete="off" aria-label="Warp to"><div id="skwl" style="max-height:52vh;overflow:auto;display:grid;gap:4px"></div></form>`;document.body.appendChild(d);
   const realms=d.querySelector(".skrealms");
   realms.before(d.querySelector(".sktog"),d.querySelector("#skwq"),d.querySelector("#skwl"));
   const items=[...MODS.slice(0,4).map(([h,n])=>({t:n,s:"page",go:()=>bifrost(h)})),...GROUPS.flatMap(g=>g[2].map(([h,n,ds])=>({t:n,s:ds,go:()=>bifrost(h)}))),
     ...PLACES.map(p=>({t:p[0],s:"place: every module follows",go:()=>{SK.setLoc({name:p[0],lat:p[1],lon:p[2]});d.classList.remove("on");toast("Now following "+p[0],2000)}})),
     {t:"My device location",s:"place: GPS, kept on this device",go:()=>{SK.geo();d.classList.remove("on")}},
     {t:"A random place on Earth",s:"place",go:()=>{const la=+(Math.asin(Math.random()*2-1)*180/Math.PI).toFixed(2),lo=+(Math.random()*360-180).toFixed(2);SK.setLoc({name:`Somewhere (${la}°, ${lo}°)`,lat:la,lon:lo});d.classList.remove("on");toast(`Teleported to ${la}°, ${lo}°`,2500)}},
     ...[["Today, live","index.html"],["Pangaea, 250 million years ago","deeptime.html"],["The dinosaurs' last day, 66 million years ago","ragnarok.html"],["Snowball Earth, 650 million years ago","deeptime.html"],["Ragnarök: the end of the world","ragnarok.html"],["The planets in 10 years","flight.html"],["The night sky right now","sky.html"],["275 years of sunspots","lab.html"]].map(([t,h])=>({t,s:"time",go:()=>bifrost(h)})),
     {t:"Norse layer on or off",s:"myth touches: serpent, ravens, squirrel",go:()=>{SK.setNorse(!norse);d.classList.remove("on");toast(norse?"Norse layer on.":"Norse layer off. Pure science mode.",2000)}},
     {t:"Surprise me",s:"anywhere",go:()=>{const m=MODS[Math.random()*MODS.length|0];bifrost(m[0])}}];
   const extras=document.createElement("div");
   extras.className="sktog skextras";
   realms.after(extras);
   function shortcut(label,action){
     const button=document.createElement("button");
     button.type="button";button.textContent=label;button.className="go";
     button.onclick=()=>{d.classList.remove("on");action()};
     extras.append(button);
   }
   shortcut("Explain this page",()=>{
     const current=visibleDoc().defaultView.SK;
     if(current?.friends)current.toast(current.friends.say(),9000);
     else toast("Use Explore to find an instrument or a guided trip.");
   });
   for(const item of items.filter(i=>i.s==="anywhere"||i.s==="place"))shortcut(item.t,item.go);
   shortcut("Version & updates",()=>document.querySelector(".skbar .skverb")?.click());
   const seen=new Set(),list=items.filter(i=>{const k=i.t+i.s;if(seen.has(k))return false;seen.add(k);return true});
   const paint=q=>{
     const Q=q.toLowerCase().trim(),results=d.querySelector("#skwl");
     d.classList.toggle("searching",!!Q);
     realms.hidden=!!Q;
     results.replaceChildren();
     if(!Q)return;
     const matches=list.filter(i=>(i.t+" "+i.s).toLowerCase().includes(Q)).slice(0,40);
     results.innerHTML=!matches.length?"No matches. Try stars, waves or Tokyo.":matches.map(i=>
       `<button type="button" class="go" data-k="${list.indexOf(i)}" style="text-align:left;background:#070b13;color:var(--ink);border:1px solid var(--line);font-weight:400"><b>${SK.esc(i.t)}</b> <span class="mut" style="font-size:12px">${SK.esc(i.s)}</span></button>`
     ).join("");
   };
   d.querySelector("#skwq").oninput=e=>paint(e.target.value);d.querySelector("form").onsubmit=e=>{e.preventDefault();const b=d.querySelector("#skwl button");if(b)list[+b.dataset.k].go()};
   d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-close]"))d.classList.remove("on");const b=e.target.closest("[data-k]");if(b)list[+b.dataset.k].go();const tg=e.target.closest("[data-tg]");if(tg){const k=tg.dataset.tg;if(k==="snd")document.getElementById("sksnd").click();if(k==="norse")SK.setNorse(!norse);if(k==="silly")SK.setSilly(!silly);if(k==="loc"){d.classList.remove("on");document.getElementById("sklocb").click()}if(k==="fs")SK.fullscreen();if(k==="prefs"){d.classList.remove("on");SK.openPrefs()}
    if(k==="detail")SK.setDetail(!SK.ultra);paintTg()}});paint("")}
  const paintTg=()=>{const q=k=>d.querySelector(`[data-tg=${k}]`);q("fs").textContent=fullscreen()?"Exit fullscreen":"Fullscreen";q("detail").textContent=SK.ultra?"4K detail on":"4K detail off";q("detail").setAttribute("aria-pressed",SK.ultra);q("snd").textContent=document.getElementById("sksnd").textContent;q("norse").textContent=norse?"ᚱ Norse on":"ᚱ Norse off";q("silly").textContent=silly?"Silly on":"Actual only";q("loc").textContent="📍 "+loc.name};paintTg();
  SK.showReading?.();
  d.classList.add("on");d.querySelector("form").scrollTop=0;const q=d.querySelector("#skwq");q.value="";q.dispatchEvent(new Event("input"));if(matchMedia("(hover:hover)").matches)setTimeout(()=>q.focus(),30)}
SK.warp=warpMenu;
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"||e.key==="/"&&!/input|textarea|select/i.test(e.target.tagName)){e.preventDefault();warpMenu()}if(e.key==="Escape"){const d=document.getElementById("skwarp");if(d?.classList.contains("on")){e.preventDefault();d.classList.remove("on")}}});
/* Landscape games and fullscreen. No forced rotation or reload. */
const GAMEP=/^(world|flight|drift|drift86|studio)\.html$/.test(home);
function immersive(){
  const land=innerWidth>innerHeight && innerHeight<520;
  const changed=root.classList.contains("skimm")!==(fullscreen()||GAMEP&&land);
  root.classList.toggle("skimm",fullscreen()||GAMEP&&land);
  updateDock();
  if(changed)requestAnimationFrame(()=>dispatchEvent(new Event("resize")));
}
addEventListener("resize",immersive);
document.addEventListener("fullscreenchange",immersive);
document.addEventListener("webkitfullscreenchange",immersive);
SK.fullscreen=async()=>{
  if(inFrame())return parent.SK.fullscreen();
  document.querySelector("#skwarp")?.classList.remove("on");
  if(root.classList.contains("skfallback"))root.classList.remove("skfallback");
  else if(fullscreen())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else try{
    await (root.requestFullscreen||root.webkitRequestFullscreen).call(root,{navigationUI:"hide"});
  } catch {
    root.classList.add("skfallback");
    toast("This browser keeps its own controls visible. Add Yggdrasil to your Home Screen for a full display.",5000);
  }
  immersive();
};
SK.setDetail=enabled=>{
  SK.ultra=enabled;
  try{localStorage.setItem("ygg-detail",enabled?"4k":"auto")}catch{}
  dispatchEvent(new Event("detailchange"));
  dispatchEvent(new Event("resize"));
  portal()?.contentWindow?.SK?.setDetail(enabled);
};
addEventListener("keydown",e=>{
  if(e.key!=="Escape"||e.defaultPrevented)return;
  if(document.querySelector(".skdlg.on"))return;
  if(root.classList.contains("skfallback"))SK.fullscreen();
  else if(portal()&&!fullscreen())SK.portalClose();
  else if(inFrame()&&!parent.document.fullscreenElement)parent.SK.portalClose();
});
/* ---- press and hold anywhere on a page link: a peek card (what it is, its live number) without leaving ---- */
SK.hold=(el,cb,{ms=480,ring=true}={})=>{let t=null,s=null,r=null,raf=0;const clear=()=>{clearTimeout(t);cancelAnimationFrame(raf);if(r){r.remove();r=null}s=null};
  el.addEventListener("pointerdown",e=>{if(e.button>0)return;s={x:e.clientX,y:e.clientY,t:performance.now(),e};if(ring){r=document.createElement("i");r.className="skhold";r.style.left=e.clientX+"px";r.style.top=e.clientY+"px";document.body.appendChild(r);const t0=performance.now();(function f(){if(!r)return;const p=Math.min(1,(performance.now()-t0-120)/(ms-120));r.style.setProperty("--p",Math.max(0,p));if(p<1)raf=requestAnimationFrame(f)})()}
    t=setTimeout(()=>{if(!s)return;const ev=s.e;clear();el._held=performance.now();SK.buzz&&SK.buzz(15);cb(ev)},ms)});
  el.addEventListener("pointermove",e=>{if(s&&Math.hypot(e.clientX-s.x,e.clientY-s.y)>10)clear()});["pointerup","pointercancel","pointerleave"].forEach(k=>el.addEventListener(k,clear));
  el.addEventListener("click",e=>{if(el._held&&performance.now()-el._held<700){e.preventDefault();e.stopPropagation()}},true);el.addEventListener("contextmenu",e=>{if(e.pointerType!=="mouse")e.preventDefault()})};
function peek(a,e){document.querySelectorAll(".skpeek").forEach(p=>p.remove());const h=new URL(a.href,location.href).pathname.split("/").pop();let n=h,d="",lv="";for(const g of GROUPS)for(const [hh,nn,dd] of g[2])if(hh===h){n=nn;d=dd;lv=g[0]}const M=MODS.find(m=>m[0]===h);if(M&&!d)n=M[1];
  const live=(a.querySelector("small")||{}).textContent||"";const p=document.createElement("div");p.className="skpeek";p.innerHTML=`<em>${SK.esc(lv)}</em><b>${SK.esc(n)}</b><span>${SK.esc(d||"Part of Yggdrasil")}</span>${live?`<br><small>${SK.esc(live)}</small>`:""}<div class="mut" style="font-size:12px;margin-top:8px">Tap to go · tap outside to stay</div>`;
  document.body.appendChild(p);const x=Math.min(innerWidth-p.offsetWidth-12,Math.max(12,e.clientX-p.offsetWidth/2)),y=e.clientY>innerHeight/2?e.clientY-p.offsetHeight-24:e.clientY+24;p.style.left=x+"px";p.style.top=y+"px";SK.sfx&&SK.sfx("open");
  p.onclick=()=>bifrost(a.href);setTimeout(()=>addEventListener("pointerdown",function f(ev){if(!p.contains(ev.target)){p.remove();removeEventListener("pointerdown",f,true)}},true),50)}
{let H=null;const clr=()=>{if(!H)return;clearTimeout(H.t);cancelAnimationFrame(H.raf);if(H.r)H.r.remove();H=null};
 document.addEventListener("pointerdown",e=>{const a=e.target.closest&&e.target.closest(".skbar a.m,.skmenu a,a.tile");if(!a||e.button>0)return;clr();
  const r=document.createElement("i");r.className="skhold";r.style.left=e.clientX+"px";r.style.top=e.clientY+"px";document.body.appendChild(r);const t0=performance.now();
  H={a,x:e.clientX,y:e.clientY,r,raf:0,t:setTimeout(()=>{const ev={clientX:H.x,clientY:H.y};a._held=performance.now();clr();SK.buzz&&SK.buzz(15);peek(a,ev)},500)};
  (function f(){if(!H||H.r!==r)return;const p=Math.min(1,(performance.now()-t0-150)/350);r.style.setProperty("--p",Math.max(0,p));if(p<1)H.raf=requestAnimationFrame(f)})()},true);
 document.addEventListener("pointermove",e=>{if(H&&Math.hypot(e.clientX-H.x,e.clientY-H.y)>10)clr()},true);
 ["pointerup","pointercancel","scroll"].forEach(k=>document.addEventListener(k,clr,true));
 document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a");if(a&&a._held&&performance.now()-a._held<900){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest(".skbar a.m,.skmenu a,a.tile"))e.preventDefault()},true)}
/* ---- the Norse layer: myth touches you can switch off. Science stays science; myth is always labelled as myth. ---- */
let norse=true;try{const v=localStorage.getItem("ygg-norse");if(v!==null)norse=v==="1"}catch(e){}
const norseSubs=[];SK.norse=()=>norse;SK.onNorse=f=>norseSubs.push(f);
SK.setNorse=v=>{norse=!!v;try{localStorage.setItem("ygg-norse",norse?"1":"0")}catch(e){}document.documentElement.dataset.norse=norse?"on":"off";norseSubs.forEach(f=>f(norse));const b=document.getElementById("sknorse");if(b){b.textContent=norse?"ᚱ Norse on":"ᚱ Norse off";b.setAttribute("aria-pressed",norse)}if(norse)setTimeout(ravens,800)};
document.documentElement.dataset.norse=norse?"on":"off";
/* Huginn (thought) and Muninn (memory) fly over every page now and then. Tap one: Huginn brings a live number, Muninn a memory from the data. */
function ravenSVG(){return`<svg viewBox="0 0 64 32" width="46" height="23" aria-hidden="true"><path class="w1" d="M32 16 Q20 2 2 8 Q18 12 26 18Z" fill="#0c0e14"/><path class="w2" d="M32 16 Q44 2 62 8 Q46 12 38 18Z" fill="#0c0e14"/><ellipse cx="32" cy="18" rx="8" ry="4" fill="#0c0e14"/><circle cx="39" cy="16.5" r="2.6" fill="#0c0e14"/><path d="M41 16 l4 1 l-4 1z" fill="#2a2e38"/><circle cx="39.6" cy="16" r=".7" fill="#ffd35c"/></svg>`}
function ravens(){if(!norse||SK.reducedMotion||document.hidden||document.querySelector(".skraven")||/(lab|aurora|ragnarok)\.html/.test(location.pathname))return;const top=60+Math.random()*Math.max(60,innerHeight*.35),dir=Math.random()<.5?1:-1,dur=14+Math.random()*6;
  [["Huginn",0],["Muninn",1]].forEach(([n,i])=>{const r=document.createElement("button");r.type="button";r.className="skraven";r.setAttribute("aria-label",n+", one of Odin's ravens. Tap for news.");r.innerHTML=ravenSVG();
    r.style.cssText=`top:${top+i*26}px;${dir>0?"left":"right"}:-60px;--d:${dir};animation-duration:${dur}s;animation-delay:${i*.7}s;${dir<0?"transform:scaleX(-1)":""}`;
    r.onclick=e=>{e.stopPropagation();SK.sfx&&SK.sfx("chime",{i:i?5:3});toast(n==="Huginn"?huginnLine():muninnLine(),8000);r.remove()};document.body.appendChild(r);setTimeout(()=>r.remove(),(dur+2)*1000)});
  setTimeout(ravens,(70+Math.random()*80)*1000)}
function huginnLine(){const D=SK.data,sp=D.space||{},k=(sp.kp||[]).filter(r=>r[2]!=="p").at(-1),w=(sp.wind||[]).at(-1),q=(D.quakes||[]).slice().sort((a,b)=>b[0]-a[0])[0],g=D.gflights||{};const b=[];if(w)b.push(`the solar wind blows at ${Math.round(w[1])} km/s`);if(k)b.push(`Kp stands at ${(+k[1]).toFixed(1)}`);if(q)b.push(`the ground shook at M${(+q[0]).toFixed(1)} ${q[5]}`);if(g.n)b.push(`${g.n.toLocaleString()} aircraft fly round the hubs`);
  return`<b>Huginn</b> (Thought) lands on your shoulder: ${SK.esc(b.join("; ")||"the feeds are quiet")}.<br><span class="mut">Myth: Odin's ravens fly over Midgard every morning and bring him news (Grímnismál 20). The numbers are real.</span>`}
function muninnLine(){const D=SK.data,c=D.cycle||[],mx=c.reduce((a,r)=>r[1]>a[1]?r:a,["",0]),ex=(D.sentry||[])[0];const m=[mx[0]&&`the most sunspots ever counted in a month was ${mx[1]} in ${mx[0]}`,ex&&`the asteroid ${ex[1]} has the highest risk on NASA's watch list`,`the Kp index has been kept since 1932`].filter(Boolean);
  return`<b>Muninn</b> (Memory) remembers: ${SK.esc(m[Math.random()*m.length|0])}.<br><span class="mut">Myth: Odin fears more for Memory than for Thought, in case Muninn doesn't come back (Grímnismál 20).</span>`}
/* Ratatoskr runs up and down the world tree carrying insults between the eagle at the top and the dragon at the roots. Here he runs along the bar. */
function ratatoskr(){if(!norse||SK.reducedMotion||document.hidden)return;const bar=document.querySelector(".skbar");if(!bar||document.querySelector(".skrat"))return;const r=document.createElement("button");r.type="button";r.className="skrat";r.setAttribute("aria-label","Ratatoskr the squirrel. Tap him.");r.textContent="🐿️";
  r.onclick=e=>{e.stopPropagation();SK.sfx&&SK.sfx("pop");const L=["The eagle says the dragon's b-value is embarrassingly close to 1.","Níðhöggr says the eagle's aurora forecast is just Kp with extra steps.","The eagle at the top says the roots can't even see the ISS.","The dragon says the eagle confuses magnetic north with true north."];const fresh=SK.data.made?`He also brings the news that the data was collected ${SK.ago(SK.data.made)}. `:"";toast(`<b>Ratatoskr</b>: "${L[Math.random()*L.length|0]}"<br>${fresh}<br><span class="mut">Myth: the squirrel who runs up and down Yggdrasil carrying insults between the eagle and Níðhöggr (Grímnismál 32).</span>`,7000);r.remove()};
  document.body.appendChild(r);setTimeout(()=>r.remove(),9000);setTimeout(ratatoskr,(120+Math.random()*120)*1000)}
/* dialogs keep keyboard focus inside while open, and give it back to where it was */
addEventListener("keydown",e=>{if(e.key!=="Tab")return;const d=[...document.querySelectorAll(".skdlg.on")].pop();if(!d)return;const f=[...d.querySelectorAll("a[href],button,input,select,textarea,[tabindex]:not([tabindex='-1'])")].filter(x=>x.offsetParent);if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&(i===f.length-1||i<0)){e.preventDefault();f[0].focus()}});
/* ---- hidden things. They only wake when Silly is on. Hint: the brand rune. ---- */
function toast(html,ms=7000){SK.sfx&&SK.sfx("toast");/* reading time: about 2.6 s plus 0.34 s a word, never less than asked */const wc=String(html).replace(/<[^>]+>/g," ").split(/\s+/).filter(Boolean).length;ms=Math.min(30000,Math.max(ms,2600+wc*340));const t=document.createElement("div");t.className="sktoast";t.setAttribute("role","status");t.setAttribute("aria-live","polite");t.innerHTML=html;document.body.appendChild(t);requestAnimationFrame(()=>t.classList.add("on"));let tm,gone=false;const bye=()=>{if(gone)return;gone=true;t.classList.remove("on");setTimeout(()=>t.remove(),600)};const arm=m=>{clearTimeout(tm);tm=setTimeout(bye,m)};arm(ms);t.style.cursor="pointer";t.title="Tap to close. Hold to keep reading.";t.addEventListener("pointerenter",()=>clearTimeout(tm));t.addEventListener("pointerleave",()=>arm(Math.max(2500,ms/2)));t.addEventListener("click",bye)}
/* if the data this page loaded is more than 2 hours old, quietly ask the server for the newest copy and reload once if it is newer */
setTimeout(()=>{const d=window.SKOLL_DATA,h=SK.age();if(!d||h===null||h<2||!navigator.onLine||sessionStorage.getItem("ygg-freshen"))return;
  fetch("data/feeds.js?"+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():"").then(t=>{const m=/"made":(\d+)/.exec(t||"");if(!fullscreen()&&!portal()&&m&&+m[1]>d.made+600){sessionStorage.setItem("ygg-freshen","1");location.reload()}}).catch(()=>{})},2500);
SK.age=()=>{const d=window.SKOLL_DATA;return d&&d.made?(Date.now()/1000-d.made)/3600:null};
setTimeout(()=>{const h=SK.age();if(h!==null&&h>3&&/(planet|aurora|quake|sea|sky|radar|lab)\.html$/.test(location.pathname)){const n=navigator.onLine?"Reload to fetch the newest.":"You are offline, so this is the last saved copy.";toast("Live data is about "+Math.round(h)+" hours old. "+n,9000)}},2500);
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

/* Friends: six companions who each explain the page you are on in their own voice. The 🐾 button in the bar opens the next one. */
(function(){
const F=[
 ["Ratatoskr","🐿️",f=>`Psst. ${f} Don't tell the eagle I told you.`,"the squirrel who runs up and down Yggdrasil with gossip (Grímnismál 32)"],
 ["Heimdall","🔔",f=>`I watch from the rainbow bridge and I miss nothing. ${f} I can hear grass growing, so I noticed.`,"the watchman of the gods, who needs less sleep than a bird (Gylfaginning)"],
 ["Freyja's cat","🐈",f=>`*purrs* ${f} That's all. Now it's nap time.`,"two cats pull Freyja's chariot (Gylfaginning)"],
 ["Gullinbursti","🐗",f=>`Hrmph. ${f} Now let me get back to my acorns.`,"the golden boar of Freyr, whose bristles light up the dark (Skáldskaparmál)"],
 ["Fenrir the pup","🐺",f=>`WOOF! ${f} Can we go and look at it again? Please? Please?`,"the gods raised Fenrir as a pup before he grew (Gylfaginning)"],
 ["Sleipnir","🐴",f=>`${f} I would gallop off to check, but I have eight legs to organise.`,"Odin's eight-legged horse, the fastest of all steeds (Gylfaginning)"],
 ["Anansi","🕷️",f=>`Come closer, I have a story for you, and it happens to be true. ${f} I keep all the stories, you know.`,"the spider of Akan and Caribbean tales, who bought all the world's stories from the sky god"],
 ["Kitsune","🦊",f=>`Hehe. ${f} I might be a fox, or I might not. Do not look at my tails.`,"the clever fox spirit of Japanese folklore, a messenger of Inari"],
 ["Thoth","🪶",f=>`Let me note this down. ${f} Measured and recorded, as it should be.`,"the ibis-headed Egyptian god of writing and measure"]];
const PAGELORE={"aurora.html":"aurora","quake.html":"quake","sea.html":"sea","ragnarok.html":"impact","hazards.html":"tsunami","sky.html":"stars","deeptime.html":"deeptime","orbit.html":"planet","voyage.html":"planet","links.html":"sun","radar.html":"wind","earth.html":"wind","thalassa.html":"gyre","forecast.html":"storm","discover.html":"well","index.html":"tree","planet.html":"wind","mimir.html":"well","riddles.html":"well","outbreak.html":"flood"};
const FACT={"index.html":"This hub links every page. Everything here comes from open data, and nothing on it is paid.","world.html":"Midgard is a little planet built from this site's data. Rain and fog follow the real weather, and the fireflies show how disturbed Earth's magnetic field is.","mimir.html":"Mímir answers from the data on this site and shows his working, so you can check him.","riddles.html":"Odin once won a riddle contest with a giant by asking something only he could know.","planet.html":"The globe shows real clouds, quakes and aircraft. It is a picture of right now.","deeptime.html":"Continents drift about as fast as your fingernails grow, a few centimetres a year, and that adds up over hundreds of millions of years.","aurora.html":"Aurora happens when charged particles from the Sun hit the air high above the poles. The Kp number, from 0 to 9, says how disturbed Earth's magnetic field is.","sky.html":"Planets twinkle less than stars, because a star is a single point of light and a planet is a tiny disc.","orbit.html":"The space station goes around Earth about every 90 minutes, so its crew see around 16 sunrises a day.","voyage.html":"Thousands of planets are now confirmed around other stars, and most were found by watching a star dim a tiny bit as one passes in front.","ragnarok.html":"Double the speed of an asteroid and its energy goes up four times, because energy depends on speed squared.","quake.html":"Each step up in magnitude is about 32 times more energy released, so a magnitude 7 is roughly a thousand times a magnitude 5.","sea.html":"Ocean currents carry heat around the planet, and ships broadcast where they are so others do not hit them.","radar.html":"Planes broadcast their position by radio, and anyone with a small receiver can pick it up.","links.html":"Solar wind takes roughly one to four days to cross from the Sun to Earth, which is why we get a warning.","outbreak.html":"Real epidemic models use the same idea as this one: people, contacts, and chance, with crowded places spreading faster.","hazards.html":"A tsunami in deep water is only about a metre high but moves like a jet. It grows tall when it reaches shallow water near a coast.","drift.html":"Solar wind blowing faster means a stronger push on Earth's magnetic field, and here it makes you go faster too.","flight.html":"The planets all orbit in nearly the same flat plane, a bit like coins rolling on one table.","lab.html":"A chart is only honest if it starts where it says it starts. Check the axis before you trust it.","studio.html":"A shot list is a plan for what the camera sees, in order, so nobody has to guess.","credits.html":"Every dataset here is open, and the people who collect it deserve a thank you."};
let i=0;try{i=+localStorage.getItem("skfriend")||0}catch(e){}
const page=(location.pathname.split("/").pop()||"index.html");
function say(){const f=F[i%F.length],t=FACT[page]||"Every page here runs on open data from real instruments.";return`<b>${f[1]} ${SK.esc(f[0])}</b><br>${SK.esc(f[2](t))}<br><span class="mut" style="font-size:12px">${SK.esc(f[0])}: ${SK.esc(f[3])}.</span>${PAGELORE[page]&&SK.loreHTML?SK.loreHTML(PAGELORE[page]):""}<br><button type="button" class="skfnext" style="margin-top:6px;min-height:36px;padding:0 12px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:inherit;cursor:pointer">Next friend</button>`}
function add(){const bar=document.querySelector(".skbar");if(!bar||bar.querySelector(".skfriendb:not(.skprefb,.skverb)"))return!!bar;const b=document.createElement("button");b.type="button";b.className="skfriendb";b.setAttribute("aria-label","Ask a friend to explain this page");b.textContent=F[i%F.length][1];b.title="A friend explains this page";b.onclick=e=>{e.stopPropagation();SK.toast&&SK.toast(say(),9000)};bar.appendChild(b);return true}
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest(".skfnext"))return;i=(i+1)%F.length;try{localStorage.setItem("skfriend",i)}catch(x){}const b=document.querySelector(".skfriendb");if(b)b.textContent=F[i][1];SK.toast&&SK.toast(say(),9000)});
SK.friends={say,next(){i=(i+1)%F.length;return say()}};
let n=0;const t=setInterval(()=>{if(add()||++n>40)clearInterval(t)},100);
})();

/* Settings, units and lore.
   Units: pages keep writing metric; when the visitor picks miles, Fahrenheit or feet the visible text is converted as it appears. Text drawn on a canvas is converted too, by wrapping fillText.
   Lore: short lines from many traditions, shown only where they sit beside something on screen. */
(function(){
const KEY="ygg-prefs",P=SK.prefs={dist:"km",temp:"C",size:"m",lore:"all"};
try{Object.assign(P,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const num=s=>parseFloat(String(s).replace(/,/g,"").replace(/−/g,"-"));
const fmt=(v,dp)=>{const a=Math.abs(v);return v.toLocaleString("en-GB",{maximumFractionDigits:dp===undefined?(a<10?1:0):dp})};
const N="([-−]?\\d[\\d,]*\\.?\\d*)";
const RULES=[];
if(P.dist==="mi"){RULES.push([new RegExp(N+"\\s?km\\/h","g"),(m,n)=>fmt(num(n)*.621371,0)+" mph"],[new RegExp(N+"\\s?km(?![\\/²³\\w])","g"),(m,n)=>fmt(num(n)*.621371)+" mi"])}
if(P.temp==="F")RULES.push([new RegExp(N+"\\s?°\\s?C\\b","g"),(m,n)=>fmt(num(n)*9/5+32,0)+" °F"]);
if(P.size==="ft")RULES.push([new RegExp(N+"\\s?m(?![\\w\\/²³.])","g"),(m,n)=>fmt(num(n)*3.28084)+" ft"],[new RegExp(N+"\\s?kg\\b","g"),(m,n)=>fmt(num(n)*2.20462)+" lb"]);
SK.units=P;
function conv(root){if(!RULES.length||!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;return p&&!/^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT)$/.test(p.tagName)&&!p.closest("[data-nounit]")?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});const L=[];while(w.nextNode())L.push(w.currentNode);
 for(const n of L){let t=n.nodeValue,o=t;for(const [re,f] of RULES)t=t.replace(re,f);if(t!==o)n.nodeValue=t}}
if(RULES.length){const q=new Set();let sch=false;const run=()=>{sch=false;for(const n of q){if(n.isConnected)conv(n.nodeType===3?n.parentElement:n)}q.clear()};
 const mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")q.add(m.target);else m.addedNodes.forEach(a=>q.add(a))}if(!sch){sch=true;requestAnimationFrame(run)}});
 const go=()=>{conv(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true})};
 document.readyState==="loading"?document.addEventListener("DOMContentLoaded",go):go()}
SK.convert=conv;
SK.cvt=t=>{for(const [re,f] of RULES)t=t.replace(re,f);return t};
if(RULES.length&&window.CanvasRenderingContext2D){const ft=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...a){return ft.call(this,typeof t==="string"?SK.cvt(t):t,...a)}}
/* lore */
const LORE={
tree:[["Norse","In Norse myth the world tree Yggdrasil holds the nine worlds in its branches (Völuspá)."],["Hindu","In Hindu tradition the Kalpavriksha is a wish-granting tree that grows in the heavens."],["Maya","The Maya pictured a world tree, often a ceiba, joining the underworld, the Earth and the sky."],["Chinese","Chinese myth tells of Fusang, a giant tree in the east where the ten suns rested."],["Genesis","Genesis places a Tree of Life in the middle of the garden."]],
quake:[["Japanese","In Japanese folklore a giant catfish, Namazu, lives under the land, and when the god who holds it down slips, the ground shakes."],["Greek","Poseidon was known as the Earth-Shaker as well as the god of the sea."],["Māori","Ruaumoko, the unborn child of Earth Mother Papatūānuku, is said to stir and shake the land."],["Hindu","In some Hindu traditions the world rests on the serpent Shesha, and quakes come when he shifts."],["Norse","Norse myth blames Loki: when venom drips on his face he writhes and the earth shakes (Gylfaginning)."]],
volcano:[["Hawaiian","Pele is the Hawaiian goddess of fire and volcanoes, and she is said to live in the crater of Kīlauea."],["Roman","The word volcano comes from Vulcan, the Roman god of fire and the forge."],["Medieval Europe","In the Middle Ages some Europeans called Iceland's Hekla the gateway to Hell."],["Japanese","Mount Fuji is honoured as the home of the goddess Konohanasakuya-hime."]],
aurora:[["Finnish","In Finnish folklore the lights are made by a fire fox running across the snow, sweeping sparks into the sky."],["Inuit","Some Inuit traditions saw the lights as spirits at play in the sky."],["Sámi","Many Sámi traditions treat the lights with respect and warn against mocking them."],["Scandinavian","Some old Scandinavian stories link the lights to the flash of the Valkyries' armour."]],
sea:[["Norse","Njörðr was the Norse god of the sea near the shore, of ships and of fishing."],["Yoruba","Yemọja is the Yoruba mother of waters, and her worship travelled with people across the Atlantic."],["Chinese","Mazu is the Chinese sea goddess who protects sailors and fishing crews."],["Māori","Tangaroa is the Māori god of the sea and all that lives in it."],["Japanese","Ryūjin, the dragon king of the sea, keeps the tide jewels in his palace under the waves."],["Greek","Poseidon ruled the sea, and Homer's Odysseus was kept from home by his anger."]],
wind:[["Greek","Aeolus kept the winds in a bag, and gave it to Odysseus (Odyssey)."],["Japanese","Fūjin, the Japanese wind god, is drawn carrying a great bag of winds."],["Aztec","Ehécatl was the Aztec god of wind, an aspect of Quetzalcoatl."],["Japanese","Kamikaze means divine wind: the name comes from storms that wrecked two Mongol fleets off Japan in 1274 and 1281."]],
storm:[["Norse","Thor drives his goat-drawn chariot across the sky and the thunder is its wheels."],["Greek","Zeus carried the thunderbolt, forged for him by the Cyclopes."],["Hindu","Indra, king of the gods, rules thunder and rain and carries the vajra."],["Japanese","Raijin drums out thunder in Japanese myth."],["Yoruba","Shango is the Yoruba god of thunder and lightning."],["Slavic","Perun was the Slavic god of thunder, with an oak as his tree."]],
sun:[["Egyptian","Ra sails across the sky each day in a boat and through the underworld each night."],["Japanese","Amaterasu, the Japanese sun goddess, once hid in a cave and the world went dark."],["Greek","Helios drove the Sun's chariot across the sky."],["Inca","Inti, the sun god, was honoured as the ancestor of the Inca rulers."],["Hindu","Surya crosses the sky on a chariot pulled by seven horses."]],
moon:[["Chinese","Chang'e is the goddess of the Moon, and the Mid-Autumn Festival celebrates her."],["Greek","Selene drove the Moon's chariot across the night sky."],["Norse","Máni drives the Moon across the sky, chased by a wolf (Gylfaginning)."],["Japanese","Tsukuyomi is the Japanese god of the Moon."]],
stars:[["Māori","Matariki, the Pleiades, marks the Māori new year when it rises in midwinter."],["Japanese","The Pleiades are called Subaru in Japan, which also named a car company."],["Greek","The Pleiades were seven sisters, daughters of Atlas."],["Aboriginal","Many Aboriginal Australian nations tell of the Seven Sisters, the same stars seen as a story and a journey across the land."],["Chinese","The Milky Way is the Silver River in China, and on Tanabata two lovers cross it once a year."],["Greek","Our word galaxy comes from the Greek for milk, from the story of the Milky Way."]],
deeptime:[["Aboriginal","Many Aboriginal Australian nations hold that ancestral beings shaped the land in what is often called the Dreaming, and the land still holds those stories."],["Hindu","A kalpa, one day of Brahma, is 4.32 billion years, close to the age of Earth, though it was never meant as a measurement."],["Egyptian","In Egyptian myth the world rose as a mound from the dark waters of Nun."]],
flood:[["Mesopotamian","In the Epic of Gilgamesh, Utnapishtim survives a great flood by building a boat."],["Hindu","In one Hindu story Manu is warned of a flood by a fish, Matsya, and builds a boat."],["Greek","In Greek myth Deucalion and Pyrrha survive the flood in a chest."],["Genesis","Genesis tells of Noah's ark, and the Qur'an of Nūḥ's ship."]],
tsunami:[["Japanese","Tsunami is Japanese for harbour wave: fishermen out at sea saw nothing, then came home to a ruined harbour."],["Japanese","Ryūjin, the dragon king, was thought to send the sea against the land when angered."],["Greek","Poseidon was blamed for sea waves that struck the coast, including the one Thucydides described after a quake in 426 BC."]],
fire:[["Hindu","Agni, the Vedic fire god, carries offerings to the other gods in the smoke."],["Greek","Prometheus stole fire from the gods and gave it to people."],["Roman","Vesta kept the hearth, and her fire in Rome was never allowed to go out."]],
dust:[["Egyptian","Set was the Egyptian god of the desert, storms and chaos."],["Arabic","The khamsin, from the Arabic for fifty, is a hot dusty wind that blows in the Sahara around spring."]],
gyre:[["Greek","Charybdis, the whirlpool in the Odyssey, swallowed ships three times a day."],["Chinese","Mazu is called on to protect those out on the water."]],
planet:[["Greek","Planet comes from the Greek planētēs, a wanderer."],["Babylonian","The Babylonians called the planets bibbu, wild sheep, for the way they wander."],["Chinese","Chinese astronomy named the five visible planets after the elements: Mars is the fire star."],["Maya","The Maya tracked Venus so carefully that the Dresden Codex holds a table of its cycles."]],
rainbow:[["Norse","Bifröst is the burning rainbow bridge between Earth and Asgard."],["Aboriginal","In several Aboriginal Australian traditions the Rainbow Serpent shaped rivers and waterholes."],["Greek","Iris was the messenger of the gods who travelled by rainbow."],["Genesis","In Genesis the rainbow is the sign after the flood."]],
well:[["Norse","Odin gave an eye for a drink from Mímir's well of wisdom (Völuspá)."],["Egyptian","Thoth, the ibis-headed god, was the scribe of the gods and the keeper of knowledge and measure."],["Greek","The Oracle at Delphi sat above a spring."]],
impact:[["Greek","Phaethon lost control of the Sun's chariot and scorched the Earth before Zeus struck him down."],["Norse","Surtr's fire burns the world at Ragnarök (Völuspá)."],["Aztec","The Aztecs believed the world had already ended four times, and ours is the Fifth Sun."]]};
const OK=c=>P.lore==="off"?false:P.lore==="norse"?c==="Norse":true;
SK.lore=(k,i)=>{const L=(LORE[k]||[]).filter(r=>OK(r[0]));if(!L.length)return null;const r=L[(i===undefined?Math.random()*L.length:i)%L.length|0];return{c:r[0],t:r[1]}};
SK.loreHTML=(k,i)=>{const r=SK.lore(k,i);return r?`<div class="skl" style="margin-top:8px;font-size:13px;line-height:1.45"><i style="font-family:Georgia,serif">${SK.esc(r.t)}</i> <span class="mut">(${SK.esc(r.c)} tradition)</span></div>`:""};
/* settings dialog */
function openPrefs(){let d=document.getElementById("skprefs");if(d){d.classList.add("on");return}
 d=document.createElement("div");d.id="skprefs";d.className="skdlg on";
 const G=[["dist","Distance and speed",[["km","Kilometres, km/h"],["mi","Miles, mph"]]],["temp","Temperature",[["C","Celsius °C"],["F","Fahrenheit °F"]]],["size","Heights and weights",[["m","Metres, kg"],["ft","Feet, pounds"]]],["lore","Myths and lore",[["all","All traditions"],["norse","Norse only"],["off","Off"]]]];
 d.innerHTML=`<form style="width:min(480px,94vw)"><div style="display:flex;align-items:center"><h3 style="flex:1">Make it yours</h3><button type="button" class="go" data-close style="background:#0b1019;color:var(--ink);border:1px solid var(--line);min-height:44px">Close</button></div><p class="mut" style="margin:0;font-size:13px">Pick how numbers are shown. The page reloads to apply them. Text charts and labels drawn on a canvas keep metric.</p>${G.map(([k,t,o])=>`<div><b style="font-size:14px">${t}</b><div class="chips" style="margin-top:6px">${o.map(([v,l])=>`<button type="button" class="go" data-k="${k}" data-v="${v}" aria-pressed="${P[k]===v}" style="${P[k]===v?"":"background:#070b13;color:var(--ink);border:1px solid var(--line)"}">${l}</button>`).join("")}</div></div>`).join("")}<p class="mut" style="margin:0;font-size:12px">Myth lines are short and sit beside what is on screen: quakes, storms, seas, stars. Switch them to Norse only or off any time.</p></form>`;
 document.body.appendChild(d);
 d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-close]"))d.classList.remove("on");const b=e.target.closest("[data-k]");if(!b)return;P[b.dataset.k]=b.dataset.v;try{localStorage.setItem(KEY,JSON.stringify(P))}catch(x){}SK.toast&&SK.toast("Saved. Applying…",1200);setTimeout(()=>SK.refreshView(),350)})}
SK.openPrefs=openPrefs;
function addBtn(){const bar=document.querySelector(".skbar");if(!bar||bar.querySelector(".skprefb"))return!!bar;const b=document.createElement("button");b.type="button";b.className="skfriendb skprefb";b.setAttribute("aria-label","Settings: units and myths");b.title="Units and myths";b.textContent="⚙︎";b.onclick=e=>{e.stopPropagation();openPrefs()};bar.appendChild(b);return true}
let n=0;const t=setInterval(()=>{if(addBtn()||++n>40)clearInterval(t)},100);
})();

/* Version chip: shows which build this device is running, and whether a newer one is waiting. */
(function(){
const V=SK.ver={cur:null,latest:null,made:0};let chip=null;
const num=t=>{const m=/ygg-v(\d+)/.exec(t||"");return m?+m[1]:null};
async function look(){try{if(window.caches){const k=(await caches.keys()).map(num).filter(x=>x!=null);if(k.length)V.cur=Math.max(...k)}}catch(e){}
 try{const r=await fetch("sw.js?v="+Date.now(),{cache:"no-store"});if(r.ok)V.latest=num(await r.text())}catch(e){}
 V.made=(SK.data&&SK.data.made)||0;paint()}
const stale=()=>V.cur!=null&&V.latest!=null&&V.latest>V.cur;
function paint(){if(!chip)return;const c=V.cur||V.latest;chip.textContent=c?"v"+c+(stale()?" ⟳":""):"v?";chip.title=stale()?"A newer version is ready. Tap to update.":"Version "+(c||"unknown")+". Tap for details.";chip.style.borderColor=stale()?"#ffd35c":""}
async function refresh(){try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)if(r.scope===new URL("./",location.href).href)await r.unregister()}catch(e){}try{for(const k of await caches.keys())if(/^ygg-v\d+$/.test(k))await caches.delete(k)}catch(e){}try{sessionStorage.removeItem("ygg-freshen")}catch(e){}location.reload()}
function dlg(){let d=document.getElementById("skver");if(d)d.remove();d=document.createElement("div");d.id="skver";d.className="skdlg on";
 const when=V.made?SK.ago(V.made):"unknown";const st=V.latest==null?"Could not check for updates (offline?).":stale()?"A newer version is ready: v"+V.latest+".":"You are on the latest version.";
 d.innerHTML=`<form style="width:min(420px,94vw)"><div style="display:flex;align-items:center"><h3 style="flex:1">Version</h3><button type="button" class="go" data-close style="background:#0b1019;color:var(--ink);border:1px solid var(--line);min-height:44px">Close</button></div><p style="margin:8px 0"><b>This device: v${V.cur||"?"}</b><br>Newest published: v${V.latest||"?"}<br>Data on this page: ${SK.esc(when)}</p><p class="mut" style="margin:0 0 10px">${SK.esc(st)}</p><button type="button" class="go" data-upd style="min-height:44px">Update and reload now</button></form>`;
 document.body.appendChild(d);d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-close]"))d.remove();else if(e.target.closest("[data-upd]"))refresh()})}
function add(){const bar=document.querySelector(".skbar");if(!bar)return false;if(bar.querySelector(".skverb"))return true;chip=document.createElement("button");chip.type="button";chip.className="skfriendb skverb";chip.style.cssText="flex:none;font-size:12px;padding:0 10px";chip.setAttribute("aria-label","App version");chip.onclick=e=>{e.stopPropagation();look().then(dlg);dlg()};bar.appendChild(chip);paint();return true}
let n=0;const t=setInterval(()=>{if(add()||++n>40)clearInterval(t);if(chip&&!V.latest&&!V.tried){V.tried=1;look()}},100);
})();

/* Certainty and provenance helpers */
(function(){
const T={known:["✔","What we know"],thought:["◐","What we think"],possible:["?","What might be possible"],imagined:["✦","What we are imagining"]};
SK.cert=k=>{const t=T[k]||T.thought;return `<span class="cert ${k in T?k:"thought"}" title="How sure are we?">${t[0]} ${t[1]}</span>`};
const S={obs:"Observed",fc:"Forecast",sim:"Simulated",hist:"Historical",warn:"Warning"};
SK.src=k=>`<span class="src ${k in S?k:"obs"}">${S[k]||S.obs}</span>`;
SK.prov=o=>{const r=[["Source",o.source],["Observed at",o.observed],["Retrieved at",o.retrieved],["Resolution",o.res],["Units",o.units],["Status",o.status],["Method",o.method],["Confidence",o.conf],["Licence",o.licence]].filter(x=>x[1]);return `<dl class="prov">${r.map(x=>`<dt>${SK.esc(x[0])}</dt><dd>${SK.esc(String(x[1]))}</dd>`).join("")}</dl>`};
})();
