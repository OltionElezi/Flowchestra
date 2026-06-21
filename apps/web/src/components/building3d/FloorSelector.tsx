/** Bottom-docked hexagon floor picker (HTML overlay), one per floor sorted by level. */
import type { Floor3D } from './layout';

const HEX = { clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' } as const;

export function FloorSelector({ floors, selectedId, onSelect, accent }: {
  floors: Floor3D[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  accent: string;
}) {
  const sorted = [...floors].sort((a, b) => a.level - b.level);
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 10, padding: '14px 8px', flexWrap: 'wrap' }}>
      {sorted.map((f) => {
        const active = f.id === selectedId;
        return (
          <button key={f.id} onClick={() => onSelect(f.id)} title={f.name} style={{
            width: 64, height: 70, border: 'none', cursor: 'pointer', background: active ? accent : 'var(--concrete-900)',
            color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            ...HEX,
          }}>
            <span style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', opacity: 0.85 }}>Kati</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xl)', fontWeight: 700, lineHeight: 1 }}>{f.level}</span>
          </button>
        );
      })}
    </div>
  );
}
