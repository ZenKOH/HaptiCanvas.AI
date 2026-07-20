import type { HapticSample } from '../types/material'

export interface DeviceCapabilities {
  vibration: boolean
  gamepadHaptics: boolean
  touch: boolean
  pointerPressure: boolean
  label: string
  detail: string
  level: 0 | 1 | 2
}

type EffectResult = boolean | unknown

export type ExtendedGamepad = {
  connected?: boolean
  vibrationActuator?: {
    type?: string
    playEffect?: (type: string, params: Record<string, number>) => Promise<EffectResult>
    pulse?: (value: number, duration: number) => Promise<boolean>
  }
  hapticActuators?: Array<{
    pulse?: (value: number, duration: number) => Promise<boolean>
  }>
}

export interface NavigatorLike {
  maxTouchPoints?: number
  vibrate?: (pattern: number | number[]) => boolean
  getGamepads?: () => ArrayLike<unknown>
}

export interface CapabilityEnvironment {
  navigator?: NavigatorLike
  pointerEventPrototype?: object
}

export interface HardwareRenderResult {
  output: 'gamepad' | 'vibration' | 'none'
  delivered: boolean
  reason?: 'below-threshold' | 'unavailable' | 'rejected'
}

function currentEnvironment(): CapabilityEnvironment {
  return {
    navigator: typeof navigator === 'undefined' ? undefined : navigator,
    pointerEventPrototype:
      typeof PointerEvent === 'undefined' ? undefined : PointerEvent.prototype
  }
}

function readGamepads(source?: NavigatorLike): ExtendedGamepad[] {
  if (typeof source?.getGamepads !== 'function') return []
  try {
    return Array.from(source.getGamepads()).filter(
      (gamepad) => Boolean(
        gamepad &&
        typeof gamepad === 'object' &&
        (!('connected' in gamepad) || gamepad.connected !== false)
      )
    ) as ExtendedGamepad[]
  } catch {
    return []
  }
}

function hasHapticActuator(gamepad: ExtendedGamepad): boolean {
  return Boolean(
    gamepad.vibrationActuator?.playEffect ||
    gamepad.vibrationActuator?.pulse ||
    gamepad.hapticActuators?.some((actuator) => actuator?.pulse)
  )
}

export function detectCapabilities(environment: CapabilityEnvironment = currentEnvironment()): DeviceCapabilities {
  const source = environment.navigator
  if (!source) {
    return {
      vibration: false,
      gamepadHaptics: false,
      touch: false,
      pointerPressure: false,
      label: 'Capability detection unavailable',
      detail: 'Audio and visual simulation remains available.',
      level: 0
    }
  }

  const vibration = typeof source.vibrate === 'function'
  const touch = (source.maxTouchPoints ?? 0) > 0
  const pointerPressure = Boolean(
    environment.pointerEventPrototype && 'pressure' in environment.pointerEventPrototype
  )
  const gamepadHaptics = readGamepads(source).some(hasHapticActuator)
  const level: DeviceCapabilities['level'] = gamepadHaptics ? 2 : vibration ? 1 : 0

  if (gamepadHaptics) {
    return {
      vibration,
      gamepadHaptics,
      touch,
      pointerPressure,
      label: 'Programmable gamepad actuator detected',
      detail: 'The connected controller exposes a browser haptic actuator.',
      level
    }
  }

  if (vibration) {
    return {
      vibration,
      gamepadHaptics,
      touch,
      pointerPressure,
      label: 'Vibration API exposed',
      detail: 'Actual vibration depends on the browser, device and user settings.',
      level
    }
  }

  return {
    vibration,
    gamepadHaptics,
    touch,
    pointerPressure,
    label: touch ? 'Touch input detected' : 'Standard pointer detected',
    detail: 'No browser-accessible physical haptic output was detected.',
    level
  }
}

async function tryGamepad(gamepad: ExtendedGamepad, strength: number, duration: number): Promise<boolean> {
  try {
    if (gamepad.vibrationActuator?.playEffect) {
      const result = await gamepad.vibrationActuator.playEffect('dual-rumble', {
        duration: Math.min(60, duration * 2),
        strongMagnitude: strength * 0.55,
        weakMagnitude: strength
      })
      return result !== false
    }
    if (gamepad.vibrationActuator?.pulse) {
      return await gamepad.vibrationActuator.pulse(strength, duration)
    }
    const actuator = gamepad.hapticActuators?.find((candidate) => candidate?.pulse)
    if (actuator?.pulse) return await actuator.pulse(strength, duration)
  } catch {
    return false
  }
  return false
}

export async function renderHardwareHaptics(
  sample: HapticSample,
  intensity: number,
  source: NavigatorLike | undefined = typeof navigator === 'undefined' ? undefined : navigator
): Promise<HardwareRenderResult> {
  const strength = Math.max(0, Math.min(1, sample.amplitude * intensity))
  if (strength < 0.12) return { output: 'none', delivered: false, reason: 'below-threshold' }
  if (!source) return { output: 'none', delivered: false, reason: 'unavailable' }

  const gamepads = readGamepads(source)
  const hapticGamepads = gamepads.filter(hasHapticActuator)
  for (const gamepad of hapticGamepads) {
    if (await tryGamepad(gamepad, strength, sample.pulseDurationMs)) {
      return { output: 'gamepad', delivered: true }
    }
  }

  if (typeof source.vibrate === 'function') {
    try {
      const duration = Math.max(4, Math.round(sample.pulseDurationMs * strength))
      const delivered = source.vibrate(duration) !== false
      return {
        output: 'vibration',
        delivered,
        reason: delivered ? undefined : 'rejected'
      }
    } catch {
      return { output: 'vibration', delivered: false, reason: 'rejected' }
    }
  }

  return {
    output: 'none',
    delivered: false,
    reason: hapticGamepads.length > 0 ? 'rejected' : 'unavailable'
  }
}
