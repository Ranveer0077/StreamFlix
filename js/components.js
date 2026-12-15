/**
 * StreamFlix - Reusable UI Component System (components.js)
 * System Design Architecture: Reusable Component Factory & Templating Engine
 */

(function () {
  const Components = {
    /**
     * Render Header Navbar with Brand, Links, Search Input, and User Profile
     */
    renderNavbar: function (activePage = 'home') {
      const Auth = window.StreamFlix.Auth;
      const user = Auth.getCurrentUser();

      const userSection = user ? `
        <a href="profile.html" class="user-avatar-btn">
          <img src="${user.avatar}" alt="${user.name}" class="avatar-img" />
          <span class="user-name-text">${user.name.split(' ')[0]}</span>
        </a>
      ` : `
        <a href="login.html" class="btn btn-primary" style="padding: 0.4rem 1rem;">Sign In</a>
      `;

      const adminNavItem =
        user && user.role === 'admin'
          ? `<li><a href="admin.html" class="nav-link ${activePage === 'admin' ? 'active' : ''}" style="color: var(--accent-crimson);">Admin</a></li>`
          : '';

      return `
        <nav class="navbar" id="main-navbar">
          <div class="container navbar-container">
            <a href="index.html" class="brand-logo">
              <svg viewBox="0 0 24 24">
                <defs>
                  <linearGradient id="brand-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#8b5cf6" />
                    <stop offset="100%" stop-color="#ff2a5f" />
                  </linearGradient>
                </defs>
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
              <span>Stream<span class="text-gradient">Flix</span></span>
            </a>

            <ul class="nav-menu" id="nav-menu">
              <li><a href="index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">Home</a></li>
              <li><a href="movies.html" class="nav-link ${activePage === 'movies' ? 'active' : ''}">Movies</a></li>
              <li><a href="series.html" class="nav-link ${activePage === 'series' ? 'active' : ''}">Series</a></li>
              <li><a href="watchlist.html" class="nav-link ${activePage === 'watchlist' ? 'active' : ''}">My List</a></li>
              <li><a href="subscriptions.html" class="nav-link ${activePage === 'subscriptions' || activePage === 'checkout' ? 'active' : ''}">Plans</a></li>
              ${adminNavItem}
            </ul>

            <div class="nav-actions">
              <form class="search-widget" action="movies.html" method="GET" id="nav-search-form">
                <div class="search-input-wrapper">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                  <input type="text" name="search" class="search-input" placeholder="Search titles, actors..." autocomplete="off" />
                </div>
              </form>

              ${userSection}

              <button class="mobile-nav-toggle" id="mobile-nav-toggle" aria-label="Toggle navigation menu">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>
        </nav>
      `;
    },

    /**
     * Render Hero Spotlight Banner
     */
    renderHeroBanner: function (item) {
      if (!item) return '';

      const Watchlist = window.StreamFlix.Watchlist;
      const Subscription = window.StreamFlix.Subscription;
      const inWatchlist = Watchlist.isInWatchlist(item.id);
      const tierBadge = Subscription
        ? Subscription.getItemTierBadge(item)
        : { label: item.isPremium ? 'Premium' : 'Free', className: item.isPremium ? 'badge-premium' : 'badge-free' };

      return `
        <section class="hero-banner" style="background-image: url('${item.backdrop}');">
          <div class="hero-overlay"></div>
          <div class="container">
            <div class="hero-content">
              <div class="hero-meta">
                <span class="badge badge-type">${item.type === 'movie' ? 'Movie' : 'Web Series'}</span>
                <span class="badge ${tierBadge.className}">${tierBadge.label}</span>
                <span class="badge badge-rating">★ ${item.rating}</span>
                <span class="badge badge-genre">${item.genre}</span>
                <span class="badge badge-year">${item.year}</span>
                ${item.duration ? `<span class="badge badge-year">${item.duration}</span>` : ''}
              </div>
              <h1 class="hero-title">${item.title}</h1>
              <p class="hero-description">${item.description}</p>
              <div class="hero-actions">
                <button class="btn btn-primary btn-play-trigger" data-id="${item.id}" data-video="${item.videoUrl}" data-title="${item.title}">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                  Watch Now
                </button>
                <button class="btn btn-secondary btn-watchlist-toggle" data-id="${item.id}">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="${inWatchlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                  </svg>
                  <span>${inWatchlist ? 'In Watchlist' : 'Add to My List'}</span>
                </button>
                <a href="details.html?id=${item.id}" class="btn btn-outline">
                  Info & Details
                </a>
              </div>
            </div>
          </div>
        </section>
      `;
    },

    /**
     * Render Reusable Content Card (Movie/Series)
     */
    renderMovieCard: function (item) {
      if (!item) return '';

      const Watchlist = window.StreamFlix.Watchlist;
      const Subscription = window.StreamFlix.Subscription;
      const inWatchlist = Watchlist.isInWatchlist(item.id);
      const tierBadge = Subscription
        ? Subscription.getItemTierBadge(item)
        : { label: item.isPremium ? 'Premium' : 'Free', className: item.isPremium ? 'badge-premium' : 'badge-free' };

      return `
        <div class="movie-card" data-id="${item.id}">
          <div class="card-poster-wrapper">
            <span class="card-badge-top badge badge-genre">${item.genre}</span>
            <span class="card-badge-rating badge badge-rating">★ ${item.rating}</span>
            <span class="card-badge-tier badge ${tierBadge.className}">${tierBadge.label}</span>
            <img src="${item.poster}" alt="${item.title}" class="card-poster" loading="lazy" />
            <div class="card-overlay">
              <div class="card-actions-row">
                <button class="btn btn-primary btn-play-trigger" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" data-id="${item.id}" data-video="${item.videoUrl}" data-title="${item.title}">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                  Play
                </button>
                <button class="btn btn-icon btn-watchlist-toggle" data-id="${item.id}" title="${inWatchlist ? 'Remove from My List' : 'Add to My List'}">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="${inWatchlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
          <div class="card-info">
            <h3 class="card-title">
              <a href="details.html?id=${item.id}">${item.title}</a>
            </h3>
            <div class="card-meta-sub">
              <span>${item.year}</span>
              <span>${item.type === 'movie' ? (item.duration || 'Movie') : `${item.seasons || 1} Seasons`}</span>
            </div>
          </div>
        </div>
      `;
    },

    /**
     * Render Section Title Header
     */
    renderSectionHeader: function (title, viewAllUrl = null) {
      return `
        <div class="section-header">
          <div class="section-title-wrap">
            <div class="section-title-bar"></div>
            <h2 class="section-title">${title}</h2>
          </div>
          ${viewAllUrl ? `
            <a href="${viewAllUrl}" class="section-view-all">
              View All
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </a>
          ` : ''}
        </div>
      `;
    },

    /**
     * Render Video Player Modal Shell
     */
    renderModal: function () {
      return `
        <div class="modal-backdrop" id="video-modal-backdrop">
          <div class="modal-container">
            <button class="modal-close-btn" id="modal-close-btn" aria-label="Close modal">&times;</button>
            <div class="video-player-box" id="modal-video-box">
              <!-- Dynamic Video iFrame embedded here -->
            </div>
          </div>
        </div>
      `;
    },

    /**
     * Render Footer Component
     */
    renderFooter: function () {
      return `
        <footer class="footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <a href="index.html" class="brand-logo">
                  <span>Stream<span class="text-gradient">Flix</span></span>
                </a>
                <p class="footer-brand-desc">
                  StreamFlix is a premium next-generation OTT video platform designed for endless cinematic exploration.
                </p>
              </div>

              <div>
                <h4 class="footer-heading">Navigation</h4>
                <ul class="footer-links">
                  <li><a href="index.html">Home</a></li>
                  <li><a href="movies.html">Movies Catalog</a></li>
                  <li><a href="series.html">Web Series</a></li>
                  <li><a href="watchlist.html">My Watchlist</a></li>
                </ul>
              </div>

              <div>
                <h4 class="footer-heading">Genres</h4>
                <ul class="footer-links">
                  <li><a href="movies.html?genre=Sci-Fi">Sci-Fi & Cyberpunk</a></li>
                  <li><a href="movies.html?genre=Action">Action & Adventure</a></li>
                  <li><a href="movies.html?genre=Thriller">Thrillers</a></li>
                  <li><a href="movies.html?genre=Comedy">Comedy & Satire</a></li>
                </ul>
              </div>

              <div>
                <h4 class="footer-heading">Membership</h4>
                <ul class="footer-links">
                  <li><a href="subscriptions.html">Subscription Plans</a></li>
                  <li><a href="checkout.html?plan=premium">Premium 4K Plan</a></li>
                  <li><a href="profile.html">Account &amp; Billing</a></li>
                  <li><a href="admin.html">Admin Portal</a></li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <p>&copy; ${new Date().getFullYear()} StreamFlix OTT Platform. Built with Vanilla HTML5, CSS3, and ES6+ JavaScript.</p>
              <p>College Project Demonstration - System Design Principles</p>
            </div>
          </div>
        </footer>
      `;
    },

    /**
     * Render Skeleton Loading State
     */
    renderLoadingState: function (count = 4) {
      let cards = '';
      for (let i = 0; i < count; i++) {
        cards += `
          <div class="movie-card">
            <div class="card-poster-wrapper loading-skeleton"></div>
            <div class="card-info gap-2" style="padding: 1rem;">
              <div class="loading-skeleton" style="height: 18px; width: 80%;"></div>
              <div class="loading-skeleton" style="height: 12px; width: 40%;"></div>
            </div>
          </div>
        `;
      }
      return `<div class="content-grid">${cards}</div>`;
    },

    /**
     * Render Empty State UI
     */
    renderEmptyState: function (title, subtitle, iconHtml, actionText = null, actionUrl = null) {
      return `
        <div class="empty-state">
          <div class="empty-state-icon">
            ${iconHtml || `
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
            `}
          </div>
          <h3 class="empty-state-title">${title}</h3>
          <p class="empty-state-desc">${subtitle}</p>
          ${actionText && actionUrl ? `
            <a href="${actionUrl}" class="btn btn-primary">${actionText}</a>
          ` : ''}
        </div>
      `;
    },

    /**
     * Render Subscription Gate Modal content when premium playback is restricted
     */
    renderSubscriptionGateModal: function (item, accessResult) {
      const needLogin = accessResult.code === 'LOGIN_REQUIRED';
      const targetPlanId = accessResult.requiredPlan ? accessResult.requiredPlan.id : 'premium';
      const primaryUrl = needLogin
        ? `login.html?redirect=${encodeURIComponent(`checkout.html?plan=${targetPlanId}`)}`
        : 'subscriptions.html';
      const primaryLabel = needLogin ? 'Sign In to Subscribe' : 'View Plans & Upgrade';

      return `
        <div class="gate-modal-content">
          <div class="gate-lock-badge">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <span class="badge badge-premium" style="margin-bottom: 0.75rem;">Subscription Required</span>
          <h2 style="font-size: var(--font-size-2xl); font-weight: 800; margin-bottom: 0.65rem;">
            Unlock "${item ? item.title : 'Premium Title'}"
          </h2>
          <p style="color: var(--text-secondary); max-width: 460px; margin: 0 auto 1.75rem; font-size: var(--font-size-sm); line-height: 1.6;">
            ${accessResult.reason}
          </p>
          <div style="display: flex; align-items: center; justify-content: center; gap: 0.85rem; flex-wrap: wrap;">
            <a href="${primaryUrl}" class="btn btn-primary">${primaryLabel}</a>
            ${needLogin ? `<a href="subscriptions.html" class="btn btn-secondary">Compare Plans</a>` : ''}
            <button type="button" class="btn btn-outline" id="gate-modal-dismiss">Maybe Later</button>
          </div>
        </div>
      `;
    },

    /**
     * Trigger Toast Notification Banner
     */
    showToast: function (message, type = 'info') {
      let container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
      }

      const toast = document.createElement('div');
      toast.className = `toast toast-${type}`;
      toast.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span>${message}</span>
      `;

      container.appendChild(toast);

      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }
  };

  // Attach to global StreamFlix namespace
  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Components = Components;
})();
