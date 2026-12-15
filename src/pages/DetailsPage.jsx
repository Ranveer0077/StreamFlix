import React, { useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { getCatalogItemById, ALL_CATALOG_ITEMS } from '../data/catalog.js';
import { useWatchlist } from '../context/WatchlistContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';

export default function DetailsPage() {
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();

  const itemId = paramId || searchParams.get('id');
  const item = useMemo(() => getCatalogItemById(itemId), [itemId]);

  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { openPlayer } = usePlayer();

  useEffect(() => {
    if (item) {
      document.title = `${item.title} - StreamFlix`;
    } else {
      document.title = 'Item Not Found - StreamFlix';
    }
    window.scrollTo(0, 0);
  }, [item]);

  if (!item) {
    return (
      <main className="container page-section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <EmptyState
          title="Item Not Found"
          subtitle="The movie or web series you are looking for does not exist or has been removed."
          actionText="Return to Home"
          actionUrl="/"
        />
      </main>
    );
  }

  const inWatchlist = isInWatchlist(item.id);

  // Related items with the same genre
  const relatedItems = ALL_CATALOG_ITEMS
    .filter(rel => rel.genre === item.genre && rel.id !== item.id)
    .slice(0, 4);

  return (
    <main id="details-page-container">
      <div className="hero-banner" style={{ backgroundImage: `url('${item.backdrop}')`, minHeight: '75vh' }}>
        <div className="hero-overlay"></div>
        <div className="container">
          <div className="hero-content" style={{ maxWidth: '750px' }}>
            <div className="hero-meta">
              <span className="badge badge-type">{item.type === 'movie' ? 'Movie' : 'Web Series'}</span>
              <span className="badge badge-rating">★ {item.rating}</span>
              <span className="badge badge-genre">{item.genre}</span>
              <span className="badge badge-year">{item.year}</span>
              <span className="badge badge-year">{item.language}</span>
              {item.duration && <span className="badge badge-year">{item.duration}</span>}
            </div>

            <h1 className="hero-title">{item.title}</h1>
            <p className="hero-description" style={{ fontSize: '1.1rem', lineHeight: '1.7' }}>
              {item.description}
            </p>

            <div className="hero-actions" style={{ marginBottom: '2rem' }}>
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
            </div>

            <div
              className="details-extra-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1.5rem',
                background: 'var(--bg-glass)',
                border: '1px solid var(--border-subtle)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-md)'
              }}
            >
              <div>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Starring Cast
                </h4>
                <p style={{ fontWeight: 600 }}>{item.cast ? item.cast.join(', ') : 'N/A'}</p>
              </div>
              <div>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Director / Creator
                </h4>
                <p style={{ fontWeight: 600 }}>{item.director || item.creator || 'N/A'}</p>
              </div>
              <div>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Audio Language
                </h4>
                <p style={{ fontWeight: 600 }}>{item.language || 'English'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="container page-section">
        <SectionHeader title="More Like This" />
        {relatedItems.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No similar recommendations found right now.</p>
        ) : (
          <div className="content-grid">
            {relatedItems.map(rel => (
              <MovieCard key={rel.id} item={rel} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
