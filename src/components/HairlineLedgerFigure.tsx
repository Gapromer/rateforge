import React, { useState } from 'react';

interface HairlineLedgerFigureProps {
  hourlyLabel: string;
  billableLabel: string;
  taxLabel: string;
}

/**
 * Interactive pointer-reactive isometric SVG hairline figure.
 * Crafted in the spirit of lucasmarkes/hairline: zero dependencies,
 * crisp 1px architectural strokes, responds subtly to pointer movement.
 */
export const HairlineLedgerFigure: React.FC<HairlineLedgerFigureProps> = ({
  hourlyLabel,
  billableLabel,
  taxLabel,
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx, y: ny });
  };

  const reset = () => setTilt({ x: 0, y: 0 });

  const layerShift = (depth: number) => ({
    transform: `translate(${(tilt.x * depth).toFixed(2)}px, ${(tilt.y * depth).toFixed(2)}px)`,
    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
  });

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className="relative hidden select-none lg:flex lg:items-center lg:justify-end"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 360 220"
        className="h-[196px] w-[320px] overflow-visible"
        fill="none"
      >
        {/* Subtle isometric base grid */}
        <g stroke="var(--rule)" strokeWidth="0.75">
          <path d="M40 162 L180 212 L320 162 L180 112 Z" />
          <path d="M75 149.5 L215 199.5" strokeDasharray="2 4" />
          <path d="M110 137 L250 187" strokeDasharray="2 4" />
          <path d="M145 124.5 L285 174.5" strokeDasharray="2 4" />
          <path d="M110 187 L250 137" strokeDasharray="2 4" />
          <path d="M75 174.5 L215 124.5" strokeDasharray="2 4" />
        </g>

        {/* Bottom vertical guide hairlines */}
        <g stroke="var(--rule-strong)" strokeWidth="0.75" strokeDasharray="2 3">
          <line x1="88" y1="142" x2="88" y2="54" />
          <line x1="272" y1="142" x2="272" y2="54" />
          <line x1="180" y1="184" x2="180" y2="96" />
        </g>

        {/* Layer 1: Tax & Overhead plane */}
        <g style={layerShift(-6)}>
          <path
            d="M88 142 L180 175 L272 142 L180 109 Z"
            fill="var(--surface)"
            stroke="var(--rule-strong)"
            strokeWidth="1"
          />
          <text
            x="180"
            y="148"
            textAnchor="middle"
            className="fill-[var(--ink-muted)]"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.08em' }}
          >
            TAX + OPS · {taxLabel}
          </text>
        </g>

        {/* Layer 2: Billable Capacity plane */}
        <g style={layerShift(2)}>
          <path
            d="M88 104 L180 137 L272 104 L180 71 Z"
            fill="var(--surface)"
            stroke="var(--ink-secondary)"
            strokeWidth="1"
          />
          <path d="M116 104 L180 127 L244 104" stroke="var(--rule)" strokeWidth="0.75" />
          <text
            x="180"
            y="108"
            textAnchor="middle"
            className="fill-[var(--ink-secondary)]"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.08em' }}
          >
            CAPACITY · {billableLabel}
          </text>
        </g>

        {/* Layer 3: Target Rate Crown plane */}
        <g style={layerShift(10)}>
          <path
            d="M88 64 L180 97 L272 64 L180 31 Z"
            fill="var(--signal-soft)"
            stroke="var(--signal)"
            strokeWidth="1.25"
          />
          <circle cx="180" cy="31" r="2.5" fill="var(--signal)" />
          <circle cx="272" cy="64" r="2" fill="var(--signal)" />
          <circle cx="88" cy="64" r="2" fill="var(--signal)" />
          <text
            x="180"
            y="68"
            textAnchor="middle"
            className="fill-[var(--signal)]"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.04em',
            }}
          >
            {hourlyLabel}
          </text>
        </g>

        {/* Callout dimension tick */}
        <g style={layerShift(5)} stroke="var(--rule-strong)" strokeWidth="0.75">
          <line x1="288" y1="64" x2="314" y2="64" />
          <circle cx="314" cy="64" r="1.5" fill="var(--signal)" stroke="none" />
          <text
            x="320"
            y="67"
            className="fill-[var(--ink-muted)]"
            stroke="none"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '8.5px', letterSpacing: '0.06em' }}
          >
            NET+
          </text>
        </g>
      </svg>
    </div>
  );
};
