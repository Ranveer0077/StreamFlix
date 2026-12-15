import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';
import { getCatalogItemById } from '../data/catalog.js';

const WATCHLIST_STORAGE_KEY = 'streamflix_user_watchlist';

const WatchlistContext = createContext(null);

export function WatchlistProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const getActiveUserId = useCallback(() => {
    return user ? user.id : 'guest_session';
  }, [user]);

  const [watchlistMap, setWatchlistMap] = useState(() => {
    try {
      const data = localStorage.getItem(WATCHLIST_STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  });

  // Keep localStorage updated when watchlistMap changes
  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlistMap));
    } catch (err) {
      console.error('Failed to sync watchlist to localStorage', err);
    }
  }, [watchlistMap]);

  const currentList = watchlistMap[getActiveUserId()] || [];

  const isInWatchlist = useCallback((itemId) => {
    return currentList.includes(itemId);
  }, [currentList]);

  const toggleWatchlist = useCallback((itemId) => {
    const userId = getActiveUserId();
    const item = getCatalogItemById(itemId);
    const itemTitle = item ? item.title : 'Title';

    setWatchlistMap(prevMap => {
      const userList = prevMap[userId] || [];
      const alreadyIn = userList.includes(itemId);

      let updatedList;
      if (alreadyIn) {
        updatedList = userList.filter(id => id !== itemId);
        showToast(`Removed "${itemTitle}" from your watchlist`, 'info');
      } else {
        updatedList = [...userList, itemId];
        showToast(`Added "${itemTitle}" to your watchlist`, 'success');
      }

      return {
        ...prevMap,
        [userId]: updatedList
      };
    });
  }, [getActiveUserId, showToast]);

  const getWatchlistItems = useCallback(() => {
    return currentList
      .map(id => getCatalogItemById(id))
      .filter(item => item !== null);
  }, [currentList]);

  return (
    <WatchlistContext.Provider
      value={{
        watchlist: currentList,
        isInWatchlist,
        toggleWatchlist,
        getWatchlistItems,
        count: currentList.length
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
}
