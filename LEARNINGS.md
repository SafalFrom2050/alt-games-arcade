# What we learned making Alt Games

Use [the working rules](AGENTS.md) for a short checklist. This guide records decisions that changed how a game felt, where the implementation lives and how to tell when a change helped.

## 1. Make the promise visible

Start with one sentence a friend could say while handing someone the phone. “Catch the antlers on gold, then hit the glowing socket.” “Get the explorer to the bell.” Pick a camera that shows both the character and the thing the player needs to react to. Put the distinctive action into the opening sequence. Let returning players skip explanation.

Build a vertical slice with movement, a consequence, a choice, a finish, a loss, a fast restart and a restored save. Watch where a first-time player hesitates. Add depth through alternate solutions, combinations, routes, rivals and payoffs. Count how many decisions change across the campaign. Repeating a tutorial with bigger numbers creates length without much discovery.

| Game | Lesson worth reusing |
| --- | --- |
| Sundial GT | Check steering on straights and tight corners. Keep analog precision near centre, readable braking feedback, ghost playback and a clean retry. |
| Skywake | Give a flying mount a readable bank and a shadow. Use a landmark, a ring and a change in pitch to communicate depth. |
| Pocket Kaiju | Show growth by changing the relationship between the character, the streets and the skyline. Keep a familiar object in frame for scale. |
| Blackwater | A chart answers “where next?” A visible landmark and wind cues answer “how do I get there?” Preserve voyage state when entering score challenges. |
| Gravity Rushdown | Telegraph takeoff, landing and trick windows from the riding camera. A missed landing should teach the next attempt. |
| Tiny World | Sell scale with foreground leaves, dew, shadows and giant everyday objects. A readable cap, backpack and idle pose matter even when the face points away. |
| Stormback | Let the mount, rider, weather and sound all describe the same acceleration. Keep hazards readable at the busiest point of the storm. |
| Voltbreak | A hook needs a target, a latch, tension, a release window and a visible landing. Buffer short jump inputs until physics consumes them. |
| Abysslight | Distinguish thrust, depth and tether. Make sonar communicate a choice. Give the animal a clear gaze and leave space between its silhouette and the vehicle. |
| Ironbloom | Reduce the time spent waiting before the next decision. Keep the telegraph and response window fair. An opponent needs a recognisable stance before it attacks. |
| Emberwild | The first meeting establishes the whole relationship. Look at both faces together, then check that the rider fits the saddle and the pair still reads while moving. |
| Orbit Blitz | Read teams, roles and expressions at match size. Let a player aim, charge and release in one motion. Keep the last deliberate aim when the stick springs back. |

## 2. Move from a design sheet to a playable character

1. Save the current build and capture the title, an ordinary gameplay frame and the most crowded encounter. Record the camera distance and phone dimensions.
2. Draw original concepts before investing in a rig. Ask for front, side and rear silhouettes, an expression, an action and one prop that tells the story. Try the art at thumbnail size. Separate the hero and enemy through shape as well as hue.
3. Build the forms in headless Blender when 3D fits. Keep editable geometry, named pivots, materials, scale, attachment points and reproducible exports. Put enough geometry into the face, hands and silhouette. Put less into hidden seams. Use a shared palette or atlas and batch repeated pieces.
4. Pose the actual mesh in the runtime. Check anticipation, impact, follow-through and idle breathing. Check contact in motion, especially feet, reins, wheels, cables, weapons and the place where particles start. Look from the front, rear and both sides. Check extreme joint angles for clipping and stray vertices.
5. Inspect the actual game camera with the HUD visible. Test a small phone, a wide desktop and the reduced-detail path. Compare before and after at the same moment. Capture fresh gameplay for the listing. Keep concept illustrations separate from screenshots.

Useful references include [Sedge and Nim](games/emberwild/src/actors.js), [fighter poses](games/ironbloom/game/motion.js), [the Orbit Blitz face generator](games/orbit-blitz/art/faces.py) and [Moss's runtime rig](games/tiny-world/game/moss.js). Keep the source scenes with the runtime data. Reopen exported scenes in a clean process and compare object, mesh, face and animation counts.

## 3. Make speed and impact legible

- Separate presentation from simulation. Poll controls once per display frame. Consume queued taps once on the next fixed step. Apply continuous movement and holds on every step. Cap catch-up work and clear stale deltas on resume.
- Measure time to control, time to the first meaningful decision, empty waits, time to retry and time spent reading a cue. Shorten dead time first. A delayed frame must not silently consume the whole response window.
- In [Ironbloom](games/ironbloom/game/duel.js), compare the same scripted opponent sequence before and after tuning. For this pass, the reference pilot's opening duel changed from about 22 to 16 seconds, and its first action from 2.47 to 1.57 seconds. A separate pass checked all 63 fights. These are simulation measurements. Also try late guards, random attacks, repeated presses and recovery from damage.
- Keep a feedback hierarchy. Use a clear wind-up, precise sound, a brief pose change and a short material or particle response. Reserve the strongest effects for rare events. Verify visibility with vibration, color effects, motion and sound independently disabled.

## 4. Design the whole control path

Follow [the controller reference](CONTROLLERS.md). [The shared module](games/shared/gamepad.js) uses the browser's Gamepad API. Connect actions to the same systems as touch and keyboard. Pick a simple default and expose a guide from inside the game. Keep the game playable when the API is missing, blocked or empty.

- Use `mapping === 'standard'` first. Base actions on positions. Use the reported family for hints. For a raw device, require a known report shape before decoding axes as triggers or hats. Ignore unsupported layouts safely.
- Use a radial dead zone, clamp diagonals and preserve analog strength. Combine a physical button and its trigger alternative into one held action. Support joining, leaving and switching devices without summing duplicate input streams.
- Leave a short delay before repeating menu directions. Use pressed edges for confirm, pause and dodge. Let go before rearming across a modal. Separate a cancelled shot from an intentional release.
- Navigate visible controls in their current positions. Give the selected item a clear ring, scroll it into view, skip disabled actions, support switches and selects, and offer a way out. Keep destructive choices behind deliberate confirmation. Check a controller-only run from title through restart.
- Track every touch by its pointer ID. Support moving and acting together. Clear state on pointer cancellation, lost capture, blur, visibility changes and layout changes. Avoid activating a tap twice through compatibility clicks. Preserve a useful keyboard focus order.
- A browser may expose a pad only after the first button press. Test the real embedding path and its gamepad permissions. A simulated pad proves the mapping and game behavior. It cannot prove a physical pairing, hardware latency or the host's permission policy.

The standalone Tiny World project includes its own copy of the module so every import resolves inside the upload. Keep it byte-equivalent apart from line endings. Run `node --test games/shared/tests/gamepad.test.mjs` after editing either file.

## 5. Use A2UI in the Alt Games Portal

A2UI is the enhancement layer for shared game menus and results. Keep the first playable controls available immediately. The game owns the simulation, HUD and callbacks. The Skyloop helpers own the shared dialogs and their renderer.

1. In the Portal's `report_plan`, select the needed start, pause, settings or results helpers. Use the versions installed together by that project. For offline builds, bundle the local renderer. Keep the helper sources and notices intact.
2. Create one `createGameUi` instance from `skyloop-game-ui.js`. Provide the relevant `start.onPlay`, `pause.onResume`, restart and `settings.onChange` callbacks. Use `ui.showStart()`, `ui.showPause()`, `ui.showSettings()` and `ui.dismiss()` at the right transitions. A game with a custom start or pause can still use shared settings.
3. Clear held input and stop simulation and loud effects while a dialog is open. Restore the correct previous menu, focus and clock on close. Use a single transition path for touch, keyboard and controllers.
4. For a finished points run, commit the local best once, then call `showGameResults` from `skyloop-results.js` with a score, replay callback and any approved leaderboard configuration. Keep an exit route. A guest post is a separate, deliberate action. Never auto-submit a name from a controller press.
5. Let the helper show its HTML controls immediately, then enhance them using `skyloop-results-a2ui-v1.js`. Leave the fallback intact on failure. Watch for controls being replaced. Resolve the current visible elements again, preserve selection and avoid a second activation. Use normal HTML semantics for labels, switches, focus, scrolling and close actions.
6. Scope styles to the game's own title, HUD or panel. In Tiny World, an unscoped `h1` rule rotated the shared Settings heading over a switch. `#start h1` fixed both the HTML and enhanced views. Inspect the smallest supported phone and short landscape mode.
7. Test with a normal renderer, a delayed renderer, a failed import and a fast transition while loading. Toggle sound and music independently, change a choice, close, reopen, replay and go home. Repeat with a controller. Confirm the preview skips dialogs and real storage.

See [Tiny World menu integration](games/tiny-world/game/main.js), [its Ring Rush receipt](games/tiny-world/game/guide.js) and [the shared game UI](games/tiny-world/game/skyloop-game-ui.js). When adding a device, check the shipped helper version. Some versions supply device switches through the settings configuration and others expose `ui.devices`. Keep feature availability, status text and the actual action consistent.

## 6. Keep the phone comfortable

Design for the shortest viewport after browser chrome and safe areas. Size from the playfield, ignore zero-size layouts, handle resize and rotation and keep the last valid frame while paused. Use `fitCanvas` or `watchPlayfield` when the bundled mobile helper supplies them. Keep controls away from the gesture bar. Test simultaneous movement, camera and action touches. Aim for at least 44 CSS pixels per primary target where space permits.

Use a fixed-step simulation, a single animation loop, a pixel budget and detail levels with hysteresis. Measure the busy encounter, the menu and the return from sleep. Inspect median and slow frame times, long stalls, memory and temperature over a longer run. Browser animation callbacks alone do not prove GPU throughput. Check a physical phone and a second browser engine. Test graphics context recovery.

Give every essential audio cue a visual counterpart. Use original or cleared audio. Start sound after an interaction, limit simultaneous voices, stop stale loops on retry, suspend while hidden and keep user volume and mute choices. Test a silent first launch, restoration, headphones and speaker clarity. Tie short haptics to real events and honor user preferences and reduced motion.

Opt in to tilt or gyro when steering or aiming benefits. Explain the action before prompting. Calibrate on entry, orientation change and return. Apply drift thresholds and cap the signal. Direct touch wins when the player takes over. Handle unsupported, denied and unavailable sensors without losing the round.

## 7. Save for the same browser

- Give each title a versioned key. Validate the parsed structure, clamp numbers and provide defaults for older versions. Protect a good save when a payload is newer, malformed or written by another tab. Keep reset deliberate.
- Write a compact snapshot at meaningful progress, purchases, settings changes, pause and page hide. Throttle periodic saves. Store enough to reconstruct the state, including equipment, mission, unlocked paths and rewards. Exclude transient input, camera shake, audio and stale timers. A short timed event can restart while its best score remains.
- The Portal sandbox can give an iframe temporary storage. Use the approved parent bridge and scope it to the stable game ID. Check sender, origin, message shape and size. Load before booting, acknowledge writes and report a session-only or full-storage state honestly. Test the final link in the actual player.
- Saves here belong to this browser profile on this device. They are independent of account sign-in. Another browser, device, origin or offline edition can have a different save. Private windows and clearing site data can remove progress. Never send a save to a leaderboard.
- During a release, earn something in the previous build, load the new version in the same profile and verify it through the UI. Earn more, close the tab and reopen. Test other games on the same host and make sure they do not overwrite it. Try storage denied, quota errors and overlapping tabs in separate test profiles.

## 8. Review and release

| Pass | Evidence to collect |
| --- | --- |
| Gameplay | First input, a real win, a loss and retry, pause, restart, checkpoint recovery, difficulty spikes, repeatable exploits and an ending. Check deterministic routes against real controls. |
| Art and story | Title, close-up, rear view, fastest move, damage, final encounter and reduced graphics. Compare the same actors, props, scale, text, objectives, rewards and story consequences. |
| Audio and accessibility | Music balance, impact alignment, low or muted volume, independent settings, contrast, labels, text clipping, reduced motion and disabled optional hardware. |
| Device and input | Narrow phone, short landscape, desktop, real touch, orientation, controller-only menus, standard and generic mappings, duplicate devices, disconnect, resume and keyboard fallback. |
| Delivery | Fresh checkout, packaged files, offline launch where supported, trusted helper versions, preview smoke test, live iframe, old save, update, guest score path, links and refreshed screenshots. |

Keep observations from different passes separate. Record the failing input, state, build and viewport, then reproduce the fix before closing a finding. A screenshot can show a collision but cannot validate how an action feels. A passing simulation can reach the end while a mobile button still hides under the browser bar.

Check the target's current validation and packaging rules. A local HTML build, a multi-file Portal artifact and a published listing may have different limits. Do not impose an old size cap on the creative work. Validate each upload before changing the live draft. Strip machine-specific paths, credentials, caches, logs and private test data from the public copy.

For an approved release, preserve the previous revision, assets, publication identity and hashes. Use the versioned publishing workflow. Recheck ownership and revision immediately before writing. Keep the public game ID, URL, save key and any score policy stable. Respect the release boundaries of leaderboards. Update the gallery, source, distribution and actual listing art together. Verify delivered bytes, load each public game, repeat a save and reopen, and keep a recovery path until those checks pass.
