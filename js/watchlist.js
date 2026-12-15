/**
 * StreamFlix - Watchlist System (watchlist.js)
 * System Design Architecture: Personalization & Watchlist Subsystem
 */

(function () {
  const WatchlistManager = {
    /**
     * Get Watchlist item IDs for logged in user or guest (in session)
     */
    getWatchlistIds: function () {
      const Auth = window.StreamFlix.Auth;
      const Storage = window.StreamFlix.Storage;
      const user = Auth.getCurrentUser();
      if (!user) {
        // Fallback for guest watchlist in sessionStorage
        const guestData = sessionStorage.getItem('streamflix_guest_watchlist');
        return guestData ? JSON.parse(guestData) : [];
      }
      return Storage.getWatchlist(user.id);
    },

    /**
     * Get full item objects in Watchlist
     */
    getWatchlistItems: function () {
      const Storage = window.StreamFlix.Storage;
      const ids = this.getWatchlistIds();
      return ids.map(id => Storage.getCatalogItemById(id)).filter(item => item !== null);
    },

    /**
     * Check if an item is currently in the user's watchlist
     */
    isInWatchlist: function (itemId) {
      const ids = this.getWatchlistIds();
      return ids.includes(itemId);
    },

    /**
     * Add/Remove item toggle
     */
    toggleWatchlist: function (itemId) {
      const Auth = window.StreamFlix.Auth;
      const Storage = window.StreamFlix.Storage;
      const user = Auth.getCurrentUser();

      let ids = this.getWatchlistIds();
      const exists = ids.includes(itemId);

      if (exists) {
        ids = ids.filter(id => id !== itemId);
      } else {
        ids.push(itemId);
      }

      if (user) {
        Storage.saveWatchlist(user.id, ids);
      } else {
        sessionStorage.setItem('streamflix_guest_watchlist', JSON.stringify(ids));
      }

      // Return state and notification msg
      return {
        added: !exists,
        message: !exists ? 'Added to My Watchlist' : 'Removed from My Watchlist'
      };
    },

    /**
     * Remove single item
     */
    removeItem: function (itemId) {
      const Auth = window.StreamFlix.Auth;
      const Storage = window.StreamFlix.Storage;
      const user = Auth.getCurrentUser();

      let ids = this.getWatchlistIds();
      ids = ids.filter(id => id !== itemId);

      if (user) {
        Storage.saveWatchlist(user.id, ids);
      } else {
        sessionStorage.setItem('streamflix_guest_watchlist', JSON.stringify(ids));
      }
    }
  };

  // Attach to global StreamFlix namespace
  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Watchlist = WatchlistManager;
})();
