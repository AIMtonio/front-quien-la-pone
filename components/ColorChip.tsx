import { colorById } from '@/lib/colors';

export function ColorChip({
  colorId,
  label,
  size = 'md',
}: {
  colorId: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const color = colorById(colorId);
  const dimension = size === 'lg' ? 'h-6 w-6' : size === 'sm' ? 'h-3 w-3' : 'h-4 w-4';
  return (
    <span className="inline-flex items-center gap-2 font-semibold">
      <span
        className={`${dimension} shrink-0 rounded-full border border-white/20 shadow-sm`}
        style={{ backgroundColor: color.hex }}
        aria-hidden="true"
      />
      {label ?? color.label}
    </span>
  );
}

export function ColorBadge({ colorId }: { colorId: string }) {
  const color = colorById(colorId);
  return (
    <span className={`badge ${color.textClass}`} style={{ backgroundColor: color.hex }}>
      {color.label}
    </span>
  );
}
