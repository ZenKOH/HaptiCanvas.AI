import { Gamepad2, MousePointer2, Smartphone, Waves } from 'lucide-react'
import type { DeviceCapabilities } from '../engine/deviceCapabilities'

export function DeviceStatus({ capabilities }: { capabilities: DeviceCapabilities }) {
  const Icon = capabilities.gamepadHaptics ? Gamepad2 : capabilities.touch ? Smartphone : MousePointer2
  return (
    <div className="device-status" role="status" aria-live="polite" aria-atomic="true" title={capabilities.detail}>
      <Icon size={17} aria-hidden="true" />
      <div>
        <strong>{capabilities.label}</strong>
        <span>{capabilities.level === 0 ? 'Level 0 · perceptual simulation' : capabilities.level === 1 ? 'Level 1 · possible vibration' : 'Level 2 · programmable haptics'}</span>
        <span className="sr-only">{capabilities.detail}</span>
      </div>
      <Waves size={16} aria-hidden="true" className={capabilities.level > 0 ? 'status-live' : ''} />
    </div>
  )
}
