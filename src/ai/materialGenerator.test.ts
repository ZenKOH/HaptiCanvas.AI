import { describe, expect, it } from 'vitest'
import { generateMaterialFromPrompt } from './materialGenerator'

describe('generateMaterialFromPrompt', () => {
  it('is deterministic for the same prompt', () => {
    expect(generateMaterialFromPrompt('weathered oak')).toEqual(generateMaterialFromPrompt('weathered oak'))
  })

  it('maps semantic cues into tactile properties', () => {
    const material = generateMaterialFromPrompt('very rough weathered oak with deep grain')
    expect(material.roughness).toBeGreaterThan(0.5)
    expect(material.directionality).toBeGreaterThan(0.7)
    expect(material.source).toBe('generated')
  })
})

