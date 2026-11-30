// Soft fitted sheets and pinched, filled pillows. Reuses the moving meshes and
// their original anchors, including the daybed pillow used by the story.
function bedGrid(nu,nv,point){
 const v=[],uv=[],idx=[],stride=(nu+1)*(nv+1);
 for(let layer=0;layer<2;layer++)for(let r=0;r<=nv;r++)for(let c=0;c<=nu;c++){v.push(...point(c/nu*2-1,r/nv*2-1,layer));uv.push(c/nu,r/nv);}
 for(let layer=0;layer<2;layer++)for(let r=0;r<nv;r++)for(let c=0;c<nu;c++){
  const a=layer*stride+r*(nu+1)+c,b=a+1,e=a+nu+1,d=e+1;idx.push(...(layer?[a,b,e,b,d,e]:[a,e,b,b,e,d]));
 }
 for(let c=0;c<nu;c++)for(const r of [0,nv]){const a=r*(nu+1)+c,b=a+1;idx.push(...(r?[a,a+stride,b,b,a+stride,b+stride]:[a,b,a+stride,b,b+stride,a+stride]));}
 for(let r=0;r<nv;r++)for(const c of [0,nu]){const a=r*(nu+1)+c,b=a+nu+1;idx.push(...(c?[a,b,a+stride,b,b+stride,a+stride]:[a,a+stride,b,b,a+stride,b+stride]));}
 return {vertices:v,indices:idx,uvs:uv};
}
function bedTube(paths,radius){
 const v=[],idx=[],n=8;
 for(const path of paths){const start=v.length/3;
  for(let i=0;i<path.length;i++){
   const p=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],d=b.map((x,j)=>x-a[j]),len=Math.hypot(...d)||1,t=d.map(x=>x/len),ref=Math.abs(t[1])>.9?[1,0,0]:[0,1,0];
   let u=[t[1]*ref[2]-t[2]*ref[1],t[2]*ref[0]-t[0]*ref[2],t[0]*ref[1]-t[1]*ref[0]],l=Math.hypot(...u);u=u.map(x=>x/l);const q=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
   for(let j=0;j<n;j++){const c=Math.cos(j*Math.PI*2/n)*radius,s=Math.sin(j*Math.PI*2/n)*radius;v.push(...p.map((x,k)=>x+u[k]*c+q[k]*s));}
   if(i)for(let j=0;j<n;j++){const a=start+(i-1)*n+j,b=start+(i-1)*n+(j+1)%n,c=start+i*n+j,d=start+i*n+(j+1)%n;idx.push(a,b,c,b,d,c);}
  }
  for(const end of [0,path.length-1]){const center=v.length/3;v.push(...path[end]);for(let j=0;j<n;j++){const a=start+end*n+j,b=start+end*n+(j+1)%n;idx.push(center,...(end?[a,b]:[b,a]));}}
 }
 return {vertices:v,indices:idx};
}
function bedPillow(w,d,h){return bedGrid(32,20,(u,v,layer)=>{
 const x=u*w/2*(1-.09*Math.pow(Math.abs(v),10)),z=v*d/2*(1-.06*Math.pow(Math.abs(u),10));
 const fill=Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.53),edge=1.3*Math.sin(v*18+u*4)*Math.pow(Math.abs(u),8);
 const crease=2.4*Math.exp(-Math.pow((x-w*.32-.25*z)/8,2)-Math.pow((z+d*.18)/(d*.35),2))+1.7*Math.exp(-Math.pow((x+w*.28+.3*z)/9,2)-Math.pow((z-d*.2)/(d*.4),2));
 const y=(layer?-1:1)*(3.5+(h/2-3.5)*fill)+edge-(layer?0:crease);
 return [x,y,z];
});}
function bedMattress(w,d,h){return bedGrid(24,32,(u,v,layer)=>{
 const x=u*w/2*(1-.035*Math.pow(Math.abs(v),12)),z=v*d/2*(1-.018*Math.pow(Math.abs(u),12)),fill=Math.pow(Math.max(0,(1-Math.pow(u,8))*(1-Math.pow(v,8))),.3);
 const gather=.8*Math.sin(v*26+u*5)*Math.pow(Math.abs(u),10)+.65*Math.sin(u*22)*Math.pow(Math.abs(v),10);
 return [x,(layer?-1:1)*h/2*(.78+.22*fill)+gather,z];
});}
function bedPillowEdge(w,d){const p=[];for(const side of [0,1,2,3])for(let i=0;i<=24;i++){
 const t=i/24*2-1,u=side===0?t:side===1?1:side===2?-t:-1,v=side===0?-1:side===1?t:side===2?1:-t;
 p.push([u*w/2*(1-.09*Math.pow(Math.abs(v),10)),1.3*Math.sin(v*18+u*4)*Math.pow(Math.abs(u),8),v*d/2*(1-.06*Math.pow(Math.abs(u),10))]);
}return p;}
function bedResetMesh(name,g,mat){setGeometry(name,g);select(name);applyMaterial(mat);visibility({side:'front',flatShading:false});shadows({cast:true,receive:true});}
select('Interior Cot Mattress');createMaterial('Bed Warm Fitted Linen');color('#cfc0a6');shading({category:'physical',roughness:.96,metalness:0,reflectivity:.06,bumpMap:'texture',bumpMapIntensity:.12});layer('light',{alpha:1});
createMaterial('Bed Pillow Linen');color('#dac9ac');
createMaterial('Bed Ochre Pillow Linen');color('#b18b5b');
select('Interior Cot Piped Edge');createMaterial('Bed Soft Piping');color('#bca98d');shading({category:'physical',roughness:1,metalness:0,reflectivity:.03});layer('light',{alpha:1});
bedResetMesh('Interior Cot Mattress',bedMattress(275,423,44),'Bed Warm Fitted Linen');
bedResetMesh('Interior Bed Mattress',bedMattress(305,515,34),'Bed Warm Fitted Linen');
bedResetMesh('Interior Daybed Pillow',bedPillow(207,106,52),'Bed Pillow Linen');
bedResetMesh('Interior Bed Ochre Pillow',bedPillow(239,118,54),'Bed Ochre Pillow Linen');
setGeometry('Interior Pillow Seam',bedTube([bedPillowEdge(207,106)],.65));select('Interior Pillow Seam');applyMaterial('Bed Soft Piping');moveInto('Interior Daybed Pillow');position({x:0,y:0,z:0});rotation({x:0,y:0,z:0});shadows({cast:false,receive:false});
const seam=customMesh(bedTube([bedPillowEdge(239,118)],.65));rename('Interior Bed Pillow Seam');applyMaterial('Bed Soft Piping');moveInto('Interior Bed Ochre Pillow');position({x:0,y:0,z:0});rotation({x:0,y:0,z:0});shadows({cast:false,receive:false});
const edge=[];for(let i=0;i<=100;i++){const a=i*Math.PI*2/100,c=Math.cos(a),s=Math.sin(a);edge.push([Math.sign(c)*Math.pow(Math.abs(c),.18)*136.5,71+Math.sin(a*5)*.35,Math.sign(s)*Math.pow(Math.abs(s),.18)*210]);}
setGeometry('Interior Cot Piped Edge',bedTube([edge],.8));select('Interior Cot Piped Edge');position({x:0,y:0,z:0});applyMaterial('Bed Soft Piping');
// An actual slim platform with space beneath it, rather than a solid plinth.
select('Interior Bed Timber Base');geometry({height:23,cornerRadius:4});position({x:0,y:45,z:0});
for(const x of [-130,130])for(const z of [-230,230]){mesh('Cube',{width:23,height:36,depth:25,cornerRadius:3,cornerSegments:5});rename('Interior Bed Leg '+x+' '+z);applyMaterial('Interior Walnut');moveInto('Interior Rust Bed');position({x,y:18,z});shadows({cast:true,receive:true});}
unselect();
