// Final surface pass, after 12-star-fairy-lights. Dedicated materials keep
// furniture, bedding and Milo's colours separate from the room surfaces.
function drawRoomOak(ctx,{size,rng}){
 ctx.fillStyle='#b18e67';ctx.fillRect(0,0,size,size);
 // Broad growth bands remain visible at the in-room viewing distance.
 for(let i=0;i<46;i++){
  const y=(i+.4)*size/46,phase=rng()*Math.PI*2;
  ctx.strokeStyle=i%3?'rgba(83,48,25,.065)':'rgba(246,216,165,.13)';ctx.lineWidth=5+rng()*15;
  ctx.beginPath();
  for(let j=0;j<=48;j++){const x=j*size/48,yy=y+Math.sin(j*Math.PI/24+phase)*size*.006+Math.sin(j*Math.PI/8+phase)*size*.002;if(j)ctx.lineTo(x,yy);else ctx.moveTo(x,yy);}
  ctx.stroke();
 }
 const knots=[[.27,.32,.12,.035],[.73,.78,.095,.03]];
 for(let i=0;i<88;i++){
  const y=(i+.3+rng()*.35)*size/88,phase=rng()*Math.PI*2;
  ctx.strokeStyle=i%4?'rgba(77,43,22,.17)':'rgba(245,216,172,.27)';ctx.lineWidth=.6+rng()*2.2;
  ctx.beginPath();
  for(let j=0;j<=72;j++){
   const x=j*size/72;let yy=y+Math.sin(j*Math.PI/36+phase)*size*.003;
   for(const k of knots){const dy=y-k[1]*size,dx=x-k[0]*size;yy+=(dy<0?-1:1)*size*.05*Math.exp(-Math.pow(dx/(size*.16),2)-Math.pow(dy/(size*.10),2));}
   if(j)ctx.lineTo(x,yy);else ctx.moveTo(x,yy);
  }ctx.stroke();
 }
 for(const k of knots){
  for(let ring=10;ring>=0;ring--){
   ctx.strokeStyle=ring%3?'rgba(84,47,24,.28)':'rgba(237,202,151,.25)';ctx.lineWidth=1.3+rng();ctx.beginPath();
   ctx.ellipse(k[0]*size,k[1]*size,(.009+ring*.009)*size,(.005+ring*.006)*size,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.fillStyle='rgba(78,44,24,.3)';ctx.beginPath();ctx.ellipse(k[0]*size,k[1]*size,size*.009,size*.003,0,0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<1900;i++){
  const x=rng()*size,y=rng()*size;
  ctx.strokeStyle=i%2?'rgba(62,34,18,.10)':'rgba(255,231,194,.12)';ctx.lineWidth=.6+rng()*.9;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+rng()*15,y+rng()*.8);ctx.stroke();
 }
}
const floorOak=generateTexture('Room Oiled Oak Grain',drawRoomOak,1024);
const wallOak=generateTexture('Room Honey Oak Grain',drawRoomOak,1024);
const wool=generateTexture('Room Red Wool Pile',(ctx,{size,rng})=>{
 ctx.fillStyle='#963c37';ctx.fillRect(0,0,size,size);
 const cell=size/32;
 for(let row=0;row<32;row++)for(let col=0;col<32;col++){
  const x=(col+.3+rng()*.5)*cell,y=(row+.3+rng()*.5)*cell,r=3+rng()*3.5,angle=rng()*Math.PI;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.strokeStyle='rgba(65,23,21,.4)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,1,r*.7,r,0,.2,Math.PI*1.9);ctx.stroke();
  const shade=rng()*26;
  ctx.strokeStyle=`rgb(${153+shade},${65+shade*.65},${56+shade*.55})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,r*.7,r,0,.15,Math.PI*1.9);ctx.stroke();
  ctx.strokeStyle='rgba(224,151,126,.38)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(-.5,-.5,r*.7,r,0,Math.PI*.9,Math.PI*1.65);ctx.stroke();ctx.restore();
 }
 for(let i=0;i<2300;i++){
  const x=rng()*size,y=rng()*size;ctx.strokeStyle=i%2?'rgba(227,154,130,.18)':'rgba(63,22,22,.16)';ctx.lineWidth=.5+rng();
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+2,y-2,x+3+rng()*3,y+1);ctx.stroke();
 }
},512);
select('Interior Floor Plank 0 0');createMaterial('Room Oiled Floor Oak');color('#b18e67');
shading({category:'physical',roughness:.88,metalness:0,bumpMap:'texture',bumpMapIntensity:.2});
layer('texture',{image:floorOak.id,projection:'triplanar',size:[520,170],alpha:1});
for(let row=0;row<7;row++)for(let col=0;col<10;col++){select('Interior Floor Plank '+row+' '+col);applyMaterial('Room Oiled Floor Oak');}
select('Interior Back Wall Plank 0');createMaterial('Room Honey Wall Oak');color('#987047');
shading({category:'physical',roughness:.9,metalness:0,bumpMap:'texture',bumpMapIntensity:.18});
layer('texture',{image:wallOak.id,projection:'triplanar',size:[500,155],alpha:.9});
for(let i=0;i<19;i++){select('Interior Back Wall Plank '+i);applyMaterial('Room Honey Wall Oak');}
for(const side of [-1,1])for(let i=0;i<13;i++){select('Interior Sloped Ceiling '+side+' '+i);applyMaterial('Room Honey Wall Oak');}
select('Interior Ridge Timber');createMaterial('Room Dark Oak Beams');color('#76583b');
layer('texture',{image:wallOak.id,projection:'triplanar',size:[500,100],alpha:.72});
for(const side of [-1,1])for(const z of [-795,-230,410,1250]){select('Interior Roof Rafter '+side+' '+z);applyMaterial('Room Dark Oak Beams');}
for(const name of ['Interior Back Cross Beam','Interior Back Skirting']){select(name);applyMaterial('Room Dark Oak Beams');}
select('Interior Round Woven Rug');createMaterial('Room Red Wool');color('#a4443d');
shading({category:'physical',roughness:1,metalness:0,reflectivity:.04,bumpMap:'texture',bumpMapIntensity:.55});
layer('texture',{image:wool.id,projection:'triplanar',size:[110,110],alpha:1});
select('Home Rug Roll Cloth');applyMaterial('Room Red Wool');
select('Interior Rug Bound Edge');createMaterial('Room Red Rug Binding');color('#843831');
shading({category:'physical',roughness:1,metalness:0,bumpMap:'texture',bumpMapIntensity:.25});
layer('texture',{image:wool.id,projection:'triplanar',size:[65,65],alpha:.48});
select('Interior Rug Fringe 0');createMaterial('Room Rust Rug Yarn');color('#b26b58');
shading({category:'physical',roughness:1,metalness:0,bumpMap:'texture',bumpMapIntensity:.25});
layer('texture',{image:wool.id,projection:'triplanar',size:[45,45],alpha:.34});
for(let i=1;i<40;i++){select('Interior Rug Fringe '+i);applyMaterial('Room Rust Rug Yarn');}
for(const name of ['Home Thread Loop','Home Rug Roll End -235','Home Rug Roll End 235']){select(name);applyMaterial('Room Rust Rug Yarn');}
unselect();
