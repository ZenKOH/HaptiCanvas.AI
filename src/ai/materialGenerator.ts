import type { HapticMaterial, MaterialVisual } from '../types/material'

const clamp = (value: number) => Math.min(1, Math.max(0, value))

const PRESET_HINTS: Array<{ words: string[]; values: Partial<HapticMaterial> }> = [
  { words: ['smooth', 'polished', 'silk', 'glass'], values: { roughness: 0.12, grainSize: 0.15, regularity: 0.72 } },
  { words: ['rough', 'sandpaper', 'grit', 'gritty'], values: { roughness: 0.86, transientDensity: 0.7, friction: 0.66 } },
  { words: ['wood', 'oak', 'grain', 'bamboo'], values: { directionality: 0.88, grainSize: 0.52, hardness: 0.76, grainAngleDeg: 8 } },
  { words: ['metal', 'steel', 'aluminium', 'brushed'], values: { hardness: 0.96, elasticity: 0.03, friction: 0.24, directionality: 0.9 } },
  { words: ['rubber', 'sticky', 'tacky'], values: { friction: 0.92, elasticity: 0.78, hardness: 0.24 } },
  { words: ['soft', 'velvet', 'fabric', 'cloth'], values: { hardness: 0.14, elasticity: 0.5, roughness: 0.22 } },
  { words: ['stone', 'rock', 'concrete'], values: { hardness: 0.94, grainSize: 0.68, regularity: 0.2 } },
  { words: ['groove', 'grooved', 'corrugated', 'ridges'], values: { regularity: 0.92, directionality: 0.94, grainSize: 0.7 } },
  { words: ['cracked', 'broken', 'weathered'], values: { transientDensity: 0.68, regularity: 0.18, roughness: 0.62 } },
  { words: ['fine', 'micro', 'delicate'], values: { grainSize: 0.16 } },
  { words: ['coarse', 'large', 'deep'], values: { grainSize: 0.76 } }
]

const PALETTES: MaterialVisual[] = [
  { primary: '#3c6e71', secondary: '#18393b', accent: '#9cd4d6', pattern: 'grain' },
  { primary: '#7f5a3d', secondary: '#38251a', accent: '#d4a574', pattern: 'grain' },
  { primary: '#6f6f78', secondary: '#2a2b30', accent: '#d5d7dd', pattern: 'ridges' },
  { primary: '#61405e', secondary: '#251823', accent: '#b979ad', pattern: 'fibres' },
  { primary: '#7b7566', secondary: '#38352f', accent: '#cfc6af', pattern: 'speckle' }
]

function hashString(input: string): number {
  let hash = 2166136261
  for (const char of input) {
    hash ^= char.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash >>> 0)
}

function titleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .slice(0, 5)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function generateMaterialFromPrompt(prompt: string): HapticMaterial {
  const normalized = prompt.toLowerCase().trim()
  const seed = hashString(normalized || 'untitled material')
  const seeded = (offset: number) => ((seed >> offset) & 255) / 255

  const material: HapticMaterial = {
    id: `generated-${seed.toString(16)}`,
    name: titleCase(prompt || 'Generated Material'),
    description: `Locally generated tactile interpretation of “${prompt.trim() || 'an abstract material'}”.`,
    roughness: 0.3 + seeded(0) * 0.42,
    grainSize: 0.2 + seeded(4) * 0.55,
    hardness: 0.35 + seeded(8) * 0.55,
    friction: 0.25 + seeded(12) * 0.55,
    elasticity: 0.1 + seeded(16) * 0.55,
    regularity: 0.2 + seeded(20) * 0.65,
    directionality: 0.15 + seeded(3) * 0.75,
    transientDensity: 0.08 + seeded(7) * 0.65,
    grainAngleDeg: seed % 180,
    visual: { ...PALETTES[seed % PALETTES.length] },
    source: 'generated',
    prompt
  }

  for (const hint of PRESET_HINTS) {
    if (hint.words.some((word) => normalized.includes(word))) {
      for (const [key, value] of Object.entries(hint.values)) {
        if (typeof value === 'number') {
          ;(material as unknown as Record<string, number>)[key] = clamp(value)
        }
      }
    }
  }

  if (normalized.includes('brushed') || normalized.includes('groove') || normalized.includes('grain')) {
    material.visual.pattern = 'ridges'
  } else if (normalized.includes('fabric') || normalized.includes('velvet') || normalized.includes('soft')) {
    material.visual.pattern = 'fibres'
  } else if (normalized.includes('stone') || normalized.includes('grit') || normalized.includes('sand')) {
    material.visual.pattern = 'speckle'
  }

  return material
}

