/* World Tree state: one shared picture of the planet, built only from open data the collector already fetched.
   Roots = Earth (quakes, tides). Trunk = orbit (the ISS). Canopy = space weather (solar wind, Kp, aurora).
   Three layers of memory: hot state (this file's WS.state), soil (30 days of daily summaries in IndexedDB, pinnable),
   and the seed vault (what you have earned, kept in localStorage). Bedrock is the constants at the top.
   The "pressure" numbers are game metrics built from real measurements; each one says how in its comment. */
(function(root){
"use strict";
/* ---------- bedrock: constants that never change ---------- */
const BED={
  strainAt:70,enterAt:85,recoverAt:78,           // vascular thresholds, with hysteresis so the tree does not flicker around a limit
  windMin:150,windMax:2000,densMax:500,bzMax:100, // plausible ranges: a value outside is a bad reading, not weather
  okHours:3,staleHours:24,                        // collector snapshot age: fresh, stale, then treated as unavailable
  keepDays:30,                                    // soil keeps this many days unless pinned
  moonAmp:0.358,sunAmp:0.165                      // equilibrium tide amplitudes in metres (ideal ocean)
};
const R=Math.PI/180,clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
const num=x=>typeof x==="number"&&isFinite(x);
const utc=s=>{const t=Date.parse(/Z$/.test(s)?s:(s.length===16?s+":00Z":s+"Z"));return isFinite(t)?t:NaN};
const dayOf=ms=>new Date(ms).toISOString().slice(0,10);

/* ---------- vascular state with hysteresis ----------
   A reading of 85 or more puts a tube into its failure state (cavitation in the xylem, pooling in the phloem).
   It stays there until the reading falls to 78 or below. 70 or more is "strain": a warning, not a failure. */
function vascularStep(prev,x,p){
  const one=(was,v)=>was?v>BED.recoverAt:v>=BED.enterAt;
  const cav=one(prev&&prev.cavitation,x),pool=one(prev&&prev.pooling,p);
  return{xylem:x,phloem:p,strainX:x>=BED.strainAt,strainP:p>=BED.strainAt,cavitation:cav,pooling:pool};
}

/* ---------- roots: quakes ---------- */
function goodQuake(q){return Array.isArray(q)&&num(q[0])&&num(q[1])&&num(q[2])&&num(q[3])&&num(q[4])&&q[0]>-2&&q[0]<=10.5&&q[3]>-5&&q[3]<800&&q[1]>=-90&&q[1]<=90&&q[2]>=-180&&q[2]<=180}
function cleanQuakes(rows){
  const out=[];let dropped=0;
  for(const q of rows||[]){
    if(!goodQuake(q)){dropped++;continue}
    if(q.length>7&&q[7]!=="earthquake"){dropped++;continue}          // defensive: a typed row that is not an earthquake
    out.push({m:q[0],lat:q[1],lon:q[2],depth:Math.max(0,q[3]),t:q[4],place:String(q[5]||"unnamed place"),tsunami:q[6]===1});
  }
  return{quakes:out,dropped};
}
/* One number for a whole window of shaking: add the energies, then say what single quake would release that much. */
function meq(qs){let e=0;for(const q of qs)e+=Math.pow(10,1.5*q.m);return e>0?(2/3)*Math.log10(e):0}
const xylemOf=M=>clamp((M-4)/4*100);          // 0 at an equivalent M4.0, 50 at M6.0, 100 at M8.0
/* Game balance, not geophysics: how much "stone" and "water" a quake gives. Stronger quakes fracture more rock; deeper ones less. */
function slipProxy(m,depthKm){
  const fracture=clamp((m-2.5)*14),depthFactor=clamp(1-depthKm/300,0.2,1);
  return{stone:Math.round(fracture*(0.6+0.4*depthFactor)),water:Math.round(fracture*(0.3+0.7*(1-depthFactor))),fracture,depthFactor};
}

/* ---------- canopy: solar wind and geomagnetic activity ---------- */
function cleanWind(rows){
  const out=[];let dropped=0;
  for(const r of rows||[]){
    const t=Array.isArray(r)?utc(r[0]):NaN,v=r&&r[1],n=r&&r[2];
    if(!isFinite(t)||!num(v)||v<BED.windMin||v>BED.windMax||(n!=null&&(!num(n)||n<0||n>BED.densMax))){dropped++;continue}
    out.push({t,v,n:n==null?null:n});
  }
  return{wind:out.sort((a,b)=>a.t-b.t),dropped};
}
function cleanMag(rows){
  const out=[];for(const r of rows||[]){const t=Array.isArray(r)?utc(r[0]):NaN;if(isFinite(t)&&num(r[2])&&Math.abs(r[2])<=BED.bzMax)out.push({t,bz:r[2]})}
  return out.sort((a,b)=>a.t-b.t);
}
function cleanKp(rows){
  const out=[];for(const r of rows||[]){const t=Array.isArray(r)?utc(r[0]):NaN;if(isFinite(t)&&num(r[1])&&r[1]>=0&&r[1]<=9)out.push({t,kp:r[1],obs:r[2]!=="p"&&r[2]!=="e"})}
  return out.sort((a,b)=>a.t-b.t);
}
const atOrBefore=(arr,t,key)=>{let lo=0,hi=arr.length-1,best=null;while(lo<=hi){const m=(lo+hi)>>1;if(arr[m].t<=t){best=arr[m];lo=m+1}else hi=m-1}return best?best[key]:null};
/* Game metric: how loaded the canopy's sap lines are. 45% wind speed above 350 km/s, 35% Kp, 20% southward Bz
   (southward field is what lets solar wind energy in). A big storm (700 km/s, Kp 7, Bz -15) reads about 77. */
function phloemOf(v,kp,bz){
  const s=clamp((v-350)/450,0,1),k=clamp((kp==null?0:kp)/9,0,1),b=clamp(bz==null?0:-bz/20,0,1);
  return Math.round(100*(0.45*s+0.35*k+0.20*b));
}

/* ---------- moon, sun and a tide clock ----------
   This is the twice-a-day (semidiurnal) part of the equilibrium tide: what a world-wide ocean with no land would do under the Moon and Sun,
   with the once-a-day part left out because real oceans do not follow it. It gets the rhythm right (two highs about 12 h 25 min apart,
   biggest at new and full Moon). It does NOT get the size or the timing in any real harbour: the model puts high water when the Moon
   crosses your meridian, while real coasts add a delay of hours and a different range. Treat it as a teaching tide clock. */
function jd(ms){return ms/864e5+2440587.5}
function gmst(ms){return((280.46061837+360.98564736629*(jd(ms)-2451545))%360+360)%360}
function sunLonRA(ms){const n=jd(ms)-2451545,L=280.460+0.9856474*n,g=(357.528+0.9856003*n)*R,lam=(L+1.915*Math.sin(g)+0.02*Math.sin(2*g))*R,eps=(23.439-4e-7*n)*R;
  return{lon:((lam/R%360)+360)%360,ra:Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam)),dec:Math.asin(Math.sin(eps)*Math.sin(lam))}}
function moonLonRA(ms){const n=jd(ms)-2451545,Lp=218.316+13.176396*n,Mp=(134.963+13.064993*n)*R,F=(93.272+13.229350*n)*R;
  const D=(297.850+12.190749*n)*R,Ms=(357.529+0.985600*n)*R;
  const lam=(Lp+6.289*Math.sin(Mp)+1.274*Math.sin(2*D-Mp)+0.658*Math.sin(2*D)+0.214*Math.sin(2*Mp)-0.186*Math.sin(Ms)-0.114*Math.sin(2*F))*R,bet=5.128*Math.sin(F)*R,eps=(23.439-4e-7*n)*R; // main periodic terms: good to about a degree
  const x=Math.cos(bet)*Math.cos(lam),y=Math.cos(bet)*Math.sin(lam)*Math.cos(eps)-Math.sin(bet)*Math.sin(eps),z=Math.cos(bet)*Math.sin(lam)*Math.sin(eps)+Math.sin(bet)*Math.cos(eps);
  return{lon:((lam/R%360)+360)%360,ra:Math.atan2(y,x),dec:Math.asin(z)}}
const P2=c=>(3*c*c-1)/2;
function tideHeight(ms,lat,lon){
  const g=gmst(ms);let h=0;
  for(const [A,b] of [[BED.moonAmp,moonLonRA(ms)],[BED.sunAmp,sunLonRA(ms)]]){const H=(g+lon)*R-b.ra;h+=A*0.75*Math.pow(Math.cos(lat*R)*Math.cos(b.dec),2)*Math.cos(2*H)}
  return h;
}
/* 0 at the quarter Moons (neap), 1 at new and full Moon (spring). */
function springFactor(ms){const e=(moonLonRA(ms).lon-sunLonRA(ms).lon)*R;return(1+Math.cos(2*e))/2}
function moonPhase(ms){return(((moonLonRA(ms).lon-sunLonRA(ms).lon)%360)+360)%360/360}   // 0 new, .25 first quarter, .5 full
function nextHighTide(ms,lat,lon,hours=26){
  let prev=tideHeight(ms,lat,lon),cur=tideHeight(ms+300e3,lat,lon);
  for(let t=ms+600e3;t<=ms+hours*3600e3;t+=300e3){const nx=tideHeight(t,lat,lon);if(cur>=prev&&cur>nx)return{t:t-300e3,h:cur};prev=cur;cur=nx}
  return null;
}

/* ---------- the bridge model (Quake Bridge chamber) ----------
   A qualitative game model with real structure: shaking has a dominant period that grows with magnitude, a bridge has a natural period,
   and the two fight when they match (resonance). Stiff pillars (about 0.3 s) feel the ground's acceleration; springy isolators (about 2 s)
   cut the force but must travel a long way. This replaces the common but wrong claim that deep quakes make rolling surface waves:
   it is shallow quakes that make strong surface waves, and depth mostly just weakens the shaking. Numbers are scaled for play. */
function bridge(M,depthKm,s){
  s=clamp(s,0,1);
  const Tg=0.25*Math.pow(10,0.25*(M-4)),ag=0.25*Math.pow(10,0.3*(M-6))/(1+depthKm/50);   // ground period (s) and peak acceleration (g) at a site about 10 km away
  const Ts=Math.exp((1-s)*Math.log(0.3)+s*Math.log(2.0)),z=0.05+0.10*s,r=Ts/Tg;
  const den=Math.sqrt(Math.pow(1-r*r,2)+Math.pow(2*z*r,2));
  const Ta=Math.sqrt(1+Math.pow(2*z*r,2))/den;                                           // acceleration the deck feels, per unit ground acceleration
  const Xg=ag*9.81/Math.pow(2*Math.PI/Tg,2),Z=r*r/den*Xg;                                // ground displacement and the bridge's travel relative to it (m)
  const force=Ta*ag,capF=0.6,travel=Z,capZ=0.05+0.25*s;
  const D=Math.max(force/capF,travel/capZ);
  return{Tg,Ts,ag,zeta:z,r,Ta,force,travel,capF,capZ,D,pass:D<1,limit:force/capF>=travel/capZ?"force":"travel"};
}

/* ---------- compute: raw collector data -> world state (pure; pass `now` for tests) ---------- */
function compute(data,now,prev){
  now=now||Date.now();data=data||{};const stamps=data.stamps||{};
  const feeds={};
  const age=(k)=>stamps[k]?(now-stamps[k]*1000)/36e5:Infinity;
  const stat=h=>h<=BED.okHours?"ok":h<=BED.staleHours?"stale":"unavailable";
  const sp=data.space||{};
  const cq=cleanQuakes(data.quakes),cw=cleanWind(sp.wind),mag=cleanMag(sp.mag),kp=cleanKp(sp.kp);
  const lastWind=cw.wind.length?cw.wind[cw.wind.length-1]:null;
  feeds.quakes={status:cq.quakes.length?stat(age("quakes")):"unavailable",ageH:age("quakes"),dropped:cq.dropped,source:"USGS"};
  feeds.wind={status:lastWind?stat(Math.max(age("space"),(now-lastWind.t)/36e5-0.5)):"unavailable",ageH:lastWind?(now-lastWind.t)/36e5:Infinity,dropped:cw.dropped,source:"NOAA SWPC"};
  const kpAge=Math.min(age("space"),age("kp"));
  feeds.kp={status:kp.length?stat(kpAge):"unavailable",ageH:kpAge,source:"NOAA SWPC"};
  const omm=root.ORB?root.ORB.issOmm(data):null,tleAge=omm&&root.ORB?root.ORB.ageDays(omm,now):Infinity;
  feeds.iss={status:!omm?"unavailable":tleAge<=3?"ok":tleAge<=root.ORB.MAX_AGE_DAYS?"stale":"unavailable",ageH:tleAge*24,source:"CelesTrak"};

  /* roots */
  const day=cq.quakes.filter(q=>q.t>now-864e5&&q.t<=now+6e4);
  const pool=day.length?day:cq.quakes.filter(q=>q.t>now-7*864e5);
  const big=pool.reduce((a,q)=>!a||q.m>a.m?q:a,null);
  const roots={n24:day.length,maxMag:big?big.m:null,big,meq:meq(day),tsunami:cq.quakes.some(q=>q.tsunami&&q.t>now-864e5),windowIs:day.length?"24h":"week"};
  /* canopy */
  const nowKp=atOrBefore(kp,now,"kp"),nowBz=lastWind?atOrBefore(mag,lastWind.t+60e3,"bz"):null;
  let auroraMax=0;const ov=sp.ovation&&sp.ovation.p;if(Array.isArray(ov))for(const c of ov)if(num(c[2])&&c[2]>auroraMax)auroraMax=c[2];
  const canopy={v:lastWind?lastWind.v:null,n:lastWind?lastWind.n:null,kp:nowKp,bz:nowBz,auroraMax,obs:sp.ovation&&sp.ovation.obs};
  /* vascular */
  const xyl=Math.round(xylemOf(roots.meq)),phl=lastWind?phloemOf(lastWind.v,nowKp,nowBz):0;
  const vas=vascularStep(prev&&prev.vascular,xyl,phl);
  /* last 24 hours as a series for the graph, from the same data */
  const series=[];
  for(const w of cw.wind){if(w.t<now-864e5)continue;
    const qs=cq.quakes.filter(q=>q.t>w.t-864e5&&q.t<=w.t);
    series.push({t:w.t,x:Math.round(xylemOf(meq(qs))),p:phloemOf(w.v,atOrBefore(kp,w.t,"kp"),atOrBefore(mag,w.t,"bz")),v:w.v});}
  /* resources available right now */
  const slip=big?slipProxy(big.m,big.depth):{stone:0,water:0};
  const resources={stone:slip.stone,spark:clamp(Math.round(0.6*phl+0.4*clamp(auroraMax*10))),water:Math.round(30+70*springFactor(now))};
  return{t:now,feeds,roots,canopy,vascular:vas,series,resources,omm,quakes:cq.quakes,
    allFeedsDown:!feeds.quakes.status.match(/ok|stale/)&&!feeds.wind.status.match(/ok|stale/)};
}
/* Rehearsal: a clearly-labelled what-if that overrides the live numbers so every state can be played. Never saved to soil. */
function rehearse(state,kind){
  const s=Object.assign({},state,{rehearsal:kind});
  if(kind==="storm"){s.canopy=Object.assign({},state.canopy,{v:720,n:18,kp:7,bz:-16,auroraMax:9});const p=phloemOf(720,7,-16);s.vascular=vascularStep(null,state.vascular.xylem,Math.max(p,86))}
  else if(kind==="quake"){const M=7.6;s.roots=Object.assign({},state.roots,{maxMag:M,meq:M,big:{m:M,lat:-33,lon:-72,depth:25,place:"rehearsal: off the coast of Chile",t:state.t,tsunami:true},tsunami:true});s.vascular=vascularStep(null,Math.round(xylemOf(M)),state.vascular.phloem);s.resources=Object.assign({},state.resources,{stone:slipProxy(M,25).stone})}
  else if(kind==="calm"){s.canopy=Object.assign({},state.canopy,{v:340,n:3,kp:1,bz:2,auroraMax:2});s.vascular=vascularStep(null,12,8)}
  return s;
}

/* ---------- soil: 30 days of daily summaries, with pins ---------- */
let mem={};                                    // fallback when IndexedDB is unavailable (private mode, old browsers)
function idb(){return new Promise((res,rej)=>{if(!root.indexedDB)return rej(new Error("no indexedDB"));const q=root.indexedDB.open("yggdrasil-soil",1);
  q.onupgradeneeded=()=>q.result.createObjectStore("days",{keyPath:"day"});q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
const tx=(db,mode,fn)=>new Promise((res,rej)=>{const t=db.transaction("days",mode),st=t.objectStore("days");let out;const r=fn(st);if(r)r.onsuccess=()=>{out=r.result};t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)});
async function soilAll(){try{const db=await idb();return(await tx(db,"readonly",s=>s.getAll()))||[]}catch(e){return Object.values(mem)}}
async function soilPut(rec){try{const db=await idb();await tx(db,"readwrite",s=>{s.put(rec)})}catch(e){mem[rec.day]=rec}}
async function soilDel(day){try{const db=await idb();await tx(db,"readwrite",s=>{s.delete(day)})}catch(e){delete mem[day]}}
/* A day's summary holds only public numbers (no place, no identity). Saving again on the same day keeps the maxima and the pin. */
function summary(st,old){
  const q=st.roots.big,v=st.canopy.v,r={day:dayOf(st.t),saved:st.t,
    quake:q?{m:q.m,depth:q.depth,place:q.place,lat:q.lat,lon:q.lon,t:q.t,tsunami:!!q.tsunami}:null,
    wind:v?{max:v,kp:st.canopy.kp}:null,tle:st.omm?{epoch:st.omm.EPOCH,name:st.omm.OBJECT_NAME}:null,
    xylem:st.vascular.xylem,phloem:st.vascular.phloem,pinned:false,quality:st.rehearsal?"rehearsal":"live"};
  r.score=r.xylem+r.phloem;
  if(!old)return r;
  r.pinned=!!old.pinned;
  if(old.quake&&(!r.quake||old.quake.m>r.quake.m))r.quake=old.quake;
  if(old.wind&&(!r.wind||old.wind.max>r.wind.max))r.wind=old.wind;
  r.xylem=Math.max(r.xylem,old.xylem||0);r.phloem=Math.max(r.phloem,old.phloem||0);r.score=r.xylem+r.phloem;
  if(!r.tle)r.tle=old.tle;
  return r;
}
async function soilSave(st){
  if(st.rehearsal||st.allFeedsDown)return null;                         // never store pretend or empty days
  const all=await soilAll(),old=all.find(d=>d.day===dayOf(st.t)),rec=summary(st,old);
  await soilPut(rec);
  const cutoff=dayOf(st.t-BED.keepDays*864e5);
  for(const d of all)if(d.day<cutoff&&!d.pinned)await soilDel(d.day);      // pinned days are never pruned
  return rec;
}
async function soilPin(day,on){const d=(await soilAll()).find(x=>x.day===day);if(d){d.pinned=!!on;await soilPut(d)}return d||null}
/* For a quiet day or a dead feed: the newest orbit data, the biggest quake and the fastest solar wind of the last 30 days. */
async function soilBest(){
  const all=(await soilAll()).filter(d=>d.quality!=="rehearsal");
  const by=(f,key)=>all.filter(f).reduce((a,d)=>!a||key(d)>key(a)?d:a,null);
  return{days:all.length,pinned:all.filter(d=>d.pinned).length,
    tle:by(d=>d.tle,d=>d.tle.epoch),quake:by(d=>d.quake,d=>d.quake.m),wind:by(d=>d.wind,d=>d.wind.max)};
}
const quiet=st=>st.vascular.xylem<20&&st.vascular.phloem<25;

/* ---------- seed vault: what the player has earned ---------- */
const VKEY="ygg-tree-vault";
const VAULT0={seeds:0,stone:0,water:0,spark:0,best:{bridge:0,skiff:0,lantern:0},quest:{day:"",steps:[false,false,false]},rings:0};
function vaultLoad(){try{const v=JSON.parse(localStorage.getItem(VKEY));return Object.assign(JSON.parse(JSON.stringify(VAULT0)),v||{})}catch(e){return JSON.parse(JSON.stringify(VAULT0))}}
function vaultSave(v){try{localStorage.setItem(VKEY,JSON.stringify(v))}catch(e){}return v}

/* ---------- state keeper: compute, remember the tube states between visits, refresh from live feeds politely ---------- */
const HKEY="ygg-tree-hyst";
let state=null,lastLive=0;
function init(data,now){
  let prev=null;try{prev={vascular:JSON.parse(localStorage.getItem(HKEY))}}catch(e){}
  state=compute(data,now,prev);
  try{localStorage.setItem(HKEY,JSON.stringify({cavitation:state.vascular.cavitation,pooling:state.vascular.pooling}))}catch(e){}
  WS.state=state;return state;
}
/* Live top-up, at most once every 5 minutes. USGS and NOAA allow browser requests. Any failure leaves the snapshot in place and says so. */
async function refresh(force){
  if(!root.SK||!force&&Date.now()-lastLive<300e3)return state;
  lastLive=Date.now();const d=root.SK.data||{},notes=[];
  try{const g=await root.SK.live("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson",15000);
    const rows=(g.features||[]).filter(f=>f.properties&&f.properties.type==="earthquake"&&f.properties.mag!=null).map(f=>[f.properties.mag,f.geometry.coordinates[1],f.geometry.coordinates[0],f.geometry.coordinates[2],f.properties.time,f.properties.place,f.properties.tsunami===1?1:0]);
    if(rows.length>10){const keep=(d.quakes||[]).filter(q=>q[4]<Math.min(...rows.map(r=>r[4])));d.quakes=keep.concat(rows);notes.push("quakes live")}}catch(e){notes.push("quakes snapshot")}
  try{const k=await root.SK.live("https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json",15000);
    if(Array.isArray(k)&&k.length>5){
      const rows=k.map(r=>Array.isArray(r)?[String(r[0]).replace(" ","T").slice(0,16),parseFloat(r[1]),"o"]:[String(r.time_tag).replace(" ","T").slice(0,16),parseFloat(r.Kp!=null?r.Kp:r.kp),"o"]).filter(r=>isFinite(r[1])&&/^\d{4}-/.test(r[0]));   // NOAA has served both a header-row table and an array of objects
      if(rows.length>5){d.space=Object.assign({},d.space,{kp:(d.space&&d.space.kp||[]).filter(r=>r[0]<rows[0][0]).concat(rows)});notes.push("kp live");d.stamps=Object.assign({},d.stamps,{kp:Math.floor(Date.now()/1e3)})}else notes.push("kp snapshot")}}catch(e){notes.push("kp snapshot")}
  d.stamps=Object.assign({},d.stamps,{quakes:Math.floor(Date.now()/1e3)});
  root.SK.data=d;init(d,Date.now());state.live=notes;WS.state=state;return state;
}

const WS={BED,compute,init,refresh,rehearse,vascularStep,phloemOf,xylemOf,meq,slipProxy,bridge,cleanQuakes,cleanWind,
  tideHeight,springFactor,moonPhase,nextHighTide,moonLonRA,sunLonRA,gmst,
  soil:{all:soilAll,save:soilSave,pin:soilPin,best:soilBest},quiet,vault:{load:vaultLoad,save:vaultSave},state:null,dayOf};
root.WS=WS;if(typeof module!=="undefined"&&module.exports)module.exports=WS;
})(typeof window!=="undefined"?window:globalThis);
