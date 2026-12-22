// Logo: lavender folder with up/down arrows on light-blue clouds.
// See docs/requirements.md, LOGO-1..LOGO-4.

type CloudProps = { x: number; y: number; scale: number; fill: string };

// Classic cloud: three round "puffs" on a flat, rounded base.
export function Cloud({ x, y, scale, fill }: CloudProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}>
      <circle cx="-9" cy="0" r="7" />
      <circle cx="0" cy="-5" r="10" />
      <circle cx="10" cy="-1" r="7.5" />
      <rect x="-16" y="0" width="33" height="7" rx="3.5" />
    </g>
  );
}

export default function Logo({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={(size * 100) / 120} viewBox="0 0 120 100" aria-hidden="true">
      {/* two small clouds around the folder */}
      <Cloud x={17} y={22} scale={0.55} fill="#cfe6fb" />
      <Cloud x={104} y={14} scale={0.45} fill="#cfe6fb" />

      {/* clouds the folder sits on */}
      <Cloud x={42} y={84} scale={1.25} fill="#cfe6fb" />
      <Cloud x={74} y={86} scale={1.15} fill="#cfe6fb" />

      {/* folder */}
      <path d="M30 34a4 4 0 0 1 4-4h16l6 6h28a4 4 0 0 1 4 4v38H30z" fill="#9f86d6" />
      <path d="M30 44a4 4 0 0 1 4-4h50a4 4 0 0 1 4 4v34H30z" fill="#b39ddf" />

      {/* up and down arrows */}
      <g stroke="#4b2a86" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M49 70V50m-7 7 7-7 7 7" />
        <path d="M69 50v20m-7-7 7 7 7-7" />
      </g>

      {/* cloud in front, bottom right, partly covering the folder */}
      <Cloud x={92} y={82} scale={1} fill="#e3f0fc" />
    </svg>
  );
}
