export interface PlayerColorDef {
  /** Valor enviado al back como Player.color. */
  id: string;
  label: string;
  hex: string;
  textClass: 'text-white' | 'text-neutral-900';
}

export const PLAYER_COLORS: PlayerColorDef[] = [
  { id: 'rojo', label: 'Rojo', hex: '#e11d48', textClass: 'text-white' },
  { id: 'azul', label: 'Azul', hex: '#2563eb', textClass: 'text-white' },
  { id: 'negro', label: 'Negro', hex: '#18181b', textClass: 'text-white' },
  { id: 'blanco', label: 'Blanco', hex: '#f4f4f5', textClass: 'text-neutral-900' },
  { id: 'verde', label: 'Verde', hex: '#16a34a', textClass: 'text-white' },
  { id: 'amarillo', label: 'Amarillo', hex: '#eab308', textClass: 'text-neutral-900' },
  { id: 'morado', label: 'Morado', hex: '#9333ea', textClass: 'text-white' },
  { id: 'naranja', label: 'Naranja', hex: '#f97316', textClass: 'text-white' },
];

export const MAX_PLAYERS = PLAYER_COLORS.length;

export function colorForIndex(index: number): PlayerColorDef {
  return PLAYER_COLORS[index % PLAYER_COLORS.length];
}

export function colorById(id: string): PlayerColorDef {
  return PLAYER_COLORS.find((c) => c.id === id) ?? PLAYER_COLORS[0];
}
