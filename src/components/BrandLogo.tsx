import { useState } from 'react';
import { Shield } from 'lucide-react';
import { LOGO_SRC } from '../data/mockData';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'w-5 h-5 rounded-sm',
  md: 'w-9 h-9 rounded-sm',
  lg: 'w-10 h-10 rounded-md',
};

export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 bg-[var(--surface-container-high)] border border-[var(--bright-blue)]/50 text-[var(--bright-blue)] ${SIZE_CLASSES[size]} ${className}`}
        aria-label="Logo KEV OPTIMIZER"
      >
        <Shield className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5'} aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      src={LOGO_SRC}
      alt="Logo KEV OPTIMIZER"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
