'use client';

import { useState } from 'react';
import { loadPin, savePin } from '@/lib/storage';

export function PinField() {
  const [pin, setPin] = useState(() => loadPin() ?? '');
  const [saved, setSaved] = useState(false);

  return (
    <div className="card">
      <label className="field-label" htmlFor="game-pin">
        PIN de la partida (solo si tu servidor lo pide)
      </label>
      <div className="flex gap-2">
        <input
          id="game-pin"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Ej. 1234"
          className="text-input"
          value={pin}
          onChange={(e) => {
            setPin(e.target.value);
            setSaved(false);
          }}
        />
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            savePin(pin.trim());
            setSaved(true);
          }}
        >
          Guardar
        </button>
      </div>
      {saved && <p className="mt-2 text-sm text-emerald-400">PIN guardado en este dispositivo.</p>}
    </div>
  );
}
