import { useEffect, useMemo, useRef, useState } from 'react'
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

const clamp = (value: number) => Math.min(1, Math.max(0, value))

export function SurfaceCanvas({ material, intensity, audioEnabled, hardwareEnabled }: Props) {
  const audio = useMemo(() => new TextureAudioEngine(), [])
  const previous = useRef<PointerSnapshot | null>(null)
  const lastHardwareAt = useRef(0)
  const [sample, setSample] = useState<HapticSample | null>(null)
  const [active, setActive] = useState(false)
  const [position, setPosition] = useState({ x: 0.5, y: 0.5 })
  const [announcement, setAnnouncement] = useState('Keyboard surface ready at the centre.')
  const [hardwareMessage, setHardwareMessage] = useState('')

  useEffect(() => () => audio.dispose(), [audio])

  const emitSample = (
    normalizedX: number,
    normalizedY: number,
    velocity: number,
    directionRad: number,
    pressure: number,
    now: number
  ) => {
    const interaction: InteractionState = {
      x: normalizedX * 100,
      y: normalizedY * 100,
      normalizedX,
      normalizedY,
      velocity,
      directionRad,
      pressure,
      elapsedMs: now
    }
    const nextSample = sampleMaterial(material, interaction, intensity)
    setSample(nextSample)
    setActive(true)
    setPosition({ x: normalizedX, y: normalizedY })
    audio.play(nextSample, audioEnabled)

    if (hardwareEnabled && now - lastHardwareAt.current > Math.max(16, nextSample.pulseDurationMs * 1.7)) {
      lastHardwareAt.current = now
      // Intensity is already included in nextSample. Passing 1 avoids applying it twice.
      void renderHardwareHaptics(nextSample, 1).then((result) => {
        setHardwareMessage(result.reason === 'rejected' ? 'The browser rejected the requested haptic output.' : '')
      })
    }
    return nextSample
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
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
    const normalizedX = clamp(x / rect.width)
    const normalizedY = clamp(y / rect.height)

    previous.current = { x, y, time: now }
    emitSample(normalizedX, normalizedY, velocity, directionRad, pressure, now)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.15 : 0.05
    const next = { ...position }
    let directionRad = 0
    let handled = true

    switch (event.key) {
      case 'ArrowLeft':
        next.x = clamp(next.x - step)
        directionRad = Math.PI
        break
      case 'ArrowRight':
        next.x = clamp(next.x + step)
        break
      case 'ArrowUp':
        next.y = clamp(next.y - step)
        directionRad = -Math.PI / 2
        break
      case 'ArrowDown':
        next.y = clamp(next.y + step)
        directionRad = Math.PI / 2
        break
      case 'Home':
        next.x = 0.5
        next.y = 0.5
        break
      case 'Enter':
      case ' ':
        break
      default:
        handled = false
    }

    if (!handled) return
    event.preventDefault()
    const nextSample = emitSample(next.x, next.y, 420, directionRad, 0.65, performance.now())
    setAnnouncement(
      `Position ${Math.round(next.x * 100)} percent horizontal, ${Math.round(next.y * 100)} percent vertical. ` +
      `Amplitude ${nextSample.amplitude.toFixed(2)}.`
    )
  }

  const stop = () => {
    previous.current = null
    setActive(false)
  }

  const canvasDescriptionId = 'surface-canvas-instructions'
  const canvasTitleId = 'surface-canvas-title'

  return (
    <section className="canvas-section" aria-labelledby={canvasTitleId}>
      <div className="canvas-header">
        <div>
          <span className="eyebrow">Live tactile canvas</span>
          <h2 id={canvasTitleId}>{material.name}</h2>
          <p>{material.description}</p>
        </div>
        <div className="live-metrics" aria-label="Current rendered signal">
          <span><Waves size={15} aria-hidden="true" /> amplitude <strong>{sample ? sample.amplitude.toFixed(2) : '0.00'}</strong></span>
          <span><Activity size={15} aria-hidden="true" /> frequency <strong>{sample ? Math.round(sample.frequencyHz) : 0} Hz</strong></span>
        </div>
      </div>

      <p id={canvasDescriptionId} className="sr-only">
        Explore with a pointer, or use the arrow keys. Hold Shift for larger keyboard steps. Press Home to return to the centre. Press Enter or Space to sample the current position.
      </p>
      <div
        className={`surface-canvas ${active ? 'active' : ''}`}
        style={{ background: materialCssBackground(material) }}
        onPointerMove={handlePointerMove}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          handlePointerMove(event)
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onPointerLeave={stop}
        onKeyDown={handleKeyDown}
        onBlur={stop}
        role="region"
        tabIndex={0}
        aria-label={`Interactive ${material.name} tactile surface`}
        aria-describedby={canvasDescriptionId}
      >
        <div className="surface-vignette" aria-hidden="true" />
        <div
          className="touch-indicator"
          style={{ left: `${position.x * 100}%`, top: `${position.y * 100}%`, opacity: active ? 1 : 0 }}
          aria-hidden="true"
        >
          <span style={{ transform: `scale(${0.75 + (sample?.amplitude ?? 0) * 0.8})` }} />
        </div>
        {!active && (
          <div className="canvas-instruction" aria-hidden="true">
            <Move size={28} />
            <strong>Move across the surface</strong>
            <span>Mouse, finger, stylus or keyboard</span>
          </div>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</p>
      {hardwareMessage && <p className="hardware-message" role="status">{hardwareMessage}</p>}

      <div className="material-readout" aria-label="Selected material properties">
        {['roughness', 'grainSize', 'hardness', 'friction'].map((key) => {
          const value = Math.round((material[key as keyof HapticMaterial] as number) * 100)
          return (
            <div key={key}>
              <span>{key === 'grainSize' ? 'grain' : key}: {value}%</span>
              <div role="meter" aria-label={key === 'grainSize' ? 'Grain size' : key} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
                <i style={{ width: `${value}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
