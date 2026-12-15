/**
 * StreamFlix - Filtering & Sorting Module (filter.js)
 * System Design Architecture: Multi-Faceted Query & Sorting Algorithm
 */

(function () {
  const FilterEngine = {
    /**
     * Filter items by criteria options
     * options = { genre, language, type, minRating, minYear, sort }
     */
    applyFilters: function (items, options = {}) {
      let filtered = [...items];

      // Filter by Type (movie / series)
      if (options.type && options.type !== 'all') {
        filtered = filtered.filter(item => item.type === options.type);
      }

      // Filter by Genre
      if (options.genre && options.genre !== 'all') {
        filtered = filtered.filter(item => item.genre.toLowerCase() === options.genre.toLowerCase());
      }

      // Filter by Language
      if (options.language && options.language !== 'all') {
        filtered = filtered.filter(item => item.language && item.language.toLowerCase() === options.language.toLowerCase());
      }

      // Filter by Minimum Rating
      if (options.minRating && options.minRating > 0) {
        filtered = filtered.filter(item => item.rating >= parseFloat(options.minRating));
      }

      // Apply Sorting
      if (options.sort) {
        switch (options.sort) {
          case 'rating-desc':
            filtered.sort((a, b) => b.rating - a.rating);
            break;
          case 'year-desc':
            filtered.sort((a, b) => b.year - a.year);
            break;
          case 'year-asc':
            filtered.sort((a, b) => a.year - b.year);
            break;
          case 'title-asc':
            filtered.sort((a, b) => a.title.localeCompare(b.title));
            break;
          case 'popular':
          default:
            filtered.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
            break;
        }
      }

      return filtered;
    },

    /**
     * Extract unique list of genres from current dataset
     */
    getAvailableGenres: function (items) {
      const set = new Set();
      items.forEach(item => {
        if (item.genre) set.add(item.genre);
      });
      return Array.from(set).sort();
    },

    /**
     * Extract unique list of languages from current dataset
     */
    getAvailableLanguages: function (items) {
      const set = new Set();
      items.forEach(item => {
        if (item.language) set.add(item.language);
      });
      return Array.from(set).sort();
    }
  };

  // Attach to global StreamFlix namespace
  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Filter = FilterEngine;
})();
