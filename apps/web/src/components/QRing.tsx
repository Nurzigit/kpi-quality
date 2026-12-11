import { fmt2 } from '../lib/format';

/** Кольцевой индикатор Q с анимацией прорисовки. */
export function QRing({ q, size = 120 }: { q: number; size?: number }) {
  const r = 48;
  const len = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Q = ${fmt2(q)}`}>
      <circle cx="60" cy="60" r={r} stroke="var(--color-line)" strokeWidth="14" fill="none" />
      <circle
        cx="60"
        cy="60"
        r={r}
        stroke="var(--color-accent)"
        strokeWidth="14"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - q)}
        transform="rotate(-90 60 60)"
        style={{
          ['--ring-len' as string]: len,
          animation: 'ring 1.6s cubic-bezier(.2,.7,.2,1) .3s both',
          transition: 'stroke-dashoffset .5s',
        }}
      />
      <text
        x="60"
        y="68"
        textAnchor="middle"
        fontFamily="Unbounded, sans-serif"
        fontSize="24"
        fontWeight="800"
        fill="var(--color-ink)"
      >
        {fmt2(q)}
      </text>
    </svg>
  );
}
