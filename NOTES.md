Phase 1 foundation notes
- Added the offline three.js entry page, vendor module, MIT license, and dossier hand-in script.
- Built a seeded low-poly Mycel Wood with mushroom trees, resources, boulders, and a creek.
- Added fixed-step movement, Wren's model, mouse facing, sprint, dodge, and follow camera.
- Added the day-night cycle, fog front, rain, three threat silhouettes, and night pursuit.
- Added gathering, combat drops, hunger and health state, lantern/hearth light, and HUD.
- Added four deterministic screenshot scenes, captured in Chrome at 1280x800.
- Next: expand building/crafting and survival progression, then verify the hand-in bundle.

Phase 2 survival systems
- Added hunger drain, sprint cost, starvation, healing, and a nearest-light fuel timer.
- Added an eight-slot canvas-icon hotbar with stack caps, number selection, and wheel cycling.
- Added multi-hit harvesting with wobble, deterministic chip bursts, and resource pickup feedback.
- Added five recipe costs, an affordable build menu, rotated placement previews, and hearth stew cooking.
- Added the clickable and Q/E glowcap choice: eat for health or burn to extend light and radius.
- Added fuel-driven light territory and weather-aware lantern burn rates.
- Refreshed all four 1280x800 screenshots and updated the README controls and survival guide.
- Verified the browser-rendered shots and live gameplay loop without console errors.

Phase 3 threats and progression
- Rebuilt the spore tide as layered advancing curtains and drifting motes, with ground haze carved around lit territory.
- Added night-gated mothwing, thornback, and sporewight behaviors with light attraction, charges, and distinct hunting rules.
- Added melee swing arcs, four-frame hit-stop, white hit flashes, damage pops, knockback, drops, and deterministic camera shake.
- Added the tide compass, countdown, off-screen threat arrows, and a camera pullback at dusk.
- Added title, pause, defeat, five-night victory, dawn ledger, and reproducible daily seed flows.
- Recaptured and inspected all four 1280x800 JPEG scenes; each is below 256 KiB and Chrome reported no errors.
- Added seeded cloud shadows, heavier rain streaks and splash rings, dusk fireflies, dawn shafts, and a wind/rain HUD badge.
- Shifted sunlight and hemisphere fill through warm dusk, readable blue night, and peach dawn; added additive halos for lamps and glowcaps.
- Filled peripheral terrain with seeded grass tufts, small mushrooms, fallen logs, and broken lamp-post ruins.
- Refined carved HUD plates, threat silhouette labels, low-health heartbeat vignette, and title-screen wordmark hierarchy.
- Added fixed-step pickup flights into inventory slots, hit sparks, and a defeat fade while retaining existing hit-stop and damage pops.
- Added gesture-unlocked WebAudio action tones, a tide drone, dawn chime, and M-key mute control.
- Recaptured all four deterministic 1280x800 shots; Chrome reported no console errors and image sizes remain under 256 KiB.

Phase 5 screenshot round 1
- Cover: strong dusk split and readable HUD; Wren and threat silhouettes could own more foreground space.
- Build: all proof points are visible, but choice and build panels crowd the action area.
- Siege: clear night/rain mood, but the three threats overlap near Wren and weaken the hit moment.
- Ledger: excellent receipt readability; its right-side card hides part of the Thornback label.

Phase 5 screenshot round 2
- Cover: strong focal hierarchy and the dusk radar remains crisp at thumbnail scale.
- Build: all required proof is visible, though the UI density is the unavoidable trade-off for this feature showcase.
- Siege: threat silhouettes now read separately; the hit card still covers the IN LIGHT status.
- Ledger: the lowered victory card frees the Thornback label and stays clear of the hotbar.

Phase 5 screenshot round 3
- Cover: strongest single-frame proof, with dusk, resources, light territory, and threats all labelled.
- Build: the harvest pop, active lantern ghost, costs, and both glowcap choices remain individually legible.
- Siege: light status and damage callout now have separate space; creature silhouettes remain distinct.
- Ledger: victory stats read clearly at full size and the threat label remains unobstructed.

Phase 5 final review
- Recaptured and inspected all four final 1280x800 JPEG renders after the layout changes.
- Added Wren's harvest swing and impact flash to the build shot, matching the game's hit feedback.
- Froze the low-health vignette only in shot mode after hash checks exposed timing-dependent pixels.
- Kept three labelled threat silhouettes distinct in the siege shot and uncovered IN LIGHT.
- Moved the victory ledger below the threat lane while keeping it above the inventory bar.
- All inspected frames retain the health, hunger, clock, inventory, gathering/building proof, and a threat.

Phase 6 final review
- Fixed the M-key mute control so it works independently of pause.
- Added a one-line purpose header to each of the 37 source modules; all remain under 300 lines and reachable from the entry point.
- Recaptured and inspected the four deterministic 1280x800 screenshots; each is below 256 KiB and Chrome reported no errors.
- Confirmed the plain title page renders and the README includes Controls, How to survive, Features, and the required run instructions.
- Ran main.ts twice into out/ and confirmed both dossier.json files had the same SHA-256; the output contains the game and all four screenshots.
- Confirmed LICENSE, .gitignore, shots.json, and the protected owner metadata and dossier-builder source are intact.

V2 phase A
- Added distinct deterministic cinematic camera presets for cover, build, siege, and ledger scenes.
- Refined Wren's hood, face, satchel strap, carried axe, and overall silhouette.
- Rebuilt the Thornback, Sporewight, and Mothwing models; moth wings flap from fixed-step time.
- Added the Sporemother boss with glowing gills, health phases, core damage, and timed spore surges.
- Boss encounters activate on nights 3 and 5; surges push the tide inward and damage unsheltered players.
- Added Old Pell with a mossy hood, lantern staff, green light territory, idle motion, and night wall repairs.
- Added projected speech bubbles for the staged cover, gathering quest, and victory moments.
- Refined the build camera and made the night-three Spore Storm visible in both rain particles and the weather HUD.
- Recaptured and inspected four 1280x800 screenshots; all remain below 256 KiB with no browser console errors.
- Added fixed-step event dialogue for dusk, boss arrival, low health, glowcap pickups, and completed quests; bubbles time out and stay on-screen.
- Added Old Pell's five tracked quests, a compact HUD tracker, and a J-key progress panel with rewards.
- Added oversized outlined story captions for gathering, the advancing tide, the Sporemother, wall breaches, and victory.
- Added a Glowcap-and-Resin Light Bomb craft, right-click projectile, area damage, and a short tide pushback.
- Added the Great Lamp as a sixth costly structure with a bright 14-unit safe-light ring and the final quest milestone.
- Updated the controls and feature guide for dialogue, quests, bombs, and the Great Lamp.
- Recaptured and inspected all four 1280x800 story shots; each stays below 256 KiB and Chrome reported no errors.
- Verified every source module stays below 300 lines and the hand-in dossier is byte-identical across output runs.
- Exercised Start, B, J, and right-click in headless Chrome; the expected missing-bomb toast appeared with no browser exceptions.

V2 phase C
- Added a clickable resource-to-defense crafting tree with live costs, craftable intermediates, tools, and build recipe selection.
- Added a live round minimap for the player, Pell, active lights, threats, and advancing fog front.
- Added a five-night tide forecast with a current-night highlight and deterministic Clear, Rain, and Spore Storm events.
- Raised the spore tide into a layered wall with luminous seams, glints, drifting motes, light-safe ground gaps, storm pressure, and dawn retreat.
- Reframed all four shots with distinct cinematic cameras and varied survival readouts, objectives, inventory, and threat focus.
- Refined the boss and build showcases, corrected C/H controls in the README, and recaptured all four 1280x800 JPEGs.
- Inspected each final render at full size and thumbnail scale; all remain below 256 KiB with no Chrome console errors.

V2 phase D
- Cover critique: the giant titan and Wren read immediately; the Thornback initially sat under Wren's bubble, now shifted clear.
- Build critique: the close player silhouette and gather-to-build crafting tree are clear, though the proof panels compete for space.
- Siege critique: the titan, spore storm, night state, and hit feedback separate from the other scenes at thumbnail size.
- Ledger critique: sunrise, Pell, and the five-night receipt read clearly, but the Great Lamp and survivors remain small in the wide frame.
- Reframed cover, build, siege, and ledger with distinct cinematic cameras; staged the cover tide wall and boss to keep the silhouette in frame.
- Increased the Sporemother's cyan gill readability, parented threat halos to their creatures, retained warm point-lit camp structures, and removed the redundant cover pickup plate.
- Captured and inspected four deterministic 1280x800 JPEGs in three complete rounds plus final composition and halo passes; each is below 256 KiB.
- Froze the Spore Storm badge animation in shot mode and confirmed all four JPEGs are byte-identical across repeat captures.
- Re-ran main.ts twice; output contains the game, dossier, and four source-identical screenshots, with protected metadata unchanged.

V2 phase E final review
- Recaptured all four required 1280x800 scenes and rendered the unparameterized title page; browser output reported no console errors.
- Confirmed all screenshots are below 256 KiB and the output bundle contains the game, four screenshots, and dossier.
- Ran main.ts twice and confirmed dossier.json is byte-stable; the resulting bundle is within the file and size caps.
- Verified all 53 game source modules have one-line purpose headers and remain below 300 lines.
- Confirmed the single local three.js import map, required MIT license, ignore rules, and unchanged protected dossier builder and owner metadata.
- Reviewed input and loop paths for movement, gathering, building, crafting, quests, bombs, failure/retry, and five-night victory.

V2 phase E top-gap shot pass
- Reframed the cover as a low-angle dusk poster, staged the Great Lamp tower, compacted edge HUD, and labeled the +2 glowcap and built lamp.
- Lowered and pulled back the siege camera, separated Wren and Pell from the boss silhouette, and kept the core, 62% bar, crit, chitin drop, and breached wall readable.
- Recaptured all four required 1280x800 JPEGs; all remain below 256 KiB. Repeated the final siege render and confirmed identical SHA-256 hashes.
- Thumbnail review: A, titan/core scale, is prominent though its crown partly meets the cover caption; B, horizon and tower, reads in cover/siege/ledger; C, vertical fog and warm safe rings, reads in cover/siege.
- D, action-poster hierarchy, leaves the cover world dominant with compact corner HUD, while the build showcase remains intentionally panel-heavy; E, low-angle siege, shows the core hit with Wren/Pell near the hotbar; F, all four scenes differ in time, camera, and story beat.
- Headless Chrome exercised title start, WASD, three-click wood harvest (+3), B/C/J panels, T/right-click feedback, pause/resume, and mute with no console errors; build placement and a full five-night run were not exercised end-to-end.
- README now names the Sporemother and her night-three/night-five Light Bomb weakness.
- Enlarged and shifted Wren in the dawn ledger shot, and moved the staged Thornback label left so the survivor reads more clearly beside the victory card.
- Re-rendered and inspected the final ledger JPEG at full size; the caption, dawn state, inventory, quest completion, and victory receipt remain visible.

Repair: driver checks
- The verifier report passed; the bundle report was blocked by stale smoke-test JPEGs left in the existing output directory.
- Removed only the identified generated contents from `out/`, then rebuilt the hand-in bundle.
- Ran `main.ts` twice with `MAKEFUN_OUTPUT_DIR=out`.
- Both runs produced the same `dossier.json` SHA-256: `205B9A2C3676FDCBAF6A57B400CE5E132BC98FF4DBE0CFA54C73E7F3C71EB5AB`.
- Confirmed the output root contains only `dossier.json`, `game/`, and `screenshots/`.
- Confirmed the bundle has exactly four JPEG screenshots, all below 256 KiB.

V3 phase A
- Raised the Great Lamp into a clear camp landmark and added a fuel-fading amber canopy with four architectural ribs at dusk and night.
- Hid canopy geometry at dawn/day while preserving the existing light rings and safe-territory gameplay.
- Added a permanent hanging supply rack and west palisade dressing to the live settlement.
- Enlarged Old Pell in the cover, siege, and ledger scenes; staged him by the west wall with a repair callout during siege.
- Refreshed and inspected all four deterministic 1280x800 JPEG scenes; each is below 256 KiB and Chrome reported no errors.
- Confirmed all 54 source modules pass syntax checks and remain below 300 lines.
- Rebuilt `out/` and verified the game entry, dossier, and exactly four screenshots.

V3 phase B
- Added a compact lamp-reserve versus live fog-front pressure plate using the advancing tide's actual X coordinate.
- Added behavior-based intent tags for Thornback wall attacks, Mothwing lantern pressure, Sporewight exposure hunts, and the Sporemother's core/surge states.
- Light Bomb hits now expose the Sporemother's core for three seconds, matching the intent telegraph.
- Added an interactive HOLD CAMP / FALL BACK choice; fallback expands the Great Lamp radius while consuming extra fuel at dusk/night.
- Built a physical, five-night tide almanac board into the settlement and framed it in the noon showcase.
- Refined the staged noon UI to show the chosen camp plan and almanac without the redundant crafting-tree overlay.
- Recaptured and inspected all four deterministic 1280x800 renders; each is under 256 KiB and Chrome reported no console errors.
- Rechecked all 54 game modules with `node --check` and confirmed `git diff --check` passes.
- Pinned screenshot-only UI projection after its first render; repeated captures of all four shots are byte-identical.

V3 phase C final review
- Removed redundant map, forecast, and duplicate boss overlays from the cinematic shots while preserving required HUD and threat proof.
- Reframed the siege with a larger Wren, a visible Pell at the wall, and distinct moth and Thornback intent plates.
- Updated the README with the spore cliff, Great Lamp, Pell, dusk decision, reserve-versus-pressure tradeoff, and almanac.
- Recaptured and inspected all four 1280x800 JPEGs; each is below 256 KiB and every render reported no browser console errors.
- Inspected the title screen and smoke-tested start, movement, gather click, build, crafting, quests, bomb, right-click, and pause/resume in headless Chrome.
- Confirmed all 54 source modules parse, stay below 300 lines, and retain their purpose headers.
- Verified screenshot order, dimensions, and size caps; two main.ts runs produced identical dossier.json hashes.
- Confirmed git diff checks pass and the protected owner metadata and dossier-builder source are unchanged.
- Moved the noon dusk-choice plate clear of the clock and verified the repeated fixed-seed capture is byte-identical.

V4 phase A
- Rebuilt the Sporemother silhouette as a distinct trunk, broad cap-crown, hanging tendrils, glowing gills, and one front-facing core.
- Reframed cover and siege renders to retain the giant scale while keeping the cap fully in view; the exposed-core and boss-bar telegraphs remain visible.
- Restored the existing projected Sporemother name tag in both hero scenes and styled it red without adding HUD panels.
- Updated only the README feature line for the Sporemother anatomy fix.
- Recaptured all four deterministic 1280x800 JPEG scenes; each stayed below 256 KiB and Chrome reported no errors.
- Headless Chrome exercised title start, B/C/J panel open-close, Light Bomb feedback, five ledger transitions to victory, defeat, and same-seed retry.

V5 phase A
- Added fuel-aware amber ground discs and crisp light rims to lanterns, hearths, and the Great Lamp; fog patches now stop at the full safe radius.
- Staged registered camp lights in the cover and siege; kept discs hidden in daylight and normalized enlarged shot rings to their gameplay radii.
- Removed the two redundant cover intent tags and added a live NIGHT x/5 progress chip beside the clock.
- Refreshed all four fixed-seed 1280x800 JPEGs; each is below 256 KiB and Chrome reported no console errors.
- Inspected cover, build, siege, and dawn renders; the cover and siege now show distinct warm ground pools against the violet tide.
- Rechecked the plain title page, five-night ledger victory, defeat, and same-seed retry state.
- Confirmed all 54 source modules parse, retain purpose headers, and stay below 300 lines.
- Ran main.ts twice; dossier.json hashes match and output contains exactly four screenshots.
- Updated only the README light-territory feature line; protected dossier-builder and owner files remain unchanged.
