// Apply after interior batches 01–11. Reshape existing bulbs in place so their
// names, staged switch-on, materials and garland membership stay intact.
const starOutline=[];
for(let i=0;i<10;i++){
 const a=Math.PI/2+i*Math.PI/5,r=i%2?8.7:18;
 starOutline.push([Math.cos(a)*r,Math.sin(a)*r]);
}
// Small rounded corners keep the stars soft while retaining five clear points.
const contour=[];
for(let i=0;i<10;i++){
 const p=starOutline[i],a=starOutline[(i+9)%10],b=starOutline[(i+1)%10],cut=i%2?.09:.065;
 const before=[p[0]+(a[0]-p[0])*cut,p[1]+(a[1]-p[1])*cut],after=[p[0]+(b[0]-p[0])*cut,p[1]+(b[1]-p[1])*cut];
 for(let j=0;j<=4;j++){
  const t=j/4,u=1-t;
  contour.push([u*u*before[0]+2*u*t*p[0]+t*t*after[0],u*u*before[1]+2*u*t*p[1]+t*t*after[1]]);
 }
}
const vertices=[],indices=[],n=contour.length,rings=[[.92,3.8],[1,2.5],[1,-2.5],[.92,-3.8]];
for(const [size,z] of rings)for(const [x,y] of contour)vertices.push(x*size,y*size,z);
for(let ring=0;ring<rings.length-1;ring++)for(let j=0;j<n;j++){
 const a=ring*n+j,b=ring*n+(j+1)%n,c=(ring+1)*n+j,d=(ring+1)*n+(j+1)%n;
 indices.push(a,c,b,b,c,d);
}
// Gently pillowed front and back diffusers, closed on every side.
const front=vertices.length/3;vertices.push(0,0,4.4);
const back=vertices.length/3;vertices.push(0,0,-4.4);
for(let j=0;j<n;j++){
 indices.push(front,j,(j+1)%n);
 indices.push(back,3*n+(j+1)%n,3*n+j);
}
for(let i=0;i<48;i++){
 const name='Interior Golden Bulb '+i,socket=select('Interior Bulb Socket '+i)[0];
 setGeometry(name,{vertices,indices});
 select(name);position({y:socket.position.y-27.3});rotation({x:0,y:11,z:(i%3-1)*4});
 visibility({flatShading:false,side:'front'});shadows({cast:false,receive:false});
}
unselect();
