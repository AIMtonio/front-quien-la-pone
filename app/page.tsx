'use client';

import { ConfigScreen } from '@/components/screens/ConfigScreen';
import { EndScreen } from '@/components/screens/EndScreen';
import { GameScreen } from '@/components/screens/GameScreen';
import { MenuScreen } from '@/components/screens/MenuScreen';
import { PlayersScreen } from '@/components/screens/PlayersScreen';
import { GameProvider, useGame } from '@/context/GameContext';

function AppShell() {
  const { state } = useGame();

  switch (state.phase) {
    case 'menu':
      return <MenuScreen />;
    case 'config':
      return <ConfigScreen />;
    case 'players':
      return <PlayersScreen />;
    case 'game':
      return <GameScreen />;
    case 'end':
      return <EndScreen />;
    default:
      return null;
  }
}

export default function Page() {
  return (
    <GameProvider>
      <AppShell />
    </GameProvider>
  );
}
