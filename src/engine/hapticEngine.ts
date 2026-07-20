import type { HapticMaterial, HapticSample, InteractionState } from '../types/material'

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

function pseudoNoise(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453
  return (n - Math.floor(n)) * 2 - 1
}

export function sampleMaterial(
  material: HapticMaterial,
  interaction: InteractionState,
  intensity = 1
): HapticSample {
  const speed = clamp(interaction.velocity / 1200)
  const pressure = clamp(interaction.pressure || 0.55)
  const grainAngle = (material.grainAngleDeg * Math.PI) / 180
  const directionAlignment = Math.abs(Math.cos(interaction.directionRad - grainAngle))
  const directionalEffect = 1 - material.directionality + material.directionality * (0.35 + 0.65 * directionAlignment)

  const spatialScale = 5 + (1 - material.grainSize) * 55
  const regularWave = Math.sin(
    (interaction.normalizedX * Math.cos(grainAngle) + interaction.normalizedY * Math.sin(grainAngle)) *
      spatialScale *
      Math.PI *
      2
  )
  const noise = pseudoNoise(
    interaction.normalizedX * spatialScale,
    interaction.normalizedY * spatialScale,
    material.name.length
  )
  const texture = material.regularity * regularWave + (1 - material.regularity) * noise
  const roughnessSignal = clamp(Math.abs(texture) * material.roughness)

  const nearEdge = Math.min(
    interaction.normalizedX,
    interaction.normalizedY,
    1 - interaction.normalizedX,
    1 - interaction.normalizedY
  )
  const edgeSignal = clamp((0.035 - nearEdge) / 0.035) * material.hardness

  const transientNoise = pseudoNoise(
    interaction.normalizedX * 97,
    interaction.normalizedY * 83,
    material.id.length * 3
  )
  const transient = transientNoise > 1 - material.transientDensity * 0.25 ? material.hardness * 0.8 : 0

  const amplitude = clamp(
    (0.12 + roughnessSignal * 0.62 + transient * 0.34 + edgeSignal * 0.7) *
      (0.35 + speed * 0.65) *
      (0.4 + pressure * 0.6) *
      directionalEffect *
      intensity
  )

  const frequencyHz = 35 + material.grainSize * 45 + speed * 110 + material.hardness * 35
  const pulseDurationMs = Math.round(5 + material.grainSize * 18 + material.friction * 14)

  return {
    amplitude,
    frequencyHz,
    pulseDurationMs,
    roughnessSignal,
    edgeSignal
  }
}

export function materialCssBackground(material: HapticMaterial): string {
  const { primary, secondary, accent, pattern } = material.visual
  switch (pattern) {
    case 'grain':
      return `repeating-linear-gradient(${material.grainAngleDeg}deg, ${primary} 0 9px, ${secondary} 10px 13px, ${accent} 14px 15px)`
    case 'ridges':
      return `repeating-linear-gradient(${material.grainAngleDeg}deg, ${primary} 0 7px, ${secondary} 8px 10px, ${accent} 11px 12px)`
    case 'speckle':
      return `radial-gradient(circle at 20% 30%, ${accent}55 0 1px, transparent 2px), radial-gradient(circle at 70% 60%, ${secondary}88 0 2px, transparent 3px), ${primary}`
    case 'cells':
      return `radial-gradient(circle at 30% 35%, ${accent}55 0 12%, transparent 13%), radial-gradient(circle at 70% 65%, ${secondary}88 0 18%, transparent 19%), ${primary}`
    case 'fibres':
      return `repeating-linear-gradient(${material.grainAngleDeg}deg, ${primary} 0 2px, ${secondary} 3px 5px, ${accent}44 6px 7px)`
    default:
      return `linear-gradient(135deg, ${primary}, ${secondary})`
  }
}

