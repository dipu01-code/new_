import { createContext, useContext, useMemo, useState } from 'react';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const [playerMeta, setPlayerMeta] = useState(null);

  const value = useMemo(
    () => ({
      playerMeta,
      setPlayerMeta,
    }),
    [playerMeta]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error('usePlayer must be used inside PlayerProvider');
  }

  return context;
}
