import { CINEMA_EFFECTS, FX_GROUP_LABEL, type FxGroup } from '../data/cinema';

const GROUPS: FxGroup[] = ['camera', 'light', 'atmosphere', 'time'];

export function EffectPanel({ active, onToggle }: { active: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="fx-list">
      {GROUPS.map((g) => (
        <div key={g} className="fx-group">
          <div className="fx-group-head">{FX_GROUP_LABEL[g]}</div>
          {CINEMA_EFFECTS.filter((e) => e.group === g).map((e) => (
            <button
              key={e.id}
              className={`fx-item ${active.includes(e.id) ? 'on' : ''}`}
              onClick={() => onToggle(e.id)}
              aria-pressed={active.includes(e.id)}
              title={e.prompt}
            >
              <span className="fx-dot" aria-hidden />
              <span className="fx-txt">
                <b>{e.name}</b>
                <small>{e.text}</small>
              </span>
            </button>
          ))}
        </div>
      ))}
      <p className="hint" style={{ marginTop: 8 }}>
        {active.length === 0
          ? 'Bez efektów — czysty kadr ze zdjęcia.'
          : `${active.length} aktywne. Efekty są opcjonalne; podgląd pokazuje je tylko w kadrze, prompty opisują je osobno.`}
      </p>
    </div>
  );
}
