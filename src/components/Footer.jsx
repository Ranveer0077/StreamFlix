import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo">
              <span>Stream<span className="text-gradient">Flix</span></span>
            </Link>
            <p className="footer-brand-desc">
              StreamFlix is a premium next-generation OTT video platform designed for endless cinematic exploration.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Navigation</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/movies">Movies Catalog</Link></li>
              <li><Link to="/series">Web Series</Link></li>
              <li><Link to="/watchlist">My Watchlist</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Genres</h4>
            <ul className="footer-links">
              <li><Link to="/movies?genre=Sci-Fi">Sci-Fi & Cyberpunk</Link></li>
              <li><Link to="/movies?genre=Action">Action & Adventure</Link></li>
              <li><Link to="/movies?genre=Thriller">Thrillers</Link></li>
              <li><Link to="/movies?genre=Comedy">Comedy & Satire</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">System Design</h4>
            <ul className="footer-links">
              <li><a href="#viva">React Architecture</a></li>
              <li><a href="#viva">LocalStorage DB</a></li>
              <li><a href="#viva">Component System</a></li>
              <li><a href="#viva">Hooks & State Flow</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} StreamFlix OTT Platform. Upgraded to React 18 + Vite for CE-2.</p>
          <p>College Project Demonstration - Modular Component Architecture</p>
        </div>
      </div>
    </footer>
  );
}
