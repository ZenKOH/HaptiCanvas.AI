# First-release test plan

Automated tests establish deterministic behaviour and failure containment. They cannot prove physical output, browser compatibility or perceptual quality. Complete the following manual checks before marking PR #1 ready for review.

## Automated gate

```bash
npm ci
npm run test:coverage
npm run build
```

CI must pass from the committed lockfile. Coverage thresholds are defined in `vite.config.ts`.

## Accessibility matrix

Run at least one Chromium browser, Firefox and Safari where available.

- Navigate from the address bar using only `Tab`, `Shift+Tab`, arrow keys, `Space` and `Enter`.
- Confirm the skip link becomes visible on focus and moves focus to the main workspace.
- Confirm every material card, slider, checkbox and the GitHub link has a visible focus indicator.
- Focus the tactile surface. Check arrow movement, larger Shift steps, Home reset and Enter/Space sampling.
- With VoiceOver, NVDA or another screen reader, confirm the surface name and keyboard instructions are announced once, without continuous pointer-movement chatter.
- Confirm material property meters expose a name and numeric value.
- Enable the operating system’s reduced-motion preference and confirm decorative animation stops.
- Zoom to 200% at a 1280-pixel viewport and confirm controls remain operable without two-dimensional page scrolling.

## Capability and fallback matrix

Record the browser, operating system, input device, displayed capability level and observed output.

1. Desktop browser without a controller: status must remain Level 0 unless a Vibration API is actually exposed; hardware checkbox must be disabled at Level 0.
2. Touch device without vibration exposure: touch input must work while status stays Level 0.
3. Browser exposing `navigator.vibrate`: status must say “Vibration API exposed”, not claim verified hardware.
4. Compatible gamepad: connect after page load and confirm the status updates to Level 2. Disconnect and confirm it downgrades.
5. Rejected or disconnected gamepad: visual/audio output must continue. If vibration is exposed, confirm fallback is attempted.
6. Audio disabled: confirm exploration is silent while visual and available physical output continue.
7. Hardware disabled: confirm no physical effect is requested while audio/visual output continues.

Physical sensation is the pass criterion for delivery; API detection alone is not.

## Interaction smoke test

- Generate a material from an empty prompt and from a descriptive prompt.
- Select every preset and move every slider to both limits.
- Exercise mouse, touch and stylus input where available.
- Resize through desktop, tablet and narrow-phone layouts.
- Inspect the browser console; no uncaught promise rejection or render error is acceptable.

## Release evidence

Attach the automated command results and the completed manual matrix to the release or pull-request discussion. List untested browser/hardware combinations explicitly rather than implying support.

