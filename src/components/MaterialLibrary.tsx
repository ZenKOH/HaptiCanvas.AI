import type { HapticMaterial } from '../types/material'

interface Props {
  materials: HapticMaterial[]
  selectedId: string
  onSelect: (material: HapticMaterial) => void
}

export function MaterialLibrary({ materials, selectedId, onSelect }: Props) {
  return (
    <aside className="panel material-library">
      <div className="panel-heading">
        <span className="eyebrow">Surface library</span>
        <span>{materials.length} materials</span>
      </div>
      <div className="material-list" aria-label="Available tactile materials">
        {materials.map((material) => (
          <button
            type="button"
            key={material.id}
            className={`material-card ${selectedId === material.id ? 'active' : ''}`}
            onClick={() => onSelect(material)}
            aria-pressed={selectedId === material.id}
          >
            <span
              className="material-swatch"
              style={{ background: `linear-gradient(135deg, ${material.visual.primary}, ${material.visual.secondary})` }}
              aria-hidden="true"
            />
            <span>
              <strong>{material.name}</strong>
              <small>{material.description}</small>
            </span>
          </button>
        ))}
      </div>
    </aside>
  )
}
