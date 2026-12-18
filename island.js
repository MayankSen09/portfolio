/* Lakeside. The scene is built from solid blocks, projected with an orthographic
   camera and drawn into a pixel depth buffer. No GPU or remote scripts required. */
(()=>{
  const canvas=document.getElementById('cat'), reset=document.getElementById('reset');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const w=canvas.width,h=canvas.height;
  const frame=ctx.createImageData(w,h),pixels=new Uint32Array(frame.data.buffer);
  const depth=new Float32Array(w*h);
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const blocks=new Map(),faces=[],eyes=[],heart=[];
  const at=(x,y,z)=>x+64*(z+64*y);
  const get=(x,y,z)=>blocks.get(at(x,y,z));
  const put=(x,y,z,color)=>blocks.set(at(x,y,z),[x,y,z,color]);
  function box(x,y,z,nx,ny,nz,color){
    for(let i=x;i<x+nx;i++)for(let j=y;j<y+ny;j++)for(let k=z;k<z+nz;k++)put(i,j,k,color);
  }
  let seed=1850;
  function random(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296 }
  const pick=a=>a[Math.floor(random()*a.length)];
  const orange=0xff933a, ginger=0xe66524, stripe=0xb8491d, cream=0xffe8b3;
  const grass=[0x46825d,0x417355,0x549261,0x609055], rock=[0x4a4061,0x3e3b59,0x373958,0x373958,0x64546b];
  // A floating island of soil and basalt.
  for(let x=-22;x<=22;x++)for(let z=-17;z<=17;z++){
    const r=Math.pow(Math.abs(x)/22,3)+Math.pow(Math.abs(z)/17,3);
    if(r>1+random()*.07)continue;
    let bottom=Math.round(-8+4*r+random()*2);
    for(let y=bottom;y<=0;y++){
      const color=y===0?pick(grass):y===-1?pick([0x346557,0x446556,0x4c8050]):y>=-3?pick([0x945438,0x82493f,0x724034]):pick(rock);
      put(x,y,z,color);
    }
    if(r>.48&&random()<.19){
      put(x,1,z,pick([0x708a46,0x85a648,0x398752]));
      if(random()<.31)put(x,2,z,pick([0xffb648,0xff8192,0xffdf82,0xfff1bc]));
    }
  }
  // Trees have different silhouettes on every side.
  function pine(x,z,s){
    box(x-1,1,z-1,3,s-2,3,0x714232);
    for(let t=0;t<3;t++){
      const base=s-13+t*4,rad=5-t;
      for(let y=0;y<6;y++){
        const radius=Math.max(0,rad-Math.floor(y*.8));
        for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++){
          if(Math.abs(a)+Math.abs(b)>radius*1.54)continue;
          const lit=y>=3||random()>.78;
          put(x+a,base+y,z+b,lit?pick([0x299478,0x3c9971,0x479a6d]):pick([0x155a59,0x1c6862,0x23745e]));
        }
      }
    }
    put(x,s+1,z,0x4f9f65);
  }
  pine(-15,-9,21);pine(-7,-13,15);pine(14,-9,17);
  function maple(){
    box(17,1,4,2,11,2,0x613b30);
    box(16,6,4,5,2,2,0x613b30);
    [[17,15,4,4],[20,12,3,3],[15,12,5,3],[18,13,7,2]].forEach(([x,y,z,r])=>{
      for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++){
        if(a*a+b*b+c*c>r*r+random()*5)continue;
        put(x+a,y+b,z+c,b>1?pick([0xffbd48,0xf88d32]):pick([0xd75221,0xeb6423,0xf17625]));
      }
    })
  }
  maple();
  // Plaid picnic blanket.
  for(let x=-12;x<=12;x++)for(let z=-5;z<=12;z++){
    const a=(x+12)%5===0,b=(z+5)%5===0;
    put(x,1,z,a&&b?0xffc973:a||b?0xc35446:0x921f3d);
    if(z===12&&x%2===0)put(x,1,13,0xf09f60);
  }
  // Back, haunches, striped tail and front paws.
  box(-1,2,-5,11,8,11,ginger);
  box(-1,3,-4,11,8,10,orange);
  for(const x of [-2,8]){
    box(x,2,1,4,5,6,ginger);
    box(x,2,6,4,2,2,cream);
  }
  box(1,3,5,7,7,2,cream);
  for(const x of [0,6]){
    box(x,2,6,3,6,2,orange);
    box(x,2,7,3,2,3,cream);
  }
  for(let n=0;n<11;n++){
    const x=11+Math.round(3*Math.sin(n*.48)),z=-5-n+Math.floor(n*n*.14);
    box(x-1,n+2,z-1,3,3,3,n>8?cream:n%4<2?stripe:orange);
  }
  for(let i=0;i<3;i++)box(0,4+i*2,-6,9,1,2,stripe);
  // The tabby's head, ears, forehead stripes and whiskers.
  box(-3,9,-2,15,9,11,orange);
  box(-4,10,-1,17,7,9,orange);
  box(-2,8,0,13,11,8,orange);
  box(-2,8,5,13,3,4,cream);
  box(1,9,9,7,3,1,cream);
  put(4,11,10,0x713427);put(4,10,10,0x582b27);
  put(3,9,10,0x79352b);put(5,9,10,0x79352b);
  for(const s of [-1,1]){
    const ax=4+6*s;
    box(ax-1,17,2,3,4,5,ginger);
    box(ax,20,2,1,2,4,orange);
    box(ax-(s===1?1:0),18,6,2,2,1,0xff9b89);
    for(let n=0;n<3;n++)box(s===1?12:-4,11+n*2,-1,1,1,6-n,stripe);
    for(let n=0;n<2;n++){
      box(s===1?8:-1,12+n,9,2,1,1,0x2b1925);
      box(s===1?8:-1,14,9,2,1,1,0x2b1925);
      put(s===1?8:-1,14,9,0xffffff);
      box(s===1?10:-4,10+n*2,9,3,1,1,0x89402c);
    }
    box(s===1?9:-3,11,9,3,1,1,0xfc7964);
    box(4+3*s,16,5,1,3,4,stripe);
  }
  box(3,15,7,3,3,2,stripe);box(3,18,1,3,1,7,stripe);
  for(let x=-1;x<=9;x+=5)box(x,14,-3,2,4,2,stripe);
  // Laptop with tiny coloured lines of code.
  box(-12,2,4,10,1,7,0x8494ae);
  box(-12,3,4,10,7,1,0x474267);
  box(-11,4,5,8,5,1,0x142446);
  box(-11,3,7,8,1,2,0x3c4460);
  box(-8,3,9,2,1,1,0xdedbdb);
  for(let i=0;i<4;i++)box(-10+i%2,8-i,6,6-i,1,1,[0x8dffe2,0xf9a4ca,0xa388ff,0xffbf66][i]);
  // A lantern, pebbles, fireflies and mushroom clusters.
  box(-17,1,1,4,1,4,0x543040);
  box(-17,2,1,4,5,4,0xffbd43);
  box(-17,7,1,4,1,4,0x543040);box(-16,8,2,2,1,2,0x80403a);
  for(const x of [-17,-14])for(const z of [1,4])box(x,2,z,1,5,1,0x65392d);
  for(const [x,z] of [[-17,9],[13,11],[-15,11],[15,-3],[0,-13]]){
    box(x,1,z,1,2,1,cream);box(x-1,3,z-1,3,1,3,0xe24b3c);put(x,4,z,0xff8571);
  }
  for(let j=0;j<21;j++){
    const t=random()*Math.PI*2;
    put(Math.round(21*Math.sin(t)),Math.round(6+random()*15),Math.round(16*Math.cos(t)),0xffdd7d);
  }
  // Build only exposed faces, and bake contact shadows and occlusion.
  const shift=[[1,0,0],[0,1,0],[0,0,1]],litColors=[0xffdd7d,0xffbd43,0x8dffe2,0xf9a4ca,0xa388ff,0xffbf66];
  const high=new Map();
  for(const [x,y,z] of blocks.values()){
    const k=x+z*64; high.set(k,Math.max(high.get(k)??-20,y));
  }
  function shade(c,l){
    const r=Math.min(255,Math.round((c>>16)*l));
    const g=Math.min(255,Math.round((c>>8&255)*l));
    const b=Math.min(255,Math.round((c&255)*l+Math.max(0,1-l)*27));
    return (255<<24)|(b<<16)|(g<<8)|r;
  }
  for(const [x,y,z,col] of blocks.values()){
    for(let a=0;a<3;a++)for(const sign of [-1,1]){
      const [dx,dy,dz]=shift[a];
      if(get(x+dx*sign,y+dy*sign,z+dz*sign))continue;
      if(a===1&&sign===-1)continue;
      let l=a===1?1.12:a===0?(sign===1?.76:.9):sign===1?1:.82;
      if(y<2 && (high.get(x+z*64)>y+2||high.get(x+2+(z-2)*64)>y+4))l*=.68;
      if(a===1&&[1,-1,64,-64].some(offset=>high.get(x+z*64+offset)>y))l*=.84;
      if(litColors.includes(col))l=1.12;
      const f=[x+(sign===1?dx:0),y+(sign===1?dy:0),z+(sign===1?dz:0),a,sign,shade(col,l)];
      if((col===0xffffff||col===0x2b1925)&&y>12&&z===9)eyes.push(f);
      faces.push(f);
    }
  }
  const pattern=['01100110','11111111','11111111','01111110','00111100','00011000'];
  for(let j=0;j<pattern.length;j++)for(let i=0;i<8;i++)if(pattern[j][i]==='1'){
    for(let a=0;a<3;a++)for(const s of [-1,1]){
      const [dx,dy,dz]=shift[a];
      heart.push([-7+i+(s>0?dx:0),26-j+(s>0?dy:0),4+(s>0?dz:0),a,s,shade(j===1&&i===1?0xffc3b7:0xff4a5e,a===1?1.2:a===0?.65:1)]);
    }
  }
  // For each face, invert its two projected axes and depth-test its pixels.
  let angle=-.36,initial=angle,tilt=.38,closing=false;
  function draw(t){
    depth.fill(-1000);pixels.fill(0);
    const co=Math.cos(angle),si=Math.sin(angle),s=Math.sin(tilt),c=Math.cos(tilt),size=8.1;
    const X=[co*size,si*s*size,si*c],Y=[0,-c*size,s],Z=[-si*size,co*s*size,co*c];
    const dir=[X[2],Y[2],Z[2]];
    const pairs=[[Y,Z],[X,Z],[X,Y]].map(([a,b])=>{
      const d=a[0]*b[1]-a[1]*b[0];
      return [b[1]/d,-b[0]/d,-a[1]/d,a[0]/d,a[2],b[2],Math.min(0,a[0])+Math.min(0,b[0]),Math.max(0,a[0])+Math.max(0,b[0]),Math.min(0,a[1])+Math.min(0,b[1]),Math.max(0,a[1])+Math.max(0,b[1])];
    });
    function render(set,up){
      for(const f of set){
        const axis=f[3];
        if(dir[axis]*f[4]<.000001)continue;
        const x=f[0],y=f[1]+up,z=f[2];
        const left=w*.5+x*X[0]+z*Z[0],top=241+x*X[1]+y*Y[1]+z*Z[1];
        const D=x*X[2]+y*Y[2]+z*Z[2];
        const [a,b,c,d,uZ,vZ,minX,maxX,minY,maxY]=pairs[axis];
        const x0=Math.max(0,Math.ceil(left+minX-.001)),x1=Math.min(w-1,Math.floor(left+maxX+.001));
        const y0=Math.max(0,Math.ceil(top+minY-.001)),y1=Math.min(h-1,Math.floor(top+maxY+.001));
        for(let py=y0;py<=y1;py++){
          let u=(x0-left)*a+(py-top)*b,v=(x0-left)*c+(py-top)*d;
          let index=py*w+x0;
          for(let px=x0;px<=x1;px++,index++,u+=a,v+=c){
            if(u<-.0001||v<-.0001||u>1.0001||v>1.0001)continue;
            const distance=D+u*uZ+v*vZ;
            if(depth[index]<=distance){depth[index]=distance;pixels[index]=f[5]}
          }
        }
      }
    }
    render(faces,0);render(heart,reduce.matches?0:.64*Math.sin(t*.0028));
    ctx.putImageData(frame,0,0);
  }
  let startX=null,origin,visible=false,raf=0,prev=-100,dirty=true;
  const originals=eyes.map(f=>f[5]);
  function request(){if(!raf&&visible)raf=requestAnimationFrame(renderFrame)}
  function renderFrame(t){
    raf=0;
    if(!visible)return;
    const animate=!reduce.matches;
    if(dirty||animate&&t-prev>=83){
      const blink=animate&&t%5750<138;
      if(blink!==closing){eyes.forEach((f,i)=>f[5]=blink?shade(orange,1):originals[i]);closing=blink}
      draw(t);dirty=false;prev=t;
    }
    if(animate)request();
  }
  function turn(next){
    angle=next;dirty=true;request();
    const degrees=(Math.round((angle-initial)*180/Math.PI)%360+360)%360;
    canvas.setAttribute('aria-valuenow',degrees);
    canvas.setAttribute('aria-valuetext',degrees+' degrees');
    reset.hidden=degrees===0;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);startX=e.clientX;origin=angle;
  });
  canvas.addEventListener('pointermove',e=>{
    if(startX===null||!e.isPrimary||!(e.buttons&1))return;
    turn(origin-(e.clientX-startX)*Math.PI*2/canvas.clientWidth);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{startX=null});
  canvas.addEventListener('keydown',e=>{
    const keys={ArrowLeft:angle-Math.PI/12,ArrowRight:angle+Math.PI/12,ArrowDown:angle-Math.PI/12,ArrowUp:angle+Math.PI/12,Home:initial,End:initial+359*Math.PI/180};
    if(Object.hasOwn(keys,e.key)){e.preventDefault();turn(keys[e.key])}
  });
  reset.addEventListener('click',()=>{turn(initial);canvas.focus({preventScroll:true})});
  reduce.addEventListener('change',()=>{dirty=true;request()});
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;request()},{rootMargin:'120px'}).observe(canvas);
})();
