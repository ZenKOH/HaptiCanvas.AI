import type { HapticSample } from '../types/material'

export class TextureAudioEngine {
  private context: AudioContext | null = null
  private lastPlayedAt = 0

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.context) {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextClass) return null
      this.context = new AudioContextClass()
    }
    return this.context
  }

  play(sample: HapticSample, enabled: boolean): void {
    if (!enabled || sample.amplitude < 0.08) return
    const nowMs = performance.now()
    const interval = Math.max(18, 80 - sample.frequencyHz * 0.22)
    if (nowMs - this.lastPlayedAt < interval) return
    this.lastPlayedAt = nowMs

    const context = this.ensureContext()
    if (!context) return
    if (context.state === 'suspended') void context.resume()

    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = sample.frequencyHz > 130 ? 'square' : 'sine'
    oscillator.frequency.value = Math.min(520, 70 + sample.frequencyHz * 2.1)
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, sample.amplitude * 0.025), context.currentTime + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.035)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.04)
  }

  dispose(): void {
    if (this.context) {
      void this.context.close().catch(() => undefined)
      this.context = null
    }
  }
}
