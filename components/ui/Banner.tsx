import type { ReactNode } from 'react';

type Tone = 'error' | 'warning' | 'info';

const TONE_CLASS: Record<Tone, string> = {
  error: 'border-rose-500/40 bg-rose-950/60 text-rose-200',
  warning: 'border-amber-500/40 bg-amber-950/50 text-amber-200',
  info: 'border-sky-500/40 bg-sky-950/50 text-sky-200',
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
