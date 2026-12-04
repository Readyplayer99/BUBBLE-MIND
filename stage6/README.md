# Bubble Mind — Stage 6 (3D Mind)
 
This is an **independent, ongoing Stage 6 development version** of Bubble Mind.

App: https://readyplayer99.github.io/BUBBLE-MIND/stage6/

## Concept
Stage 6 is NOT a galaxy simulator or space game. Its design metaphor is **seeing thoughts in three-dimensional form inside your own mind**. The scene is a calm dimensional space: color-coded idea bubbles, soft depth, subtle connections, and the feeling of navigating thought.

## First Stage 6 prototype
- Default **3D Mind** mode showing actual 3D coordinates projected with perspective, depth scaling, and a rotatable camera.
- Drag empty space to turn the mind map on Android or desktop.
- Mouse wheel or two-finger pinch to zoom in and out.
- Tap an idea to enter it, or use breadcrumbs / Back to go up a level.
- Open its title, related child bubbles, and labelled relationships.
- **Owner-only detail sub-nodes** appear as smaller bubbles ONLY inside the opened owning idea. Tap to open the full information.
- **2D Mind** switch restores Stage 5's familiar floating 2D navigator.
- Existing AI Chat (Stage 5 behavior), document import, approved bubble-map creation, backup/export/restore, search, outline, and installation files are copied into this development version.
- The 3D renderer has no external 3D engine or graphics dependencies; it uses a perspective projection of 3D coordinates and efficient DOM/SVG drawing.

## Protection
- Source Stage 5 and Stages 1–4 and the user's original app remain untouched.
- Stage 6 saves its map to `bubble-mind-stage6-v1`.
- On first visit, Stage 6 imports a **COPY** of any existing Stage 5 map data from `bubble-mind-stage5-v1`, if present in the same browser. Stage 5 data is never overwritten.
- Stage 6 chat history and optional OpenRouter credentials also use Stage 6-specific localStorage keys, separate from Stage 5.
- Stage 6 has its own recovery key `bubble-mind-stage6-pre-restore-v1`, service-worker scope, manifest, and offline cache.
- 3D/2D choice persists in the Stage 6 data and is included in backups.
- A Stage 5 JSON backup can still be imported using the existing Backup & Install workflow.

## Limits and next refinements
- 3D renders up to 180 children per current view and 80 detail sub-nodes for mobile performance; it displays an explanatory note if a view exceeds 180. The full data is never deleted or trimmed.
- 3D visuals are simulated spatial spheres, not volumetric WebGL mesh rendering; this gives responsive touch controls without extra graphics dependencies.
- Dense projects may require improved decluttering and camera controls after phone testing.
- AI Chat remains Stage 5's existing implementation. Easier chat navigation and richer features are deferred for a later refinement pass.
- The app's rendering files have passed syntax and mocked render tests. Live phone and GitHub Pages behavior must still be validated before marking Stage 6 complete.

## Development rule
Never overwrite completed stages or the original app. Build, test, and modify Stage 6 independently.

## Tester feedback
- **Give Feedback** is available in the desktop header and in the compact mobile ☰ menu.
- Clicking it opens the user's email application using `mailto:` addressed to `readyplayer99suport@gmail.com`, with subject `Bubble Mind Stage 6 Beta Feedback` and brief bug/suggestion questions.
- The app does not send email automatically or upload the tester's mind-map data or API key. The tester reviews and sends the draft themselves and may attach screenshots.
- If a device has no default email application configured, testers can email the support address manually.
