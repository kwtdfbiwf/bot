// Run once after 15-refined-boots. Prefix with that file's helper definitions
// through bootPut (before its material/build calls).
function bootTube(paths,radius){
 const v=[],idx=[],n=8;
 for(const path of paths){
  const start=v.length/3;
  for(let i=0;i<path.length;i++){
   const p=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],d=b.map((x,j)=>x-a[j]),len=Math.hypot(...d)||1,t=d.map(x=>x/len),ref=Math.abs(t[1])>.9?[1,0,0]:[0,1,0];
   let u=[t[1]*ref[2]-t[2]*ref[1],t[2]*ref[0]-t[0]*ref[2],t[0]*ref[1]-t[1]*ref[0]],l=Math.hypot(...u);u=u.map(x=>x/l);
   const q=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
   for(let j=0;j<n;j++){const c=Math.cos(j*Math.PI*2/n)*radius,s=Math.sin(j*Math.PI*2/n)*radius;v.push(...p.map((x,k)=>x+u[k]*c+q[k]*s));}
   if(i)for(let j=0;j<n;j++){const a=start+(i-1)*n+j,b=start+(i-1)*n+(j+1)%n,c=start+i*n+j,d=start+i*n+(j+1)%n;idx.push(a,b,c,b,d,c);}
  }
  for(const end of [0,path.length-1]){const center=v.length/3;v.push(...path[end]);for(let j=0;j<n;j++){const a=start+end*n+j,b=start+end*n+(j+1)%n;idx.push(center,...(end?[a,b]:[b,a]));}}
 }
 return {vertices:v,indices:idx};
}
function bootExtra(name,paths,r,material,parent){const o=customMesh(bootTube(paths,r));rename(name);applyMaterial(material);moveInto(parent);position({x:0,y:0,z:0});rotation({x:0,y:0,z:0});shadows({cast:true,receive:true});return o;}
for(const label of [356,442]){
 const shoe='Interior Boot Pair '+label;
 for(let row=0;row<4;row++){
  const paths=[];
  if(row<3)for(const side of [-1,1]){
   const p=[];for(let j=0;j<=12;j++){const t=j/12,x=side*(12-24*t),y=42+row*11+11*t;p.push([x,y,bootFront(x,y)+2]);}paths.push(p);
  }else{
   for(const side of [-1,1]){
    const p=[];for(let j=0;j<=20;j++){const a=j*Math.PI*2/20,x=side*(1+5*(1-Math.cos(a))),y=76+Math.sin(a)*3;p.push([x,y,bootFront(x,y)+3]);}paths.push(p);
    paths.push([[0,76,bootFront(0,76)+3],[side*6,72,bootFront(side*6,72)+3],[side*9,68,bootFront(side*9,68)+3]]);
   }
  }
  bootPut('Interior Boot Lace '+label+' '+row,bootTube(paths,.85),'Boots Linen Laces',shoe);
 }
 const eyelets=[];
 for(const y of [42,53,64,75])for(const side of [-1,1]){
  const p=[];for(let j=0;j<=16;j++){const a=j*Math.PI*2/16,x=side*13+Math.cos(a)*2,yy=y+Math.sin(a)*2;p.push([x,yy,bootFront(x,yy)+1.2]);}eyelets.push(p);
 }
 bootExtra('Interior Boot Eyelets '+label,eyelets,.65,'Interior Brass',shoe);
 const seams=[];
 for(const a of [2.05,4.23])seams.push(bootRings.slice(1,-1).map(r=>[Math.sin(a)*(r[1]+.3),r[0],(r[2]+r[3])/2+(r[3]-r[2])/2*Math.cos(a)*1.012]));
 for(let i=0;i<40;i++){
  const p=[];for(let j=0;j<=2;j++){const a=(i+j*.22)*Math.PI*2/40;p.push([Math.sin(a)*29.9,13.8,24.5+53.8*Math.cos(a)]);}seams.push(p);
 }
 const cap=[];for(let j=0;j<=24;j++){const a=-1.02+j*2.04/24;cap.push([Math.sin(a)*27.3,29,(70-26)/2+48.3*Math.cos(a)]);}seams.push(cap);
 bootExtra('Interior Boot Stitching '+label,seams,.38,'Boots Stitching',shoe);shadows({cast:false,receive:false});
 bootExtra('Interior Boot Heel Tab '+label,[[[0,73,-27],[0,86,-30],[0,92,-31],[0,94,-34],[0,90,-36],[0,79,-29]]],2,'Boots Warm Leather',shoe);
}
unselect();
