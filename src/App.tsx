import { useEffect, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { generateMaterialFromPrompt } from './ai/materialGenerator'
import { ControlPanel } from './components/ControlPanel'
import { DeviceStatus } from './components/DeviceStatus'
import { MaterialLibrary } from './components/MaterialLibrary'
import { SurfaceCanvas } from './components/SurfaceCanvas'
import { MATERIALS } from './data/materials'
import { detectCapabilities, type DeviceCapabilities } from './engine/deviceCapabilities'
import type { HapticMaterial } from './types/material'

export default function App() {
  const [materials, setMaterials] = useState<HapticMaterial[]>(MATERIALS)
  const [material, setMaterial] = useState<HapticMaterial>(MATERIALS[0])
  const [prompt, setPrompt] = useState('weathered oak with deep grain and cracked edges')
  const [intensity, setIntensity] = useState(0.78)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [hardwareEnabled, setHardwareEnabled] = useState(true)
  const [capabilities, setCapabilities] = useState<DeviceCapabilities>(() => detectCapabilities())

  useEffect(() => {
    const update = () => setCapabilities(detectCapabilities())
    window.addEventListener('gamepadconnected', update)
    window.addEventListener('gamepaddisconnected', update)
    update()
    return () => {
      window.removeEventListener('gamepadconnected', update)
      window.removeEventListener('gamepaddisconnected', update)
    }
  }, [])

  const generatedCount = useMemo(() => materials.filter((item) => item.source === 'generated').length, [materials])

  const generate = () => {
    const next = generateMaterialFromPrompt(prompt)
    setMaterials((current) => [next, ...current.filter((item) => item.id !== next.id)])
    setMaterial(next)
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to the tactile workspace</a>
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><span /><span /><span /></div>
          <div><strong>HaptiCanvas AI</strong><span>Describe it. Touch it. Tune it.</span></div>
        </div>
        <div className="topbar-actions">
          <DeviceStatus capabilities={capabilities} />
          <a className="icon-button" href="https://github.com/ZenKOH/HaptiCanvas.AI" target="_blank" rel="noreferrer" aria-label="Open GitHub repository"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="currentColor" d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.54 0-1.22.44-2.22 1.16-3-.12-.29-.5-1.44.11-2.99 0 0 .95-.3 3.08 1.14a10.68 10.68 0 0 1 5.6 0c2.14-1.45 3.08-1.14 3.08-1.14.61 1.55.23 2.7.11 2.99.72.78 1.16 1.78 1.16 3 0 4.3-2.64 5.25-5.15 5.53.4.35.76 1.03.76 2.08v3.09c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z"/></svg></a>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero-row">
          <div>
            <span className="eyebrow">Universal haptic material playground</span>
            <h1>Turn a description into a surface you can explore.</h1>
            <p>HaptiCanvas translates material properties into the richest tactile response your current hardware can support, with honest audio-visual fallback when no physical actuator is available.</p>
          </div>
          <form className="ai-composer" aria-label="AI material composer" onSubmit={(event) => { event.preventDefault(); generate() }}>
            <label htmlFor="surface-prompt"><Sparkles size={16} /> AI material composer</label>
            <div>
              <input id="surface-prompt" aria-describedby="surface-prompt-help" value={prompt} onChange={(event) => setPrompt(event.target.value)} />
              <button type="submit">Generate</button>
            </div>
            <small id="surface-prompt-help">Rule-based local semantic synthesis · no API key required · {generatedCount} generated this session</small>
          </form>
        </section>

        <section className="workspace-grid">
          <MaterialLibrary materials={materials} selectedId={material.id} onSelect={setMaterial} />
          <SurfaceCanvas material={material} intensity={intensity} audioEnabled={audioEnabled} hardwareEnabled={hardwareEnabled && capabilities.level > 0} />
          <ControlPanel
            material={material}
            intensity={intensity}
            audioEnabled={audioEnabled}
            hardwareEnabled={hardwareEnabled}
            hardwareAvailable={capabilities.level > 0}
            onMaterialChange={(next) => {
              setMaterial(next)
              setMaterials((current) => current.map((item) => item.id === next.id ? next : item))
            }}
            onIntensityChange={setIntensity}
            onAudioChange={setAudioEnabled}
            onHardwareChange={setHardwareEnabled}
          />
        </section>
      </main>

      <footer>
        <span>HaptiCanvas AI · V0.1 experimental haptic rendering playground</span>
        <span>© ZenSightful Bytes & Zen KOH. All rights reserved.</span>
      </footer>
    </div>
  )
}
