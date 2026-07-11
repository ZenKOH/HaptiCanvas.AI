import type { HapticSample } from '../types/material'

export interface DeviceCapabilities {
  vibration: boolean
  gamepadHaptics: boolean
  touch: boolean
  pointerPressure: boolean
  label: string
  level: 0 | 1 | 2
}

type ExtendedGamepad = Gamepad & {
  vibrationActuator?: {
    type?: string
    playEffect?: (type: string, params: Record<string, number>) => Promise<unknown>
    pulse?: (value: number, duration: number) => Promise<boolean>
  }
  hapticActuators?: Array<{
    pulse?: (value: number, duration: number) => Promise<boolean>
  }>
}

export function detectCapabilities(): DeviceCapabilities {
  if (typeof navigator === 'undefined') {
    return { vibration: false, gamepadHaptics: false, touch: false, pointerPressure: false, label: 'Unknown device', level: 0 }
  }
  const vibration = typeof navigator.vibrate === 'function'
  const touch = navigator.maxTouchPoints > 0
  const gamepads = typeof navigator.getGamepads === 'function' ? Array.from(navigator.getGamepads()).filter(Boolean) : []
  const gamepadHaptics = gamepads.some((gamepad) => {
    const extended = gamepad as ExtendedGamepad
    return Boolean(extended.vibrationActuator?.playEffect || extended.vibrationActuator?.pulse || extended.hapticActuators?.[0]?.pulse)
  })
  const level: DeviceCapabilities['level'] = gamepadHaptics ? 2 : vibration ? 1 : 0
  const label = gamepadHaptics
    ? 'Haptic game controller detected'
    : vibration
      ? touch
        ? 'Touch device with vibration support'
        : 'Browser vibration support detected'
      : touch
        ? 'Touch input · audio/visual haptic simulation'
        : 'Standard pointer · audio/visual haptic simulation'

  return { vibration, gamepadHaptics, touch, pointerPressure: touch, label, level }
}

export async function renderHardwareHaptics(sample: HapticSample, intensity: number): Promise<void> {
  if (typeof navigator === 'undefined') return
  const strength = Math.max(0, Math.min(1, sample.amplitude * intensity))
  if (strength < 0.12) return

  if (typeof navigator.getGamepads === 'function') {
    const gamepad = Array.from(navigator.getGamepads()).find(Boolean) as ExtendedGamepad | undefined
    if (gamepad?.vibrationActuator?.playEffect) {
      await gamepad.vibrationActuator.playEffect('dual-rumble', {
        duration: Math.min(60, sample.pulseDurationMs * 2),
        strongMagnitude: strength * 0.55,
        weakMagnitude: strength
      })
      return
    }
    if (gamepad?.vibrationActuator?.pulse) {
      await gamepad.vibrationActuator.pulse(strength, sample.pulseDurationMs)
      return
    }
    if (gamepad?.hapticActuators?.[0]?.pulse) {
      await gamepad.hapticActuators[0].pulse(strength, sample.pulseDurationMs)
      return
    }
  }

  if (typeof navigator.vibrate === 'function') {
    navigator.vibrate(Math.max(4, Math.round(sample.pulseDurationMs * strength)))
  }
}
