export interface MaterialVisual {
  primary: string
  secondary: string
  accent: string
  pattern: 'grain' | 'speckle' | 'ridges' | 'smooth' | 'cells' | 'fibres'
}

export interface HapticMaterial {
  id: string
  name: string
  description: string
  roughness: number
  grainSize: number
  hardness: number
  friction: number
  elasticity: number
  regularity: number
  directionality: number
  transientDensity: number
  grainAngleDeg: number
  visual: MaterialVisual
  source: 'preset' | 'generated'
  prompt?: string
}

export interface InteractionState {
  x: number
  y: number
  normalizedX: number
  normalizedY: number
  velocity: number
  directionRad: number
  pressure: number
  elapsedMs: number
}

export interface HapticSample {
  amplitude: number
  frequencyHz: number
  pulseDurationMs: number
  roughnessSignal: number
  edgeSignal: number
}

