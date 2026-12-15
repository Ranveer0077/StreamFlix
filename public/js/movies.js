/**
 * StreamFlix - Catalog & Details Page Controller (movies.js)
 * System Design Architecture: Page Presentation & Controller Layer
 */

(function () {
  const CatalogController = {
    /**
     * Controller for movies.html and series.html catalog listing pages
     */
    initCatalogPage: function (typeFilter = 'all') {
      const Storage = window.StreamFlix.Storage;
      const Filter = window.StreamFlix.Filter;
      const Search = window.StreamFlix.Search;
      const Components = window.StreamFlix.Components;

      const container = document.getElementById('catalog-grid-container');
      const filterBar = document.getElementById('catalog-filter-bar');
      if (!container) return;

      // Initial dataset based on page type
      let baseItems = Storage.getAllCatalogItems();
      if (typeFilter !== 'all') {
        baseItems = baseItems.filter(item => item.type === typeFilter);
      }

      // Populate filter dropdowns dynamically
      if (filterBar) {
        this.populateFilterDropdowns(baseItems);
      }

      // Read URL query params (e.g. ?search=term&genre=Sci-Fi)
      const urlParams = new URLSearchParams(window.location.search);
      const searchParam = urlParams.get('search') || '';
      const genreParam = urlParams.get('genre') || 'all';

      // Set input values if present in URL
      const searchInput = document.getElementById('catalog-search-input');
      const genreSelect = document.getElementById('filter-genre');
      if (searchInput && searchParam) searchInput.value = searchParam;
      if (genreSelect && genreParam) genreSelect.value = genreParam;

      // Render function applying state
      const renderCatalog = () => {
        const query = searchInput ? searchInput.value : searchParam;
        const selectedGenre = genreSelect ? genreSelect.value : genreParam;
        const selectedLang = document.getElementById('filter-language') ? document.getElementById('filter-language').value : 'all';
        const selectedRating = document.getElementById('filter-rating') ? document.getElementById('filter-rating').value : '0';
        const selectedSort = document.getElementById('filter-sort') ? document.getElementById('filter-sort').value : 'popular';

        let items = Search.search(query, baseItems);

        items = Filter.applyFilters(items, {
          genre: selectedGenre,
          language: selectedLang,
          minRating: selectedRating,
          sort: selectedSort
        });

        if (items.length === 0) {
          container.innerHTML = Components.renderEmptyState(
            'No Movies or Series Found',
            'We couldn\'t find any matches for your current search or filter criteria. Try adjusting your query.',
            null,
            'Clear Filters',
            window.location.pathname
          );
        } else {
          const cardsHtml = items.map(item => Components.renderMovieCard(item)).join('');
          container.innerHTML = `<div class="content-grid">${cardsHtml}</div>`;
        }
      };

      // Initial render
      renderCatalog();

      // Bind filter controls change events
      ['catalog-search-input', 'filter-genre', 'filter-language', 'filter-rating', 'filter-sort'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener('input', renderCatalog);
          el.addEventListener('change', renderCatalog);
        }
      });
    },

    /**
     * Populate genre & language select controls dynamically from dataset
     */
    populateFilterDropdowns: function (items) {
      const Filter = window.StreamFlix.Filter;
      const genreSelect = document.getElementById('filter-genre');
      const langSelect = document.getElementById('filter-language');

      if (genreSelect) {
        const genres = Filter.getAvailableGenres(items);
        genreSelect.innerHTML = `<option value="all">All Genres</option>` +
          genres.map(g => `<option value="${g}">${g}</option>`).join('');
      }

      if (langSelect) {
        const languages = Filter.getAvailableLanguages(items);
        langSelect.innerHTML = `<option value="all">All Languages</option>` +
          languages.map(l => `<option value="${l}">${l}</option>`).join('');
      }
    },

    /**
     * Controller for details.html page
     */
    initDetailsPage: function () {
      const Storage = window.StreamFlix.Storage;
      const Components = window.StreamFlix.Components;
      const Watchlist = window.StreamFlix.Watchlist;

      const container = document.getElementById('details-page-container');
      if (!container) return;

      const urlParams = new URLSearchParams(window.location.search);
      const itemId = urlParams.get('id');

      if (!itemId) {
        container.innerHTML = Components.renderEmptyState(
          'Movie Not Found',
          'No item ID was specified in the URL request.',
          null,
          'Browse Movies',
          'movies.html'
        );
        return;
      }

      const item = Storage.getCatalogItemById(itemId);

      if (!item) {
        container.innerHTML = Components.renderEmptyState(
          'Item Not Found',
          'The movie or web series you are looking for does not exist or has been removed.',
          null,
          'Return to Home',
          'index.html'
        );
        return;
      }

      // Update Page Title
      document.title = `${item.title} - StreamFlix`;

      const inWatchlist = Watchlist.isInWatchlist(item.id);
      const Subscription = window.StreamFlix.Subscription;
      const tierBadge = Subscription
        ? Subscription.getItemTierBadge(item)
        : { label: item.isPremium ? 'Premium' : 'Free', className: item.isPremium ? 'badge-premium' : 'badge-free' };
      const accessCheck = Subscription ? Subscription.canWatchItem(item) : { allowed: true };
      const accessNoticeHtml = !accessCheck.allowed
        ? `
          <div style="background: rgba(139, 92, 246, 0.14); border: 1px solid var(--border-accent); border-radius: var(--radius-md); padding: 1rem 1.25rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
            <div style="font-size: var(--font-size-sm); color: var(--text-secondary);">
              <strong style="color: var(--text-primary); display: block; margin-bottom: 0.2rem;">Subscription Required to Stream</strong>
              ${accessCheck.reason}
            </div>
            <a href="subscriptions.html" class="btn btn-primary" style="padding: 0.5rem 1rem;">View Plans</a>
          </div>
        `
        : '';

      // Render Details Hero & Cast layout
      container.innerHTML = `
        <div class="hero-banner" style="background-image: url('${item.backdrop}'); min-height: 75vh;">
          <div class="hero-overlay"></div>
          <div class="container">
            <div class="hero-content" style="max-width: 750px;">
              <div class="hero-meta">
                <span class="badge badge-type">${item.type === 'movie' ? 'Movie' : 'Web Series'}</span>
                <span class="badge ${tierBadge.className}">${tierBadge.label}</span>
                <span class="badge badge-rating">★ ${item.rating}</span>
                <span class="badge badge-genre">${item.genre}</span>
                <span class="badge badge-year">${item.year}</span>
                <span class="badge badge-year">${item.language}</span>
                ${item.duration ? `<span class="badge badge-year">${item.duration}</span>` : ''}
              </div>

              <h1 class="hero-title">${item.title}</h1>
              <p class="hero-description" style="font-size: 1.1rem; line-height: 1.7;">${item.description}</p>

              <div class="hero-actions" style="margin-bottom: 1.5rem;">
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
              </div>

              ${accessNoticeHtml}

              <div class="details-extra-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; background: var(--bg-glass); border: 1px solid var(--border-subtle); padding: 1.25rem; border-radius: var(--radius-md);">
                <div>
                  <h4 style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Starring Cast</h4>
                  <p style="font-weight: 600;">${item.cast ? item.cast.join(', ') : 'N/A'}</p>
                </div>
                <div>
                  <h4 style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Director / Creator</h4>
                  <p style="font-weight: 600;">${item.director || item.creator || 'N/A'}</p>
                </div>
                <div>
                  <h4 style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Audio Language</h4>
                  <p style="font-weight: 600;">${item.language || 'English'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section class="container page-section">
          ${Components.renderSectionHeader('More Like This')}
          <div id="related-items-container">
            ${this.renderRelatedItems(item)}
          </div>
        </section>
      `;
    },

    /**
     * Render related items based on genre
     */
    renderRelatedItems: function (currentItem) {
      const Storage = window.StreamFlix.Storage;
      const Components = window.StreamFlix.Components;

      const items = Storage.getAllCatalogItems()
        .filter(item => item.genre === currentItem.genre && item.id !== currentItem.id)
        .slice(0, 4);

      if (items.length === 0) {
        return '<p style="color: var(--text-secondary);">No similar recommendations found right now.</p>';
      }

      const cardsHtml = items.map(item => Components.renderMovieCard(item)).join('');
      return `<div class="content-grid">${cardsHtml}</div>`;
    },

    /**
     * Controller for watchlist.html page
     */
    initWatchlistPage: function () {
      const Watchlist = window.StreamFlix.Watchlist;
      const Components = window.StreamFlix.Components;

      const container = document.getElementById('watchlist-grid-container');
      if (!container) return;

      const renderList = () => {
        const items = Watchlist.getWatchlistItems();

        if (items.length === 0) {
          container.innerHTML = Components.renderEmptyState(
            'Your Watchlist is Empty',
            'Explore our movies and web series catalog to save your favorite titles here for quick streaming.',
            `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`,
            'Explore Catalog',
            'movies.html'
          );
        } else {
          const cardsHtml = items.map(item => Components.renderMovieCard(item)).join('');
          container.innerHTML = `<div class="content-grid">${cardsHtml}</div>`;
        }
      };

      renderList();
    }
  };

  // Attach to global StreamFlix namespace
  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Catalog = CatalogController;
})();
