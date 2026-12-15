import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const [playerState, setPlayerState] = useState({
    isOpen: false,
    videoUrl: '',
    title: ''
  });

  const openPlayer = useCallback((videoUrl, title = 'StreamFlix Player') => {
    let embedSrc = videoUrl;
    if (embedSrc && embedSrc.includes('youtube.com') && !embedSrc.includes('autoplay=1')) {
      embedSrc += (embedSrc.includes('?') ? '&' : '?') + 'autoplay=1';
    }
    setPlayerState({
      isOpen: true,
      videoUrl: embedSrc,
      title
    });
    document.body.style.overflow = 'hidden';
  }, []);

  const closePlayer = useCallback(() => {
    setPlayerState({
      isOpen: false,
      videoUrl: '',
      title: ''
    });
    document.body.style.overflow = '';
  }, []);

  // Listen for Escape key to close player
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && playerState.isOpen) {
        closePlayer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerState.isOpen, closePlayer]);

  return (
    <PlayerContext.Provider value={{ ...playerState, openPlayer, closePlayer }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
