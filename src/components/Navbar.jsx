import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/movies?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsMobileMenuOpen(false);
    }
  };

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <nav className="navbar" id="main-navbar">
      <div className="container navbar-container">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <svg viewBox="0 0 24 24">
            <defs>
              <linearGradient id="brand-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ff2a5f" />
              </linearGradient>
            </defs>
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span>Stream<span className="text-gradient">Flix</span></span>
        </Link>

        <ul className={`nav-menu ${isMobileMenuOpen ? 'mobile-active' : ''}`} id="nav-menu">
          <li>
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/movies" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
              Movies
            </NavLink>
          </li>
          <li>
            <NavLink to="/series" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
              Series
            </NavLink>
          </li>
          <li>
            <NavLink to="/watchlist" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
              My List
            </NavLink>
          </li>
        </ul>

        <div className="nav-actions">
          <form className="search-widget" onSubmit={handleSearchSubmit}>
            <div className="search-input-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search titles, actors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoComplete="off"
              />
            </div>
          </form>

          {user ? (
            <Link to="/profile" className="user-avatar-btn" onClick={closeMenu}>
              <img src={user.avatar} alt={user.name} className="avatar-img" />
              <span className="user-name-text">{user.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ padding: '0.4rem 1rem' }} onClick={closeMenu}>
              Sign In
            </Link>
          )}

          <button
            className="mobile-nav-toggle"
            id="mobile-nav-toggle"
            aria-label="Toggle navigation menu"
            onClick={() => setIsMobileMenuOpen(prev => !prev)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}
