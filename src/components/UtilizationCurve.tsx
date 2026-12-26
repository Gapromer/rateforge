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

  const W = 420;
  const H = 110;
  const PAD_X = 32;
  const PAD_Y = 20;

  const coords = data.map((d, i) => {
    const x = PAD_X + (i / (data.length - 1)) * (W - PAD_X * 2);
    const y = PAD_Y + (1 - (d.hourly - minH) / span) * (H - PAD_Y * 2);
    return { ...d, x, y };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          Utilization Sensitivity (Required Rate vs. % Billable)
        </span>
        <span className="text-[11px] text-slate-400">Lower utilization = higher rate</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H + 22}`}
        className="mt-2 h-32 w-full overflow-visible"
        role="img"
        aria-label="Chart showing how required hourly rate drops as billable utilization rises"
      >
        <polyline
          fill="none"
          stroke="#4f46e5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
        {coords.map((pt) => {
          const isClosest =
            Math.abs(pt.ratio - inputs.billableRatioPercent) <= 5;
          return (
            <g key={pt.ratio}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isClosest ? 5.5 : 3.5}
                fill={isClosest ? '#10b981' : '#4f46e5'}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <text
                x={pt.x}
                y={pt.y - 9}
                textAnchor="middle"
                className="fill-slate-700 text-[10px] font-bold dark:fill-slate-200"
              >
                {formatMoney(pt.hourly, inputs.currency)}
              </text>
              <text
                x={pt.x}
                y={H + 14}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-medium"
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
