import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import VideoModal from './components/VideoModal.jsx';

import HomePage from './pages/HomePage.jsx';
import MoviesPage from './pages/MoviesPage.jsx';
import SeriesPage from './pages/SeriesPage.jsx';
import DetailsPage from './pages/DetailsPage.jsx';
import WatchlistPage from './pages/WatchlistPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

import { AuthProvider } from './context/AuthContext.jsx';
import { WatchlistProvider } from './context/WatchlistContext.jsx';
import { PlayerProvider } from './context/PlayerContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <WatchlistProvider>
          <PlayerProvider>
            <div className="app-root">
              {/* Dynamic Header Navbar */}
              <Navbar />

              {/* Main Routing View */}
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/movies" element={<MoviesPage />} />
                <Route path="/series" element={<SeriesPage />} />
                <Route path="/details/:id" element={<DetailsPage />} />
                <Route path="/details" element={<DetailsPage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>

              {/* Global Footer */}
              <Footer />

              {/* Video Player Modal Subsystem */}
              <VideoModal />
            </div>
          </PlayerProvider>
        </WatchlistProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
