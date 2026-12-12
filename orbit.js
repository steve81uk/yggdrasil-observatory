/* World Tree orbit maths: where the ISS is, whether it is in sunlight, and when it can be seen from a place.
   Everything runs in the browser from an orbit element set (OMM) that the collector fetches from CelesTrak.
   Nothing here needs a location until you ask for passes, and the location is whatever the page's place picker says. */
(function(root){
"use strict";
const D2R=Math.PI/180,RE=6378.137,EDGE_KM=100;       // Earth equatorial radius; width of the game's "edge of shadow" band
const MAX_AGE_DAYS=10;                               // an element set older than this is too stale to promise a pass time
const sat=()=>root.satellite;

/* The station's orbit elements, from the collector's CelesTrak snapshot. null when absent. */
function issOmm(data){
  const S=data&&data.sats&&data.sats.stations;if(!Array.isArray(S))return null;
  return S.find(s=>/^ISS \(ZARYA\)/.test(s.OBJECT_NAME||""))||null;
}
function ageDays(omm,now=Date.now()){
  if(!omm||!omm.EPOCH)return Infinity;
  const t=Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(omm.EPOCH)?omm.EPOCH:omm.EPOCH+"Z");
  return isFinite(t)?(now-t)/864e5:Infinity;
}
/* Low-precision Sun direction in the inertial frame (unit vector). Good to about 0.01 degree, plenty for a shadow test. */
function sunUnit(date){
  const n=date.getTime()/864e5+2440587.5-2451545;
  const L=(280.460+0.9856474*n)*D2R,g=(357.528+0.9856003*n)*D2R;
  const lam=L+(1.915*Math.sin(g)+0.020*Math.sin(2*g))*D2R,eps=(23.439-4e-7*n)*D2R;
  return[Math.cos(lam),Math.cos(eps)*Math.sin(lam),Math.sin(eps)*Math.sin(lam)];
}
/* Cylindrical Earth shadow. Honest limits: it ignores the flattening of the Earth and the soft penumbra,
   so the true shadow entry and exit differ by a few seconds. The 100 km "edge" band is a game choice, not physics. */
function shadow(r,s){
  const dot=r[0]*s[0]+r[1]*s[1]+r[2]*s[2];
  if(dot>=0)return{state:"sunlit",perp:Infinity};
  const perp=Math.sqrt(Math.max(0,r[0]*r[0]+r[1]*r[1]+r[2]*r[2]-dot*dot));
  return{state:perp<RE?"eclipse":perp<RE+EDGE_KM?"edge":"sunlit",perp};
}
function recOf(omm){try{return sat().json2satrec(omm)}catch(e){return null}}

/* Where the station is at a date: latitude and longitude in degrees, height in km, speed in km/s, and its sunlight state. */
function state(rec,date){
  const pv=sat().propagate(rec,date);
  if(!pv||!pv.position||pv.position===true)return null;
  const gm=sat().gstime(date),g=sat().eciToGeodetic(pv.position,gm),v=pv.velocity;
  return{date,eci:pv.position,gm,lat:g.latitude/D2R,lon:((g.longitude/D2R+540)%360)-180,alt:g.height,
    speed:v?Math.hypot(v.x,v.y,v.z):null,sun:shadow([pv.position.x,pv.position.y,pv.position.z],sunUnit(date))};
}
/* Next ~90 minutes of ground track for a little map. */
function track(rec,date,minutes=95,stepS=60){
  const out=[];for(let s=0;s<=minutes*60;s+=stepS){const st=state(rec,new Date(date.getTime()+s*1e3));if(st)out.push([st.lat,st.lon,st.sun.state])}return out;
}
function look(rec,date,obs){
  const pv=sat().propagate(rec,date);if(!pv||!pv.position||pv.position===true)return null;
  const ecf=sat().eciToEcf(pv.position,sat().gstime(date)),la=sat().ecfToLookAngles(obs,ecf);
  return{el:la.elevation/D2R,az:la.azimuth/D2R,range:la.rangeSat,eci:pv.position};
}
/* Sun elevation at a place, degrees (same low-precision Sun, so the two tests agree with each other). */
function sunElev(lat,lon,date){
  const s=sunUnit(date),gm=sat().gstime(date),ph=lat*D2R,la=lon*D2R+gm; // local sidereal angle
  const x=Math.cos(ph)*Math.cos(la),y=Math.cos(ph)*Math.sin(la),z=Math.sin(ph);
  return Math.asin(x*s[0]+y*s[1]+z*s[2])/D2R;
}
const COMPASS=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
const compass=a=>COMPASS[Math.round(((a%360)+360)%360/22.5)%16];

/* Passes above minEl over the next `hours`. The scan steps 10 s (an ISS pass above 10 degrees lasts minutes, so none is missed),
   then rise and set are tightened by bisection to a second.
   Each pass is classed:
     visible   dark sky at you, station in sunlight, above the horizon: you can see it with your eyes
     daylight  the station is up but the sky is too bright (Sun above -6 degrees)
     shadow    the sky is dark but the station is inside Earth's shadow, so it is there but unlit
     unknown   no usable element set, or it is older than ten days
*/
function passes(omm,loc,opts={}){
  const hours=opts.hours||48,minEl=opts.minEl==null?10:opts.minEl,now=opts.now||new Date(),step=10;
  if(!omm||!sat())return{status:"unknown",why:"no orbit data",passes:[]};
  const age=ageDays(omm,now.getTime());
  if(!(age<=MAX_AGE_DAYS))return{status:"unknown",why:"orbit data is "+(isFinite(age)?Math.round(age)+" days old":"undated"),passes:[]};
  const rec=recOf(omm);if(!rec)return{status:"unknown",why:"orbit data could not be read",passes:[]};
  const obs={latitude:loc.lat*D2R,longitude:loc.lon*D2R,height:.05},out=[];
  const t0=now.getTime(),el=t=>{const l=look(rec,new Date(t),obs);return l?l.el:-90};
  const edge=(a,b,up)=>{for(let i=0;i<8;i++){const m=(a+b)/2,hi=el(m)>=minEl;if(up){if(hi)b=m;else a=m}else{if(hi)a=m;else b=m}}return up?b:a}; // 8 halvings of 10 s: ~0.04 s
  let prev=el(t0),inPass=prev>=minEl,start=inPass?t0:null;
  for(let t=t0+step*1e3;t<=t0+hours*3600e3;t+=step*1e3){
    const e=el(t);
    if(!inPass&&e>=minEl){inPass=true;start=edge(t-step*1e3,t,true)}
    else if(inPass&&e<minEl){inPass=false;out.push(build(rec,obs,loc,start,edge(t-step*1e3,t,false),minEl))}
    prev=e;
  }
  return{status:"ok",ageDays:age,passes:out};
}
function build(rec,obs,loc,t1,t2,minEl){
  let best=null,seen=0,vis0=null,vis1=null,anyDark=false,anyLit=false;
  for(let t=t1;t<=t2;t+=5e3){
    const d=new Date(t),l=look(rec,d,obs);if(!l||l.el<minEl)continue;
    if(!best||l.el>best.el)best={t,el:l.el,az:l.az};
    const dark=sunElev(loc.lat,loc.lon,d)<-6,lit=shadow([l.eci.x,l.eci.y,l.eci.z],sunUnit(d)).state!=="eclipse";
    anyDark=anyDark||dark;anyLit=anyLit||lit;
    if(dark&&lit){seen++;vis0=vis0||t;vis1=t}
  }
  const a=look(rec,new Date(t1+1e3),obs),b=look(rec,new Date(t2-1e3),obs);
  const cls=seen?"visible":!anyDark?"daylight":"shadow";
  return{rise:t1,set:t2,riseAz:a?a.az:null,setAz:b?b.az:null,max:best,cls,visibleFrom:vis0,visibleTo:vis1,seconds:Math.round((t2-t1)/1e3)};
}
/* Fraction of one orbit spent in Earth's shadow (a self-check: the ISS is in shadow for roughly a third of each orbit). */
function eclipseFraction(rec,date,samples=360){
  const per=2*Math.PI/rec.no*60e3;let n=0,k=0;
  for(let i=0;i<samples;i++){const st=state(rec,new Date(date.getTime()+per*i/samples));if(st){k++;if(st.sun.state==="eclipse")n++}}
  return k?n/k:null;
}
const api={issOmm,ageDays,sunUnit,shadow,state,track,look,sunElev,passes,eclipseFraction,compass,recOf,RE,MAX_AGE_DAYS};
root.ORB=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
