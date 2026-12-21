'use client';

import { useCallback, useEffect, useState } from 'react';
import { getHealth } from '@/lib/api';
import { Banner } from './ui/Banner';
import { Button } from './ui/Button';

type Status = 'checking' | 'ok' | 'error';

export function ConnectionStatus() {
  const [status, setStatus] = useState<Status>('checking');
  const [demo, setDemo] = useState(false);

  const fetchHealth = useCallback(() => {
    getHealth()
      .then((res) => {
        setDemo(res.demo);
        setStatus('ok');
      })
      .catch(() => setStatus('error'));
  }, []);

  const retry = useCallback(() => {
    setStatus('checking');
    fetchHealth();
  }, [fetchHealth]);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  if (status === 'checking') {
    return <Banner tone="info">Conectando con el servidor…</Banner>;
  }

  if (status === 'error') {
    return (
      <Banner
        tone="error"
        action={
          <Button variant="secondary" size="md" onClick={retry} className="shrink-0">
            Reintentar
          </Button>
        }
      >
        No hay conexión con el servidor.
      </Banner>
    );
  }

  if (demo) {
    return <Banner tone="warning">Servidor conectado en modo demo (canciones de ejemplo).</Banner>;
  }

  return null;
}
