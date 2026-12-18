/* Pixel-space orthographic 3D renderer. A face is [x, y, z, axis, sign, rgba].
   Project each face onto two axes, interpolate its depth, and draw the nearest
   opaque pixel. The pixel buffer stays local even without WebGL. */
'use strict';
function voxelRenderer(canvas){
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  const w=canvas.width,h=canvas.height;
  const frame=ctx.createImageData(w,h),pixels=new Uint32Array(frame.data.buffer);
  const depth=new Float32Array(w*h);
  return function draw(angle,tilt,size,cy,layers){
    depth.fill(-1000);pixels.fill(0);
    const co=Math.cos(angle),si=Math.sin(angle),s=Math.sin(tilt),c=Math.cos(tilt);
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
        const left=w*.5+x*X[0]+z*Z[0],top=cy+x*X[1]+y*Y[1]+z*Z[1];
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
    for(const [faces,up] of layers)render(faces,up);
    ctx.putImageData(frame,0,0);
  };
}
