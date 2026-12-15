/* A short prediction, a field visit and a debrief. Only completion marks are saved. */
(() => {
  const wind=SK.data.space?.wind?.at(-1)?.[1];
  const speed=wind>0?Math.round(wind):400;
  const minutes=Math.round(1500000/speed/60);
  const trips=[
    {name:"Chasing the aurora",stops:[
      ["links.html","Sun to Earth",
       "A spacecraft near L1 samples solar wind at "+speed+" km/s "+(wind>0?"in the latest snapshot.":"in this example.")+" How long would it take to cover another 1.5 million km at that speed?",
       ["Eight minutes","About "+minutes+" minutes","One day"],1,
       "Divide distance by speed, then divide by 60 for minutes. Eight minutes is roughly the light travel time from the Sun. A real solar wind front can arrive earlier or later than this estimate.",
       "Find the solar wind reading and the direction of the magnetic field in Links."],
      ["tree.html?tab=shield","Earth’s magnetic shield",
       "The solar wind speeds up while its density stays the same. Which way does the sunward edge of Earth’s magnetic field move?",
       ["Closer to Earth","Further out"],0,
       "The pressure of the flow grows with speed squared. More pressure pushes the boundary inward until the stronger field nearer Earth can balance it.",
       "Try a storm in Magnetic Shield. Watch the boundary move relative to the satellites."],
      ["tree.html?tab=compass","The dark side",
       "Two sites are under the same auroral oval with clear skies. Where are faint lights easier to spot?",
       ["Local noon","After dark"],1,
       "Sunlit air scatters far more light than a faint aurora emits. Even a promising forecast needs darkness, clear skies and a good view.",
       "Place three markers on the Aurora Compass. Compare darkness with the forecast oval."]]},
    {name:"A day in orbit",stops:[
      ["satview.html","Ride the station",
       "The ISS travels at about 7.7 km/s. How far does it move in one minute?",
       ["About 8 km","About 46 km","About 460 km"],2,
       "Multiply 7.7 by 60 seconds. The station is falling around Earth fast enough for the surface to curve away beneath it.",
       "Search for ISS, choose Look ahead and compare your estimate with the speed readout."],
      ["tree.html?tab=relay","Power in the dark",
       "When the station crosses Earth’s shadow, how do its instruments keep running?",
       ["Stored battery energy","Reflected moonlight"],0,
       "Solar arrays charge batteries on the sunlit arc. In shadow, electricity comes from stored energy. The relay simplifies the real power system.",
       "Play Day-Night Relay. Change the load and watch the slope of the battery trace."],
      ["orbit.html","Catching a pass",
       "When can you see a sunlit station against a dark sky from the ground?",
       ["Only at local noon","Often near dusk or dawn"],1,
       "Your horizon can hide the Sun while the station, hundreds of kilometres higher, still catches sunlight. It must also pass above your horizon.",
       "Look for the next pass at your location. Check whether the station will be lit."]]},
    {name:"When the ground moves",stops:[
      ["quake.html","A logarithmic scale",
       "How much more energy does a magnitude 6 quake release than a magnitude 5, approximately?",
       ["Twice as much","32 times as much","A thousand times as much"],1,
       "A one-unit increase multiplies estimated energy by about 10 to the power 1.5. A two-unit increase gives roughly a thousand times the energy.",
       "Compare two recent events in Pulse. Read their magnitudes and depths."],
      ["tree.html?tab=bridge","A bridge that bends",
       "What can happen if repeated shaking matches a bridge’s natural frequency?",
       ["Larger oscillations","The motion always stops"],0,
       "Forcing at a natural frequency can add energy each cycle. Damping dissipates some of that energy, reducing the peak response.",
       "Change the stiffness in Quake Bridge. Look for the peak in the damage curve."],
      ["tree.html?tab=tsunami","Across an ocean",
       "For the same ocean depth, how does doubling the distance change the travel time of a long wave?",
       ["It halves","It stays the same","It doubles"],2,
       "The shallow-water approximation gives speed as the square root of gravity times depth. At fixed depth, twice the distance takes twice as long. Real seafloors vary. Always follow official alerts.",
       "In Tsunami Chain compare arrival times for two towns. This is a teaching model only."]]}
  ];
  const modal=document.createElement("dialog");
  modal.id="trip";modal.setAttribute("aria-labelledby","tripTitle");
  document.body.append(modal);
  const key="ygg-trips-v1";
  const done=new Set();
  try{for(const mark of JSON.parse(localStorage.getItem(key)||"[]"))done.add(mark)}catch{}
  let trip,step;
  const close='<button type="button" class="dismiss" aria-label="Close guided trips">×</button>';
  function list(){
    modal.innerHTML=close+'<div class="eyebrow">Guided trips</div><h2 id="tripTitle">Choose a question</h2><p>Make a prediction, visit the instruments and check your reasoning. Each trip has three stops.</p>';
    trips.forEach(({name,stops},i)=>{
      const b=document.createElement("button");
      b.className="route";
      b.textContent=name+" · "+stops.filter((_,k)=>done.has(i+"-"+k)).length+"/3";
      b.onclick=()=>{trip=i;step=0;show()};
      modal.append(b);
    });
    modal.querySelector(".dismiss").onclick=()=>modal.close();
    if(!modal.open)modal.showModal();
  }
  function show(){
    const {name,stops}=trips[trip];
    const [href,title,prompt,options,correct,why,activity]=stops[step];
    modal.innerHTML=close+'<div class="eyebrow">'+name+' · '+(step+1)+'/3</div><h2 id="tripTitle">'+title+'</h2><p>'+prompt+'</p><div id="choices"></div><p id="reply" aria-live="polite"></p><hr><p>'+activity+'</p><div class="actions"><button id="visit">Visit this stop ↗</button><button id="next" disabled>'+(step===2?"Finish trip":"Next stop")+'</button><button id="trips">All trips</button></div>';
    modal.querySelector(".dismiss").onclick=()=>modal.close();
    options.forEach((text,i)=>{
      const b=document.createElement("button");
      b.textContent=text;
      b.onclick=()=>{
        modal.querySelectorAll("#choices button").forEach((el,k)=>{
          el.disabled=true;el.classList.toggle("answer",k===correct);
        });
        modal.querySelector("#reply").textContent=(i===correct?"Exactly. ":"The answer is “"+options[correct]+"”. ")+why;
        modal.querySelector("#next").disabled=false;
        done.add(trip+"-"+step);
        try{localStorage.setItem(key,JSON.stringify([...done]))}catch{}
      };
      modal.querySelector("#choices").append(b);
    });
    modal.querySelector("#visit").onclick=()=>{
      modal.close();
      SK.portal(href,title);
      const back=document.getElementById("skback");
      if(back)back.textContent="← Trip";
      window.addEventListener("portalclose",()=>{
        if(back)back.textContent="← Back";
        if(!modal.open)modal.showModal();
      },{once:true});
    };
    modal.querySelector("#next").onclick=()=>{if(++step<stops.length)show();else list()};
    modal.querySelector("#trips").onclick=list;
    modal.scrollTop=0;
    modal.querySelector("#choices button").focus({preventScroll:true});
  }
  document.getElementById("field").onclick=list;
})();
