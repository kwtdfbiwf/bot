// Evaluate the shader graph at actual surface positions. This checks the
// lighting gradient itself, rather than duplicating the reveal implementation.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {sample,three}=require('./shader-runtime.cjs');
const applied=new Map();
let beamRadius=130;
const context={console,Math,cursorRadius:()=>beamRadius,storyCamera:{x:200,y:420,z:1100},innerWidth:1280,innerHeight:720,pointerX:640,pointerY:360,
 spline:{async createCustomMaterial(factory){return factory(three)},async setMaterial(id,m){applied.set(id,m)}}};
vm.createContext(context);vm.runInContext(fs.readFileSync('scene/search-light.js','utf8')+'\nwindowTest={prepareSearchLight,driveSearchLight,releaseSearchLight};',context);
(async()=>{
 const root={id:'can'},mesh={id:'body',name:'Can Enamel Body'};
 await context.windowTest.prepareSearchLight(root,[mesh]);
 const projectSource=fs.readFileSync('scene/chapter-one.js','utf8');vm.runInContext(projectSource.slice(projectSource.indexOf('function screenPoint'),projectSource.indexOf('function place(')),context);
 const centre=context.screenPoint(400,20,-150);context.pointerX=centre.x+100;context.pointerY=centre.y;
 assert.equal(context.windowTest.driveSearchLight(root,centre,false),true);
 const material=applied.get('body');assert.equal(material.transparent,false);
 assert(material instanceof three.MeshPhysicalNodeMaterial,'Collected objects must receive scene lighting and cast shadows');
 assert.equal(material.specularIntensity,0,'The search beam must not leak specular highlights outside its footprint');
 const brightness=p=>{sample.position=p;return material.colorNode.eval().reduce((a,b)=>a+b,0)};
 const near=brightness([430,20,-150]),middle=brightness([400,20,-150]),far=brightness([340,20,-150]);
 assert(near>middle&&middle>far,'The near edge must light before the far side on the SAME mesh');assert.equal(far,0,'The far surface must stay black');
 sample.position=[340,20,-150];assert(material.emissiveNode.eval().every(v=>v===0),'The search-only fill must stay black outside the cursor beam');
 context.pointerX=centre.x+300;context.windowTest.driveSearchLight(root,centre,false);assert.equal(brightness([400,20,-150]),0);
 context.windowTest.releaseSearchLight(root);assert(material.emissiveNode.eval().every(v=>v===0),'A found object must stop emitting its cursor fill so room shadows remain visible');assert(brightness([400,20,-150])>middle,'Picked-up objects must return to their clay shading');
 context.windowTest.driveSearchLight(root,centre,true);assert(brightness([400,20,-150])>0,'Keyboard discovery must remain available');
 for(const [width,height] of [[390,844],[844,390],[320,568]]){
   context.innerWidth=width;context.innerHeight=height;beamRadius=Math.max(58,Math.min(130,Math.min(width,height)*130/720));
   const p=context.screenPoint(400,20,-150);context.pointerX=p.x;context.pointerY=p.y;context.windowTest.driveSearchLight(root,p,false);
   const full=brightness([400,20,-150]);assert(full>0);
   context.pointerX=p.x+beamRadius*.6;context.windowTest.driveSearchLight(root,p,false);const edge=brightness([400,20,-150]);assert(edge>0&&edge<full);
   context.pointerX=p.x+beamRadius*1.1;context.windowTest.driveSearchLight(root,p,false);assert.equal(brightness([400,20,-150]),0,'Phone surfaces must remain black outside the resized beam');
 }
 await context.windowTest.prepareSearchLight({id:'cloth'},[{id:'cloth-body',name:'Home Blanket Draped Cloth'}],{colors:{'Home Blanket Draped Cloth':'#a88169'}});
 sample.position=[0,0,0];const clay=applied.get('cloth-body').colorNode.eval();assert(clay.every(Number.isFinite)&&clay[0]>clay[1]&&clay[1]>clay[2],'Named string colours must remain warm, finite RGB values');
 console.log('PASS: per-surface light falloff, opaque dark surfaces, pickup restoration and keyboard discovery');
})().catch(e=>{console.error(e);process.exitCode=1});
