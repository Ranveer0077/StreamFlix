import React, { useEffect } from 'react';
import HeroBanner from '../components/HeroBanner.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import MovieCard from '../components/MovieCard.jsx';
import {
  ALL_CATALOG_ITEMS,
  getTrendingItems,
  getPopularMovies,
  getPopularSeries,
  getRecommendedItems
} from '../data/catalog.js';

export default function HomePage() {
  useEffect(() => {
    document.title = 'StreamFlix - Watch Movies & Web Series Online';
    window.scrollTo(0, 0);
  }, []);

  const heroItem = ALL_CATALOG_ITEMS[0];
  const trendingItems = getTrendingItems();
  const popularMovies = getPopularMovies();
  const popularSeries = getPopularSeries();
  const recommendedItems = getRecommendedItems();

  return (
    <main>
      {/* Dynamic Hero Spotlight Banner */}
      <HeroBanner item={heroItem} />

      {/* Trending Carousel Row */}
      <section className="container page-section" id="trending-carousel-container">
        <SectionHeader title="Trending Now" viewAllUrl="/movies" />
        <div className="scroll-row-wrapper">
          <div className="scroll-row">
            {trendingItems.map(item => (
              <MovieCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Movies Grid */}
      <section className="container page-section" id="popular-movies-container">
        <SectionHeader title="Popular Movies" viewAllUrl="/movies" />
        <div className="content-grid">
          {popularMovies.map(item => (
            <MovieCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Popular Web Series Grid */}
      <section className="container page-section" id="popular-series-container">
        <SectionHeader title="Binge-Worthy Web Series" viewAllUrl="/series" />
        <div className="content-grid">
          {popularSeries.map(item => (
            <MovieCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Recommended Grid */}
      <section className="container page-section" id="recommended-container">
        <SectionHeader title="Recommended For You" />
        <div className="content-grid">
          {recommendedItems.map(item => (
            <MovieCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
