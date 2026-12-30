interface NeonGaugeProps {
  percentage: number;
  valueLabel: string;
  subtitle: string;
  sizeClass?: string;
  valueClassName?: string;
}

const CIRCUMFERENCE = 2 * Math.PI * 66; // 414.69

export function NeonGauge({
  percentage,
  valueLabel,
  subtitle,
  sizeClass = 'w-44 h-44',
  valueClassName = 'text-[38px] leading-[42px] font-display font-bold tracking-tight',
}: NeonGaugeProps) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <div className={`relative ${sizeClass} flex items-center justify-center shrink-0`}>
      <svg className={`${sizeClass} -rotate-90`} viewBox="0 0 160 160" aria-hidden="true">
        <circle
          cx="80"
          cy="80"
          r="66"
          stroke="var(--surface-container-highest)"
          strokeWidth="12"
          fill="none"
        />
        <circle
          className="neon-ring"
          cx="80"
          cy="80"
          r="66"
          stroke="var(--bright-blue)"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset.toFixed(2)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className={`${valueClassName} text-[var(--on-surface)] tabular-nums`}>
          {valueLabel}
        </span>
        <span className="font-mono text-[11px] leading-[14px] font-medium tracking-[0.06em] text-[var(--bright-blue)] mt-1">
          {subtitle}
        </span>
      </div>
    </div>
  );
}
