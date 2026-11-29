// Closed robot meshes use opaque depth-writing materials in every chapter.
// Surface decals and the pale blue eyes retain their own materials.
const robotSolidPalette={
 '#657186':["Body Collar Indicator 1","Body Collar Indicator -1","Body Cooling Rib 2","Body Cooling Rib 1","Body Cooling Rib 0","Arm -1 Finger 2","Arm -1 Finger 1","Arm -1 Finger 0","Arm -1 Forearm","Arm -1 Shoulder Armor","Arm 1 Shoulder Armor","Arm 1 Finger 2","Arm 1 Finger 1","Arm 1 Finger 0","Arm 1 Forearm","Leg -1 Foot","Leg -1 Shin","Leg -1 Thigh","Leg 1 Foot","Leg 1 Shin","Leg 1 Thigh"],
 '#343d50':["Body Hip 1","Body Hip -1","Body Rib Housing","Body Neck","Head Mouth","Head Bolt 1 1","Head Bolt 1 -1","Head Ear Rim 1","Head Bolt -1 1","Head Bolt -1 -1","Head Ear Rim -1","Head Bezel","Arm -1 Hand","Arm -1 Upper Link","Arm -1 Shoulder Joint","Arm 1 Upper Link","Arm 1 Shoulder Joint","Arm 1 Hand","Collection Hatch Interior","Collection Hatch Hinge","Leg -1 Sole","Leg -1 Shin Plate","Leg -1 Knee","Leg 1 Sole","Leg 1 Shin Plate","Leg 1 Knee"],
 '#dca49b':["Body Status Button","Head Fastener 1 1","Head Fastener 1 -1","Head Ear Peach 1","Head Fastener -1 1","Head Fastener -1 -1","Head Ear Peach -1","Arm -1 Elbow","Arm 1 Elbow","Leg -1 Knee Cap","Leg 1 Knee Cap"],
 '#eee5d5':["Body Pelvis","Body Chest","Head Ear Center 1","Head Ear Center -1","Head Shell","Collection Hatch Lid","Leg -1 Toe Armor","Leg -1 Thigh Plate","Leg 1 Toe Armor","Leg 1 Thigh Plate"],
 '#7793b5':["Head Screen"],
};
async function prepareOpaqueRobot(){
 for(const [color,names] of Object.entries(robotSolidPalette)){
   // Share each colour's material; compile it before the opening is revealed.
   let solid=null;
   try{solid=await spline.createCustomMaterial(three=>{
     const m=new three.MeshStandardNodeMaterial();
     m.color=new three.Color(color);m.roughness=.7;m.metalness=0;
     m.transparent=false;m.opacity=1;m.depthWrite=true;m.depthTest=true;
     return m;
   });}catch{}
   for(const name of names){
     const object=await spline.findObjectByName(name);if(!object)continue;
     if(solid){await spline.setMaterial(object.id,solid);}
     else await update(object.id,{material:{alpha:100,color,layers:[{type:'color',alpha:100},{type:'light',alpha:100},{type:'outline',alpha:0}]}});
   }
 }
}
