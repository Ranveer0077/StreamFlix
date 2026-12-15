import { MOVIES_DATA } from './movies.js';
import { SERIES_DATA } from './series.js';

export const ALL_CATALOG_ITEMS = [...MOVIES_DATA, ...SERIES_DATA];

export function getCatalogItemById(id) {
  if (!id) return null;
  return ALL_CATALOG_ITEMS.find(item => item.id === id) || null;
}

export function getTrendingItems() {
  return ALL_CATALOG_ITEMS.filter(item => item.isTrending);
}

export function getPopularMovies() {
  return MOVIES_DATA.filter(item => item.isPopular);
}

export function getPopularSeries() {
  return SERIES_DATA.filter(item => item.isPopular);
}

export function getRecommendedItems() {
  return ALL_CATALOG_ITEMS.filter(item => item.isRecommended);
}

export function getAvailableGenres(items = ALL_CATALOG_ITEMS) {
  const genres = new Set();
  items.forEach(item => {
    if (item.genre) genres.add(item.genre);
  });
  return Array.from(genres).sort();
}

export function getAvailableLanguages(items = ALL_CATALOG_ITEMS) {
  const languages = new Set();
  items.forEach(item => {
    if (item.language) languages.add(item.language);
  });
  return Array.from(languages).sort();
}
