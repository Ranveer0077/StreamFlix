import React from 'react';

export default function FilterBar({
  searchQuery,
  onSearchChange,
  selectedGenre,
  onGenreChange,
  availableGenres = [],
  selectedLanguage,
  onLanguageChange,
  availableLanguages = [],
  selectedRating,
  onRatingChange,
  selectedSort,
  onSortChange,
  placeholder = 'Search titles...'
}) {
  return (
    <div className="catalog-controls-bar" id="catalog-filter-bar">
      <div className="search-input-wrapper" style={{ width: '260px' }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          className="search-input"
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-group">
        <select
          id="filter-genre"
          className="select-control"
          value={selectedGenre}
          onChange={(e) => onGenreChange(e.target.value)}
        >
          <option value="all">All Genres</option>
          {availableGenres.map(g => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <select
          id="filter-language"
          className="select-control"
          value={selectedLanguage}
          onChange={(e) => onLanguageChange(e.target.value)}
        >
          <option value="all">All Languages</option>
          {availableLanguages.map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>

        <select
          id="filter-rating"
          className="select-control"
          value={selectedRating}
          onChange={(e) => onRatingChange(e.target.value)}
        >
          <option value="0">All Ratings</option>
          <option value="9">9.0+ Top Rated</option>
          <option value="8.5">8.5+ Highly Rated</option>
          <option value="8">8.0+ Above Average</option>
        </select>

        <select
          id="filter-sort"
          className="select-control"
          value={selectedSort}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="popular">Sort: Popularity</option>
          <option value="rating-desc">Sort: Highest Rated</option>
          <option value="year-desc">Sort: Release Year (Newest)</option>
          <option value="title-asc">Sort: Title (A-Z)</option>
        </select>
      </div>
    </div>
  );
}
