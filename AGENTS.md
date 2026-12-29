# Alt Games Portal game development

Use this file when building a game or updating one of the existing titles. [LEARNINGS.md](LEARNINGS.md) explains the tradeoffs, links to working examples and gives the test plan. [CONTROLLERS.md](CONTROLLERS.md) lists playable layouts.

## Plan a game players can finish

- Define a first action, a skill to learn, a satisfying payoff and a reason to play again. Show the hook in motion within the opening seconds. Let players get to it quickly on a phone.
- Build one complete playable sequence first. Include a readable challenge, a loss, a quick retry, a reward, a save and a return visit. Then grow it with distinct mechanics, routes, rivals, choices and an ending. Increasing counts alone adds little variety.
- Track the world rules, names, motivations and visual references. Check the tutorial, mission text, character art and actual encounters against them. Challenge runs, story saves and endings need separate checks.

## Character and world quality

- For character changes, inspect the shipping version, develop original concept art, then build and compare the assets in the game. Aim for a distinctive outline, clear gaze, material contrast and an unmistakable action pose at phone size.
- Keep editable Blender sources and deterministic export tools alongside runtime meshes where practical. Check front, profile, rear, contact frames and the actual chase or combat camera. A portrait alone cannot validate the rig.
- Prefer a clear silhouette, strong lighting and purposeful color over tiny geometry. Use anticipation, contact and recovery. Ground the feet, connect effects to impact points and ensure the motion, distance and sound agree.
- Measure the full scene with effects enabled. Batch repeated geometry and cap expensive pixels, particles and voices. Use adaptive resolution and reduced motion. Preserve control timing and the readability of hazards at lower detail.

## Input and A2UI

- New games must support touch, keyboard and brand-neutral controllers through the same actions. Keep the entire path usable with the controller, including start, pause, settings, retry and results. Use [the shared gamepad module](games/shared/gamepad.js) or an equivalent integration for a specialized game.
- Prefer the browser's standard gamepad layout. Use button positions for logic and labels for presentation. Apply stick dead zones, preserve analog strength and separate taps, holds and releases. Prevent duplicate devices and held buttons from firing twice. Clear input on focus loss, disconnect, cancellation and screen changes. Pause safely if the active pad disappears. Always leave touch and keyboard available.
- Use **A2UI** for Portal surfaces through the provided Skyloop helpers. Select the needed helpers in the game plan. Keep the immediate HTML dialog usable while the local renderer loads and if loading fails. Preserve the game's existing custom playfield and art direction.
- Use `createGameUi` from `skyloop-game-ui.js` for the selected menus and settings, and `showGameResults` from `skyloop-results.js` for eligible results. Keep callbacks in the game. Freeze play under a dialog, restore focus and inputs on close, and reacquire visible controls after enhancement. Scope title and HUD CSS to their containers. Keep helper files and their licenses intact.
- Make sound responsive to events, unlock it with a user gesture, respect mute, and suspend on backgrounding. Offer motion controls, vibration and other device features only where they improve play. Use capability checks and opt-in permission requests, with a playable fallback.

## Save and ship

- Save progress in this browser on this device. Keep existing storage keys and published game IDs stable. Use the Portal's browser-save bridge in sandboxed players. Test a real checkpoint across reload and upgrade, plus blocked storage, competing tabs and preview isolation. Keep guest score posting optional and separate from saves.
- Check the target's current artifact policy for file sizes and dependencies. Build from source, include permitted assets and test the actual packaged game. Keep credentials, user data, private paths and internal publishing tools out of public exports.
- Review gameplay and bugs, character motion and visual consistency, story continuity, audio and mobile usability separately. Capture evidence, resolve findings and retest. Use the release checklist in [LEARNINGS.md](LEARNINGS.md) before declaring a build ready.
- For an authorized update, preserve the previous release, publish in place, refresh screenshots from the real build and verify the deployed pages, controller access and saves. Distinguish simulated input, real hardware, and measured performance in the handoff.

## Public arcade commands

Use Node.js 22.6 or newer. Run `npm ci` for a fresh checkout, `npm start` for the local gallery and `npm test` to build and check all titles. See [CONTRIBUTING.md](CONTRIBUTING.md) for source paths, packaging and asset exports. Update the source, tests, real screenshots and launch links together. The generated HTML lives in `dist/` and is published separately from the source branch.
