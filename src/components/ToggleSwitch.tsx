interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}

export function ToggleSwitch({ checked, onChange, ariaLabel }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bright-blue)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-container)] ${
        checked
          ? 'border-[var(--bright-blue)] bg-[var(--bright-blue)]'
          : 'border-[var(--outline)] bg-[var(--surface-container-highest)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-4 w-4 rounded-full transition-transform duration-150 ease-out ${
          checked
            ? 'translate-x-5 bg-[var(--deep-void)]'
            : 'translate-x-0 bg-[var(--on-surface-variant)]'
        }`}
      />
    </button>
  );
}
