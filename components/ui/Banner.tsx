import type { ReactNode } from 'react';

type Tone = 'error' | 'warning' | 'info';

const TONE_CLASS: Record<Tone, string> = {
  error: 'border-rose-300 bg-rose-50 text-rose-700',
  warning: 'border-amber-300 bg-amber-50 text-amber-700',
  info: 'border-sky-300 bg-sky-50 text-sky-700',
};

export function Banner({
  tone = 'info',
  children,
  action,
}: {
  tone?: Tone;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${TONE_CLASS[tone]}`}>
      <span>{children}</span>
      {action}
    </div>
  );
}
