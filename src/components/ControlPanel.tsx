import type { HapticMaterial } from '../types/material'

interface Props {
  material: HapticMaterial
  intensity: number
  audioEnabled: boolean
  hardwareEnabled: boolean
  hardwareAvailable: boolean
  onMaterialChange: (material: HapticMaterial) => void
  onIntensityChange: (value: number) => void
  onAudioChange: (value: boolean) => void
  onHardwareChange: (value: boolean) => void
}

const sliders: Array<{ key: keyof HapticMaterial; label: string }> = [
  { key: 'roughness', label: 'Roughness' },
  { key: 'grainSize', label: 'Grain size' },
  { key: 'hardness', label: 'Hardness' },
  { key: 'friction', label: 'Friction' },
  { key: 'regularity', label: 'Regularity' },
  { key: 'directionality', label: 'Directionality' }
]

export function ControlPanel({
  material,
  intensity,
  audioEnabled,
  hardwareEnabled,
  hardwareAvailable,
  onMaterialChange,
  onIntensityChange,
  onAudioChange,
  onHardwareChange
}: Props) {
  return (
    <aside className="panel controls-panel">
      <div className="panel-heading">
        <span className="eyebrow">Material tuning</span>
        <span>{material.source === 'generated' ? 'AI generated' : 'Preset'}</span>
      </div>

      <div className="slider-stack">
        {sliders.map(({ key, label }) => {
          const value = material[key]
          if (typeof value !== 'number') return null
          return (
            <label className="slider-row" key={String(key)}>
              <span><strong>{label}</strong><output>{Math.round(value * 100)}%</output></span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={value}
                onChange={(event) => onMaterialChange({ ...material, [key]: Number(event.target.value) })}
              />
            </label>
          )
        })}
      </div>

      <div className="control-divider" />

      <label className="slider-row">
        <span><strong>Master intensity</strong><output>{Math.round(intensity * 100)}%</output></span>
        <input type="range" min="0" max="1" step="0.01" value={intensity} onChange={(event) => onIntensityChange(Number(event.target.value))} />
      </label>

      <fieldset className="toggle-grid">
        <legend className="sr-only">Output options</legend>
        <label className={!hardwareAvailable ? 'control-unavailable' : undefined}><input type="checkbox" checked={hardwareAvailable && hardwareEnabled} disabled={!hardwareAvailable} aria-describedby="hardware-control-help" onChange={(event) => onHardwareChange(event.target.checked)} /><span>Hardware haptics</span></label>
        <label><input type="checkbox" checked={audioEnabled} onChange={(event) => onAudioChange(event.target.checked)} /><span>Texture audio</span></label>
        <small id="hardware-control-help">{hardwareAvailable ? 'Browser-accessible hardware output is available but delivery still depends on device settings.' : 'Disabled because no browser-accessible actuator or vibration API was detected.'}</small>
      </fieldset>

      <div className="truth-note">
        <strong>Hardware truth</strong>
        <p>Standard mice cannot be made to vibrate by software alone. HaptiCanvas uses real haptics only when the browser exposes a compatible actuator.</p>
      </div>
    </aside>
  )
}
