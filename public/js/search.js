/**
 * StreamFlix - Search Engine (search.js)
 * System Design Architecture: Dynamic Live Search Subsystem
 */

(function () {
  const SearchEngine = {
    /**
     * Query catalog dataset using text search term
     */
    search: function (query, items = null) {
      if (!items) {
        const Storage = window.StreamFlix.Storage;
        items = Storage.getAllCatalogItems();
      }

      if (!query || query.trim() === '') {
        return items;
      }

      const q = query.trim().toLowerCase();

      return items.filter(item => {
        const titleMatch = item.title.toLowerCase().includes(q);
        const descMatch = item.description.toLowerCase().includes(q);
        const genreMatch = item.genre.toLowerCase().includes(q);
        const langMatch = item.language ? item.language.toLowerCase().includes(q) : false;
        const castMatch = item.cast ? item.cast.some(c => c.toLowerCase().includes(q)) : false;
        const directorMatch = item.director ? item.director.toLowerCase().includes(q) : false;

        return titleMatch || descMatch || genreMatch || langMatch || castMatch || directorMatch;
      });
    }
  };

  // Attach to global StreamFlix namespace
  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Search = SearchEngine;
})();
