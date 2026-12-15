import React from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';

export default function HeroBanner({ item }) {
  if (!item) return null;

  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { openPlayer } = usePlayer();

  const inWatchlist = isInWatchlist(item.id);

  return (
    <section className="hero-banner" style={{ backgroundImage: `url('${item.backdrop}')` }}>
      <div className="hero-overlay"></div>
      <div className="container">
        <div className="hero-content">
          <div className="hero-meta">
            <span className="badge badge-type">{item.type === 'movie' ? 'Movie' : 'Web Series'}</span>
            <span className="badge badge-rating">★ {item.rating}</span>
            <span className="badge badge-genre">{item.genre}</span>
            <span className="badge badge-year">{item.year}</span>
            {item.duration && <span className="badge badge-year">{item.duration}</span>}
          </div>
          <h1 className="hero-title">{item.title}</h1>
          <p className="hero-description">{item.description}</p>
          <div className="hero-actions">
            <button
              className="btn btn-primary btn-play-trigger"
              onClick={() => openPlayer(item.videoUrl, item.title)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              Watch Now
            </button>
            <button
              className="btn btn-secondary btn-watchlist-toggle"
              onClick={() => toggleWatchlist(item.id)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill={inWatchlist ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
              </svg>
              <span>{inWatchlist ? 'In Watchlist' : 'Add to My List'}</span>
            </button>
            <Link to={`/details/${item.id}`} className="btn btn-outline">
              Info & Details
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
