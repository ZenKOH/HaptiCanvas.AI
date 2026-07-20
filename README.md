# HaptiCanvas AI

HaptiCanvas AI is an experimental, browser-based tactile-material playground. It converts a preset or text description into a device-independent material model, then renders the richest response the current browser and connected hardware expose.

The prototype is deliberately honest about its output:

- **Audio and visual simulation** works in supported modern browsers.
- **Physical vibration** is attempted only when the browser exposes the Vibration API or a compatible gamepad actuator.
- A standard mouse or trackpad cannot be made to vibrate through browser software alone.
- The local “AI material composer” in v0.1 is a deterministic, rule-based semantic generator. It is not a hosted machine-learning model and sends no prompt data to a server.

## Run locally

Requirements: Node.js 22 and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. A production build can be checked with:

```bash
npm run build
npm run preview
```

## Use the prototype

1. Choose a material from the surface library or enter a description in the material composer.
2. Move a mouse, finger or stylus across the surface.
3. Adjust material properties and master intensity.
4. Use the device-status panel to see what the browser exposes.

### Keyboard operation

Focus the tactile surface with `Tab`, then use:

- Arrow keys to move across the material.
- `Shift` + an arrow key for a larger step.
- `Home` to return to the centre.
- `Enter` or `Space` to sample the current position.

All sliders and output toggles use native keyboard-operable controls. The interface provides visible focus, text descriptions of material properties and reduced motion when requested by the operating system.

## Capability contract

The device indicator reports browser-observable capability, not a guarantee that the user felt an effect.

| Reported level | Meaning | What it does not prove |
| --- | --- | --- |
| Level 0 | No browser-accessible physical output detected | The computer has no haptic hardware |
| Level 1 | `navigator.vibrate` is exposed | The browser, operating system or device will deliver every request |
| Level 2 | A connected gamepad exposes a programmable actuator | The actuator will accept every effect or remain connected |

If a programmable gamepad rejects an effect, HaptiCanvas attempts the Vibration API when available. Adapter errors are contained and never stop the visual/audio renderer.

Browser behaviour varies. In general, desktop browsers provide audio/visual output and may expose compatible gamepad actuators; mobile Chromium browsers may expose vibration; Safari platforms commonly provide audio/visual fallback only. Treat the in-app status and a physical-device test as authoritative for the current session.

## Validation

```bash
npm test
npm run test:coverage
npm run build
```

Automated tests cover:

- deterministic prompt-to-material generation;
- bounded haptic signal generation;
- capability detection and defensive Gamepad API handling;
- successful, rejected and fallback hardware-output paths;
- keyboard exploration and accessible material readouts;
- the primary material-generation workflow.

The CI workflow installs from the committed lockfile, enforces coverage thresholds and produces a production build. See [docs/TESTING.md](docs/TESTING.md) for the manual browser, accessibility and hardware matrix required before the first release.

## Prototype boundaries

- No force-feedback, surface-haptic or specialist rehabilitation hardware integration.
- No hardware calibration or claim of perceptual equivalence between output devices.
- No background operation; browser autoplay and device policies still apply.
- No persistence, user accounts, telemetry or remote model calls.
- The project is an interaction prototype, not a medical device or clinical assessment tool.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the adapter design and extension points.

## Licence

[MIT](LICENSE) © 2026 Zen KOH.

