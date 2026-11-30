// One-time refinement after 14-room-depth. Existing boot meshes keep their
// names; each shoe gains its own local pivot and a few sewn construction parts.
const bootRings=[[10,28,-27,76],[18,28,-27,75],[29,27,-26,70],[36,25,-25,53],[44,24,-24,36],[54,24,-24,24],[78,25,-26,23],[84,25.5,-26,24]];
function bootLoft(rings,closedProfile=false,openBottom=false){
 const v=[],idx=[],n=40;
 for(const [y,rx,back,front] of rings)for(let j=0;j<n;j++){
  const a=j*Math.PI*2/n,c=Math.cos(a),z=(front+back)/2+(front-back)/2*c;
  v.push(Math.sin(a)*rx,y,z);
 }
 const rows=closedProfile?rings.length:rings.length-1;
 for(let r=0;r<rows;r++)for(let j=0;j<n;j++){
  const a=r*n+j,b=r*n+(j+1)%n,c=((r+1)%rings.length)*n+j,d=((r+1)%rings.length)*n+(j+1)%n;
  idx.push(a,b,c,b,d,c);
 }
 if(!closedProfile)for(const end of [0,rings.length-1]){
  if(openBottom&&end===0)continue;
  const ring=rings[end],center=v.length/3;v.push(0,ring[0],(ring[2]+ring[3])/2);
  for(let j=0;j<n;j++){const a=end*n+j,b=end*n+(j+1)%n;idx.push(center,...(end?[a,b]:[b,a]));}
 }
 return {vertices:v,indices:idx};
}
function bootFront(x,y){
 let i=0;while(i<bootRings.length-2&&y>bootRings[i+1][0])i++;
 const a=bootRings[i],b=bootRings[i+1],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
 const rx=a[1]+(b[1]-a[1])*t,back=a[2]+(b[2]-a[2])*t,front=a[3]+(b[3]-a[3])*t;
 return (front+back)/2+(front-back)/2*Math.sqrt(Math.max(0,1-x*x/(rx*rx)));
}
function bootTongue(){
 const v=[],idx=[],rows=[29,36,44,54,66,78,86],cols=10,stride=rows.length*(cols+1);
 for(let layer=0;layer<2;layer++)for(const y of rows)for(let c=0;c<=cols;c++){
  const half=y>82?10:14,x=(c/cols*2-1)*half;v.push(x,y,bootFront(x,Math.min(y,84))+1.1-layer*1.6);
 }
 for(let layer=0;layer<2;layer++)for(let r=0;r<rows.length-1;r++)for(let c=0;c<cols;c++){
  const a=layer*stride+r*(cols+1)+c,b=a+1,d=a+cols+2,e=a+cols+1;idx.push(...(layer?[a,e,b,b,e,d]:[a,b,e,b,d,e]));
 }
 for(let r=0;r<rows.length-1;r++)for(const c of [0,cols]){const a=r*(cols+1)+c,b=a+cols+1;idx.push(a,a+stride,b,b,a+stride,b+stride);}
 for(let c=0;c<cols;c++)for(const r of [0,rows.length-1]){const a=r*(cols+1)+c,b=a+1;idx.push(a,b,a+stride,b,b+stride,a+stride);}
 return {vertices:v,indices:idx};
}
function bootPut(name,g,mat,parent){setGeometry(name,g);select(name);applyMaterial(mat);moveInto(parent);position({x:0,y:0,z:0});rotation({x:0,y:0,z:0});shadows({cast:true,receive:true});}
select('Interior Boot Ankle 356');createMaterial('Boots Warm Leather');color('#916449');shading({category:'physical',roughness:.86,metalness:0});layer('light',{alpha:1});
createMaterial('Boots Dark Lining');color('#49372d');shading({category:'physical',roughness:1,metalness:0});
createMaterial('Boots Rubber Sole');color('#40332d');shading({category:'physical',roughness:1,metalness:0});
createMaterial('Boots Welt');color('#805d43');shading({category:'physical',roughness:.95,metalness:0});
createMaterial('Boots Linen Laces');color('#cdbb98');shading({category:'physical',roughness:1,metalness:0});
createMaterial('Boots Stitching');color('#b4926d');shading({category:'physical',roughness:1,metalness:0});
for(const [label,x,z,yaw] of [[356,290,143,-9],[442,362,163,9]]){
 const shoe=add('Empty');rename('Interior Boot Pair '+label);position({x:0,y:0,z:0});moveInto('Interior Boots');
 bootPut('Interior Boot Sole '+label,bootLoft([[.6,28.5,-29,77],[2.5,30.5,-30,79],[8.5,30.5,-30,79],[11,29.5,-29,78]]),'Boots Rubber Sole',shoe);
 bootPut('Interior Boot Ankle '+label,bootLoft([...bootRings,[84,22,-22.5,20.5],[57,21,-21,21]]),'Boots Warm Leather',shoe);
 bootPut('Interior Boot Toe '+label,bootTongue(),'Boots Warm Leather',shoe);
 bootPut('Interior Boot Opening '+label,bootLoft([[80,26,-26,24],[84,27,-27,25],[87,26,-26,24],[87,22,-22,20],[83,21.8,-21.8,19.8],[58,20.8,-21,20]],false,true),'Boots Dark Lining',shoe);
 const welt=customMesh(bootLoft([[10.3,29.8,-29.3,78.3],[13.5,29.8,-29.3,78.3],[13.5,27.7,-27,76],[10.3,27.7,-27,76]],true));rename('Interior Boot Welt '+label);applyMaterial('Boots Welt');position({x:0,y:0,z:0});moveInto(shoe);
 select(shoe);position({x,y:0,z});rotation({y:yaw});
}
unselect();
