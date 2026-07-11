# HaptiCanvas AI

**Describe it. Touch it. Tune it.**

HaptiCanvas AI is an experimental haptic-material playground. Move a mouse, finger, stylus or compatible haptic controller across a digital surface and HaptiCanvas translates the material into the richest feedback the browser and connected hardware can support.

The project is deliberately honest about hardware. A standard mouse cannot be made to vibrate through software alone, so unsupported devices receive synchronized audio and visual texture cues rather than fake claims of physical haptics.

## V0.1 features

- Eight tactile material presets.
- Real-time surface rendering based on pointer speed, direction, pressure and position.
- Browser vibration output when the Vibration API is available.
- Gamepad haptics when a compatible actuator is exposed.
- Audio-visual cross-modal fallback on standard laptops and mice.
- Local prompt-to-material generation with no API key required.
- Editable roughness, grain, hardness, friction, regularity and directionality.
- Responsive desktop and touchscreen interface.
- Deterministic material schema designed for future native and dedicated-hardware adapters.

## Run on a MacBook

Requirements: Node.js 20 or newer.

```bash
git clone https://github.com/ZenKOH/HaptiCanvas.AI.git
cd HaptiCanvas.AI
npm install
npm run dev
```

Open the local address shown by Vite, normally `http://localhost:5173`.

For a production build:

```bash
npm run build
npm run preview
```

## What you will feel

### Standard mouse or trackpad

Audio-visual perceptual texture only, unless the browser exposes a separate compatible actuator.

### Touch device with browser vibration support

The app can trigger movement-dependent vibration pulses. Browser and operating-system support varies.

### Compatible haptic game controller

HaptiCanvas attempts to use the browser-exposed haptic actuator for richer intensity control.

## Architecture

The app uses a device-independent `HapticMaterial` model:

```text
Material semantics
      +
movement / direction / pressure
      ↓
local deterministic haptic renderer
      ↓
device capability adapter
      ↓
actual output supported by the hardware
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Development

```bash
npm run test
npm run build
```

## Roadmap

- Native macOS Force Touch companion.
- Dedicated haptic-mouse adapter after vendor API validation.
- iOS Core Haptics and Android advanced haptics clients.
- Hosted multimodal AI material generation.
- Image-to-surface authoring.
- Personal perceptual calibration.
- Shareable haptic material files and SDK.

## Status

V0.1 is an experimental interaction prototype, not a medical device and not a claim of physically accurate remote touch.

© ZenSightful Bytes & Zen KOH. All rights reserved.
