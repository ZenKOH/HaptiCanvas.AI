# HaptiCanvas AI architecture

HaptiCanvas separates **material interpretation** from **real-time haptic rendering**.

```text
Prompt or preset
      ↓
Canonical HapticMaterial model
      ↓
Pointer / touch / controller interaction
      ↓
Deterministic local renderer
      ↓
┌──────────────┬──────────────┬──────────────┐
│ Audio/visual │ Vibration API│ Gamepad API  │
│ fallback     │ when exposed │ when exposed │
└──────────────┴──────────────┴──────────────┘
```

## Why this split matters

AI or semantic logic may take hundreds of milliseconds to interpret a material. Haptic output must stay coupled to movement. The fast loop therefore runs locally and deterministically.

## Canonical material model

Each material stores device-independent dimensions such as roughness, grain size, hardness, friction, regularity and directionality. Device adapters translate those dimensions into the output a specific actuator can produce.

## Current adapters

- Audio and visual cross-modal simulation: always available.
- Web Vibration API: attempted only when the browser exposes `navigator.vibrate`; API presence is reported as possible, not verified, vibration.
- Gamepad haptics: supports exposed `vibrationActuator` or `hapticActuators` APIs and checks every connected gamepad rather than assuming the first one is haptic.

Adapter calls return a delivery result and contain browser or device errors. A rejected gamepad effect falls back to the Vibration API when it is exposed. The deterministic audio/visual renderer continues even when hardware output fails.

## Accessible interaction

Pointer and keyboard input feed the same deterministic sampler. The surface is a named, focusable region rather than an application role that would suppress standard screen-reader navigation. Arrow keys move through normalized surface coordinates, while assistive-technology users receive a concise position and amplitude announcement. Decorative motion respects `prefers-reduced-motion`.

## Capability semantics

Capability detection is intentionally conservative:

- Level 0 means no browser-accessible physical output was detected.
- Level 1 means the browser exposes the Vibration API; delivery remains unverified.
- Level 2 means a connected gamepad exposes a programmable actuator; individual requests can still fail.

Touch input and Pointer Event pressure fields are reported separately. Touch support is not treated as proof of pressure-sensitive input.

## Hardware limitations

A standard mouse has no software-accessible actuator. HaptiCanvas does not claim to create physical haptics through unsupported hardware. Dedicated mouse, trackpad, phone and surface-haptic adapters can be added without changing the material model.

## AI layer

V0.1 includes a deterministic local semantic material generator so the app runs immediately without API keys. The provider boundary can later be extended to a hosted multimodal model that returns the same validated `HapticMaterial` schema.
