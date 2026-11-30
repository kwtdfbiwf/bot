# Milo

A small interactive robot story that starts in an endless dark space and gradually becomes a cosy home. Findable objects use rounded clay forms, warm pastels, and soft matte surfaces.

Live website: https://kwtdfbiwf.github.io/bot/

The required route targets about five minutes: wake Milo and find the light, grow the plant, discover his name, find the cap and its box, then discover and clean the wooden shelf. Shelve the keepsake box, find the loose thread to reveal the rug, and pull one final cord. The lights come on in order and reveal the fully furnished home. Milo sits down for a closing moment with the visitor.

The required story skips the earlier seated interlude, watering/moth chapter, lamp repair, seat cleaning, cushion placement, blanket arrangement and cable connection. Those extra scenes remain under a collapsed author-preview section. After the ending, players can stay, move Milo’s arms, visit the plant with the moth, inspect the book and keepsake, and move the blanket between the bed and his knees. No extra interaction is required to complete the experience.

Objects remain hidden outside the cursor light until discovered. Give the keepsake to Milo and take it back to place it in the box. Wiping exposes wood only under each stroke. The shelf remains in its permanent position. Holding a collected seed over Milo for three continuous seconds prompts a one-time reaction, after his pickup line has finished. Moving away resets the wait; planting cancels it. Dialogue uses Continue, without Repeat or objective text; its gestures finish before progression. The three closing home lines sit directly above Continue and keep that placement until dismissed. Existing saved checkpoints migrate past the removed required chapters and keep the visitor and chosen robot name.

The paced mock walkthrough takes about 270 seconds with 2 seconds to read each fully typed line, discovery pauses of 4–10 seconds, and explicit pointer interactions. This is a pacing check, not a measured first-time usability test. There is no countdown or forced ending; players can explore at their own pace.

## Source

On a phone, open https://kwtdfbiwf.github.io/bot/?preview=1 and tap the small chapter-menu button at the top right. This button is hidden during normal play. In portrait mode the camera stays inside the home and frames the current task. Drag empty floor to look around the finished home. Rotating the phone safely ends an active drag before reframing.

For checking updates on a keyboard, click inside the game and press **Shift + P** to open
the hidden chapter preview menu. Choose any checkpoint, including finding,
cleaning, or inspecting the shelf, the rug, the final string-light pull and the cosy ending. The older repair and gardening scenes are under **Extra scenes — outside the main story**. Choose **Inside the home** to inspect the full furnished interior. The camera stays inside the room and fills the screen; it never pulls out to show a tiny house. This assembled view is only in the preview menu so story searches still reveal only the active find. **Escape** closes the menu; **Restart story**
returns to the black opening. Jumps reset scene state without reloading the
Spline frame. Refreshing the site offers your saved story checkpoint.

- `dist/`: fullscreen website shell deployed on GitHub Pages.
- `scene/opening.html`: complete Spline HTML overlay, story, and animation loop.
- `scene/chapter-one.js`, `scene/chapter-two.js`, `scene/chapter-three.js`, `scene/chapter-four.js`, and their `.css` files: chapter authoring sources,
  inlined into `opening.html` so the Spline export is self contained.
- `scene/hanging-light.js` and `.css`: discoverable hanging pull cord and native keyboard activation, inlined into the opening.
- `scene/search-light.js`: per-surface cursor beam for hidden collectibles; matte clay stays opaque and dark outside the soft beam.
- `scene/room-models.js`: previous blockout, retained hidden under `Home Room`.
- `scene/interior/`: the detailed furnished attic. Prefix each numbered authoring batch with `helpers.js`, then run 01–19 in order in Spline. Includes real wood planks and rafters, triangular glazing and trim, two beds with upholstery and stitching, writing desk and drawers, books, ceramic lamp, draped bulb cables, framed lantern, arched brass-bound chest, standing mirror with an authored warm reflection for the fixed camera, woven fringed rug, slippers, magnifier, satchel, boots and earthenware. One `Interior Home` root controls assembled-room visibility.
- `scene/room-layout.js`: permanent furniture anchors, room visibility and the fixed interior camera at (200, 420, 1100). Uses the same projection as the cursor beam and hand targets. Active searches illuminate only the current object, without revealing the hidden room structure.
- `scene/interior/12-star-fairy-lights.js`: final native pass replacing the original garland bulbs with rounded five-point star diffusers. Keeps the existing sockets, cord layout and sequential illumination.
- `scene/interior/13-wood-and-red-wool.js`: dedicated oak grain for floor, walls and roof, plus a red wool rug with matching bound edge and yarn. Runtime floor and wall shaders keep these textures visible through the gradual room lighting.
- `scene/interior/14-room-depth.js`: ambient occlusion, a stronger directional key and two shadow-casting lights. Fully lit furniture materials receive shadows; runtime timber and collected props use physical materials while preserving the cursor beam and staged reveal.
- `scene/interior/15-refined-boots.js` and `16-boot-stitching.js`: replace the old box-shaped shoes with a rounded leather pair, thin soles, open lined cuffs, fitted cross laces, eyelets, stitched welts and heel tabs. Run these two refinement passes once. Pass 16 uses the helper definitions at the top of pass 15, before its material and build calls.
- `scene/interior/17-soft-bedding.js` and `18-draped-quilt.js`: filled linen pillows, contoured mattresses, fitted piping, a slim bed platform with legs, and a closed rust quilt with soft folds and a turned-back head edge. The daybed pillow keeps its original interaction anchor and its seam follows as a child. Pass 18 uses the helper definitions at the top of pass 17, before its material calls. Run pass 17 once; pass 18 updates existing meshes.
- `scene/interior/19-soft-slippers.js`: one-time replacement of the six original slipper meshes with shaped suede soles, padded footbeds and hollow felt uppers with bound openings. Individual pivots keep every part aligned. The same left-rug anchor is used by normal play, preview and reset so the slippers remain grounded and clear of furniture.
- `scene/home-chapter.js` and `.css`: shelf placement, loose-string rug reveal, home interaction/pose controls and optional author-preview scenes.
- `scene/short-home-finale.js`: the final reachable pull cord, staged practical lights, complete furnished-room reveal, closing dialogue, and optional quiet ending. Epoch guards keep preview resets from completing an old finale. Milo walks around the shelf, turns beside the daybed, then eases onto the cushion with separate hip and knee poses. The book crate is kept beside the desk, clear of the approach and his seated feet.
- `scene/home-models.js`: one-time story props, prefixed with `scene/interior/helpers.js`: rolled rug, thread, cable, cover, folded blanket, connector, plug, pull cord, seat dust and contact shadow.
- `scene/story-gestures.js`: dialogue-timed shrugging, scratching, clapping, nodding, looking both ways, reaching, pointing toward finds and himself, dancing, arm waving and a caught-foot reaction. Gestures finish before Continue changes the line and pause with the story clock.
- `scene/milo-detail-models.js`: native small curved mouth, helmet seams, chest panel lines, arm and leg slots, screw marks and soft scuffs. The 18 detail meshes are parented to the original moving parts. Run once in the connected Spline editor.
- `scene/opaque-robot.js`: shared opaque materials for all 69 closed robot meshes, including the torso, shoulder shells, hands, hips, legs and head. Surface decals and eyes keep their own materials.
- `scene/pale-blue-eyes.js`: native very pale blue eye materials, reinforced by the runtime so cached models match.
- `scene/dialogue.js` and `.css`: player-paced text, measured spacing above choices and Continue controls, unread-line protection, and line-owned hide timers.
- `scene/animation-polish.js`: planted world-space walking targets, matched leg poses, cover vertex deformation, blanket drape, visible placement hand, world-anchored opening cord, floor light pools and distinct procedural sound cues.
- `scene/animation-polish-models.js`: one-time native drape and opening cord additions; run once after the home props.
- `scene/mobile-layout.js`: portrait interior framing, visible collectible anchors, screen-sized light, finished-room touch panning and safe orientation changes.
- `scene/runtime-controls.js`: shared pauseable clock, projected interaction bounds, search discovery guards and host readiness messages.
- `scene/progress.js`: validated local chapter saves and Continue / Start again controls.
- `scene/level-camera.js`: camera roll correction for level ground; the overlay uses matching projections.
- `scene/preview-navigation.js` and `.css`: hidden chapter selector and scene reset, inlined into the opening.
- `scene/circular-blue-eyes.js`: eye changes applied in the Spline editor.
- `scene/botanical-models.js`: authored Spline seed and folded-leaf plant meshes.
  The story references these named assets and animates their growth.
- `scene/name-and-moth-models.js`: stamped back label and moth meshes.
- `scene/watering-models.js`: enamel watering can, falling drops, and folded flower petals.
- `scene/collection-models.js`: blue crimped cap, keepsake box, and hinged collection hatch.
- `scene/shelf-models.js`: one-time Spline shelf and single-book builder, including a locally drawn wood-grain texture.
- `scene/shelf-refinement.js`: run after the shelf builder, before the dust builder, to give the existing frame its compact proportions, rounded overhanging top, gently splayed legs, sculpted edges and directional walnut grain with knots.
- `scene/shelf-dust-clarity.js`: one-time upgrade for an existing original dust build; strengthens the coating and adds the front-lip decals. The current full dust builder already includes these changes.
- `scene/shelf-dust-layout.js`: surface patch positions shared by the dust builder and cleaning interaction. Run it before `scene/shelf-dust-models.js` when authoring the feathered dust decals.
- `scene/clay-props.js`: final prop remodeling pass; apply after the base model scripts. Preserves object names and interaction anchors while adding rounded clay forms and muted pastel materials.
- `scene/story-outline.json`: accepted story direction and implemented/planned chapter beats.

Chapter checkpoints, your entered name and the chosen robot name are stored locally in browser storage. The website also keeps a first-party copy for browsers that block embedded scene storage. On refresh, Continue restores the latest chapter checkpoint and earned prop placements, including the shelf, watering can, slippers and blanket; a task in progress may restart from its beginning. Start again clears the checkpoint. Author previews do not overwrite playthrough saves. No server receives names or progress.

The shell shows Loading Milo until all scene assets are ready, then removes the loading screen before the black Wake up opening. Slow or failed loads offer Try again, which reloads the embedding frame while preserving local progress. Dialogue, delays and animation share one clock and pause together in a hidden tab.

The robot model, camera, and lighting are hosted in Spline. The website embeds
the published scene; the model itself is not stored in this repository.

Editable scene: https://app.spline.design/file/0161b78f-4568-4adf-889d-986b78acb470

Scene export: https://my.spline.design/untitled-RA3tLn0xQdYWDdknvmMRQz6J/

Update the HTML content in the Spline editor and publish its public URL to
release story changes. Keep the authoring sources and inlined HTML in sync.
For website shell changes, commit them on `main`, then publish `dist/` with:

```sh
git push origin main
git subtree push --prefix dist origin gh-pages
```

GitHub Pages serves the root of `gh-pages`.

## Functional check

```sh
node tests/chapter.test.cjs
node tests/chapter.test.cjs nickname
node tests/chapter.test.cjs direct
node tests/search-light.test.cjs
node tests/chapter.test.cjs preview:dust
node tests/chapter.test.cjs home
node tests/chapter.test.cjs home-direct
node tests/chapter.test.cjs interactions
node tests/chapter.test.cjs priority-mouse
node tests/chapter.test.cjs priority-touch
node tests/chapter.test.cjs resume:cosy
node tests/chapter.test.cjs resume-host
node tests/chapter.test.cjs mobile:390x844
node tests/chapter.test.cjs mobile:320x568
node tests/chapter.test.cjs mobile:430x932
node tests/chapter.test.cjs mobile:844x390
node tests/chapter.test.cjs mobile:568x320
node tests/chapter.test.cjs home-mobile:390x844
node tests/chapter.test.cjs home-mobile:320x568
node tests/chapter.test.cjs seed-dialogue
node tests/chapter.test.cjs seed-dialogue-mobile:390x844
node tests/chapter.test.cjs polish-dialogue
node tests/chapter.test.cjs polish-animation
node tests/chapter.test.cjs polish-previews
node tests/chapter.test.cjs audit-regressions
node tests/chapter.test.cjs story-revision
node tests/chapter.test.cjs short-story
node tests/chapter.test.cjs short-story-nickname
node tests/chapter.test.cjs short-story-mobile:390x844
node tests/chapter.test.cjs short-story-mobile:320x568
node tests/chapter.test.cjs preview:finale
node tests/chapter.test.cjs resume:water
node tests/sound.test.cjs
node tests/loading.test.cjs
```

This exercises the story and controls with a mock Spline bridge. Verify model
appearance, hit area placement, and touch layout in the published scene too.
