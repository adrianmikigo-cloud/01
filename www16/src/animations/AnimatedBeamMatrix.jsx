import React from 'react';

const SOURCE_NODES = [
  { id: 'n1', code: '01', label: 'Emil Skills', sub: 'Curves & Gate', y: 38 },
  { id: 'n2', code: '02', label: 'GSAP 3.15', sub: 'Scroll & Flip', y: 102 },
  { id: 'n3', code: '03', label: 'Motion 14.14', sub: 'Springs & Layout', y: 166 },
  { id: 'n4', code: '04', label: 'Lenis 1.3', sub: 'Ticker Sync', y: 230 }
];

// Magic UI-inspired AnimatedBeam architecture conduit diagram.
// Uses pure SVG stroke-dashoffset GPU/compositor animation with zero JS frame overhead.
export function AnimatedBeamMatrix({ reducedMotion = false }) {
  return (
    <div className="beam-matrix" aria-label="Architektura potoku animacji AnimatedBeam">
      <svg viewBox="0 0 540 268" className="beam-matrix__svg" fill="none">
        <defs>
          <linearGradient id="beamPulseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--accent)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {SOURCE_NODES.map((node, idx) => {
          const d = `M 148 ${node.y} C 236 ${node.y}, 244 134, 326 134`;
          return (
            <g key={node.id}>
              <path d={d} stroke="var(--border-strong)" strokeWidth="1.3" />
              {!reducedMotion && (
                <path
                  d={d}
                  stroke="url(#beamPulseGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeDasharray="56 220"
                  className="beam-matrix__pulse"
                  style={{ animationDelay: `${idx * 0.42}s` }}
                />
              )}
            </g>
          );
        })}

        <path d="M 414 134 L 492 134" stroke="var(--border-strong)" strokeWidth="1.5" />
        {!reducedMotion && (
          <path
            d="M 414 134 L 492 134"
            stroke="var(--accent)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="28 110"
            className="beam-matrix__pulse"
          />
        )}

        {SOURCE_NODES.map((node) => (
          <g key={node.id} transform={`translate(14, ${node.y - 21})`}>
            <rect
              width="134"
              height="42"
              rx="11"
              fill="var(--surface-elevated)"
              stroke="var(--border-strong)"
            />
            <text x="14" y="18" className="beam-svg-code">
              {node.code} · {node.label}
            </text>
            <text x="14" y="33" className="beam-svg-sub">
              {node.sub}
            </text>
          </g>
        ))}

        {/* Central Compositor Hub */}
        <g transform="translate(326, 92)">
          <rect
            width="88"
            height="84"
            rx="18"
            fill="var(--surface-elevated)"
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
          <circle cx="44" cy="34" r="11" fill="var(--accent-soft)" stroke="var(--accent)" />
          <circle cx="44" cy="34" r="4" fill="var(--accent)" />
          <text x="44" y="64" textAnchor="middle" className="beam-svg-hub">
            COMPOSITOR
          </text>
          <text x="44" y="76" textAnchor="middle" className="beam-svg-sub">
            8.3ms / 120Hz
          </text>
        </g>

        {/* Output Node */}
        <g transform="translate(464, 108)">
          <rect
            width="64"
            height="52"
            rx="14"
            fill="var(--accent)"
          />
          <text x="32" y="25" textAnchor="middle" className="beam-svg-out">
            GPU
          </text>
          <text x="32" y="40" textAnchor="middle" className="beam-svg-out-sub">
            60/120fps
          </text>
        </g>
      </svg>
    </div>
  );
}
