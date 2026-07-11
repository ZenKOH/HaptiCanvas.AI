import { Gamepad2, MousePointer2, Smartphone, Waves } from 'lucide-react'
import type { DeviceCapabilities } from '../engine/deviceCapabilities'

export function DeviceStatus({ capabilities }: { capabilities: DeviceCapabilities }) {
  const Icon = capabilities.gamepadHaptics ? Gamepad2 : capabilities.touch ? Smartphone : MousePointer2
  return (
    <div className="device-status" title="HaptiCanvas adapts output to the haptic capabilities exposed by your browser and connected hardware.">
      <Icon size={17} />
      <div>
        <strong>{capabilities.label}</strong>
        <span>{capabilities.level === 0 ? 'Level 0 · perceptual simulation' : capabilities.level === 1 ? 'Level 1 · vibration' : 'Level 2 · programmable haptics'}</span>
      </div>
      <Waves size={16} className={capabilities.level > 0 ? 'status-live' : ''} />
    </div>
  )
}
