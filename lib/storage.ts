import { GAME_STATE_VERSION, type GameState } from '@/types/game';

const STORAGE_KEY = 'adivina-la-rola:game:v1';
const PIN_KEY = 'adivina-la-rola:pin';

export function loadGameState(): GameState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== GAME_STATE_VERSION) {
      return null;
    }
    return parsed as GameState;
  } catch {
    return null;
  }
}

export function saveGameState(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage no disponible (modo privado, cuota llena, etc.): se ignora.
  }
}

export function clearGameState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // no-op
  }
}

export function loadPin(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(PIN_KEY);
  } catch {
    return null;
  }
}

export function savePin(pin: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (pin) {
      window.localStorage.setItem(PIN_KEY, pin);
    } else {
      window.localStorage.removeItem(PIN_KEY);
    }
  } catch {
    // no-op
  }
}

export function clearPin(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PIN_KEY);
  } catch {
    // no-op
  }
}
