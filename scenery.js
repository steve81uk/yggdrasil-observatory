/* Small landscape studies, drawn at display resolution. Keep the seed stable
   so a resize sharpens the same stars, ridges and trees. */
SK.landscape=function(canvas,scene){
  const ctx=canvas.getContext("2d");
  SK.fit(canvas,(w,h,ratio)=>{
    let seed=12179;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const sky=scene==="stars", width=sky?1440:480, height=sky?1440*h/w:300;
    ctx.setTransform(ratio*w/width,0,0,ratio*h/height,0,0);
    const gradient=(y,end,...colors)=>{
      const g=ctx.createLinearGradient(0,y,0,end);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
    };
    function spot(x,y,r,color){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00");
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    function dot(x,y,r,c){
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
    }
    function line(x,y,a,b,size,c){
      ctx.strokeStyle=c;ctx.lineWidth=size;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
    }
    const skies={
      aurora:["#051330","#154c64","#66c7ad"],
      voyage:["#120f2a","#4c296b","#e79aae"],
      tree:["#071d25","#15655b","#ffd472"],
      sky:["#05123b","#394d98","#cd85b8"],
      ragnarok:["#1d1025","#762631","#ff8041"]
    };
    if(!sky){ctx.fillStyle=gradient(0,205,...skies[scene]);ctx.fillRect(0,0,width,height)}
    else{
      ctx.save();ctx.globalCompositeOperation="lighter";
      for(let i=0;i<5200;i++){
        const x=random()*width,y=height*(.92-.78*x/width)+Math.sin(x*.016)*28+(random()+random()-1)*170;
        spot(x,y,4+random()*32,x<900?"#356bce08":"#318dc410");
      }
      ctx.restore();
    }
    for(let i=0;i<(sky?2600:560);i++){
      const x=random()*width,y=random()*height,r=.15+random()**5*(sky?1:1.7);
      ctx.globalAlpha=(.15+random()*.75)*(sky&&x<625?.48:1);
      if(r>1.02){spot(x,y,r*6,"#7fbfff8a");line(x,y-r*3,x,y+r*3,.5,"#cdf6ff");line(x-r*3,y,x+r*3,y,.5,"#cdf6ff")}
      dot(x,y,r,random()>.75?"#ffdfb8":"#d7eeff");
    }
    ctx.globalAlpha=1;
    if(sky)return;

    function ridge(base,amp,color,pines=false){
      ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,300);
      const phase=random()*23;
      for(let x=0;x<=480;x+=2){
        const y=base+amp*(Math.sin(x*.022+phase)+.31*Math.sin(x*.054)+.16*Math.sin(x*.148)+.13*random());
        ctx.lineTo(x,y);
        if(pines&&random()<.65){
          const h=10+random()**3*56;
          ctx.lineTo(x-h*.12,y);ctx.lineTo(x,y-h);ctx.lineTo(x+h*.12,y);
        }
      }
      ctx.lineTo(480,300);ctx.fill();
    }
    if(scene==="aurora"){
      ctx.globalCompositeOperation="lighter";
      for(let i=0;i<3;i++){
        for(let x=-40;x<520;x++){
          const y=85+31*Math.sin(x*.016+i)+14*Math.cos(x*.037)+i*22;
          ctx.fillStyle=gradient(y-140,y+12,"#0fe5ab00","#13da9222","#25edaa66","#38ffce00");
          ctx.globalAlpha=(.36+.64*random())*(1-i*.19);
          ctx.fillRect(x,y-140,1.7,152);
        }
      }
      ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
      ridge(180,30,"#30516b");ridge(193,25,"#172945");ridge(248,30,"#041123",true);
    }
    if(scene==="voyage"){
      spot(175,55,176,"#ffb7719a");
      ctx.translate(260,112);ctx.rotate(-.29);
      function rings(a,b){
        for(let i=106;i<221;i+=.95){
          if(i>160&&i<167)continue;
          ctx.globalAlpha=random()*.62;ctx.beginPath();ctx.ellipse(0,0,i,i*.163,0,a,b);
          ctx.strokeStyle=i<155?"#fed7a9":"#eba4a7";ctx.lineWidth=1.25;ctx.stroke();
        }
        ctx.globalAlpha=1;
      }
      rings(Math.PI,2*Math.PI);
      ctx.save();dot(0,0,94,"#ffce9e");ctx.clip();
      for(let i=-94;i<94;i+=2)line(-100,i,100,i,2+random()*4,random()>.5?"#c252483d":"#fff0c330");
      const g=ctx.createRadialGradient(-65,-58,0,-57,-54,158);
      g.addColorStop(0,"#ffecbd44");g.addColorStop(.53,"#bd46447f");g.addColorStop(.78,"#481a48f0");g.addColorStop(1,"#190f30");
      dot(0,0,96,g);ctx.restore();rings(0,Math.PI);
      dot(-172,-68,12,"#ffceae");spot(-172,-68,48,"#ffb277a0");
    }
    if(scene==="tree"){
      spot(239,142,192,"#f1ff8bbf");
      ridge(182,27,"#49786b");ridge(199,19,"#123741");
      spot(236,148,83,"#ffdc6ee3");
      ctx.lineCap="round";
      function branch(x,y,a,len,level){
        const xx=x+Math.sin(a)*len, yy=y-Math.cos(a)*len;
        if(level<3){
          dot(xx,yy,random()*7+1,random()>.72?"#fce78996":"#31a77695");
          if(random()>.94)spot(xx,yy,8,"#ffff90ee");
        }
        line(x,y,xx,yy,level*level*.31+.5,level<4?"#124d42":"#092a2c");
        if(!level)return;
        for(const sign of [-1,1])branch(xx,yy,a*(level<6?.87:1)+sign*(.19+random()*.67),len*(.68+random()*.17),level-1);
      }
      for(let i=-1;i<=1;i++)branch(244,204,i*.3,47,8);
      for(let i=0;i<90;i++)dot(random()*480,random()*196,random()*1.9,"#f8ffab");
      ridge(217,15,"#061c24");
    }
    if(scene==="sky"){
      const pts=[[102,71],[157,82],[206,65],[253,96],[343,77],[354,27],[267,42],[253,96]];
      pts.forEach(([x,y],i)=>{
        if(i)line(...pts[i-1],x,y,1.6,"#b5ecffb8");
        spot(x,y,19,"#adf3ff");dot(x,y,3.3,"white");
      });
      ridge(163,24,"#4a4274");ridge(197,28,"#262154");ridge(243,33,"#080d2d",true);
      dot(339,169,31,"#081436");ctx.fillStyle="#081436";ctx.fillRect(305,168,68,60);
      line(339,166,300,130,10,"#081436");
      line(299,137,308,125,4,"#081436");
    }
    if(scene==="ragnarok"){
      spot(266,112,145,"#fa6225");spot(268,94,64,"#fff4b5");
      for(let i=0;i<280;i++)spot(270+random()*160,108-random()*155,12+random()*34,"#2510204a");
      ridge(181,29,"#551b2e");
      ctx.fillStyle="#210f21";ctx.beginPath();
      for(let x=0;x<480;x++)ctx.lineTo(x,102+Math.max(0,Math.abs(264-x)-26)*.56+random()*6);
      ctx.lineTo(480,300);ctx.lineTo(0,300);ctx.fill();
      for(let i=0;i<13;i++){
        let x=240+random()*48;
        for(let y=104;y<252;y+=3){
          const next=x+(x>262?1:-1)*2+random()*8-4;
          line(x,y,next,y+3,1+random()*2,"#ff5c20db");x=next;
        }
      }
      for(let i=0;i<510;i++){
        const x=random()*480,y=random()*197;
        dot(x,y,random()*1.9,"#ff9332");
        if(i<80)line(264,102,235+random()*68,58+random()*36,1,"#ffd97870");
      }
      ridge(242,18,"#110d20");
    }
  });
};
