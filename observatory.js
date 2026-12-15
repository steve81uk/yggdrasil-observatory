(() => {
  SK.nav("index.html","#73f6df");
  const $=id=>document.getElementById(id);
  const icons={
    globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    mountain:'<path d="m2 19 8-15 8 15zm12-8 2-4 6 12h-4M7 10l3 2 2-2"/>',
    wind:'<path d="M2 8h10a3 3 0 1 0-3-3M1 12h18a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3"/>',
    kp:'<path d="M2 12h4l3-9 5 18 3-9h5"/>',
    quake:'<path d="M2 10v4m4-7v10m4-14v18m4-12v6m4-10v14m4-10v6"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    iss:'<g transform="rotate(-38 12 12)"><path d="M9 7h6v10H9zm-8 1h5v8H1zm17 0h5v8h-5zM6 12h3m6 0h3M12 3v4m0 10v4"/></g>',
    open:'<path d="M6 18 18 6M7 6h11v11"/>'
  };
  const icon=k=>'<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
  for(const [key,id] of Object.entries({globe:"launchEarth",mountain:"launchWorld",sun:"sun",iss:"iss"})){
    $(id).insertAdjacentHTML("afterbegin",icon(key));
  }
  for(const k of ["wind","kp","quake"])$(k).previousElementSibling.insertAdjacentHTML("afterbegin",icon(k));
  const destinations=[
    ["aurora","Aurora","Northern lights"],
    ["voyage","Voyage","Distant worlds"],
    ["tree","The World Tree","Science challenges"],
    ["sky","Night sky","Stars & constellations"],
    ["ragnarok","Ragnarök","Extreme events"]
  ];
  for(const [key,title,sub] of destinations){
    const a=document.createElement("a");
    a.href=key+".html";
    a.innerHTML=icon("open")+"<canvas aria-hidden='true'></canvas><strong>"+title+"</strong><span>"+sub+"</span>";
    $("cards").append(a);
    SK.landscape(a.querySelector("canvas"),key);
  }
  SK.landscape($("stars"),"stars");
  $("all").onclick=SK.warp;

  // Observations always retain their collection time, even during time travel.
  let rec=null;
  function readings(){
    const {space,quakes,made}=SK.data;
    const wind=space?.wind?.at(-1)?.[1],kp=space?.kp?.filter(k=>k[2]!=="p").at(-1)?.[1];
    const mags=(quakes||[]).filter(q=>q[4]>(made-604800)*1000).map(q=>q[0]);
    $("wind").innerHTML=wind?Math.round(wind)+" <small>km/s</small>":"—";
    $("kp").textContent=Number.isFinite(kp)?"Kp "+kp.toFixed(1):"—";
    $("quake").innerHTML=mags.length?"M "+Math.max(...mags).toFixed(1)+" <small>7 days</small>":"—";
    $("fresh").textContent=made?"Data collected "+SK.ago(made):"Data unavailable";
    $("fresh").style.setProperty("--dot",made && Date.now()/1000-made<7200?"#70f6ce":"#ffc67d");
    const omm=ORB.issOmm(SK.data);
    rec=ORB.ageDays(omm)<=ORB.MAX_AGE_DAYS?ORB.recOf(omm):null;
  }
  readings();SK.watchFeeds(readings);
  function clock(){
    const now=new Date();
    $("clock").textContent=now.toISOString().slice(11,19)+" UTC";
    if(!now.getSeconds())readings();
  }
  clock();setInterval(clock,1000);

  // One orthographic projection is shared by the shader and the station track.
  // east, north and centre are an orthonormal Earth-fixed camera basis.
  const {sin,cos,PI}=Math, R=PI/180;
  const vector=(lat,lon)=>new THREE.Vector3(cos(lat*R)*cos(lon*R),cos(lat*R)*sin(lon*R),sin(lat*R));
  let earth=$("earth");
  const track=$("track"), ink=track.getContext("2d");
  const centre=new THREE.Vector3(),east=new THREE.Vector3(),north=new THREE.Vector3();
  const sun=new THREE.Vector3(),basis=new THREE.Matrix3();
  let lat,lon,roll,tracking=false,drawGlobe=()=>{},drag=null;
  function reset(){
    const s=SK.sun(new Date());
    lat=12;lon=s.lon+77;roll=(17-s.lat*.43)*R;
    $("hour").value=0;
  }
  reset();
  function setup(){
    const renderer=new THREE.WebGLRenderer({canvas:earth,alpha:true,antialias:false});
    const loader=new THREE.TextureLoader();
    const day=SK.earthTexture(loader,"day",renderer), night=SK.earthTexture(loader,"night",renderer);
    const clouds=location.protocol==="file:"?null:loader.load("data/clouds.jpg");
    const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,2);
    camera.position.z=1;
    const shader=new THREE.ShaderMaterial({
      transparent:true,
      uniforms:{basis:{value:basis},sun:{value:sun},day:{value:day},night:{value:night},clouds:{value:clouds},cloudAmount:{value:0}},
      vertexShader:`varying vec2 point;
        void main(){point=position.xy/.68;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`varying vec2 point;
        uniform mat3 basis;
        uniform vec3 sun;
        uniform sampler2D day,night,clouds;
        uniform float cloudAmount;
        void main(){
          float r=length(point);
          vec3 eye=vec3(point,sqrt(max(0.,1.-r*r)));
          vec3 n=normalize(basis*eye);
          float d=dot(n,sun);
          float daylight=smoothstep(-.16,.23,d);
          float edge=1.-eye.z;
          float facing=smoothstep(-.7,.78,d);
          vec3 halo=mix(vec3(.02,.24,.66),vec3(.3,.79,1.),facing);
          if(r>1.){
            float h=r-1.;
            float a=exp(-h*115.)*.85+exp(-h*23.)*.34+exp(-h*9.)*.13;
            gl_FragColor=vec4(halo,a*(.21+.79*facing));return;
          }
          vec2 uv=vec2(.5+atan(n.y,n.x)/6.2831853,.5+asin(n.z)/3.14159265);
          vec3 land=texture2D(day,uv).rgb;
          vec3 dark=texture2D(night,uv).rgb;
          float cloud=texture2D(clouds,uv).r*cloudAmount;
          float water=smoothstep(.01,.12,land.b-land.r);
          float glint=pow(max(0.,dot(reflect(-sun,n),basis[2])),32.);
          vec3 lit=land*vec3(1.,1.09,1.21)+water*vec3(.0,.08,.14);
          lit=mix(lit,vec3(1.),cloud*.85)*(.48+.76*max(d,0.));
          lit+=water*glint*vec3(.56,.7,.74);
          vec3 cities=dark*vec3(1.48,1.28,1.1)+vec3(.004,.023,.067)+land*.09+cloud*.07;
          vec3 col=mix(cities,lit,daylight);
          col+=vec3(.55,.21,.07)*exp(-d*d*60.)*.24;
          col+=halo*(pow(edge,2.5)*.56+pow(edge,11.)*.66)*(.26+.85*facing);
          gl_FragColor=vec4(col,1.);
        }`
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),shader));
    drawGlobe=()=>{
      const side=Math.round(earth.clientWidth*SK.pixelRatio());
      if(side!==earth.width)renderer.setSize(side,side,false);
      shader.uniforms.cloudAmount.value=clouds?.image?1:0;
      renderer.render(scene,camera);
      if(day.image&&night.image)window.hubReady=true;
    };
    // No idle render loop. Refresh when a texture arrives or the camera moves.
    for(const map of [day,night,clouds])if(map){
      const original=map.onUpdate;
      map.onUpdate=()=>{original?.();paintSoon()};
    }
    loader.manager.onLoad=paintSoon;
    addEventListener("earthtexture",paintSoon);
  }
  // An embedded browser or an older laptop may have no usable GPU context.
  // Use the same orthographic camera for software rendering and the ISS line.
  function softwareGlobe(){
    const replacement=earth.cloneNode(false);
    earth.replaceWith(replacement);
    earth=replacement;
    $("orb").classList.add("atlas");
    $("orb").style.setProperty("--map","url("+SKOLL_TEX.day+")");
    const ctx=earth.getContext("2d");
    async function texture(src){
      const image=new Image();
      image.src=src;
      await image.decode();
      const canvas=document.createElement("canvas");
      canvas.width=2048;canvas.height=1024;
      const c=canvas.getContext("2d");
      c.drawImage(image,0,0,2048,1024);
      return c.getImageData(0,0,2048,1024).data;
    }
    Promise.all([texture(SKOLL_TEX.day),texture(SKOLL_TEX.night)]).then(([day,night])=>{
      let buffer;
      drawGlobe=()=>{
        // Fewer pixels while dragging. Restore the detailed map on release.
        const side=Math.max(1,Math.min(drag?480:1440,Math.round(earth.clientWidth*SK.pixelRatio())));
        if(side!==buffer?.width){
          earth.width=earth.height=side;
          buffer=ctx.createImageData(side,side);
        }
        const out=buffer.data, r=side*.34, mid=side/2;
        for(let row=Math.floor(mid-r);row<mid+r;row++){
          const y=(mid-row-.5)/r, span=Math.sqrt(Math.max(0,1-y*y));
          for(let col=Math.ceil(mid-span*r-.5);col<mid+span*r-.5;col++){
            const x=(col+.5-mid)/r, z=Math.sqrt(Math.max(0,1-x*x-y*y));
            const a=east.x*x+north.x*y+centre.x*z;
            const b=east.y*x+north.y*y+centre.y*z;
            const c=east.z*x+north.z*y+centre.z*z;
            const u=Math.floor((Math.atan2(b,a)/PI+1)*1024)%2048;
            const v=Math.min(1023,Math.floor((.5-Math.asin(Math.max(-1,Math.min(1,c)))/PI)*1024));
            const pixel=4*(v*2048+u), i=4*(row*side+col);
            const dot=a*sun.x+b*sun.y+c*sun.z;
            const t=Math.min(1,Math.max(0,(dot+.16)/.39)), light=t*t*(3-2*t);
            const lit=light*(.52+.72*Math.max(0,dot)), dusk=(1-light)*1.35;
            const edge=(1-z)**3*(.45+light*.55);
            out[i]=lit*day[pixel]+dusk*night[pixel]+75*edge;
            out[i+1]=lit*day[pixel+1]*1.09+dusk*night[pixel+1]+160*edge+4;
            out[i+2]=lit*day[pixel+2]*1.18+dusk*night[pixel+2]+245*edge+12;
            out[i+3]=255;
          }
        }
        ctx.putImageData(buffer,0,0);
        window.hubReady=true;
      };
      paintSoon();
    }).catch(()=>{window.hubReady=true;SK.toast("Earth textures unavailable. Showing the base map.")});
  }
  try{setup()}catch{softwareGlobe()}
  let frame=0;
  function paintSoon(){if(!frame)frame=requestAnimationFrame(paint)}
  function paint(){
    frame=0;
    if(document.hidden||window.SKPORTAL)return;
    const hours=+$("hour").value, date=new Date(Date.now()+hours*3600000);
    const station=tracking && rec?ORB.state(rec,date):null;
    if(station){lat=station.lat;lon=station.lon;roll=0}
    const s=SK.sun(date);
    sun.copy(vector(s.lat,s.lon));
    centre.copy(vector(lat,lon));
    const horizontal=vector(0,lon+90),vertical=vector(90+lat,lon);
    east.copy(horizontal).multiplyScalar(cos(roll)).addScaledVector(vertical,sin(roll));
    north.copy(vertical).multiplyScalar(cos(roll)).addScaledVector(horizontal,-sin(roll));
    basis.set(east.x,north.x,centre.x,east.y,north.y,centre.y,east.z,north.z,centre.z);
    drawGlobe();
    const radius=track.width*.34;
    ink.setTransform(radius,0,0,radius,track.width/2,track.height/2);
    ink.clearRect(-2,-2,4,4);
    if(station){
      ink.strokeStyle="#8fffe4";ink.lineWidth=.006;ink.setLineDash([.022,.015]);ink.beginPath();
      let drawing=false;
      for(const [a,b] of ORB.track(rec,new Date(+date-16*60000),32,20)){
        const n=vector(a,b);
        if(centre.dot(n)<0){drawing=false;continue}
        const x=east.dot(n),y=-north.dot(n);
        if(drawing)ink.lineTo(x,y);else ink.moveTo(x,y);
        drawing=true;
      }
      ink.stroke();ink.setLineDash([]);
      ink.beginPath();ink.arc(0,0,.027,0,2*PI);ink.fillStyle="white";ink.fill();
      ink.beginPath();ink.arc(0,0,.055,0,2*PI);ink.stroke();
    }
    $("sunTime").textContent=date.toISOString().slice(5,16).replace("T"," ")+" UTC";
    $("offset").value=hours?(hours>0?"+":"")+hours+" h":"Now";
    const location=SK.loc(), angle=ORB.sunElev(location.lat,location.lon,date);
    $("lesson").textContent=station?
      "ISS ground track · "+Math.round(station.alt)+" km up · "+station.speed.toFixed(2)+" km/s. The station is "+(station.sun.state==="sunlit"?"in sunlight.":"near or in Earth’s shadow.")+" Orbit estimated from CelesTrak elements.":
      "Sun height at "+location.name+" is "+angle.toFixed(1)+"°. Move time until it crosses 0° to find the geometric horizon. Cloud patterns and city lights are illustrative.";
  }
  function panel(show,follow=false){
    if(follow&&!rec){SK.toast("Recent ISS elements unavailable. Open Orbit to check satellite data.");return}
    tracking=follow;
    $("iss").setAttribute("aria-pressed",follow);
    $("sun").setAttribute("aria-expanded",show&&!follow);
    $("timePanel").hidden=!show;
    if(!show)reset();
    paintSoon();
  }
  $("sun").onclick=()=>panel($("timePanel").hidden||tracking);
  $("iss").onclick=()=>panel(!tracking,!tracking);
  $("reset").onclick=()=>panel(false);
  $("hour").oninput=paintSoon;
  function turn(dx,dy){
    if(tracking)panel(true);
    lon+=dx*cos(roll)+dy*sin(roll);
    lat=Math.min(89,Math.max(-89,lat+dx*sin(roll)-dy*cos(roll)));
    paintSoon();
  }
  earth.onpointerdown=e=>{earth.setPointerCapture(e.pointerId);drag=e};
  earth.onlostpointercapture=()=>{drag=null;paintSoon()};
  earth.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.pointerId)return;
    const k=160/earth.clientWidth;
    turn((drag.clientX-e.clientX)*k,(drag.clientY-e.clientY)*k);
    drag=e;
  };
  earth.onkeydown=e=>{
    const move={ArrowUp:[0,-6],ArrowDown:[0,6],ArrowLeft:[-6,0],ArrowRight:[6,0]}[e.key];
    if(move){e.preventDefault();turn(...move)}
  };
  SK.fit(track,paintSoon);
  SK.onLoc(paintSoon);
  for(const event of ["resize","portalclose","pageshow"])addEventListener(event,paintSoon);
  document.addEventListener("visibilitychange",paintSoon);
  setInterval(()=>{if(tracking||!$("timePanel").hidden)paintSoon()},2000);
  setInterval(paintSoon,60000);
  paintSoon();
})();
