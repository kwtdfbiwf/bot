// Prefix with 17-soft-bedding's helper definitions (before its material calls).
// Every surface stays on the existing bed anchors; the quilt has a closed,
// padded underside and drapes beyond the fitted mattress.
const bedSmooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
function duvetHeight(x,z){
 const u=x/169,v=(z+140)/425;
 let y=107+8*(1-Math.pow(u,6))+3*Math.sin(v*5+u*1.3)+2*Math.cos(z*.035+u*3);
 const sideDrop=38*bedSmooth((Math.abs(x)-140)/29),footDrop=35*bedSmooth((z-245)/40);
 y-=Math.max(sideDrop,footDrop)+.16*Math.min(sideDrop,footDrop);
 // Long, low folds begin at the edges; a shallow hollow suggests use.
 for(const f of [[-123,35,.23,5,11,95],[123,120,-.30,6,12,82],[-112,205,-.25,4,13,68],[105,-10,.26,4,12,65]])y+=f[3]*Math.exp(-Math.pow((x-f[0]-f[2]*(z-f[1]))/f[4],2)-Math.pow((z-f[1])/f[5],2));
 y-=4*Math.exp(-Math.pow((x-27)/65,2)-Math.pow((z-40)/90,2));
 for(let row=0;row<5;row++)for(let col=0;col<4;col++)y-=2.7*Math.exp(-Math.pow((x-(-111+col*74))/12,2)-Math.pow((z-(-94+row*66))/12,2));
 return y;
}
function duvetPoint(u,v,layer){
 const x=u*(169+1.8*Math.sin(v*7))* (1-.035*Math.pow(Math.abs(v),12));
 const z=-140+(v+1)*212.5+2*Math.sin(u*5+.7)*Math.pow(Math.abs(v),8);
 return [x,duvetHeight(x,z)-(layer?6:0),z];
}
select('Interior Bed Rust Quilt');createMaterial('Bed Washed Rust Quilt');color('#a65f4b');shading({category:'physical',roughness:.97,metalness:0,reflectivity:.04,sheen:.2,sheenColor:'#bd8068',sheenRoughness:.9,bumpMap:'texture',bumpMapIntensity:.1});layer('light',{alpha:1});layer('texture',{size:[95,95],alpha:.28});
createMaterial('Bed Rust Fold');color('#b07158');
select('Interior Quilt Stitch 100');createMaterial('Bed Rust Stitch');color('#995740');shading({category:'physical',roughness:1,metalness:0,reflectivity:.02});layer('light',{alpha:1});
bedResetMesh('Interior Bed Rust Quilt',bedGrid(44,48,duvetPoint),'Bed Washed Rust Quilt');select('Interior Bed Rust Quilt');position({x:0,y:0,z:0});
// A soft turned-back edge near the pillow replaces the thick bar at the foot.
bedResetMesh('Interior Bed Folded Hem',bedGrid(40,12,(u,v,layer)=>{
 const x=u*165*(1-.015*Math.pow(Math.abs(v),8)),z=-115+(v+1)*32+2*Math.sin(u*4);
 return [x,duvetHeight(x,z)+4+4*Math.sin((v+1)*Math.PI/2)+1.5*Math.sin(u*8+v)*(1-u*u)-(layer?3:0),z];
}),'Bed Rust Fold');select('Interior Bed Folded Hem');position({x:0,y:0,z:0});
for(let row=0;row<5;row++)for(let col=0;col<4;col++){
 const x=-111+col*74,z=-94+row*66,name='Interior Quilt Tuft '+row+' '+col;
 const paths=[[[-1.6,0,-1.6],[1.6,0,1.6]],[[-1.6,0,1.6],[1.6,0,-1.6]]];
 setGeometry(name,bedTube(paths,.28));select(name);applyMaterial('Bed Rust Stitch');position({x,y:duvetHeight(x,z)+.55,z});shadows({cast:false,receive:false});
}
for(const [i,label] of [100,174,248,322,398].entries()){
 const p=[];for(let j=0;j<=80;j++){const z=-42+j*300/80,x=-138+i*69+1.3*Math.sin(z*.027+i);p.push([x,duvetHeight(x,z)+.45,z]);}
 const name='Interior Quilt Stitch '+label;setGeometry(name,bedTube([p],.32));select(name);applyMaterial('Bed Rust Stitch');position({x:0,y:0,z:0});rotation({x:0,y:0,z:0});shadows({cast:false,receive:false});
}
// The folded linen at the foot keeps its original placement, with soft layers.
bedResetMesh('Interior Folded Blanket',bedGrid(32,12,(u,v,layer)=>{
 const x=u*122*(1-.025*Math.pow(Math.abs(v),10)),z=v*37*(1-.04*Math.pow(Math.abs(u),10));
 const fill=Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.45),wave=.7*Math.sin(u*19+v*3)*Math.pow(Math.abs(v),8);
 return [x,(layer?-1:1)*(21+5*fill)+wave,z];
}),'Bed Warm Fitted Linen');
for(let i=0;i<4;i++){
 const p=[];for(let j=0;j<=50;j++){const u=j/25-1;p.push([u*113.5,.65*Math.sin(u*8+i),-2-1.5*Math.pow(Math.abs(u),8)]);}
 const name='Interior Blanket Fold '+i;setGeometry(name,bedTube([p],.55));select(name);applyMaterial('Bed Soft Piping');shadows({cast:false,receive:false});
}
// The daybed's few tuft marks are stitches, rather than raised plastic studs.
for(const [label,x] of [[-490,-45],[-442,3],[-397,48]]){const name='Interior Cot Tuft '+label;setGeometry(name,bedTube([[[-1.4,0,-1.4],[1.4,0,1.4]],[[-1.4,0,1.4],[1.4,0,-1.4]]],.3));select(name);applyMaterial('Bed Soft Piping');position({x,y:108,z:-20});shadows({cast:false,receive:false});}
unselect();
