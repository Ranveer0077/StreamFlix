import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWatchlist } from '../context/WatchlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { getWatchlistItems, count } = useWatchlist();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'User Profile - StreamFlix';
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) return null;

  const previewItems = getWatchlistItems().slice(0, 3);

  const handleLogout = () => {
    logout();
    showToast('You have been signed out successfully.', 'info');
    navigate('/login');
  };

  return (
    <main className="container page-section">
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Profile Header Card */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '2rem',
            flexWrap: 'wrap',
            marginBottom: '2.5rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <img
              src={user.avatar}
              alt={user.name}
              style={{
                width: '90px',
                height: '90px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid var(--accent-purple)',
                boxShadow: 'var(--shadow-glow)'
              }}
            />
            <div>
              <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800 }}>{user.name}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)', marginTop: '0.2rem' }}>
                {user.email}
              </p>
              <div style={{ marginTop: '0.75rem' }}>
                <span className="badge badge-type">Premium Plan</span>
                <span className="badge badge-rating">★ Active Member</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Sign Out
          </button>
        </div>

        {/* Statistics Banner */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
            marginBottom: '3rem'
          }}
        >
          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem',
              textAlign: 'center'
            }}
          >
            <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-purple)' }}>{count}</h3>
            <p
              style={{
                fontSize: 'var(--font-size-xs)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-muted)',
                marginTop: '0.25rem'
              }}
            >
              Saved Watchlist Items
            </p>
          </div>

          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem',
              textAlign: 'center'
            }}
          >
            <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-crimson)' }}>HD 4K</h3>
            <p
              style={{
                fontSize: 'var(--font-size-xs)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-muted)',
                marginTop: '0.25rem'
              }}
            >
              Streaming Quality
            </p>
          </div>

          <div
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem',
              textAlign: 'center'
            }}
          >
            <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-success)' }}>Unlimited</h3>
            <p
              style={{
                fontSize: 'var(--font-size-xs)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-muted)',
                marginTop: '0.25rem'
              }}
            >
              Devices Connected
            </p>
          </div>
        </div>

        {/* Watchlist Quick Preview */}
        <div className="section-header">
          <div className="section-title-wrap">
            <div className="section-title-bar"></div>
            <h2 className="section-title">My Saved List Preview</h2>
          </div>
          <Link to="/watchlist" className="section-view-all">
            View All Saved Items &rarr;
          </Link>
        </div>

        <div id="profile-watchlist-preview">
          {previewItems.length === 0 ? (
            <EmptyState
              title="No Saved Titles"
              subtitle="Add movies or series to your watchlist to see them here."
              actionText="Browse Movies"
              actionUrl="/movies"
            />
          ) : (
            <div className="content-grid">
              {previewItems.map(item => (
                <MovieCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
