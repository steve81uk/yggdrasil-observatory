/* Yggdrasil science library. Every formula names its source. Loaded after core.js.
   SCI.impact      Collins, Melosh and Marcus (2005) impact effects
   SCI.auroraOdds  chained probability: geomagnetic activity x clear sky x darkness
   SCI.travel      special relativity, cruise and constant 1 g
   SCI.sunFuture   faint young Sun / brightening Sun, Gough (1981)
   SCI.drake       Drake equation
   SCI.issPasses   SGP4 via satellite.js
*/
(function(){
const R=Math.PI/180,SCI=window.SCI={};
SCI.erf=x=>{const s=Math.sign(x);x=Math.abs(x);const t=1/(1+.3275911*x),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return s*y};
SCI.Phi=z=>.5*(1+SCI.erf(z/Math.SQRT2));
/* ---- impacts ---- */
SCI.impact=(L,rho,vk,thd,water)=>{const v=vk*1e3,th=thd*R,H=8000,Cd=2,r0=1,g=9.81;const m=rho*Math.PI/6*L**3,E0=.5*m*v*v;
  const Yi=Math.pow(10,2.107+.0624*Math.sqrt(rho)),If=4.07*Cd*H*Yi/(rho*L*v*v*Math.sin(th));let zb=0,vi=v,air=false;
  if(If<1){const zs=-H*(Math.log(Yi/(r0*v*v))+1.308-.314*If-1.303*Math.sqrt(1-If));const rz=r0*Math.exp(-zs/H);const l=L*Math.sin(th)*Math.sqrt(rho/(Cd*rz));zb=zs-2*H*Math.log(1+l/(2*H)*Math.sqrt(48));if(zb>0)air=true;else{zb=0;vi=v*Math.exp(-3*rz*Cd*H/(4*rho*L*Math.sin(th))*.5)}}
  const E=air?E0:.5*m*vi*vi,Mt=E/4.184e15,kt=Mt*1e3,rt=water?1000:2500;let Dtc=0,Dfr=0;
  if(!air){Dtc=1.161*Math.pow(rho/rt,1/3)*Math.pow(L,.78)*Math.pow(vi,.44)*Math.pow(g,-.22)*Math.pow(Math.sin(th),1/3);Dfr=Dtc*1.25<3200?Dtc*1.25:1.17*Math.pow(Dtc,1.13)/Math.pow(3200,.13)}
  const over=r=>{const rs=Math.sqrt(r*r+zb*zb),r1=rs/Math.cbrt(kt);return(zb>0?2:1)*75000*290/(4*r1)*(1+3*Math.pow(290/r1,1.3))};
  const solveP=p=>{let a=1,b=2e7;if(over(a)<p)return 0;for(let i=0;i<80;i++){const c=Math.sqrt(a*b);over(c)>p?a=c:b=c}return a};
  const Rf=.002*Math.cbrt(E),hz=Math.sqrt(2*6371e3*Math.max(Rf,zb||Rf));const therm=p=>Math.min(hz,Math.sqrt(3e-3*E/(2*Math.PI*p*Math.pow(Mt,1/6))));
  return{m,E,Mt,air,zb,Dfr,Rf,M:.67*Math.log10(E)-5.87,TRE:109*Math.pow(Mt,.78),over,p20:solveP(138e3),p5:solveP(34.5e3),p1:solveP(6.9e3),burn:Mt>1e-4?therm(.42e6):0}};
/* ---- aurora odds ---- */
SCI.GMP=[80.8,-72.6];
SCI.gmLat=(la,lo)=>{const p=SCI.GMP[0]*R,l=SCI.GMP[1]*R;return Math.asin(Math.sin(la*R)*Math.sin(p)+Math.cos(la*R)*Math.cos(p)*Math.cos(lo*R-l))/R};
/* Kp needed to see aurora on the horizon, a fit to the usual rule of thumb (Shetland ~Kp 3, southern England ~Kp 6 to 7) */
SCI.kpNeeded=gm=>Math.max(0,Math.min(9,(66.5-Math.abs(gm))/1.9));
SCI.auroraOdds=(D,loc)=>{const gm=SCI.gmLat(loc.lat,loc.lon),need=SCI.kpNeeded(gm),now=Date.now(),kp=(D.space&&D.space.kp)||[];
  // tonight = next 18 h; take the highest forecast Kp in the dark hours
  const sky=(D.sky&&D.sky.hourly)||{},times=(sky.time||[]).map(t=>Date.parse(t+"Z")),cc=sky.cloud_cover||[];
  let best={p:0},hours=[];for(let h=0;h<18;h++){const t=now+h*36e5,d=new Date(t);const el=SK.elev(loc.lat,loc.lon,d);if(el>-12)continue;
    const k=kp.filter(r=>Math.abs(Date.parse(r[0]+"Z")-t)<1.5*36e5).map(r=>r[1]);const kv=k.length?Math.max(...k):(kp.length?kp[kp.length-1][1]:2);
    const ci=times.findIndex(x=>Math.abs(x-t)<1800e3),cl=ci>=0&&cc[ci]!=null?cc[ci]:50;
    const pk=1-SCI.Phi((need-kv)/.78),pc=1-cl/100,p=pk*pc;hours.push({t,kv,cl,pk,pc,p});if(p>best.p)best={t,kv,cl,pk,pc,p}}
  const pNight=1-hours.reduce((a,h)=>a*(1-h.p*.35),1);
  return{gm,need,hours,best,pNight,sigma:.78}};
/* ---- travel ---- */
SCI.c=299792.458;SCI.LYKM=9.4607e12;SCI.YR=3.15576e7;
SCI.travel=(km,beta)=>{const ga=1/Math.sqrt(1-beta*beta),earth=km/(beta*SCI.c)/SCI.YR,ship=earth/ga;return{earth,ship,ga}};
SCI.oneG=km=>{const c=2.998e8,g=9.81,d=km*1e3;const tau=2*(c/g)*Math.acosh(1+g*d/(2*c*c)),t=2*(c/g)*Math.sinh(g*tau/(2*c));return{ship:tau/SCI.YR,earth:t/SCI.YR,vmax:Math.tanh(g*tau/2/c)}};
SCI.yrs=y=>{if(!isFinite(y))return"forever";if(y<1/365/24)return Math.round(y*365.25*24*60)+" minutes";if(y<1/365)return(y*365.25*24).toFixed(1)+" hours";if(y<1)return Math.round(y*365.25)+" days";if(y<100)return y.toFixed(1)+" years";if(y<1e6)return Math.round(y).toLocaleString()+" years";if(y<1e9)return(y/1e6).toFixed(1)+" million years";return(y/1e9).toFixed(1)+" billion years"};
/* ---- the future Sun: Gough (1981) L(t)=L0/(1+0.4(1-t/t0)), t0=4.57 Gyr ---- */
SCI.sunL=gyrFromNow=>{const t0=4.57,t=t0+gyrFromNow;return 1/(1+.4*(1-t/t0))};
SCI.earthT=L=>255*Math.pow(L,.25);
/* ---- Drake ---- */
SCI.drake=p=>p.R*p.fp*p.ne*p.fl*p.fi*p.fc*p.L;
/* ---- ISS passes ---- */
SCI.passes=(omm,loc,hours=36)=>{if(!window.satellite||!omm)return[];const rec=satellite.json2satrec(omm),obs={latitude:loc.lat*R,longitude:loc.lon*R,height:.05},out=[];let cur=null;
  for(let s=0;s<hours*3600;s+=30){const d=new Date(Date.now()+s*1e3),pv=satellite.propagate(rec,d);if(!pv||!pv.position)continue;const gm=satellite.gstime(d),ecf=satellite.eciToEcf(pv.position,gm),la=satellite.ecfToLookAngles(obs,ecf),el=la.elevation/R;
    if(el>10){if(!cur)cur={start:d,max:el,az:la.azimuth/R,dark:SK.elev(loc.lat,loc.lon,d)<-6};if(el>cur.max){cur.max=el}}else if(cur){cur.end=d;out.push(cur);cur=null}}
  return out};
/* ---- planets ---- */
SCI.PL={Mercury:{g:.378,yr:.2408,day:58.65*24},Venus:{g:.904,yr:.6152,day:-243*24},Earth:{g:1,yr:1,day:24},Moon:{g:.165,yr:1,day:29.53*24},Mars:{g:.378,yr:1.8808,day:24.62},Jupiter:{g:2.528,yr:11.862,day:9.93},Saturn:{g:1.065,yr:29.457,day:10.66},Uranus:{g:.886,yr:84.02,day:-17.24},Neptune:{g:1.14,yr:164.8,day:16.11},Pluto:{g:.063,yr:248,day:-153.3},Sun:{g:27.9}};
/* ---- Voyager 1: one light-day (~173.1 AU) from Earth around 15 Nov 2026, receding ~3.57 AU per year ---- */
SCI.voyager1=()=>173.1+3.57*(Date.now()-Date.UTC(2026,10,15))/(SCI.YR*1e3);
/* ---- nowcasting and forecasting: physics you can check ---- */
/* Solar wind travel time from the L1 monitors (DSCOVR/ACE, about 1.5 million km sunward) to Earth's bow shock (about 90,000 km out):
   ballistic, so accurate to roughly 10 to 15 minutes. */
SCI.l1Minutes=v=>{v=Math.max(200,Math.min(2500,+v||400));return Math.round((1.5e6-9e4)/v/60)};
/* Newell et al. (2007) coupling: dPhi/dt = v^(4/3) Bt^(2/3) sin^(8/3)(theta_c/2), theta_c = atan2(By, Bz) in GSM.
   Returned in the paper's units (roughly Wb/s up to a constant) and as a ratio to a quiet baseline (v 400 km/s, Bt 5 nT, theta 90 deg). */
SCI.newell=(v,by,bz)=>{const bt=Math.hypot(by,bz),th=Math.atan2(Math.abs(by),bz),raw=Math.pow(v,4/3)*Math.pow(bt,2/3)*Math.pow(Math.sin(th/2),8/3);const base=Math.pow(400,4/3)*Math.pow(5,2/3)*Math.pow(Math.sin(Math.PI/4),8/3);const r=raw/base;
  return{raw,ratio:r,clock:th/R,state:r>4?"strong driving: substorms likely":r>2?"active: aurora likely at high latitudes":r>1?"unsettled":"quiet"}};
/* Reasenberg and Jones (1989) aftershock rate with their generic California parameters:
   rate(t, M) = 10^(a + b (Mm - M)) (t + c)^-p per day, a = -1.67, b = 0.91, p = 1.08, c = 0.05 d.
   Probability of at least one aftershock >= M between t1 and t2 days = 1 - exp(-N). Real sequences vary a lot: treat as a guide. */
SCI.rjRate=(Mm,M,t,a=-1.67,b=.91,p=1.08,c=.05)=>Math.pow(10,a+b*(Mm-M))*Math.pow(t+c,-p);
SCI.rjCount=(Mm,M,t1,t2,a=-1.67,b=.91,p=1.08,c=.05)=>Math.pow(10,a+b*(Mm-M))*(Math.pow(t1+c,1-p)-Math.pow(t2+c,1-p))/(p-1);
SCI.rjProb=(Mm,M,t1,t2)=>1-Math.exp(-SCI.rjCount(Mm,M,t1,t2));
/* Thermosphere density from the IPS Radio and Space Services model (Australian Space Weather Services, "Satellite Orbital Decay Calculations"):
   T = 900 + 2.5 (F10.7 - 70) + 1.5 Ap; m = 27 - 0.012 (h - 200); H = T / m km; rho = 6e-10 exp(-(h - 175) / H) kg/m^3, for 180 to 500 km.
   Decay of a circular orbit: da/dt = -sqrt(mu a) (Cd A / m) rho. */
SCI.KP2AP=[0,2,3,4,5,6,7,9,12,15,18,22,27,32,39,48,56,67,80,94,111,132,154,179,207,236,300,400];
SCI.ap=kp=>SCI.KP2AP[Math.max(0,Math.min(27,Math.round(kp*3)))];
SCI.rho=(h,f107,ap)=>{const T=900+2.5*(f107-70)+1.5*ap,m=27-.012*(h-200),H=T/m;return 6e-10*Math.exp(-(h-175)/H)};
SCI.decay=(h,f107,kp,AoverM=.005,Cd=2.2)=>{const a=(6371+h)*1e3,rho=SCI.rho(h,f107,SCI.ap(kp)),dadt=Math.sqrt(3.986004418e14*a)*Cd*AoverM*rho;return{mPerDay:dadt*86400,rho}};

})();
