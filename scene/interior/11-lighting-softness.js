// Run after 08-finish. Keep the lamp's warm pool without a close-range hot spot
// at Milo's head height when he walks past the cabinet.
select('Interior Practical Lamp');
position({x:-77,y:380,z:-560});
updateLight({intensity:.35,distance:650,decay:1,color:'#ffd099',shadows:true,shadowRadius:4});
unselect();
