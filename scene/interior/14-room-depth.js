// Run after the oak-and-wool pass. Reuse the existing four-light rig.
// Only the key and bedside practical cast shadows; the other two are fill.
environment({ambient:{color:'#b6bbce',intensity:.24},ao:true});
select('Studio Key');updateLight({intensity:1.0,color:'#ffe4bf',shadows:true,size:2200,shadowRadius:3});
select('Interior Practical Rear');updateLight({intensity:.65,color:'#ffd099',shadows:false});
select('Interior Practical Near');updateLight({intensity:.32,color:'#b8c5e1',shadows:false});
select('Interior Practical Lamp');updateLight({intensity:.85,distance:800,decay:1,color:'#ffd099',shadows:true,shadowRadius:3});
// The old 60% light layer blended unlit colour back over every shadow.
for(const name of ['Interior Oak','Interior Cedar','Interior Walnut','Interior Cream','Interior Rust','Interior Sage','Interior Leather','Interior Brass','Interior Charcoal','Interior Book Red','Interior Book Olive','Interior Paper','Interior Cord','Room Oiled Floor Oak','Room Honey Wall Oak','Room Dark Oak Beams','Room Red Wool','Room Red Rug Binding','Room Rust Rug Yarn','Cozy Walnut'])updateMaterial(name,{layers:[{type:'light',alpha:1}]});
select(o=>o.isMesh&&!/Golden Bulb|Bulb Socket|Draped Cable|Dust|Shadow|Eye|Mirror Glass|Lantern Glass|Triangular Window Glass|Milo (Panel|Scuff|Screw)/.test(o.name));shadows({cast:true,receive:true});
// The key lights the interior. Its far shadow camera must not treat the
// enclosing roof as an outdoor roof that blocks all of the room's fill.
select(o=>o.name.startsWith('Interior Sloped Ceiling'));shadows({cast:false,receive:true});
// The small, articulated robot casts onto the set. Its panel normals and
// contact occlusion supply internal shading without coarse shadow-map acne
// on the face and chest when the head or hands pass close to them.
select(o=>o.isMesh&&/^(Head |Body |Arm |Leg |Collection Hatch)/.test(o.name)&&!/Eye|Mouth/.test(o.name));shadows({cast:true,receive:false});
select(o=>o.name.startsWith('Milo Detail ')||o.shape('Decal'));shadows({cast:false,receive:false});
unselect();
