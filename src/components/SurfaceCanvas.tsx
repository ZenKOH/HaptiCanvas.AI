import { useMemo, useRef, useState } from 'react'
import { Activity, Move, Waves } from 'lucide-react'
import { TextureAudioEngine } from '../engine/audioEngine'
import { materialCssBackground, sampleMaterial } from '../engine/hapticEngine'
import { renderHardwareHaptics } from '../engine/deviceCapabilities'
import type { HapticMaterial, HapticSample, InteractionState } from '../types/material'

interface Props {
  material: HapticMaterial
  intensity: number
  audioEnabled: boolean
  hardwareEnabled: boolean
}

interface PointerSnapshot {
  x: number
  y: number
  time: number
}

export function SurfaceCanvas({ material, intensity, audioEnabled, hardwareEnabled }: Props) {
  const audio = useMemo(() => new TextureAudioEngine(), [])
  const previous = useRef<PointerSnapshot | null>(null)
  const lastHardwareAt = useRef(0)
  const [sample, setSample] = useState<HapticSample | null>(null)
  const [active, setActive] = useState(false)
  const [position, setPosition] = useState({ x: 50, y: 50 })

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const now = performance.now()
    const prev = previous.current
    const dt = prev ? Math.max(1, now - prev.time) : 16
    const dx = prev ? x - prev.x : 0
    const dy = prev ? y - prev.y : 0
    const velocity = Math.sqrt(dx * dx + dy * dy) / dt * 1000
    const directionRad = Math.atan2(dy, dx)
    const pressure = event.pressure > 0 ? event.pressure : event.pointerType === 'mouse' ? 0.55 : 0.7

    const interaction: InteractionState = {
      x,
      y,
      normalizedX: Math.min(1, Math.max(0, x / rect.width)),
      normalizedY: Math.min(1, Math.max(0, y / rect.height)),
      velocity,
      directionRad,
      pressure,
      elapsedMs: now
    }

    const nextSample = sampleMaterial(material, interaction, intensity)
    previous.current = { x, y, time: now }
    setSample(nextSample)
    setActive(true)
    setPosition({ x: interaction.normalizedX * 100, y: interaction.normalizedY * 100 })
    audio.play(nextSample, audioEnabled)

    if (hardwareEnabled && now - lastHardwareAt.current > Math.max(16, nextSample.pulseDurationMs * 1.7)) {
      lastHardwareAt.current = now
      void renderHardwareHaptics(nextSample, intensity)
    }
  }

  const stop = () => {
    previous.current = null
    setActive(false)
  }

  return (
    <section className="canvas-section">
      <div className="canvas-header">
        <div>
          <span className="eyebrow">Live tactile canvas</span>
          <h2>{material.name}</h2>
          <p>{material.description}</p>
        </div>
        <div className="live-metrics">
          <span><Waves size={15} /> amplitude <strong>{sample ? sample.amplitude.toFixed(2) : '0.00'}</strong></span>
          <span><Activity size={15} /> frequency <strong>{sample ? Math.round(sample.frequencyHz) : 0} Hz</strong></span>
        </div>
      </div>

      <div
        className={`surface-canvas ${active ? 'active' : ''}`}
        style={{ background: materialCssBackground(material) }}
        onPointerMove={handlePointerMove}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          handlePointerMove(event)
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        role="application"
        aria-label={`Interactive ${material.name} tactile surface`}
      >
        <div className="surface-vignette" />
        <div
          className="touch-indicator"
          style={{ left: `${position.x}%`, top: `${position.y}%`, opacity: active ? 1 : 0 }}
        >
          <span style={{ transform: `scale(${0.75 + (sample?.amplitude ?? 0) * 0.8})` }} />
        </div>
        {!active && (
          <div className="canvas-instruction">
            <Move size={28} />
            <strong>Move across the surface</strong>
            <span>Mouse, finger, stylus or haptic controller</span>
          </div>
        )}
      </div>

      <div className="material-readout">
        {['roughness', 'grainSize', 'hardness', 'friction'].map((key) => (
          <div key={key}>
            <span>{key === 'grainSize' ? 'grain' : key}</span>
            <div><i style={{ width: `${Math.round((material[key as keyof HapticMaterial] as number) * 100)}%` }} /></div>
          </div>
        ))}
      </div>
    </section>
  )
}
