import { describe, expect, it, vi } from 'vitest'
import type { HapticSample } from '../types/material'
import { detectCapabilities, renderHardwareHaptics, type NavigatorLike } from './deviceCapabilities'

const sample: HapticSample = {
  amplitude: 0.8,
  frequencyHz: 120,
  pulseDurationMs: 20,
  roughnessSignal: 0.5,
  edgeSignal: 0
}

describe('detectCapabilities', () => {
  it('returns a safe fallback without a navigator', () => {
    expect(detectCapabilities({ navigator: undefined })).toMatchObject({
      level: 0,
      vibration: false,
      gamepadHaptics: false,
      label: 'Capability detection unavailable'
    })
  })

  it('describes an exposed vibration API as possible rather than verified output', () => {
    const capabilities = detectCapabilities({
      navigator: { maxTouchPoints: 1, vibrate: () => true },
      pointerEventPrototype: { pressure: 0 }
    })
    expect(capabilities).toMatchObject({
      level: 1,
      vibration: true,
      touch: true,
      pointerPressure: true,
      label: 'Vibration API exposed'
    })
    expect(capabilities.detail).toContain('depends on')
  })

  it('finds a haptic actuator on any connected gamepad', () => {
    const capabilities = detectCapabilities({
      navigator: {
        getGamepads: () => [
          { connected: true },
          { connected: true, vibrationActuator: { pulse: async () => true } }
        ]
      }
    })
    expect(capabilities).toMatchObject({ level: 2, gamepadHaptics: true })
  })

  it('contains browser errors while reading gamepads', () => {
    const capabilities = detectCapabilities({
      navigator: { getGamepads: () => { throw new Error('blocked') } }
    })
    expect(capabilities).toMatchObject({ level: 0, gamepadHaptics: false })
  })
})

describe('renderHardwareHaptics', () => {
  it('does not call hardware below the output threshold', async () => {
    const vibrate = vi.fn(() => true)
    const result = await renderHardwareHaptics({ ...sample, amplitude: 0.05 }, 1, { vibrate })
    expect(result).toEqual({ output: 'none', delivered: false, reason: 'below-threshold' })
    expect(vibrate).not.toHaveBeenCalled()
  })

  it('uses a programmable gamepad actuator when it succeeds', async () => {
    const pulse = vi.fn(async () => true)
    const source: NavigatorLike = {
      getGamepads: () => [{ connected: true, vibrationActuator: { pulse } }]
    }
    await expect(renderHardwareHaptics(sample, 1, source)).resolves.toEqual({
      output: 'gamepad',
      delivered: true
    })
    expect(pulse).toHaveBeenCalledWith(0.8, 20)
  })

  it('falls back to the vibration API when a gamepad rejects output', async () => {
    const vibrate = vi.fn(() => true)
    const source: NavigatorLike = {
      vibrate,
      getGamepads: () => [{ connected: true, vibrationActuator: { pulse: async () => { throw new Error('disconnected') } } }]
    }
    await expect(renderHardwareHaptics(sample, 1, source)).resolves.toEqual({
      output: 'vibration',
      delivered: true,
      reason: undefined
    })
    expect(vibrate).toHaveBeenCalledOnce()
  })

  it('reports rejected vibration without throwing', async () => {
    await expect(renderHardwareHaptics(sample, 1, { vibrate: () => false })).resolves.toEqual({
      output: 'vibration',
      delivered: false,
      reason: 'rejected'
    })
  })
})

