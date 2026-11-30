// One-time rebuild of the six existing slipper meshes. Both the inner footbed
// and the hollow upper share a real shoe outline and a common local pivot.
function slipperWidth(z){const t=z/45;return Math.sqrt(Math.max(0,1-t*t))*(21.5-2.5*t);}
function slipperSole(profile,padded=false){
 const v=[],uv=[],idx=[],n=48;
 for(let r=0;r<profile.length;r++)for(let j=0;j<n;j++){
  const a=j*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a),[y,scale]=profile[r];
  v.push(s*(21.5-2.5*c)*scale,y+(padded?.8*Math.max(0,c)*scale:0),c*45*scale);uv.push(j/n,r/(profile.length-1));
 }
 for(let r=0;r<profile.length-1;r++)for(let j=0;j<n;j++){const a=r*n+j,b=r*n+(j+1)%n,c=(r+1)*n+j,d=(r+1)*n+(j+1)%n;idx.push(a,b,c,b,d,c);}
 for(const end of [0,profile.length-1]){const center=v.length/3;v.push(0,profile[end][0],0);uv.push(.5,.5);for(let j=0;j<n;j++){const a=end*n+j,b=end*n+(j+1)%n;idx.push(center,...(end?[a,b]:[b,a]));}}
 return {vertices:v,indices:idx,uvs:uv};
}
const slipperProfile=[[-44,.8],[-41,6],[-34,13],[-23,19],[-8,21],[6,20],[12,18]];
function slipperRise(z){let i=0;while(i<slipperProfile.length-2&&z>slipperProfile[i+1][0])i++;const a=slipperProfile[i],b=slipperProfile[i+1],t=(z-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t;}
function slipperUpper(){
 const v=[],uv=[],idx=[],rows=28,cols=24,stride=(rows+1)*(cols+1);
 for(let layer=0;layer<2;layer++)for(let r=0;r<=rows;r++)for(let j=0;j<=cols;j++){
  const z=-44+r*2,a=j*Math.PI/cols,width=slipperWidth(z)*.98,rx=Math.max(.5,width-(layer?2:0)),height=Math.max(.6,slipperRise(z)-(layer?2.3:0));
  const x=rx*Math.cos(a),arch=Math.pow(Math.sin(a),.9),wrinkle=.6*Math.sin(z*.19+x*.08)*arch*arch;
  v.push(x,7.7+(layer?.5:0)+height*arch+wrinkle,z);uv.push(j/cols,r/rows);
 }
 for(let layer=0;layer<2;layer++)for(let r=0;r<rows;r++)for(let j=0;j<cols;j++){
  const a=layer*stride+r*(cols+1)+j,b=a+1,c=a+cols+1,d=c+1;idx.push(...(layer?[a,c,b,b,c,d]:[a,b,c,b,d,c]));
 }
 for(let j=0;j<cols;j++)for(const r of [0,rows]){const a=r*(cols+1)+j,b=a+1;idx.push(...(r?[a,b,a+stride,b,b+stride,a+stride]:[a,a+stride,b,b,a+stride,b+stride]));}
 for(let r=0;r<rows;r++)for(const j of [0,cols]){const a=r*(cols+1)+j,b=a+cols+1;idx.push(...(j?[a,a+stride,b,b,a+stride,b+stride]:[a,b,a+stride,b,b+stride,a+stride]));}
 return {vertices:v,indices:idx,uvs:uv};
}
function slipperTube(points,radius){
 const v=[],idx=[],n=8;
 for(let i=0;i<points.length;i++){
  const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],d=b.map((x,j)=>x-a[j]),len=Math.hypot(...d)||1,t=d.map(x=>x/len),ref=Math.abs(t[1])>.9?[1,0,0]:[0,1,0];
  let u=[t[1]*ref[2]-t[2]*ref[1],t[2]*ref[0]-t[0]*ref[2],t[0]*ref[1]-t[1]*ref[0]],l=Math.hypot(...u);u=u.map(x=>x/l);const q=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
  for(let j=0;j<n;j++){const c=Math.cos(j*Math.PI*2/n)*radius,s=Math.sin(j*Math.PI*2/n)*radius;v.push(...p.map((x,k)=>x+u[k]*c+q[k]*s));}
  if(i)for(let j=0;j<n;j++){const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n,c=i*n+j,d=i*n+(j+1)%n;idx.push(a,b,c,b,d,c);}
 }
 for(const end of [0,points.length-1]){const center=v.length/3;v.push(...points[end]);for(let j=0;j<n;j++){const a=end*n+j,b=end*n+(j+1)%n;idx.push(center,...(end?[a,b]:[b,a]));}}
 return {vertices:v,indices:idx};
}
function slipperPart(name,g,material,parent){setGeometry(name,g);select(name);applyMaterial(material);moveInto(parent);position({x:0,y:0,z:0});rotation({x:0,y:0,z:0});visibility({side:'front',flatShading:false});shadows({cast:true,receive:true});}
select('Interior Slipper Sole -75');createMaterial('Slippers Soft Felt');color('#d6c6a9');shading({category:'physical',roughness:1,metalness:0,reflectivity:.03,sheen:.2,sheenColor:'#e6d9c2',sheenRoughness:1,bumpMap:'texture',bumpMapIntensity:.08});layer('light',{alpha:1});layer('texture',{alpha:.18});
createMaterial('Slippers Padded Footbed');color('#b8a58a');
createMaterial('Slippers Suede Sole');color('#8e7b62');layer('texture',{alpha:.1});
createMaterial('Slippers Cream Binding');color('#e4d6bd');layer('texture',{alpha:.12});
for(const [label,x,z,yaw] of [[-75,-75,300,-7],[-15,-15,306,8]]){
 const shoe=add('Empty');rename('Interior Slipper Pair '+label);moveInto('Interior Slippers');position({x:0,y:0,z:0});
 slipperPart('Interior Slipper Sole '+label,slipperSole([[.5,.94],[1.4,1],[4.4,1],[5.4,.96]]),'Slippers Suede Sole',shoe);
 slipperPart('Interior Slipper Opening '+label,slipperSole([[4.8,.94],[6.8,.95],[8,.9],[8.9,.64],[9.3,.25]],true),'Slippers Padded Footbed',shoe);
 slipperPart('Interior Slipper Toe '+label,slipperUpper(),'Slippers Soft Felt',shoe);
 const cuff=[];for(let j=0;j<=32;j++){const a=j*Math.PI/32;cuff.push([slipperWidth(12)*.98*Math.cos(a),7.9+18*Math.pow(Math.sin(a),.9),12.3]);}
 customMesh(slipperTube(cuff,1.3));rename('Interior Slipper Cuff '+label);applyMaterial('Slippers Cream Binding');moveInto(shoe);position({x:0,y:0,z:0});rotation({x:0,y:0,z:0});shadows({cast:true,receive:true});
 const welt=[];for(let j=0;j<=64;j++){const a=j*Math.PI*2/64,c=Math.cos(a);welt.push([Math.sin(a)*(21.5-2.5*c)*.97,5.6,c*45*.97]);}
 customMesh(slipperTube(welt,.55));rename('Interior Slipper Welt '+label);applyMaterial('Slippers Soft Felt');moveInto(shoe);position({x:0,y:0,z:0});rotation({x:0,y:0,z:0});shadows({cast:false,receive:false});
 select(shoe);position({x,y:0,z});rotation({y:yaw});
}
// Sit on the rug's left side, clear of the bed legs, Milo's feet and the fringe.
select('Interior Slippers');position({x:-100,y:6.6,z:15});
unselect();
