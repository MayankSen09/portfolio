/* A folded maple leaf is two intersecting planes of coloured cells. Each
   tumble has a yaw and roll, perspective foreshortening and a little wind.
   Also animates the pixel-art steam rising from the lakeside mug. */
(()=>{
  'use strict';
  const canvas=document.querySelector('#leaves'),g=canvas?.getContext('2d');
  const steamCanvas=document.querySelector('#steam'),sg=steamCanvas?.getContext('2d');
  if(!g&&!sg)return;
  const hero=document.querySelector('.hero'),gallery=document.querySelector('#gallery');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const mask=['000010000','000111000','010111010','011111110','111111111','011111110','001111100','010010010','000010000','000100000'];
  let wind=0,view=false,raf=0,last=0,time=0;
  const leaves=[
    [.99,.27,.95],[.82,.05,.65],[.955,.71,1.1],[.78,.36,.72],[.68,.29,.52],[.95,.48,.54],[.922,.965,.82]
  ];
  function size(){
    if(!canvas)return;
    canvas.width=Math.floor(Math.min(1000,canvas.clientWidth*.6));
    canvas.height=Math.floor(Math.min(620,canvas.clientHeight*.6));
  }
  function drawSteam(t){
    if(!sg)return;
    const w=steamCanvas.width,h=steamCanvas.height,base=h-3,rise=h-7;
    sg.clearRect(0,0,w,h);
    for(let py=3;py<=base;py++){
      const u=(base-py)/rise;
      if(u<0||u>1)continue;
      const env=Math.min(1,u*8)*Math.pow(1-u,1.15);
      const c1=15.8+Math.sin(u*7.2-t*2.3)*(1.35+u*4.2)+Math.cos(u*3.4-t*1.4)*(.4+u*1.2)+wind*u*2.8;
      const c2=15.8+Math.sin(u*8.4-t*2.8+2.3)*(1+u*4.6)+wind*u*3.3;
      const w1=(1.55+Math.sin(u*Math.PI)*1.85)*(1-u*.35);
      const w2=(1+Math.sin(u*Math.PI)*1.05)*(1-u*.32);
      const mod1=.72+.28*Math.sin(u*10.5-t*3.2);
      const mod2=.5+.5*Math.sin(u*13-t*3.8+1.4);
      const rgb=u<.22?'248,192,140':u<.62?'224,182,180':'182,168,192';
      for(let px=0;px<w;px++){
        const d1=Math.abs(px-c1)/Math.max(.35,w1);
        const d2=Math.abs(px-c2)/Math.max(.35,w2);
        const a1=Math.max(0,1-d1*d1)*mod1;
        const a2=Math.max(0,1-d2*d2)*mod2*.62;
        const a=Math.min(1,Math.max(a1,a2+a1*.35))*env*.68;
        if(a<.08)continue;
        sg.fillStyle='rgba('+rgb+','+a.toFixed(2)+')';
        sg.fillRect(px,py,1,1);
      }
    }
  }
  function schedule(){
    if(reduce.matches)drawSteam(.45);
    if(!raf&&view&&!document.hidden&&!gallery.open&&!reduce.matches)raf=requestAnimationFrame(frame);
  }
  function frame(t){
    raf=0;
    if(!view||document.hidden||gallery.open||reduce.matches)return;
    if(t-last>40){
      const dt=Math.min(.08,(t-last)/1000);
      time+=dt;last=t;wind*=.94;
      if(g){
        const w=canvas.width,h=canvas.height;
        g.clearRect(0,0,w,h);
        leaves.forEach(([u,v,scale],i)=>{
          const r=(time/(10+i*.8)+v)%1;
          const a=time*1.35+i*5;
          const cx=(u-r*.245+Math.sin(a*.71)*.034+wind*.015)*w;
          const cy=(-.07+r*.97+Math.sin(a*1.55)*.014)*h;
          const spin=Math.sin(a+.64)+wind*.26,roll=Math.cos(a*.9)*1.1;
          g.globalAlpha=Math.min(1,r*8,(1-r)*5)*.93;
          for(let y=0;y<mask.length;y++)for(let x=0;x<9;x++){
            if(mask[y][x]!=='1')continue;
            const dx=x-4,dy=y-4,z=Math.abs(dx)*.32;
            const tx=dx*Math.cos(spin)-z*Math.sin(spin),tz=dx*Math.sin(spin)+z*Math.cos(spin);
            const ty=dy*Math.cos(roll)-tz*Math.sin(roll);
            const p=scale*(.92+.24*Math.sin(a*.5))*Math.min(1.65,w/600)*55/(55+dy*Math.sin(roll)+tz*Math.cos(roll));
            const angle=a*.84+i;
            g.fillStyle=y>7?'#983928':x<4?'#f57629':x===4?'#ffb635':i%2?'#bb4221':'#e8491a';
            const k=Math.ceil(p);
            g.fillRect(Math.round(cx+p*(tx*Math.cos(angle)-ty*Math.sin(angle))),Math.round(cy+p*(tx*Math.sin(angle)+ty*Math.cos(angle))),k,k);
          }
        });
      }
      drawSteam(time);
    }
    schedule();
  }
  hero.addEventListener('pointermove',e=>{wind=Math.max(-2,Math.min(2,wind+e.movementX*.005))},{passive:true});
  new IntersectionObserver(([e])=>{view=e.isIntersecting;schedule()}).observe(hero);
  reduce.addEventListener('change',schedule);gallery.addEventListener('close',schedule);
  document.addEventListener('visibilitychange',schedule);window.addEventListener('resize',size);size();drawSteam(.45);
})();
