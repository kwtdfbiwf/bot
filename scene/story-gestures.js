// Dialogue owns its gesture. The shared story clock pauses both together.
let storyGesture=null;
const storyGestures={
 'Is that little light yours?':['scratch',2.6],
 'It’s… alive.':['clap',3],
 'We did that. Together.':['nod',1.8],
 'Do I have one?':['tilt',2],
 'Could you check?':['shrug',2.4],
 'Does that sound like me?':['self',2.8],
 'Maybe it’s on me somewhere?':['scan',4.4],
 'Can I help this plant?':['tilt',2],
 'I think we need some water.. Could you find some?':['reach',2.8],
 'Oh look! Something over there.':['point',2.8],
 'I wish I had somewhere to keep this safe.':['scratch',2.6],
 'I’d like to find another.':['dance',3.4],
 'Woah! That’s big... and dusty':['wave',3],
 'We should clean this.':['scratch',2.6],
 'Oh. Something is caught on my foot.':['foot',2.8]
};
function startStoryGesture(text){
 const entry=storyGestures[text];if(!entry)return;
 const [kind,duration]=entry;storyGesture={kind,started:chapterTime,duration,minimum:reduced?.7:duration};
}
function storyScanTurn(t){
 if(reduced)return 0;
 if(t<1.1)return -25*ease(t/1.1);
 if(t<2.8)return -25+50*ease((t-1.1)/1.7);
 return 25*(1-ease((t-2.8)/1.6));
}
function storyGesturePose(p){
 const g=storyGesture,t=g?chapterTime-g.started:0,duration=g?(reduced?.7:g.duration):0;
 const weight=g&&t>=0&&t<duration?pulse(t,0,reduced?.15:.38,duration-(reduced?.15:.45),duration):0,motion=reduced?.3:1;
 // Move both shoulder pivots, then restore their original anchors on every exit.
 const shoulderLift=g?.kind==='shrug'?8*weight*motion:0;
 for(const side of [-1,1]){const name='Robot Arm Pivot '+side;write(name,{position:{y:parts[name].position.y+shoulderLift}});}
 if(!g||!weight)return p;
 const blend=(key,value)=>p[key]+=(value-p[key])*weight;
 const target={};
 if(g.kind==='scratch'){
   // Anatomical right is the -X arm. The other hand stays clear of keepsakes.
   target.leftZ=-152+Math.sin(t*9)*3*motion;target.leftX=-8;
   target.headZ=5;target.headY=-6;
 }else if(g.kind==='clap'){
   const beat=reduced?0:(1-Math.cos(Math.max(0,t-.45)*Math.PI*3))/2;
   target.leftX=target.rightX=-65;target.leftZ=20+22*beat;target.rightZ=-20-22*beat;
   target.elbowZ=target.elbowY=0;
 }else if(g.kind==='nod'){
   target.headX=p.headX+(1-Math.cos(t*Math.PI*2.4))*5*motion;
 }else if(g.kind==='scan'){
   target.headY=storyScanTurn(t)*.8;target.headX=4;
 }else if(g.kind==='tilt'){
   target.headZ=11*motion;
 }else if(g.kind==='shrug'){
   target.leftZ=-25*motion;target.rightZ=25*motion;
   target.leftX=target.rightX=-12*motion;target.elbowZ=0;target.elbowY=0;
   target.headZ=-4*motion;target.headX=-4*motion;
 }else if(g.kind==='reach'){
   target.leftX=-48;target.leftZ=30;target.headZ=-5;target.headY=12;
 }else if(g.kind==='point'){
   target.leftZ=-88;target.leftX=-12;target.headY=-22;target.headX=1;
 }else if(g.kind==='self'){
   // Fold the elbow inward; the hand stops just in front of his chest.
   target.rightX=-55;target.rightZ=-10;target.elbowZ=-90;target.elbowY=30;
 }else if(g.kind==='dance'){
   const beat=Math.sin(t*6)*motion;
   target.bodyZ=beat*5;target.bodyY=Math.abs(beat)*2;target.headZ=-beat*4;
   target.leftZ=-30+beat*12;target.rightZ=30+beat*12;
   target.leftX=-15;target.rightX=-15;target.elbowZ=0;
 }else if(g.kind==='wave'){
   const beat=Math.sin(t*7)*motion;
   target.leftZ=-88-beat*23;target.rightZ=88+beat*23;
   target.leftX=target.rightX=-12;target.elbowZ=0;target.headX=-5;
 }else if(g.kind==='foot'){
   const waggle=Math.sin(t*8)*motion;
   target.bodyZ=-3*motion;target.headX=12;
   homeLegPose(1,(-20+waggle*5)*weight,(28-waggle*5)*weight,100+4*weight);
 }
 for(const [key,value] of Object.entries(target))blend(key,value);
 return p;
}
