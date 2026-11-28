function drapeGeometry(lap=0){
 const vertices=[],indices=[],n=16;
 for(let layer=0;layer<2;layer++)for(let row=0;row<=n;row++)for(let col=0;col<=n;col++){
   const x=-70+140*col/n,z=-45+90*row/n,edge=(.5-Math.cos(Math.PI*Math.max(0,Math.min(1,(Math.abs(x)-42)/28)))/2),front=(.5-Math.cos(Math.PI*Math.max(0,Math.min(1,(z+3)/48)))/2);
   const y=4-lap*(front*65+edge*13)+Math.sin(col*.85+row*.3)*1.25*(.25+lap*.75)-layer*2.2;
   vertices.push(x,y,z);
 }
 const stride=(n+1)*(n+1);
 for(let layer=0;layer<2;layer++)for(let r=0;r<n;r++)for(let c=0;c<n;c++){
   const a=layer*stride+r*(n+1)+c,b=a+1,d=a+n+2,e=a+n+1;
   indices.push(...(layer?[a,b,e,b,d,e]:[a,e,b,b,e,d]));
 }
 for(let r=0;r<n;r++)for(const c of [0,n]){const a=r*(n+1)+c,b=a+n+1;indices.push(a,b,a+stride,b,b+stride,a+stride);}
 for(let c=0;c<n;c++)for(const r of [0,n]){const a=r*(n+1)+c,b=a+1;indices.push(a,a+stride,b,b,a+stride,b+stride);}
 return {vertices,indices};
}

const g=drapeGeometry(0);customMesh(g);rename('Home Blanket Draped Cloth');applyMaterial('Interior Rust');position({x:-210,y:17,z:-431});moveInto('Home Folded Blanket');hide();
const cord=add('Empty');rename('Opening Pull Cord');position({x:325,y:580,z:-360});
mesh('Cylinder',{width:2.4,height:320,radialSegments:8,cornerRadius:0});rename('Opening Cord String');applyMaterial('Interior Cord');position({x:325,y:420,z:-360});moveInto(cord);
mesh('Cylinder',{width:11,height:19,radialSegments:16,cornerRadius:4});rename('Opening Cord Grip');applyMaterial('Interior Brass');position({x:325,y:256,z:-360});moveInto(cord);
hide(cord);unselect();
