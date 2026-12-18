/* Eight miniature project worlds. Each island and its exhibit are generated
   from local geometry, then only exposed faces are kept for rendering. */
(()=>{
  'use strict';
  const $=s=>document.querySelector(s);
  const gallery=$('#gallery'), stage=$('#world'), skies=$('#panorama');
  if(!gallery.showModal||typeof voxelRenderer!=='function')return;
  const draw=voxelRenderer(stage);
  if(!draw||!skies.getContext('2d'))return;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  function rng(seed){
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  const kinds=[
    ['Solana security',0xb185ff,0x7445e3,0xffd18c,'A violet shield with a gold lock in an overgrown stone sanctuary'],
    ['Fitness tracker',0xffad44,0xee5c29,0xffdc75,'A running shoe on a forest trail at sunrise'],
    ['Private approvals',0x6ae9ee,0x2c75ab,0x94edff,'A golden key floating above a moonlit pool'],
    ['Data security',0x6affb9,0x179b8c,0x83fbee,'A retro terminal with a green check mark'],
    ['Startup tools',0xff8c65,0xc5415a,0xffca72,'A launch pad and a red and white rocket'],
    ['Hospital management',0x74c7ff,0x3663ba,0xa9ebff,'A little hospital with a helipad and an ambulance'],
    ['Market visualization',0xffb84d,0xd77418,0xffda80,'A gold coin between red and green trading candles'],
    ['Autonomous trading',0x91a5ff,0x5b52ca,0xc3fffe,'A hovering robot with a glowing antenna and electric blue eyes']
  ];
  const cards=[...document.querySelectorAll('#projects [data-id]')];
  if(cards.length!==kinds.length)return;
  const names=cards.map(el=>el.querySelector('h3,b').textContent);
  const axis=[[1,0,0],[0,1,0],[0,0,1]];
  const dark=0x202039,iron=0x424261,steel=0x686e97,silver=0xacb8d8,white=0xfff3d9;
  const gold=0xffb435,amber=0xdb6620,lemon=0xffdc69,red=0xed4247,mint=0x59ffb5;
  const key=(x,y,z)=>x+128*(z+128*y);
  function shade(c,f){
    const channel=v=>Math.min(255,Math.round(v*f));
    return 0xff000000|(channel((c&255)+Math.max(0,1-f)*44)<<16)|(channel((c>>8)&255)<<8)|channel(c>>16);
  }
  function mesh(index,exhibit){
    const [,light,mid,shine]=kinds[index];
    const pixels=new Map(),random=rng(340+index),pick=arr=>arr[Math.floor(random()*arr.length)];
    function put(x,y,z,c){pixels.set(key(x,y,z),[x,y,z,c])}
    function box(x,y,z,w,h,d,c){
      for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)for(let k=z;k<z+d;k++)put(i,j,k,c);
    }
    function disc(x,y,z,r,c,depth=1){
      for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
        if(i*i+j*j<=(r+.22)**2)box(x+i,y+j,z,1,1,depth,c);
      }
    }
    function ring(y,r,c){
      for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.abs(Math.hypot(a,b)-r)<.58)put(a,y,b,c);
    }
    function pine(x,z,height){
      box(x-1,1,z-1,2,height-1,2,0x734238);
      for(let i=0;i<height-2;i++){
        const r=Math.min(Math.round((height-3-i)*.56),Math.floor(height*.28-(i%4)*.65-i*.09));
        for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
          if(Math.abs(a)+Math.abs(b)>1.47*r)continue;
          const tones=index===1||index===4?[0xc44129,0xe06828,0xe89024,0xffb53d]:index===0||index===7?[0x25405d,0x34546b,0x41727a,0x589394]:[0x164852,0x186457,0x29855d,0x6ca549];
          put(x+a,i+3,z+b,tones[clamp((i%4)+Math.floor(random()*2)-1,0,3)]);
        }
      }
      put(x,height+1,z,0x95ba62);
    }
    if(!exhibit){
      // A tapered rock with broken edges, mineral seams, roots and a cobbled approach.
      const lawn=index===0||index===7?[0x395566,0x41677a,0x4b6a7e,0x39576a]:index===1||index===4?[0xa26737,0xad6d35,0xaa812e,0xb48339]:[0x31735a,0x488359,0x568a52,0x4d8250];
      const stone=[0x373653,0x3b3a57,0x403e59,0x524762,0x38334c];
      for(let x=-24;x<=24;x++)for(let z=-20;z<=20;z++){
        const r=(Math.abs(x)/23.5)**2.5+(Math.abs(z)/19)**2.5;
        if(r>1+random()*.09)continue;
        const radius=Math.hypot(x,z);
        const floor=Math.round(-10+7*r+1.1*Math.sin(x*.6+z*.3)+random()*1.6);
        for(let y=floor;y<=0;y++){
          let color=pick(stone);
          if(y===0){
            color=pick(lawn);
            if(radius<=12||z>0&&Math.abs(x)<=3)color=pick([steel,0x686784,0x706e88,0x82829b]);
            if(index===1&&radius<13)color=pick([0xad452d,0xc4522c,0xbf5537]);
            if(index===2&&radius<10)color=pick([0x2087a8,0x35b5cc,0x2d9bbf]);
          }else if(y>=-2)color=pick([0x724053,0x824d4c,0x643e51]);
          else if(random()<.023)color=pick([light,mid]);
          put(x,y,z,color);
        }
        if(r>.6&&random()<.061){
          const count=1+Math.floor(random()*6);
          for(let i=0;i<count;i++)put(x,-i,z,pick(lawn));
        }
        if(radius>=13&&Math.abs(x)>4&&random()<.14){
          put(x,1,z,pick([0x6fa451,0x88a855,0x589456]));
          if(random()<.3)put(x,2,z,pick([light,white,0xffa251]));
        }
      }
      for(const [x,z,h] of [[-15,-8,15],[-9,-13,10],[14,-9,12],[18,-5,9],[-19,1,8]])pine(x,z,h);
      ring(1,12,iron);ring(1,11,light);
      if(index!==2){
        for(let x=-10;x<=10;x++)for(let z=-10;z<=10;z++){
          if(x*x+z*z<109)put(x,1,z,index===1?0xac4a38:pick([iron,0x363654,0x4b4969]));
        }
        ring(2,8,index===1?white:mid);
        ring(2,6,light);
      }
      for(const x of [-15,15]){
        const h=index===0?9:5;
        box(x-2,1,3,5,1,5,iron);box(x-1,2,4,3,h-1,3,steel);
        box(x-2,h,3,5,1,5,silver);box(x-1,h+1,4,3,1,3,mid);
        box(x-1,h+2,4,3,2,3,light);put(x,h+4,5,white);
        for(const z of [13,16]){
          box(x/3-1,1,z,3,2,2,iron);box(x/3,3,z,1,1,2,shine);
        }
      }
      if(index===6){
        for(let x=-13;x<=13;x+=4){
          const h=5+Math.floor(random()*12),c=random()<.55?red:mint;
          box(x,h-3,-13,1,10,1,c);box(x-1,h,-14,3,5,3,c);
        }
      }
      if(index===5){
        box(-11,1,10,9,4,5,white);box(-8,4,10,6,3,5,white);
        box(-10,4,10,2,2,5,0x324465);box(-11,2,15,9,1,1,red);
        for(const x of [-10,-4])box(x,1,15,2,2,1,dark);
        box(-7,7,11,3,1,2,red);box(-7,4,15,3,1,1,red);box(-6,3,15,1,3,1,red);
      }
      // Floating shards beyond the edge.
      for(const [x,y,z] of [[-24,3,11],[19,0,15],[-21,-6,7],[9,-8,15],[22,-4,3],[-25,7,-6]]){
        box(x,y,z,2,2,2,iron);put(x,y+2,z,light);put(x+1,y-1,z+1,steel);
      }
    }else if(index===0){
      // Convex shield, layered bevel and gold padlock.
      const rows=[2,5,8,11,12,12,12,12,12,12,12,12,12,11,11,10,10,9,8,7,6,4,3,1];
      for(let j=0;j<rows.length;j++){
        const y=29-j,w=rows[j];
        for(let x=-w;x<=w;x++){
          const d=Math.abs(x),z=1+Math.round((12-d)/4);
          const edge=Math.min(w-d, j-Math.ceil(Math.max(0,d-2)/3),23-j);
          const c=edge<=0?0x4b2a9f:edge===1?0xe7deff:edge===2?light:edge===3?mid:x<0?0x5743b5:0x3c2b8d;
          box(x,y,-2,1,1,z+2,edge<2?0x7451c9:0x463788);
          box(x,y,z,1,1,edge<=3?2:1,c);
          if(edge<=1)put(x,y,-3,light);
        }
      }
      for(const s of [-1,1]){
        box(s===1?2:-3,17,4,2,4,3,lemon);
        box(s===1?1:-2,21,4,2,1,3,lemon);
      }
      box(-1,22,4,3,1,3,white);
      box(-5,12,4,11,6,3,amber);box(-4,12,7,9,6,1,gold);
      box(-4,17,7,9,1,1,lemon);box(-1,15,8,3,2,1,dark);box(0,13,8,1,3,1,dark);
      for(const s of [-1,1])box(9*s,18,4,1,2,1,white);
    }else if(index===1){
      // High-top sneaker with a raised heel, rubber sole and crossed laces.
      for(let x=-14;x<=14;x++){
        const rise=Math.max(0,Math.floor((-x-8)*.5))+(x===14?1:0);
        const top=x<-5?14:Math.min(25,14+Math.floor((x+5)*.72))-(x>11?3:0);
        const r=Math.min(5,19-Math.abs(x)-(x===-14?3:1));
        box(x,9+rise,-r,1,2,2*r+1,dark);
        box(x,10+rise,-r,1,3,2*r+1,white);
        box(x,13+rise,-r+1,1,top-12-rise,2*r-1,x>10||x< -9?mid:gold);
        if(x%2===0)box(x,8+rise,-r+1,1,1,2*r-1,iron);
        if(x>=5)box(x,top,-3,1,2,7,dark);
        if(x>=-5&&x<=4&&x%2!==0)box(x,top,-4,1,1,9,white);
      }
      for(const s of [-1,1]){
        for(let n=0;n<3;n++)for(let j=0;j<4;j++)box(3*n+j-1,14+j,s*5,2,1,1,white);
        box(9,20,s*5,3,3,1,white);
      }
    }else if(index===2){
      // A stepped diagonal key with a hollow bow.
      for(let j=0;j<17;j++){
        box(-11+j,7+j,-2,4,3,5,amber);
        box(-11+j,8+j,3,3,2,1,gold);put(j-11,j+9,3,lemon);
      }
      for(const [x,y] of [[-9,8],[-4,13]])for(let j=0;j<4;j++)box(x+j,y-j,-2,3,3,6,j===3?amber:gold);
      for(let x=-7;x<=7;x++)for(let y=-7;y<=7;y++){
        const r=Math.hypot(x,y);
        if(r<3.5||r>7.5)continue;
        box(x+6,y+23,-2,1,1,5,amber);put(x+6,y+23,3,r<4.4||r>6.6?lemon:gold);
      }
    }else if(index===3){
      // A CRT display with ventilation slots, stand, keyboard and status LED.
      box(-9,3,-6,19,3,12,steel);box(-4,6,-3,9,3,7,silver);
      box(-10,9,-7,21,15,11,steel);box(-12,8,-4,25,17,9,silver);
      box(-11,9,5,23,15,1,white);box(-10,11,6,21,12,1,dark);
      box(-9,12,7,19,10,1,0x154452);box(7,9,6,3,1,1,mid);
      for(let j=0;j<4;j++)box(j-6,17-j,8,2,2,1,mint);
      for(let j=0;j<8;j++)box(j-2,14+j,8,2,2,1,mint);
      for(let j=0;j<6;j++)box(-8+j*3,13,-8,1,7,1,iron);
      box(-9,3,6,19,1,6,silver);
      for(let x=-8;x<=8;x+=2)for(let z=7;z<=10;z+=2)put(x,4,z,iron);
      box(-3,4,11,7,1,1,iron);
    }else if(index===4){
      // Launch vehicle. Circular nose, fins and layered engine flame.
      for(let j=0;j<24;j++){
        const r=Math.max(0,Math.min(6,Math.round((23-j)*.63),j+4));
        for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
          if(Math.hypot(x,z)>r+.2)continue;
          put(x,8+j,z,j>15||j===4?red:(j<2?iron:x>3?silver:white));
        }
      }
      for(const s of [-1,1])for(let i=0;i<6;i++){
        box(s*(5+i),7-i,-1,1,11,3,i===5?0xbe263a:red);
        box(-1,7-i,s*(5+i),3,11,1,i===5?0xbe263a:red);
      }
      disc(0,19,6,4,iron);disc(0,19,7,3,0x328bd0);put(-1,20,8,white);put(0,21,8,white);
      box(-2,5,-2,5,3,5,gold);box(-1,3,-1,3,4,3,lemon);
    }else if(index===5){
      for(const x of [-10,0,10]){
        const h=x===0?22:13;
        box(x-4,3,-6,9,h,13,white);box(x-4,h+3,-6,9,1,13,steel);
        for(let y=6;y<h+1;y+=4){
          for(const s of [-1,1]){
            box(x-3,y,s*7,7,2,1,0x224683);box(x-2,y+1,s*7,5,1,1,light);
            box(x+s*4,y,-4,1,2,9,0x365893);
          }
        }
      }
      box(-5,16,7,11,10,1,white);box(-1,17,8,3,8,1,red);box(-4,20,8,9,3,1,red);
      box(-4,3,7,9,5,2,iron);box(-3,3,9,7,4,1,light);box(0,3,10,1,4,1,steel);
      box(-5,8,7,11,1,5,red);
      for(const s of [-1,1])box(2*s,26,-3,1,1,7,white);
      box(-2,26,0,5,1,1,white);
    }else if(index===6){
      disc(0,17,-3,12,amber,7);disc(0,17,4,12,lemon);
      disc(0,17,5,11,amber);disc(0,17,6,10,gold);
      for(const face of [-4,7]){
        const c=face<0?lemon:white;
        box(-4,11,face,3,13,1,c);
        for(const y of [11,17,22])box(-5,y,face,9,2,1,c);
        for(const y of [13,19])box(3,y,face,2,4,1,c);
        for(const x of [-3,1])box(x,9,face,1,17,1,c);
      }
    }else{
      box(-7,5,-4,15,9,9,steel);box(-6,6,5,13,7,1,silver);
      box(-4,8,6,9,3,1,dark);for(let i=0;i<3;i++)box(2-i,8+i,7,4,1,1,[mid,mint,light][i]);
      box(-10,14,-6,21,11,13,silver);box(-9,13,-5,19,13,11,white);
      box(-9,15,7,19,9,1,iron);box(-8,16,8,17,7,1,0x0d1d36);
      box(0,26,0,1,4,1,iron);box(-1,29,-1,3,2,3,light);
      for(const s of [-1,1]){
        box(s*4-1,18,9,3,4,1,shine);box(s*4-1,18,9,3,1,1,light);
        box(s*12-1,17,-3,3,6,7,mid);box(s*11-2,7,-2,5,5,5,silver);
        box(s*11-1,6,-1,3,1,3,light);
      }
    }
    const faces=[],high=new Map();
    for(const [x,y,z] of pixels.values())high.set(x+128*z,Math.max(high.get(x+128*z)??-100,y));
    for(const [x,y,z,col] of pixels.values()){
      for(let a=0;a<3;a++)for(const s of [-1,1]){
        if(a===1&&s<0)continue;
        const [u,v,w]=axis[a];
        if(pixels.has(key(x+u*s,y+v*s,z+w*s)))continue;
        let f=a===1?1.13:a===0?(s>0?.71:.87):s>0?1:.81;
        if(a===1&&[1,-1,128,-128].some(i=>high.get(x+128*z+i)>y))f*=.84;
        if(!exhibit&&y<=1&&(high.get(x-2+128*(z-1))>y+3||high.get(x+128*z)>y+3))f*=.66;
        if(col===light||col===shine||col===mint)f=Math.max(1,f);
        faces.push([x+(s>0?u:0),y+(s>0?v:0),z+(s>0?w:0),a,s,shade(col,f)]);
      }
    }
    return faces;
  }

  // Layered night sky and illuminated water. Draw only when a project or
  // viewport changes. The body of the 3D island is rendered independently.
  function landscape(index){
    const mobile=innerWidth<=760&&innerHeight>520;
    const w=skies.width=Math.round(Math.min(880,innerWidth/2.35));
    const h=skies.height=Math.round(Math.min(640,innerHeight/2.35));
    const g=skies.getContext('2d'),rand=rng(730),line=Math.round(h*(mobile?.38:.63)),step=Math.min(w,h);
    const full='#'+kinds[index][1].toString(16).padStart(6,'0');
    const tone=['#874b94','#ba5450','#276592','#2c8880','#ac4a65','#426da0','#b15336','#5553ac'][index];
    const sky=g.createLinearGradient(0,0,0,line);
    sky.addColorStop(0,'#080f27');sky.addColorStop(.44,'#1b2351');sky.addColorStop(.84,tone);sky.addColorStop(1,'#ffb16f');
    g.fillStyle=sky;g.fillRect(0,0,w,line);
    function rect(x,y,dx,dy,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),dx,dy)}
    for(let i=0;i<w*line/255;i++){
      const x=rand()*w,y=rand()*line;
      g.globalAlpha=.23+rand()*.7;
      rect(x,y,1,1,'#fff8ce');
      if(rand()<.046){rect(x-1,y,3,1,'#ffcb80');rect(x,y-1,1,3,'#ffffe0')}
    }
    g.globalAlpha=1;
    const mx=w*(mobile?.85:.89),my=line*.39,r=Math.max(6,Math.round(step*.047));
    const halo=g.createRadialGradient(mx,my,r*.55,mx,my,r*4.5);
    halo.addColorStop(0,'#ffbb7070');halo.addColorStop(1,'#ff935900');
    g.fillStyle=halo;g.fillRect(0,0,w,line);
    for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
      if(a*a+b*b<r*r&&(a-r*.52)**2+(b+r*.35)**2>r*r*.87)rect(mx+a,my+b,1,1,'#fff3c5');
    }
    for(let i=0;i<24;i++){
      const x=rand()*w,y=(.43+rand()*.45)*line;
      g.globalAlpha=.07+rand()*.14;
      for(let j=0;j<9;j++)rect(x+rand()*55,y+rand()*3,Math.floor(5+rand()*45),1+Math.floor(rand()*2),'#ffb196');
    }
    g.globalAlpha=1;
    for(let layer=0;layer<4;layer++){
      const c=['#44346199','#272453cc','#192045','#0d1936'][layer];
      let noise=0;
      for(let x=0;x<w;x++){
        noise=noise*.92+rand()*2.6-1.3;
        const peak=.55+.22*Math.sin(x*.033+5*layer)+.14*Math.sin(x*.065-layer)+.065*Math.sin(x*.22);
        const cutoff=layer===3?Math.max(.04,1-Math.sin((x/w)**1.24*Math.PI)):.9;
        const y=line-Math.max(1,Math.round((peak*line*(.39-.073*layer)+noise)*cutoff));
        rect(x,y,1,line-y,c);
        if(layer===3&&rand()<.4){
          const tall=Math.floor((rand()*.12+.03)*line*cutoff);
          for(let tick=0;tick<tall;tick++){
            const radius=Math.floor(tick*.16*(.72+.28*Math.cos(tick*.8)));
            rect(x-radius,y-tall+tick,2*radius+1,1,c);
          }
        }
      }
    }
    const water=g.createLinearGradient(0,line,0,h);
    water.addColorStop(0,'#32305b');water.addColorStop(.32,'#131c41');water.addColorStop(1,'#070d21');
    g.fillStyle=water;g.fillRect(0,line,w,h-line);
    for(let i=0;i<w*1.6;i++){
      const x=rand()*w,y=rand();
      g.globalAlpha=(1-y)**2*(rand()*.25+.06);
      rect(x,line+y*(h-line),Math.floor(2+rand()*13),1,Math.abs(x-mx)<w*(.04+y*.12)?'#ffd495':full);
    }
    g.globalAlpha=1;
  }
  const bases=[],models=[],thumbs=$('#thumbs'),buttons=[];
  const modal=$('#project-dialog');
  const start=.45,pitch=.345;
  let paused=reduce.matches;
  let selected=0,yaw=start,tilt=pitch,zoom=1,touched=false;
  let last=0,frame=0,dirty=true,arrival=0;
  const pointers=new Map();
  const active=()=>gallery.open&&!document.hidden&&!modal.open;
  function request(){
    dirty=true;
    if(!frame&&active())frame=requestAnimationFrame(paint);
  }
  function paint(t){
    frame=0;
    if(!active())return;
    if(dirty||t-last>=50){
      const motion=!paused;
      const entry=motion?clamp(1-(t-arrival)/550,0,1)**3:0;
      const orbit=motion&&!touched?.14*Math.sin((t-arrival)*.00072):0;
      const bob=motion?Math.sin(t*.002):0;
      // Recenter the camera as the near edge swings toward the viewer.
      const lift=clamp((tilt-pitch)/.82,-.24,1);
      const unit=(11-entry*2.2-Math.max(0,lift)*1.15)*zoom;
      const middle=280+unit*(8.7-lift*8.9-bob*.24);
      draw(yaw+orbit-entry*.9,tilt,unit,middle,[[bases[selected],0],[models[selected],[0,1,2,4,6,7].includes(selected)?.48*bob:0]]);
      dirty=false;last=t;
    }
    if(!paused)frame=requestAnimationFrame(paint);
  }
  function update(){
    const angle=(Math.round((yaw-start)*180/Math.PI)%360+360)%360;
    stage.setAttribute('aria-valuenow',angle);
    stage.setAttribute('aria-valuetext',angle+' degrees, zoom '+Math.round(zoom*100)+'%');
    $('#minus').disabled=zoom<=.7;
    $('#plus').disabled=zoom>=1.6;
    request();
  }
  function reset(){yaw=start;tilt=pitch;zoom=1;touched=true;update()}
  function zoomAt(ratio){zoom=clamp(Math.round(ratio*100)/100,.7,1.6);update()}
  function populate(){
    if(buttons.length)return;
    for(const [i,name] of names.entries()){
      const btn=document.createElement('button');
      btn.type='button';btn.setAttribute('aria-label',name);btn.title=name;
      const preview=document.createElement('canvas');
      preview.width=preview.height=96;preview.setAttribute('aria-hidden','true');
      btn.append(preview);thumbs.append(btn);buttons.push(btn);
      btn.addEventListener('click',()=>select(i));
      models[i]=mesh(i,true);
      const thumb=voxelRenderer(preview);
      const scale=i===4||i===5?2.57:2.85;
      thumb(.31,.2,scale,48+scale*[17,16,17,14,17,14,17,17][i],[[models[i],0]]);
    }
  }
  function select(i){
    pointers.clear();
    selected=(i+names.length)%names.length;
    bases[selected]??=mesh(selected,false);
    gallery.dataset.index=String(selected);
    gallery.dispatchEvent(new Event('select-world'));
    const [type,color,,,desc]=kinds[selected];
    gallery.style.setProperty('--glow','#'+color.toString(16).padStart(6,'0'));
    $('.gal-type').textContent=type;
    stage.setAttribute('aria-label','Rotate '+names[selected]+'. '+desc);
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===selected)));
    const thumb=buttons[selected];
    thumbs.scrollLeft=thumb.offsetLeft-(thumbs.clientWidth-thumb.clientWidth)*.5;
    landscape(selected);
    arrival=performance.now();reset();touched=false;
  }
  function open(e,i=selected){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();populate();
    gallery.showModal();gallery.scrollTop=0;
    select(i);
  }
  // Direct shortcuts keep the same project in view when switching modes.
  cards.forEach((card,i)=>{
    if(!card.classList.contains('project'))return;
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='card-world';
    btn.setAttribute('aria-label','Explore '+names[i]+' in 3D');
    btn.setAttribute('aria-haspopup','dialog');
    btn.append($('#gallery-title svg').cloneNode(true),'3D');
    card.append(btn);
    btn.addEventListener('click',e=>open(e,i));
  });
  for(const el of [$('#gallery-link'),$('.laptop')]){
    el.hidden=false;
    el.addEventListener('click',open);
  }
  $('#exit').addEventListener('click',()=>gallery.close());
  gallery.addEventListener('close',()=>{
    pointers.clear();cancelAnimationFrame(frame);frame=0;
  });
  modal.addEventListener('close',request);
  $('#prev').addEventListener('click',()=>select(selected-1));
  $('#next').addEventListener('click',()=>select(selected+1));
  $('#home-view').addEventListener('click',reset);
  $('#minus').addEventListener('click',()=>zoomAt(zoom-.15));
  $('#plus').addEventListener('click',()=>zoomAt(zoom+.15));
  function rotate(dx,dy){
    touched=true;
    yaw+=dx;tilt=clamp(tilt+dy,.055,1.22);update();
  }
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0||pointers.size>=2)return;
    stage.setPointerCapture(e.pointerId);
    if(!touched&&!paused)yaw+=.14*Math.sin((performance.now()-arrival)*.00072);
    touched=true;
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
  });
  function distance(){
    const [[x,y],[a,b]]=[...pointers.values()];return Math.max(10,Math.hypot(x-a,y-b));
  }
  stage.addEventListener('pointermove',e=>{
    const old=pointers.get(e.pointerId);
    if(!old)return;
    const before=pointers.size===2?distance():0;
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if(before)zoomAt(zoom*distance()/before);
    else rotate(-(e.clientX-old[0])*5.7/stage.clientWidth,(e.clientY-old[1])*2.6/stage.clientHeight);
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    stage.addEventListener(event,e=>pointers.delete(e.pointerId));
  }
  stage.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;
    e.preventDefault();zoomAt(zoom-.1*Math.sign(e.deltaY));
  },{passive:false});
  gallery.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const actions={
      ArrowLeft:()=>rotate(-.22,0),ArrowRight:()=>rotate(.22,0),ArrowUp:()=>rotate(0,.09),ArrowDown:()=>rotate(0,-.09),
      '+':()=>zoomAt(zoom+.15),'=':()=>zoomAt(zoom+.15),'-':()=>zoomAt(zoom-.15),
      Home:reset,End:()=>{yaw=start+359*Math.PI/180;touched=true;update()},
      PageUp:()=>select(selected-1),PageDown:()=>select(selected+1)
    };
    if(!Object.hasOwn(actions,e.key))return;
    e.preventDefault();
    if(e.target!==stage&&['ArrowLeft','ArrowRight'].includes(e.key)){
      select(selected+(e.key==='ArrowLeft'?-1:1));
      if(thumbs.contains(e.target))buttons[selected].focus({preventScroll:true});
    }else actions[e.key]();
  });
  window.addEventListener('resize',()=>{if(gallery.open){landscape(selected);request()}});
  document.addEventListener('visibilitychange',request);
  function pauseMotion(value){
    if(!touched&&!paused&&gallery.open){
      yaw+=.14*Math.sin((performance.now()-arrival)*.00072);
      touched=true;
    }
    paused=value;
    const label=paused?'Play animation':'Pause animation';
    $('#motion').title=label;
    $('#motion').setAttribute('aria-label',label);
    $('#motion path').setAttribute('d',paused?'M4 2 16 9 4 16Z':'M4 3h3v12H4zm7 0h3v12h-3z');
    if(!paused)touched=false;
    update();
  }
  $('#motion').addEventListener('click',()=>pauseMotion(!paused));
  reduce.addEventListener('change',()=>pauseMotion(reduce.matches));
  pauseMotion(reduce.matches);
})();
