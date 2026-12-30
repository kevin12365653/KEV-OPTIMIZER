interface StatusBarProps {
  statusText: string;
}

export function StatusBar({ statusText }: StatusBarProps) {
  return (
    <footer className="h-8 shrink-0 bg-[var(--surface-container-lowest)] border-t border-[var(--outline-variant)] px-4 flex items-center justify-between gap-4 select-none">
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="w-2 h-2 rounded-full bg-[var(--success)] inline-block shrink-0"
          aria-hidden="true"
        />
        <span className="font-mono text-[11px] text-[var(--on-surface)] truncate">
          Estado: {statusText}
        </span>
      </div>
      <span className="hidden sm:inline font-mono text-[11px] text-[var(--on-surface-variant)] whitespace-nowrap shrink-0">
        KEV OPTIMIZER v2.4.1 • Modo seguro
      </span>
    </footer>
  );
}
