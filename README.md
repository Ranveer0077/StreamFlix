# StreamFlix - Modern OTT Streaming Platform

[![Stack](https://img.shields.io/badge/Tech%20Stack-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-purple)](#technology-stack)
[![Architecture](https://img.shields.io/badge/Architecture-Modular%20System%20Design-brightgreen)](#system-architecture)
[![Dependencies](https://img.shields.io/badge/Frameworks-Zero-red)](#system-design-concepts-demonstrated)

**StreamFlix** is a high-performance, responsive, Netflix-inspired Over-The-Top (OTT) video streaming platform built entirely with **Vanilla HTML5, CSS3, and ES6+ JavaScript**. It adheres strictly to **System Design principles**, featuring component reusability, modular architecture, separation of concerns, and client-side state persistence.

---

## Table of Contents

- [Project Overview](#project-overview)
- [System Design Concepts Demonstrated](#system-design-concepts-demonstrated)
- [Folder & File Architecture](#folder--file-architecture)
- [Key Features](#key-features)
- [System Architecture & Data Flow](#system-architecture--data-flow)
- [Authentication & Session Flow](#authentication--session-flow)
- [Search & Multi-Faceted Filter Pipeline](#search--multi-faceted-filter-pipeline)
- [Watchlist Engine](#watchlist-engine)
- [Video Player Subsystem](#video-player-subsystem)
- [Sample Demo Credentials](#sample-demo-credentials)
- [How to Run the Project](#how-to-run-the-project)
- [Student Presentation & Viva Guide](#student-presentation--viva-guide)

---

## Project Overview

StreamFlix mimics the real-world architecture of modern streaming applications (such as Netflix, Prime Video, or Disney+) without using external frameworks like React, Angular, Vue, Tailwind, or Bootstrap. 

The project provides a fluid single-page experience (SPA-like feel) across multi-page HTML entry points by leveraging client-side state management (`LocalStorage`), dynamic DOM generation (Component Factory Pattern), live query search, multi-criteria content filtering, video trailer overlays, and user session persistence.

---

## System Design Concepts Demonstrated

1. **Separation of Concerns (SoC)**:
   - **Data Layer** (`data/`): Pure JavaScript datasets exposing movie, series, and user mock objects.
   - **Persistence Layer** (`js/storage.js`): Wrapper over `LocalStorage` handling database-like CRUD operations.
   - **Business Logic Layer** (`js/auth.js`, `js/watchlist.js`, `js/search.js`, `js/filter.js`): Modular logic independent of UI presentation.
   - **UI Component Engine** (`js/components.js`): Reusable template generators for Navbar, Movie Cards, Hero Spotlight, Modals, and Feedback states.
   - **Page Controller Layer** (`js/movies.js`, `js/app.js`): Event handling and DOM orchestration.

2. **Reusability & Component Factory**:
   - Navigation bar, footer, content cards, filter bars, loading skeletons, and empty state containers are rendered dynamically via JavaScript functions to eliminate code duplication across HTML files.

3. **Client-Side State Persistence**:
   - `LocalStorage` persists active user login sessions, registered user databases, and user-specific watchlists across browser reloads.

4. **Scalability & Extensibility**:
   - The modular design allows adding new content categories, API integrations (e.g., TMDB API), or payment gateways with zero structural rewrites.

---

## Folder & File Architecture

```text
streamflix/
│
├── index.html               # Home / Landing Page with Hero & Carousels
├── movies.html              # Movies Catalog with Live Search & Multi-Filters
├── series.html              # Web Series Catalog with Season/Episode data
├── details.html             # Content Details Page (Metadata, Cast, Watch Action)
├── watchlist.html           # User Watchlist Management
├── login.html               # Authentication Sign In Form
├── signup.html              # Registration Form with Validation
├── profile.html             # Account Dashboard & Saved Watchlist Preview
├── README.md                # System Design Documentation & Viva Presentation Guide
│
├── css/
│   ├── style.css            # CSS Reset, Variables, Theme Tokens, Layout Utilities
│   ├── components.css       # UI Component Styles (Cards, Hero, Modals, Buttons)
│   └── responsive.css       # Breakpoint Media Queries (Desktop, Tablet, Mobile)
│
├── js/
│   ├── storage.js           # LocalStorage Data Layer & Persistence Manager
│   ├── auth.js              # Authentication Subsystem (Login, Signup, Session)
│   ├── watchlist.js         # Watchlist State & Synchronization Engine
│   ├── components.js        # Reusable UI Component Generators
│   ├── search.js            # Live Query Search Engine
│   ├── filter.js            # Multi-Faceted Filter & Sorting Engine
│   ├── player.js            # Embedded Video Player & Modal Manager
│   ├── movies.js            # Catalog & Details Presentation Controller
│   └── app.js               # Master Application Orchestrator & Router
│
└── data/
    ├── movies.js            # Mock Dataset for Movies Catalog
    ├── series.js            # Mock Dataset for Web Series Catalog
    └── users.js             # Pre-seeded Mock Users Database
```

---

## Key Features

- **Hero Spotlight**: Large backdrop banner showcasing featured titles with immediate stream actions.
- **Horizontal Carousels & Grids**: Smooth scrolling content rows for Trending, Top Rated, and Recommended titles.
- **Live Search**: Real-time fuzzy title, cast, director, and genre search across all content.
- **Multi-Faceted Filtering & Sorting**: Filter simultaneously by Genre, Language, Content Type, Minimum Rating, and Release Year.
- **Persistent Watchlist**: Save or remove items from any page with instant feedback and toast notifications.
- **Modal Video Player Engine**: HD trailer video player overlay with focus trapping and automatic audio destruction on close.
- **Form Validation & Authentication**: Sign up new users, validate passwords, and log in with pre-seeded demo accounts.
- **Responsive Mobile Navigation**: Touch-friendly mobile menu drawer and dynamic grid scaling.

---

## System Architecture & Data Flow

```mermaid
graph TD
    User([User Action / Event]) --> UI[UI Layer: HTML Pages & Event Listeners]
    UI --> App[app.js Master Controller]
    App --> Auth[auth.js Session Subsystem]
    App --> Catalog[movies.js Catalog Controller]
    Catalog --> Search[search.js Search Engine]
    Catalog --> Filter[filter.js Filter Engine]
    Catalog --> Watchlist[watchlist.js Watchlist Engine]
    Watchlist --> Storage[storage.js Persistence Layer]
    Auth --> Storage
    Storage <--> LocalStorage[(Browser LocalStorage)]
    Storage <--> Data[Mock Data: movies.js, series.js, users.js]
    Catalog --> ComponentFactory[components.js Template Engine]
    ComponentFactory --> UI
```

---

## Authentication & Session Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant LoginUI as Login Page (login.html)
    participant Auth as auth.js
    participant Storage as storage.js
    participant LocalStorage as Browser LocalStorage

    User->>LoginUI: Enter Email & Password
    LoginUI->>Auth: login(email, password)
    Auth->>Storage: findUserByEmail(email)
    Storage->>LocalStorage: getItem('streamflix_users_db')
    LocalStorage-->>Storage: return users array
    Storage-->>Auth: return User Object
    Auth->>Auth: Validate password match
    Auth->>Storage: setActiveSession(user)
    Storage->>LocalStorage: setItem('streamflix_active_session', session)
    Auth-->>LoginUI: return { success: true }
    LoginUI->>User: Show Toast & Redirect to Home
```

---

## Sample Demo Credentials

For testing and evaluation purposes, use the pre-seeded account:

- **Email**: `user@streamflix.com`
- **Password**: `password123`

*(You can also register a new account on `signup.html` which will persist dynamically in LocalStorage).*

---

## How to Run the Project

Since StreamFlix is built using pure HTML, CSS, and Vanilla JavaScript, it can be launched easily without build steps:

### Option 1: Python Local Server (Recommended)
Run inside the project root folder:
```bash
python3 -m http.server 8000
```
Open your browser at: `http://localhost:8000`

### Option 2: Node `serve` or `http-server`
```bash
npx serve .
```

### Option 3: VS Code Live Server
Right-click `index.html` inside VS Code and select **"Open with Live Server"**.

---

## CE-2 Upgrade: React Integration & Architecture

For **CE-2**, StreamFlix was upgraded to modern **React 18** with **Vite** and **React Router DOM v6**, strictly preserving all original CSS design tokens, layouts, responsive rules, datasets, and LocalStorage state.

### How to Run the Upgraded React Application

1. **Install dependencies** (already installed in workspace):
   ```bash
   npm install
   ```

2. **Start the Vite Development Server**:
   ```bash
   npm run dev
   ```
   Open your browser at: **`http://localhost:3000`**

3. **Build for Production**:
   ```bash
   npm run build
   ```

---

## React Architecture & System Breakdown (CE-2)

```text
src/
├── main.jsx                     # Vite entrypoint with React 18 createRoot & BrowserRouter
├── App.jsx                      # App root wrapping Context Providers and Route definitions
├── context/
│   ├── AuthContext.jsx          # User authentication state (login, signup, session sync)
│   ├── WatchlistContext.jsx     # Per-user Watchlist state with LocalStorage synchronization
│   ├── PlayerContext.jsx        # Video trailer modal state & Escape keyboard handler
│   └── ToastContext.jsx         # Global animated toast notification alert pipeline
├── components/
│   ├── Navbar.jsx               # Header with active route highlights, search bar & profile badge
│   ├── Footer.jsx               # Reusable global footer
│   ├── MovieCard.jsx            # Card with hover zoom, Play action & Watchlist toggle
│   ├── HeroBanner.jsx           # Spotlight banner with metadata badges and CTA buttons
│   ├── FilterBar.jsx            # Live multi-facet filter & search controls
│   ├── SectionHeader.jsx        # Reusable title bar with 'View All' links
│   ├── VideoModal.jsx           # YouTube trailer iframe player modal
│   └── EmptyState.jsx           # Zero-results feedback component
├── pages/
│   ├── HomePage.jsx             # Carousel + catalog rows
│   ├── MoviesPage.jsx           # Full movies catalog with live search & filtering
│   ├── SeriesPage.jsx           # Web series catalog with live search & filtering
│   ├── DetailsPage.jsx          # Content details, cast/crew info & More Like This
│   ├── WatchlistPage.jsx        # Saved user watchlist
│   ├── LoginPage.jsx            # Account authentication with demo credentials hint
│   ├── SignupPage.jsx           # New user registration
│   └── ProfilePage.jsx          # User profile card, account stats & saved preview
└── data/
    ├── movies.js                # Movies dataset as ES Module
    ├── series.js                # Series dataset as ES Module
    ├── users.js                 # Users dataset as ES Module
    └── catalog.js               # Cross-catalog query helper functions
```

---

## CE-2 Student Viva & Presentation Guide

When presenting the CE-2 upgrade to your evaluator:

1. **How was React integrated into the existing project?**
   - Configured Vite with `@vitejs/plugin-react` inside the existing directory.
   - Preserved original HTML templates by converting them into JSX components without changing styling.
   - Reused `css/style.css`, `css/components.css`, and `css/responsive.css` directly.
2. **What React Hooks are utilized?**
   - `useState`: For local component state (search queries, filters, active forms, modal visibility).
   - `useEffect`: For document titles, synchronization with LocalStorage, and window keydown listeners (`Escape` for closing modal).
   - `useContext`: For global state distribution (`AuthContext`, `WatchlistContext`, `PlayerContext`, `ToastContext`).
   - `useMemo` & `useCallback`: For optimizing catalog filtering calculations and preventing unnecessary re-renders.
   - `useParams` & `useSearchParams`: For dynamic route matching (`/details/:id`) and URL query filtering (`?search=...&genre=...`).
3. **How does Multi-Page Navigation work?**
   - Implemented Single Page Application (SPA) client-side routing using `react-router-dom` (`<BrowserRouter>`, `<Routes>`, `<Route>`, `<NavLink>`).
4. **Is state preserved across page reloads?**
   - Yes, user sessions and watchlists persist reliably in `localStorage`, maintaining complete parity with CE-1.

