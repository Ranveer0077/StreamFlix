import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterBar from '../components/FilterBar.jsx';
import MovieCard from '../components/MovieCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { MOVIES_DATA } from '../data/movies.js';
import { getAvailableGenres, getAvailableLanguages } from '../data/catalog.js';

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get('search') || '';
  const urlGenre = searchParams.get('genre') || 'all';

  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [selectedGenre, setSelectedGenre] = useState(urlGenre);
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedRating, setSelectedRating] = useState('0');
  const [selectedSort, setSelectedSort] = useState('popular');

  // Keep state in sync if URL query params change
  useEffect(() => {
    if (urlSearch !== searchQuery) setSearchQuery(urlSearch);
    if (urlGenre !== selectedGenre) setSelectedGenre(urlGenre);
  }, [urlSearch, urlGenre]);

  useEffect(() => {
    document.title = 'Explore Movies - StreamFlix';
    window.scrollTo(0, 0);
  }, []);

  const availableGenres = useMemo(() => getAvailableGenres(MOVIES_DATA), []);
  const availableLanguages = useMemo(() => getAvailableLanguages(MOVIES_DATA), []);

  const filteredMovies = useMemo(() => {
    let result = [...MOVIES_DATA];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(item => {
        const titleMatch = item.title.toLowerCase().includes(q);
        const descMatch = item.description.toLowerCase().includes(q);
        const genreMatch = item.genre.toLowerCase().includes(q);
        const castMatch = item.cast && item.cast.some(c => c.toLowerCase().includes(q));
        const dirMatch = item.director && item.director.toLowerCase().includes(q);
        return titleMatch || descMatch || genreMatch || castMatch || dirMatch;
      });
    }

    // Genre filter
    if (selectedGenre !== 'all') {
      result = result.filter(item => item.genre.toLowerCase() === selectedGenre.toLowerCase());
    }

    // Language filter
    if (selectedLanguage !== 'all') {
      result = result.filter(item => item.language.toLowerCase() === selectedLanguage.toLowerCase());
    }

    // Rating filter
    const minRating = parseFloat(selectedRating);
    if (minRating > 0) {
      result = result.filter(item => item.rating >= minRating);
    }

    // Sorting
    result.sort((a, b) => {
      if (selectedSort === 'rating-desc') return b.rating - a.rating;
      if (selectedSort === 'year-desc') return b.year - a.year;
      if (selectedSort === 'title-asc') return a.title.localeCompare(b.title);
      return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
    });

    return result;
  }, [searchQuery, selectedGenre, selectedLanguage, selectedRating, selectedSort]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedGenre('all');
    setSelectedLanguage('all');
    setSelectedRating('0');
    setSelectedSort('popular');
    setSearchParams({});
  };

  return (
    <main className="container page-section">
      <div className="section-header" style={{ marginTop: '1rem' }}>
        <div className="section-title-wrap">
          <div className="section-title-bar"></div>
          <h1 className="section-title">Explore Movies</h1>
        </div>
      </div>

      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedGenre={selectedGenre}
        onGenreChange={setSelectedGenre}
        availableGenres={availableGenres}
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
        availableLanguages={availableLanguages}
        selectedRating={selectedRating}
        onRatingChange={setSelectedRating}
        selectedSort={selectedSort}
        onSortChange={setSelectedSort}
        placeholder="Search movies..."
      />

      {filteredMovies.length === 0 ? (
        <EmptyState
          title="No Movies Found"
          subtitle="We couldn't find any matches for your current search or filter criteria. Try adjusting your query."
          actionText="Clear Filters"
          onAction={handleClearFilters}
        />
      ) : (
        <div className="content-grid">
          {filteredMovies.map(item => (
            <MovieCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </main>
  );
}
