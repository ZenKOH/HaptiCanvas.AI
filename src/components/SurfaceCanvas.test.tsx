import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MATERIALS } from '../data/materials'
import { SurfaceCanvas } from './SurfaceCanvas'

describe('SurfaceCanvas accessibility', () => {
  it('exposes instructions and can be explored with the keyboard', () => {
    render(
      <SurfaceCanvas
        material={MATERIALS[0]}
        intensity={0.8}
        audioEnabled={false}
        hardwareEnabled={false}
      />
    )

    const surface = screen.getByRole('region', { name: /interactive.+tactile surface/i })
    expect(surface).toHaveAttribute('tabindex', '0')
    expect(surface).toHaveAccessibleDescription(/arrow keys/i)

    fireEvent.keyDown(surface, { key: 'ArrowRight' })
    expect(screen.getByRole('status')).toHaveTextContent('55 percent horizontal')

    fireEvent.keyDown(surface, { key: 'Home' })
    expect(screen.getByRole('status')).toHaveTextContent('50 percent horizontal')
  })

  it('exposes material property bars as named meters', () => {
    render(
      <SurfaceCanvas
        material={MATERIALS[0]}
        intensity={0.8}
        audioEnabled={false}
        hardwareEnabled={false}
      />
    )
    expect(screen.getByRole('meter', { name: 'roughness' })).toHaveAttribute('aria-valuenow')
    expect(screen.getByRole('meter', { name: 'Grain size' })).toHaveAttribute('aria-valuenow')
  })
})

