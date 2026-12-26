import React from 'react';
import { formatMoney } from '../config/site';
import { calculateFreelanceRates, type RateInputs } from '../lib/calculator';

interface UtilizationCurveProps {
  inputs: RateInputs;
}

const POINTS = [45, 55, 65, 75, 85];

export const UtilizationCurve: React.FC<UtilizationCurveProps> = ({ inputs }) => {
  const data = POINTS.map((ratio) => {
    const r = calculateFreelanceRates({ ...inputs, billableRatioPercent: ratio });
    return { ratio, hourly: r.tiers.recommended.hourly };
  });

  const maxH = Math.max(...data.map((d) => d.hourly), 1);
  const minH = Math.min(...data.map((d) => d.hourly), 0);
  const span = Math.max(maxH - minH, 10);

  const W = 440;
  const H = 104;
  const PAD_X = 32;
  const PAD_Y = 20;

  const coords = data.map((d, i) => {
    const x = PAD_X + (i / (data.length - 1)) * (W - PAD_X * 2);
    const y = PAD_Y + (1 - (d.hourly - minH) / span) * (H - PAD_Y * 2);
    return { ...d, x, y };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div className="border-t pt-4" style={{ borderColor: 'var(--rule)' }}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="rf-eyebrow">Utilization Sensitivity Curve</span>
        <span className="rf-mono text-[10px] text-[var(--ink-muted)]">
          Required hourly vs. % billable
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H + 22}`}
        className="mt-2 h-28 w-full overflow-visible"
        role="img"
        aria-label="Chart showing how required hourly rate drops as billable utilization rises"
      >
        <line
          x1={PAD_X}
          y1={H}
          x2={W - PAD_X}
          y2={H}
          stroke="var(--rule)"
          strokeWidth="1"
        />
        <line
          x1={PAD_X}
          y1={PAD_Y}
          x2={W - PAD_X}
          y2={PAD_Y}
          stroke="var(--rule)"
          strokeWidth="0.75"
          strokeDasharray="2 4"
        />
        <polyline
          fill="none"
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          points={polyline}
        />
        {coords.map((pt) => {
          const isClosest = Math.abs(pt.ratio - inputs.billableRatioPercent) <= 5;
          return (
            <g key={pt.ratio}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isClosest ? 4.5 : 3}
                fill={isClosest ? 'var(--signal)' : 'var(--surface)'}
                stroke={isClosest ? 'var(--signal)' : 'var(--ink)'}
                strokeWidth="1.5"
              />
              <text
                x={pt.x}
                y={pt.y - 9}
                textAnchor="middle"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  fontWeight: isClosest ? 700 : 500,
                  fill: isClosest ? 'var(--signal)' : 'var(--ink-secondary)',
                }}
              >
                {formatMoney(pt.hourly, inputs.currency)}
              </text>
              <text
                x={pt.x}
                y={H + 14}
                textAnchor="middle"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9.5px',
                  fill: 'var(--ink-muted)',
                }}
              >
                {pt.ratio}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
