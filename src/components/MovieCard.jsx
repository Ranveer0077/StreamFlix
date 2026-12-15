import React from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';

export default function MovieCard({ item }) {
  if (!item) return null;

  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { openPlayer } = usePlayer();

  const inWatchlist = isInWatchlist(item.id);

  const handlePlayClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openPlayer(item.videoUrl, item.title);
  };

  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(item.id);
  };

  return (
    <div className="movie-card" data-id={item.id}>
      <div className="card-poster-wrapper">
        <span className="card-badge-top badge badge-genre">{item.genre}</span>
        <span className="card-badge-rating badge badge-rating">★ {item.rating}</span>
        <img src={item.poster} alt={item.title} className="card-poster" />
        <div className="card-overlay">
          <div className="card-actions-row">
            <button
              className="btn btn-primary btn-play-trigger"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
              onClick={handlePlayClick}
              title={`Play ${item.title}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              Play
            </button>
            <button
              className="btn btn-icon btn-watchlist-toggle"
              onClick={handleWatchlistClick}
              title={inWatchlist ? 'Remove from My List' : 'Add to My List'}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={inWatchlist ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div className="card-info">
        <h3 className="card-title">
          <Link to={`/details/${item.id}`}>{item.title}</Link>
        </h3>
        <div className="card-meta-sub">
          <span>{item.year}</span>
          <span>{item.type === 'movie' ? (item.duration || 'Movie') : `${item.seasons} Seasons`}</span>
        </div>
      </div>
    </div>
  );
}
