import { describe, expect, it } from 'vitest'
import { MATERIALS } from '../data/materials'
import { sampleMaterial } from './hapticEngine'

const interaction = {
  x: 100,
  y: 100,
  normalizedX: 0.5,
  normalizedY: 0.5,
  velocity: 500,
  directionRad: 0,
  pressure: 0.7,
  elapsedMs: 100
}

describe('sampleMaterial', () => {
  it('returns bounded amplitude values', () => {
    for (const material of MATERIALS) {
      const sample = sampleMaterial(material, interaction)
      expect(sample.amplitude).toBeGreaterThanOrEqual(0)
      expect(sample.amplitude).toBeLessThanOrEqual(1)
      expect(sample.frequencyHz).toBeGreaterThan(0)
    }
  })

  it('responds to master intensity', () => {
    const low = sampleMaterial(MATERIALS[0], interaction, 0.2)
    const high = sampleMaterial(MATERIALS[0], interaction, 1)
    expect(high.amplitude).toBeGreaterThanOrEqual(low.amplitude)
  })
})

