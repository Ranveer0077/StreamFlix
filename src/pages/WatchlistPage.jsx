import React, { useEffect } from 'react';
import MovieCard from '../components/MovieCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useWatchlist } from '../context/WatchlistContext.jsx';

export default function WatchlistPage() {
  const { getWatchlistItems } = useWatchlist();
  const watchlistItems = getWatchlistItems();

  useEffect(() => {
    document.title = 'My Watchlist - StreamFlix';
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="container page-section">
      <div className="section-header" style={{ marginTop: '1rem' }}>
        <div className="section-title-wrap">
          <div className="section-title-bar"></div>
          <h1 className="section-title">My Saved Watchlist</h1>
        </div>
      </div>

      <div id="watchlist-grid-container">
        {watchlistItems.length === 0 ? (
          <EmptyState
            title="Your Watchlist is Empty"
            subtitle="Explore our movies and web series catalog to save your favorite titles here for quick streaming."
            icon={
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
              </svg>
            }
            actionText="Explore Catalog"
            actionUrl="/movies"
          />
        ) : (
          <div className="content-grid">
            {watchlistItems.map(item => (
              <MovieCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
