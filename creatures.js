/* Original vector creatures: the twelve Japanese eto animals, plus a lion and a unicorn. Drawn in code, no outside art. */
(function(){
const O='stroke="#1b2233" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const eye=(x,y,r=7)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#1b2233"/><circle cx="${x+2}" cy="${y-2}" r="${r/3}" fill="#fff"/>`;
const cheek=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="#ff9db4" opacity=".55"/>`;
const nose=(x,y,c="#1b2233")=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="4.5" fill="${c}"/>`;
const mouth=`<path d="M100 128 Q100 138 90 138 M100 128 Q100 138 110 138" fill="none" ${O.replace('stroke-width="3"','stroke-width="2.5"')}/>`;
const head=(c,rx=62,ry=56,cy=110)=>`<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" ${O}/>`;
const E=(c,x,y,rx,ry,rot=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${O} transform="rotate(${rot} ${x} ${y})"/>`;
const T=(pts,c)=>`<polygon points="${pts}" fill="${c}" ${O}/>`;
const C=[
{id:"rat",name:"Rat",jp:"Ne",kanji:"子",colour:"#b9b0c8",trait:"Quick and clever",
 fact:"Rats are very social and can be tickled. When they play they make squeaks too high for us to hear.",help:"Keep food waste covered. Then people and wild animals stay healthier.",
 svg:()=>E("#b9b0c8",54,62,24,26)+E("#ffb3c6",54,62,13,15)+E("#b9b0c8",146,62,24,26)+E("#ffb3c6",146,62,13,15)+head("#cfc7dc")+E("#fff",100,132,26,20)+eye(76,102)+eye(124,102)+nose(100,122,"#ff8fab")+cheek(66,124)+cheek(134,124)+`<path d="M74 126 L46 120 M74 132 L46 136 M126 126 L154 120 M126 132 L154 136" ${O} fill="none" stroke-width="2"/>`},
{id:"ox",name:"Ox",jp:"Ushi",kanji:"丑",colour:"#c9a27a",trait:"Steady and strong",
 fact:"Cattle have eyes on the sides of the head, so they see almost all the way round without turning.",help:"Eat more of what grows near you. Shorter trips from farm to plate mean less fuel.",
 svg:()=>`<path d="M44 78 Q26 58 40 40 Q52 58 66 70Z M156 78 Q174 58 160 40 Q148 58 134 70Z" fill="#fff6e0" ${O}/>`+E("#c9a27a",38,92,18,12,-20)+E("#c9a27a",162,92,18,12,20)+head("#d6b28a",60,58)+E("#f0c9b0",100,138,40,28)+eye(76,98)+eye(124,98)+`<ellipse cx="86" cy="140" rx="5" ry="7" fill="#1b2233"/><ellipse cx="114" cy="140" rx="5" ry="7" fill="#1b2233"/>`+`<circle cx="100" cy="66" r="0"/>`},
{id:"tiger",name:"Tiger",jp:"Tora",kanji:"寅",colour:"#ffa24a",trait:"Brave and bold",
 fact:"No two tigers have the same stripes. Only a few thousand tigers are left in the wild.",help:"Look for paper and wood with a forest label. Tiger homes are forests.",
 svg:()=>E("#ffa24a",52,64,22,22)+E("#fff",52,66,11,11)+E("#ffa24a",148,64,22,22)+E("#fff",148,66,11,11)+head("#ffa24a")+`<path d="M60 70 L78 84 M140 70 L122 84 M100 56 L100 74 M52 104 L72 104 M148 104 L128 104 M56 126 L74 120 M144 126 L126 120" ${O} fill="none" stroke-width="5"/>`+E("#fff6e6",100,134,30,22)+eye(76,102)+eye(124,102)+nose(100,122,"#e0527a")+mouth+`<path d="M70 134 L44 130 M70 140 L44 146 M130 134 L156 130 M130 140 L156 146" ${O} fill="none" stroke-width="2"/>`},
{id:"rabbit",name:"Rabbit",jp:"U",kanji:"卯",colour:"#f0e6f6",trait:"Gentle and quick",
 fact:"A rabbit's teeth never stop growing, and it can see nearly all the way round.",help:"Plant wildflowers or herbs in a pot. Bees and rabbits both like a green patch.",
 svg:()=>E("#f0e6f6",72,40,15,38,-6)+E("#ffb3c6",72,42,7,28,-6)+E("#f0e6f6",128,40,15,38,6)+E("#ffb3c6",128,42,7,28,6)+head("#f7f0fa",58,52,118)+eye(78,110)+eye(122,110)+nose(100,126,"#ff8fab")+`<path d="M100 130 L100 138 M100 138 Q92 146 86 140 M100 138 Q108 146 114 140" ${O} fill="none" stroke-width="2.5"/><rect x="94" y="140" width="12" height="12" rx="3" fill="#fff" ${O}/>`+cheek(64,128)+cheek(136,128)},
{id:"dragon",name:"Dragon",jp:"Tatsu",kanji:"辰",colour:"#36d9c5",trait:"Lucky and grand",
 fact:"The dragon is the only imaginary animal of the twelve. The real dragon is the Komodo dragon, a lizard up to about 3 metres long.",help:"Water is a dragon's home in old stories. Turn the tap off while you brush your teeth.",
 svg:()=>`<path d="M52 78 Q36 40 58 30 Q60 52 74 66Z M148 78 Q164 40 142 30 Q140 52 126 66Z" fill="#ffd35c" ${O}/>`+E("#2bb8a6",36,108,16,24,-10)+E("#2bb8a6",164,108,16,24,10)+head("#36d9c5")+`<path d="M70 62 L76 50 L84 62 L92 48 L100 62 L108 48 L116 62 L124 50 L130 62" fill="#a58bff" ${O}/>`+E("#9ff0e4",100,134,32,22)+eye(76,100,8)+eye(124,100,8)+`<circle cx="88" cy="130" r="4" fill="#1b2233"/><circle cx="112" cy="130" r="4" fill="#1b2233"/>`+`<path d="M82 146 Q100 156 118 146" fill="none" ${O} stroke-width="2.5"/>`+`<path d="M66 128 Q40 124 30 138 M134 128 Q160 124 170 138" fill="none" ${O} stroke-width="3"/>`},
{id:"snake",name:"Snake",jp:"Mi",kanji:"巳",colour:"#8fd06a",trait:"Wise and calm",
 fact:"A snake flicks its tongue to collect smells from the air and the ground.",help:"Leave a log or a pile of leaves in a quiet corner. Many small animals shelter there.",
 svg:()=>E("#8fd06a",100,112,54,60)+`<path d="M62 80 L78 70 L100 64 L122 70 L138 80" fill="none" stroke="#5aa43c" stroke-width="10" stroke-linecap="round"/>`+E("#b6e88f",100,142,30,24)+eye(78,100,8)+eye(122,100,8)+`<path d="M100 150 L100 172 M100 172 L90 182 M100 172 L110 182" stroke="#e0527a" stroke-width="4" fill="none" stroke-linecap="round"/>`+`<circle cx="92" cy="130" r="3" fill="#1b2233"/><circle cx="108" cy="130" r="3" fill="#1b2233"/>`+cheek(62,126)+cheek(138,126)},
{id:"horse",name:"Horse",jp:"Uma",kanji:"午",colour:"#c98a52",trait:"Free and fast",
 fact:"Horses can sleep standing up because of a locking joint arrangement in their legs.",help:"Walk or cycle short trips. Horses carried us for thousands of years without fuel.",
 svg:()=>T("62,76 70,24 92,70","#c98a52")+T("138,76 130,24 108,70","#c98a52")+`<path d="M92 40 Q70 60 66 110 L80 100 Q82 70 98 52Z" fill="#5a3a24" ${O}/>`+E("#c98a52",100,104,50,58)+E("#e4b184",100,148,32,30)+eye(76,96)+eye(124,96)+`<ellipse cx="88" cy="150" rx="5" ry="7" fill="#1b2233"/><ellipse cx="112" cy="150" rx="5" ry="7" fill="#1b2233"/>`+`<path d="M100 66 L100 86" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`},
{id:"sheep",name:"Sheep",jp:"Hitsuji",kanji:"未",colour:"#f5f0e6",trait:"Kind and creative",
 fact:"Sheep can remember dozens of faces for a long time.",help:"Mend or swap clothes. Wool lasts for years if you look after it.",
 svg:()=>[[56,70],[84,50],[116,50],[144,70],[46,100],[154,100],[60,128],[140,128]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="26" fill="#f5f0e6" ${O}/>`).join("")+E("#3a3548",44,112,16,10,-30)+E("#3a3548",156,112,16,10,30)+E("#3a3548",100,114,40,46)+eye(84,108,6)+eye(116,108,6)+`<ellipse cx="100" cy="128" rx="5" ry="4" fill="#ff8fab"/>`+`<path d="M100 132 Q94 142 88 138 M100 132 Q106 142 112 138" fill="none" stroke="#f5f0e6" stroke-width="2.5" stroke-linecap="round"/>`},
{id:"monkey",name:"Monkey",jp:"Saru",kanji:"申",colour:"#b98a5c",trait:"Playful and smart",
 fact:"Japanese macaques are the snow monkeys that soak in hot springs to keep warm.",help:"Pick up litter you see on a walk. Animals can get tangled in it.",
 svg:()=>E("#b98a5c",36,100,20,22)+E("#ffcfa8",36,100,11,13)+E("#b98a5c",164,100,20,22)+E("#ffcfa8",164,100,11,13)+head("#b98a5c")+E("#ffcfa8",100,116,46,40)+eye(82,104)+eye(118,104)+`<ellipse cx="94" cy="124" rx="3" ry="3" fill="#1b2233"/><ellipse cx="106" cy="124" rx="3" ry="3" fill="#1b2233"/>`+`<path d="M86 138 Q100 150 114 138" fill="none" ${O} stroke-width="2.5"/>`+cheek(70,126)+cheek(130,126)},
{id:"rooster",name:"Rooster",jp:"Tori",kanji:"酉",colour:"#ff6a5a",trait:"Hard-working and proud",
 fact:"A rooster crows at dawn partly because of an inner body clock, even in the dark.",help:"Choose eggs from hens that can roam, if you can. Ask where food comes from.",
 svg:()=>`<circle cx="78" cy="42" r="14" fill="#e0384a" ${O}/><circle cx="100" cy="34" r="16" fill="#e0384a" ${O}/><circle cx="124" cy="42" r="14" fill="#e0384a" ${O}/>`+head("#fff8f0",56,58,112)+`<path d="M92 124 L108 124 L100 144Z" fill="#ffb02e" ${O}/>`+eye(78,104)+eye(122,104)+`<path d="M96 146 Q100 166 104 146" fill="#e0384a" ${O} stroke-width="2.5"/>`+cheek(64,124)+cheek(136,124)},
{id:"dog",name:"Dog",jp:"Inu",kanji:"戌",colour:"#d9a066",trait:"Loyal and kind",
 fact:"A dog's sense of smell is far better than ours. Some dogs help find lost people.",help:"Pick up after your dog and keep it on a lead near nesting birds.",
 svg:()=>E("#8a5a34",44,94,22,44,12)+E("#8a5a34",156,94,22,44,-12)+head("#d9a066")+E("#f5e0c0",100,134,32,24)+eye(78,100)+eye(122,100)+nose(100,122)+`<path d="M100 126 L100 136 M100 136 Q92 146 84 140 M100 136 Q108 146 116 140" fill="none" ${O} stroke-width="2.5"/><path d="M92 146 Q100 168 108 146Z" fill="#ff8fab" ${O} stroke-width="2"/>`+cheek(64,122)+cheek(136,122)},
{id:"boar",name:"Boar",jp:"I",kanji:"亥",colour:"#8a6a58",trait:"Bold and honest",
 fact:"In Japan the twelfth animal is the wild boar, not the farm pig. Boars dig the soil to find roots.",help:"Compost vegetable scraps. Rich soil is what a boar is digging for.",
 svg:()=>T("58,76 62,40 86,66","#8a6a58")+T("142,76 138,40 114,66","#8a6a58")+head("#8a6a58")+E("#b99080",100,136,36,28)+`<ellipse cx="88" cy="134" rx="6" ry="8" fill="#5a3a30"/><ellipse cx="112" cy="134" rx="6" ry="8" fill="#5a3a30"/>`+`<path d="M70 146 Q60 150 58 136 M130 146 Q140 150 142 136" fill="#fff6e0" ${O}/>`+eye(76,98)+eye(124,98)},
{id:"lion",name:"Lion",jp:"Raion",kanji:"獅",colour:"#ffb347",trait:"Proud and caring",extra:true,
 fact:"Lions are the only big cats that live in groups, called prides. Most live in Africa, and a small number in India.",help:"Support wildlife parks that share land with local people. Lions need room to roam.",
 svg:()=>`<circle cx="100" cy="106" r="80" fill="#c9722a" ${O}/>`+[0,1,2,3,4,5,6,7,8,9].map(i=>{const a=i/10*6.283;return `<circle cx="${100+Math.cos(a)*70}" cy="${106+Math.sin(a)*70}" r="16" fill="#e0902e" ${O}/>`}).join("")+E("#ffb347",60,56,16,16)+E("#ffb347",140,56,16,16)+head("#ffc566",50,48,108)+E("#fff0cc",100,128,26,18)+eye(80,100)+eye(120,100)+nose(100,116,"#c0527a")+mouth+cheek(66,122)+cheek(134,122)},
{id:"unicorn",name:"Unicorn",jp:"Yunikōn",kanji:"一角",colour:"#f6b3e6",trait:"Magical and brave",extra:true,
 fact:"The unicorn is the national animal of Scotland. The real 'unicorn of the sea' is the narwhal, whose long tusk is a tooth.",help:"Arctic sea ice is the narwhal's home. Saving energy at home helps slow the warming that melts it.",
 svg:()=>`<path d="M100 14 L88 68 L112 68Z" fill="#ffe27a" ${O}/><path d="M94 40 L106 36 M92 54 L108 50" ${O} fill="none" stroke-width="2"/>`+T("62,76 56,50 82,66","#f6b3e6")+T("138,76 144,50 118,66","#f6b3e6")+`<path d="M60 70 Q36 100 52 140 Q58 112 74 96Z" fill="#a58bff" ${O}/><path d="M140 70 Q164 100 148 140 Q142 112 126 96Z" fill="#36d9c5" ${O}/>`+head("#fff0fa",54,52,112)+E("#ffd6f2",100,134,28,20)+eye(80,104)+eye(120,104)+`<circle cx="90" cy="134" r="3" fill="#c0527a"/><circle cx="110" cy="134" r="3" fill="#c0527a"/>`+`<path d="M88 146 Q100 154 112 146" fill="none" ${O} stroke-width="2.5"/>`+cheek(64,128)+cheek(136,128)+`<path d="M100 68 L94 56 L100 60 L106 56Z" fill="#ffd35c"/>`}
];
function dedupe(h){return h.replace(/<[a-z][^>]*>/g,t=>{const re=/\s([a-z-]+)="([^"]*)"/g,m=[],o={};let x;while((x=re.exec(t)))o[x[1]]=x[2];const nm=t.match(/^<([a-z]+)/)[1],self=/\/>$/.test(t);return "<"+nm+Object.keys(o).map(k=>" "+k+'="'+o[k]+'"').join("")+(self?"/>":">")})}
function svg(id,px=96){const c=C.find(x=>x.id===id);if(!c)return"";return `<svg viewBox="0 0 200 200" width="${px}" height="${px}" role="img" aria-label="${c.name}" class="yc">${dedupe(c.svg())}</svg>`}
const ETO=C.filter(c=>!c.extra);
function etoFor(year){return ETO[(((year-4)%12)+12)%12]}
window.YGG_CREATURES={list:C,eto:ETO,svg,etoFor,get:id=>C.find(c=>c.id===id)};
})();
