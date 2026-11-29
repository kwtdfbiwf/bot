// One-time Spline authoring pass; safe to rerun without duplicating details.
function detailTube(paths,radius=.55){
 const vertices=[],indices=[],normals=[],sides=8;
 for(const points of paths){
   const offset=vertices.length/3;
   for(let i=0;i<points.length;i++){
     const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
     const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],length=Math.hypot(dx,dy,dz)||1;
     const t=[dx/length,dy/length,dz/length],ref=Math.abs(t[1])>.9?[1,0,0]:[0,1,0];
     let u=[t[1]*ref[2]-t[2]*ref[1],t[2]*ref[0]-t[0]*ref[2],t[0]*ref[1]-t[1]*ref[0]],n=Math.hypot(...u);u=u.map(v=>v/n);
     const v=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
     for(let j=0;j<sides;j++){
       const c=Math.cos(j*Math.PI*2/sides),s=Math.sin(j*Math.PI*2/sides),nx=u[0]*c+v[0]*s,ny=u[1]*c+v[1]*s,nz=u[2]*c+v[2]*s;
       vertices.push(p[0]+nx*radius,p[1]+ny*radius,p[2]+nz*radius);normals.push(nx,ny,nz);
       if(i){const a=offset+(i-1)*sides+j,b=offset+(i-1)*sides+(j+1)%sides,c=offset+i*sides+j,d=offset+i*sides+(j+1)%sides;indices.push(a,b,c,b,d,c);}
     }
   }
   // Closed ends keep every stroke a solid, depth-writing mesh.
   for(const end of [0,points.length-1]){
     const center=vertices.length/3,p=points[end],q=points[end===0?1:end-1],sign=end===0?-1:1;
     const a=points[Math.max(0,end-1)],b=points[Math.min(points.length-1,end+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1;
     vertices.push(...p);normals.push(sign*(b[0]-a[0])/l,sign*(b[1]-a[1])/l,sign*(b[2]-a[2])/l);
     for(let j=0;j<sides;j++){const a=offset+end*sides+j,b=offset+end*sides+(j+1)%sides;if(end===0)indices.push(center,b,a);else indices.push(center,a,b);}
   }
 }
 return {vertices,indices,normals};
}
function detailSurface(u,v,a,b,c,r){
 const du=Math.max(0,Math.abs(u)-(a/2-r)),dv=Math.max(0,Math.abs(v)-(b/2-r));
 return c/2-r+Math.sqrt(Math.max(0,r*r-du*du-dv*dv))+.08;
}
function detailFace(points,w,h,d,r){return points.map(p=>[p[0],p[1],detailSurface(p[0],p[1],w,h,d,r)]);}
function detailTop(points,w,h,d,r){return points.map(p=>[p[0],detailSurface(p[0],p[1],w,d,h,r),p[1]]);}
function detailSide(points,w,h,d,r,side){return points.map(p=>[side*detailSurface(p[1],p[0],d,h,w,r),p[0],p[1]]);}
function detailPut(name,parent,paths,radius,material){
 const g=detailTube(paths,radius),existing=select(name);
 if(existing.length)setGeometry(name,g);else{customMesh(g);rename(name);}
 select(name);applyMaterial(material);moveInto(parent);position({x:0,y:0,z:0});rotation({x:0,y:0,z:0});
 visibility({side:'front',flatShading:false});shadows({cast:false,receive:false});
}
// Dedicated plain materials avoid the contour pass that previously leaked room edges.
select('Head Mouth');createMaterial('Milo Fine Panel Lines');color('#625e59');removeLayer('outline');opacity(1);shading({category:'physical',roughness:.85,metalness:0});layer('light',{alpha:1,alphaOverride:1});
createMaterial('Milo Soft Wear');color('#b4ab9b');
createMaterial('Milo Screw Slots');color('#84909e');
select('Head Mouth');applyMaterial('Graphite');
// The reference mouth is two shallow curves meeting at a soft central peak.
const smile=[];
for(let half=0;half<2;half++)for(let i=0;i<=24;i++){
 if(half&&i===0)continue;
 const t=i/24,u=1-t,x=(half?0:-11)+11*t;
 const y=u*u*u*.55+3*u*u*t*(-2.2)+3*u*t*t*(-2.2)+t*t*t*.55;
 smile.push([x,y,0]);
}
setGeometry('Head Mouth',detailTube([smile],.72));
select('Head Mouth');position({x:0,y:50,z:77});
// Two bent seams continue over the helmet's roof and around its front chamfer.
const helmet=[];
for(const x of [-44,43]){
 const top=detailTop([[x-8,-59],[x-8,-37],[x,-29],[x,0],[x,36],[x,49]],188,157,138,20);
 for(let i=1;i<=10;i++){const a=i/10*Math.PI/2;top.push([x,58.5+20*Math.cos(a),49+20*Math.sin(a)+.08]);}
 helmet.push(top);
}
helmet.push(detailFace([[-63,-59],[-55,-65],[-55,-75]],188,157,138,20));
helmet.push(detailFace([[58,-59],[51,-65],[51,-75]],188,157,138,20));
for(const side of [-1,1]){
 helmet.push(detailSide([[64,-39],[48,-39],[40,-47],[-39,-47],[-49,-39]],188,157,138,20,side));
 helmet.push(detailSide([[53,16],[53,37],[42,42]],188,157,138,20,side));
}
detailPut('Milo Detail Helmet Seams','Head Shell',helmet,.6,'Milo Fine Panel Lines');
// A small rectangular service hatch on top, inset from the curved edges.
detailPut('Milo Detail Crown Hatch','Head Shell',[detailTop([[19,-20],[38,-20],[38,-7],[19,-7],[19,-20]],188,157,138,20)],.45,'Milo Fine Panel Lines');
const wear=[];
for(const side of [-1,1])for(let i=0;i<3;i++)wear.push(detailFace([[side*(72+i*3),-47+i*.7],[side*(74+i*3),-42+i*.7]],188,157,138,20));
detailPut('Milo Detail Helmet Wear','Head Shell',wear,.65,'Milo Soft Wear');
// Slots across the existing corner screws, and three service ticks on each ear.
const slots=[],ears=[];
for(const side of [-1,1])for(const y of [30,138])slots.push([[side*70-1.6,y-1.2,80.12],[side*70+1.6,y+1.2,80.12]]);
for(const side of [-1,1])for(const degrees of [25,145,265]){const a=degrees*Math.PI/180;ears.push([[side*115.12,89+18*Math.cos(a),-9+18*Math.sin(a)],[side*115.12,89+21*Math.cos(a),-9+21*Math.sin(a)]]);}
detailPut('Milo Detail Screw Slots','Robot Head Pivot',slots,.34,'Milo Screw Slots');
detailPut('Milo Detail Ear Ticks','Robot Head Pivot',ears,.45,'Milo Fine Panel Lines');
const chest=[
 [[-44,28],[-31,28],[-31,22]],[ [44,28],[31,28],[31,22]],
 [[-46,-9],[-44,-20],[-29,-27],[-27,-35]],[[46,-9],[44,-20],[29,-27],[27,-35]],
 [[-39,25],[-35,25],[-35,23],[-39,23],[-39,25]],[[39,25],[35,25],[35,23],[39,23],[39,25]]
];
detailPut('Milo Detail Chest Panels','Body Chest',chest.map(p=>detailFace(p,108,80,64,11)),.5,'Milo Fine Panel Lines');
detailPut('Milo Detail Chest Wear','Body Chest',[[[-28,-12],[-25,-13],[-24,-11]],[[26,10],[29,9]]].map(p=>detailFace(p,108,80,64,11)),.65,'Milo Soft Wear');
detailPut('Milo Detail Pelvis Panel','Body Pelvis',[[[-26,-9],[-21,-15],[21,-15],[26,-9]]].map(p=>detailFace(p,72,46,48,8)),.5,'Milo Fine Panel Lines');
for(const side of [-1,1]){
 const arm='Arm '+side,leg='Leg '+side;
 detailPut('Milo Detail Forearm '+side,arm+' Forearm',[
   [[-10,14],[8,14],[12,9]],[[-11,-8],[-11,-13],[-6,-17]],[[1,-14],[8,-14],[8,-16],[1,-16],[1,-14]]
 ].map(p=>detailFace(p,37,48,35,7)),.44,'Milo Fine Panel Lines');
 detailPut('Milo Detail Shoulder '+side,arm+' Shoulder Armor',[[[-9,5],[-4,8],[7,8]]].map(p=>detailFace(p,34,23,40,5)),.42,'Milo Fine Panel Lines');
 detailPut('Milo Detail Thigh '+side,leg+' Thigh Plate',[
   [[-4,-1],[4,-1],[4,-3],[-4,-3],[-4,-1]],[[-13,5],[-11,2]],[[13,5],[11,2]]
 ].map(p=>detailFace(p,37,18,13,4)),.38,'Milo Fine Panel Lines');
 detailPut('Milo Detail Shin '+side,leg+' Shin',[[[-14,11],[-14,-9],[-9,-13]],[[14,11],[14,4]]].map(p=>detailFace(p,36,35,36,5)),.42,'Milo Fine Panel Lines');
 detailPut('Milo Detail Foot '+side,leg+' Foot',[detailTop([[-15,-9],[-15,3],[-10,7],[10,7],[15,3],[15,-9]],45,15,61,5)],.46,'Milo Fine Panel Lines');
}
unselect();
