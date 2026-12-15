/**
 * StreamFlix - Admin Dashboard Controller (admin.js)
 * System Design Architecture: Role-Guarded Administration & Analytics Console
 *
 * SECURITY NOTICE:
 * - No admin passwords or secret API keys are hardcoded in frontend code.
 * - Normal users and unauthenticated guests are blocked before rendering any dashboard DOM.
 * - In production, every admin route and mutation MUST be protected by backend
 *   authentication (JWT/Session) and server-side RBAC middleware.
 */

(function () {
  let currentSection = 'overview';
  let movieSearchTerm = '';
  let movieTypeFilter = 'all';
  let movieTierFilter = 'all';
  let userSearchTerm = '';
  let subStatusFilter = 'all';
  let paymentStatusFilter = 'all';
  let paymentSearchTerm = '';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (window.StreamFlix && window.StreamFlix.Storage) {
      window.StreamFlix.Storage.init();
    }
    AdminController.init();
  });

  const AdminController = {
    init: function () {
      const root = document.getElementById('admin-root');
      if (!root) return;

      const Auth = window.StreamFlix.Auth;
      const Storage = window.StreamFlix.Storage;
      const currentUser = Auth.getCurrentUser();

      // Strict RBAC check BEFORE mounting any admin dashboard markup
      if (currentUser && currentUser.role !== 'admin') {
        Storage.addAdminLog('ACCESS_DENIED', `Non-admin user (${currentUser.email}) attempted to open admin.html`);
        this.renderAccessDenied(root, currentUser);
        return;
      }

      if (!currentUser) {
        if (!Storage.hasAdminAccount()) {
          this.renderInitialAdminSetup(root);
        } else {
          this.renderAdminLoginGate(root);
        }
        return;
      }

      this.renderDashboardShell(root, currentUser);
    },

    /**
     * Block Normal Users with an explicit 403 Access Denied screen (never hides dashboard via CSS)
     */
    renderAccessDenied: function (root, user) {
      root.innerHTML = `
        <div class="admin-guard-screen">
          <div class="auth-card" style="max-width: 520px; text-align: center;">
            <div class="confirmation-icon failed">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
              </svg>
            </div>
            <span class="badge badge-status-expired" style="margin-bottom: 0.75rem;">403 • Access Denied</span>
            <h1 style="font-size: var(--font-size-2xl); font-weight: 800; margin-bottom: 0.6rem;">
              Administrator Privileges Required
            </h1>
            <p style="color: var(--text-secondary); font-size: var(--font-size-sm); margin-bottom: 1.5rem; line-height: 1.6;">
              Signed in as <strong>${escapeHtml(user.email)}</strong> (role: <code>${escapeHtml(user.role)}</code>).
              Normal user accounts are blocked from accessing the StreamFlix Admin Dashboard.
            </p>
            <div class="demo-notice-banner" style="text-align: left; margin-bottom: 1.5rem;">
              <div>
                <strong>Security Architecture Note:</strong> Frontend route guards enforce demo RBAC before rendering admin UI, while production systems enforce admin authorization on backend API endpoints via signed JWTs / server sessions.
              </div>
            </div>
            <div style="display: flex; justify-content: center; gap: 0.75rem; flex-wrap: wrap;">
              <a href="index.html" class="btn btn-primary">Return to Home</a>
              <a href="profile.html" class="btn btn-secondary">My Profile</a>
              <button type="button" id="guard-logout-btn" class="btn btn-outline">Sign Out</button>
            </div>
          </div>
        </div>
      `;

      const logoutBtn = document.getElementById('guard-logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => window.StreamFlix.Auth.logout());
      }
    },

    /**
     * First-time local Demo Admin Setup (avoids hardcoding any admin password in JS)
     */
    renderInitialAdminSetup: function (root) {
      root.innerHTML = `
        <div class="admin-guard-screen">
          <div class="auth-card" style="max-width: 500px;">
            <div class="auth-header">
              <span class="badge badge-demo" style="margin-bottom: 0.75rem;">First-Time Local Setup</span>
              <h1 class="auth-title">Create Demo Admin Account</h1>
              <p class="auth-subtitle">
                No hardcoded admin password is stored in frontend source code. Configure your local demo administrator credentials below.
              </p>
            </div>

            <div class="security-box">
              <strong>Security Note:</strong> Your chosen password is hashed with a unique salt using SHA-256 before saving to LocalStorage. Production deployments require backend RBAC &amp; server-issued tokens.
            </div>

            <div id="admin-setup-error" style="display: none; background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.35); color: var(--color-danger); padding: 0.75rem 1rem; border-radius: var(--radius-md); font-size: var(--font-size-sm); margin-bottom: 1rem;"></div>

            <form id="admin-setup-form">
              <div class="form-group">
                <label class="form-label" for="setup-admin-name">Administrator Name</label>
                <input type="text" id="setup-admin-name" class="form-input" placeholder="e.g. StreamFlix Admin" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="setup-admin-email">Admin Email</label>
                <input type="email" id="setup-admin-email" class="form-input" placeholder="admin@streamflix.local" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="setup-admin-password">Password (min 8 chars)</label>
                <input type="password" id="setup-admin-password" class="form-input" placeholder="Create a strong password" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="setup-admin-confirm">Confirm Password</label>
                <input type="password" id="setup-admin-confirm" class="form-input" placeholder="Re-enter password" required />
              </div>
              <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem;">
                Initialize Demo Admin &amp; Enter Dashboard
              </button>
            </form>

            <div style="text-align: center; margin-top: 1.25rem; font-size: var(--font-size-sm); color: var(--text-secondary);">
              <a href="index.html" style="color: var(--accent-purple); font-weight: 600;">&larr; Back to StreamFlix Home</a>
            </div>
          </div>
        </div>
      `;

      const form = document.getElementById('admin-setup-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = document.getElementById('setup-admin-name').value;
          const email = document.getElementById('setup-admin-email').value;
          const pw = document.getElementById('setup-admin-password').value;
          const confirm = document.getElementById('setup-admin-confirm').value;

          const res = window.StreamFlix.Auth.setupInitialDemoAdmin(name, email, pw, confirm);
          if (res.success) {
            window.StreamFlix.Components.showToast('Demo Admin configured successfully!', 'success');
            this.init();
          } else {
            const errBox = document.getElementById('admin-setup-error');
            if (errBox) {
              errBox.textContent = res.message;
              errBox.style.display = 'block';
            }
          }
        });
      }
    },

    /**
     * Admin Sign-In Gate when an admin account already exists
     */
    renderAdminLoginGate: function (root) {
      root.innerHTML = `
        <div class="admin-guard-screen">
          <div class="auth-card" style="max-width: 460px;">
            <div class="auth-header">
              <span class="badge badge-type" style="margin-bottom: 0.75rem;">Restricted Area</span>
              <h1 class="auth-title">Admin Portal Sign In</h1>
              <p class="auth-subtitle">Sign in with an authorized Administrator account to access StreamFlix management tools.</p>
            </div>

            <div id="admin-login-error" style="display: none; background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.35); color: var(--color-danger); padding: 0.75rem 1rem; border-radius: var(--radius-md); font-size: var(--font-size-sm); margin-bottom: 1rem;"></div>

            <form id="admin-login-form">
              <div class="form-group">
                <label class="form-label" for="admin-login-email">Admin Email</label>
                <input type="email" id="admin-login-email" class="form-input" placeholder="admin@streamflix.local" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="admin-login-password">Password</label>
                <input type="password" id="admin-login-password" class="form-input" placeholder="••••••••" required />
              </div>
              <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem;">
                Verify &amp; Open Admin Dashboard
              </button>
            </form>

            <div style="text-align: center; margin-top: 1.25rem; font-size: var(--font-size-sm); color: var(--text-secondary);">
              <a href="index.html" style="color: var(--accent-purple); font-weight: 600;">&larr; Back to StreamFlix Home</a>
            </div>
          </div>
        </div>
      `;

      const form = document.getElementById('admin-login-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const email = document.getElementById('admin-login-email').value;
          const password = document.getElementById('admin-login-password').value;
          const res = window.StreamFlix.Auth.login(email, password);
          const errBox = document.getElementById('admin-login-error');

          if (!res.success) {
            if (errBox) {
              errBox.textContent = res.message;
              errBox.style.display = 'block';
            }
            return;
          }

          if (res.user.role !== 'admin') {
            window.StreamFlix.Storage.addAdminLog('ADMIN_LOGIN_REJECTED', `Non-admin login rejected at admin gate (${res.user.email})`);
            if (errBox) {
              errBox.textContent = 'Access denied: this account does not have Administrator privileges.';
              errBox.style.display = 'block';
            }
            return;
          }

          window.StreamFlix.Components.showToast('Welcome to StreamFlix Admin!', 'success');
          this.init();
        });
      }
    },

    /**
     * Render Authorized Admin Dashboard Shell
     */
    renderDashboardShell: function (root, adminUser) {
      const navItems = [
        { id: 'overview', label: 'Overview', icon: '<rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect>' },
        { id: 'movies', label: 'Movie Management', icon: '<rect x="2" y="2" width="20" height="20" rx="2.18"></rect><line x1="7" y1="2" x2="7" y2="22"></line><line x1="17" y1="2" x2="17" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line>' },
        { id: 'users', label: 'User Management', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>' },
        { id: 'subscriptions', label: 'Subscriptions', icon: '<path d="M20 7h-9"></path><path d="M14 17H5"></path><circle cx="17" cy="17" r="3"></circle><circle cx="7" cy="7" r="3"></circle>' },
        { id: 'payments', label: 'Payment History', icon: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line>' },
        { id: 'analytics', label: 'Analytics', icon: '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>' }
      ];

      root.innerHTML = `
        <div class="admin-shell">
          <aside class="admin-sidebar" id="admin-sidebar">
            <div class="admin-sidebar-header">
              <a href="index.html" class="brand-logo" style="font-size: 1.3rem;">
                <svg viewBox="0 0 24 24" style="width: 26px; height: 26px;">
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
              <span class="badge badge-type" style="font-size: 0.65rem;">Admin</span>
            </div>

            <nav class="admin-nav">
              ${navItems
                .map(
                  n => `
                  <button type="button" class="admin-nav-btn ${currentSection === n.id ? 'active' : ''}" data-section="${n.id}">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${n.icon}</svg>
                    <span>${n.label}</span>
                  </button>
                `
                )
                .join('')}
            </nav>

            <div class="admin-sidebar-footer">
              <div style="font-size: var(--font-size-xs); color: var(--text-secondary);">
                <strong style="display: block; color: var(--text-primary);">${escapeHtml(adminUser.name)}</strong>
                <span>${escapeHtml(adminUser.email)}</span>
              </div>
              <a href="index.html" class="btn btn-secondary" style="width: 100%; padding: 0.5rem;">View Storefront</a>
              <button type="button" id="admin-logout-btn" class="btn btn-danger-outline" style="width: 100%; padding: 0.5rem;">Sign Out</button>
            </div>
          </aside>

          <div class="admin-main">
            <header class="admin-topbar">
              <div style="display: flex; align-items: center; gap: 0.85rem;">
                <button type="button" class="admin-sidebar-toggle" id="admin-sidebar-toggle" aria-label="Toggle Admin Menu">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="3" y1="12" x2="21" y2="12"></line>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <line x1="3" y1="18" x2="21" y2="18"></line>
                  </svg>
                </button>
                <h1 id="admin-section-heading" style="font-size: var(--font-size-xl); font-weight: 800;">Dashboard Overview</h1>
              </div>

              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <span class="badge badge-demo">Demo Mode • LocalStorage</span>
              </div>
            </header>

            <div class="admin-content" id="admin-content-area"></div>
          </div>
        </div>

        <!-- Movie Add / Edit Modal -->
        <div class="modal-backdrop" id="admin-movie-modal">
          <div class="modal-container admin-modal-card">
            <button type="button" class="modal-close-btn" id="admin-movie-modal-close">&times;</button>
            <h2 id="admin-movie-modal-title" style="font-size: var(--font-size-xl); font-weight: 800; margin-bottom: 1.25rem;">Add Movie / Series</h2>
            <form id="admin-movie-form">
              <input type="hidden" id="movie-form-id" />
              <div class="admin-form-grid">
                <div class="form-group">
                  <label class="form-label" for="movie-form-title">Title *</label>
                  <input type="text" id="movie-form-title" class="form-input" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="movie-form-type">Type *</label>
                  <select id="movie-form-type" class="select-control" style="width:100%; padding:0.75rem;">
                    <option value="movie">Movie</option>
                    <option value="series">Web Series</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="movie-form-genre">Genre *</label>
                  <input type="text" id="movie-form-genre" class="form-input" placeholder="Sci-Fi, Action, Drama..." required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="movie-form-language">Language</label>
                  <input type="text" id="movie-form-language" class="form-input" value="English" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="movie-form-year">Release Year *</label>
                  <input type="number" id="movie-form-year" class="form-input" min="1950" max="2035" value="2025" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="movie-form-rating">Rating (1-10)</label>
                  <input type="number" id="movie-form-rating" class="form-input" step="0.1" min="1" max="10" value="8.5" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="movie-form-duration">Duration / Seasons</label>
                  <input type="text" id="movie-form-duration" class="form-input" placeholder="2h 10m or 2 Seasons" value="2h 05m" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="movie-form-tier">Content Access Tier</label>
                  <select id="movie-form-tier" class="select-control" style="width:100%; padding:0.75rem;">
                    <option value="free">Free (Open Access)</option>
                    <option value="basic">Premium — Basic+ (₹99+)</option>
                    <option value="standard">Premium — Standard+ (₹199+)</option>
                    <option value="premium">Premium — Premium Only (₹299)</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="movie-form-poster">Poster Image URL *</label>
                <input type="url" id="movie-form-poster" class="form-input" placeholder="https://images.unsplash.com/..." required />
              </div>
              <div class="form-group">
                <label class="form-label" for="movie-form-backdrop">Backdrop Image URL</label>
                <input type="url" id="movie-form-backdrop" class="form-input" placeholder="https://images.unsplash.com/..." />
              </div>
              <div class="form-group">
                <label class="form-label" for="movie-form-video">Trailer / Video Embed URL</label>
                <input type="url" id="movie-form-video" class="form-input" value="https://www.youtube.com/embed/5PSNL1qE6VY" />
              </div>
              <div class="form-group">
                <label class="form-label" for="movie-form-director">Director / Creator</label>
                <input type="text" id="movie-form-director" class="form-input" placeholder="Director name" />
              </div>
              <div class="form-group">
                <label class="form-label" for="movie-form-cast">Cast (comma separated)</label>
                <input type="text" id="movie-form-cast" class="form-input" placeholder="Actor 1, Actor 2" />
              </div>
              <div class="form-group">
                <label class="form-label" for="movie-form-description">Description *</label>
                <textarea id="movie-form-description" class="form-input" rows="3" required></textarea>
              </div>

              <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
                <button type="button" class="btn btn-secondary" id="admin-movie-cancel">Cancel</button>
                <button type="submit" class="btn btn-primary">Save Catalog Item</button>
              </div>
            </form>
          </div>
        </div>
      `;

      // Bind sidebar navigation
      root.querySelectorAll('.admin-nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          currentSection = btn.getAttribute('data-section');
          root.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const sidebar = document.getElementById('admin-sidebar');
          if (sidebar) sidebar.classList.remove('open');
          this.renderCurrentSection();
        });
      });

      const toggleBtn = document.getElementById('admin-sidebar-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          const sidebar = document.getElementById('admin-sidebar');
          if (sidebar) sidebar.classList.toggle('open');
        });
      }

      const logoutBtn = document.getElementById('admin-logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => window.StreamFlix.Auth.logout());
      }

      this.bindMovieModal();
      this.renderCurrentSection();
    },

    renderCurrentSection: function () {
      const AuthCheck = window.StreamFlix.Auth.requireAdmin();
      if (!AuthCheck.authorized) {
        this.init();
        return;
      }

      const headingMap = {
        overview: 'Dashboard Overview',
        movies: 'Movie & Series Management',
        users: 'User Management',
        subscriptions: 'Subscription Management',
        payments: 'Payment Management (Demo)',
        analytics: 'Platform Analytics (Demo)'
      };

      const headingEl = document.getElementById('admin-section-heading');
      if (headingEl) headingEl.textContent = headingMap[currentSection] || 'Admin Dashboard';

      const container = document.getElementById('admin-content-area');
      if (!container) return;

      switch (currentSection) {
        case 'overview':
          this.renderOverview(container);
          break;
        case 'movies':
          this.renderMoviesSection(container);
          break;
        case 'users':
          this.renderUsersSection(container);
          break;
        case 'subscriptions':
          this.renderSubscriptionsSection(container);
          break;
        case 'payments':
          this.renderPaymentsSection(container);
          break;
        case 'analytics':
          this.renderAnalyticsSection(container);
          break;
      }
    },

    /**
     * A. Dashboard Overview
     */
    renderOverview: function (container) {
      const Storage = window.StreamFlix.Storage;
      const Subscription = window.StreamFlix.Subscription;

      const users = Storage.getSanitizedUsers();
      const catalog = Storage.getAllCatalogItems();
      const movieCount = catalog.filter(c => c.type === 'movie').length;
      const seriesCount = catalog.filter(c => c.type === 'series').length;
      const subs = Storage.getAllSubscriptions();
      const activeSubs = subs.filter(s => s.status === 'Active');
      const txns = Storage.getTransactions();
      const demoRevenue = txns
        .filter(t => t.status === 'Successful')
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

      const recentTxns = txns.slice(0, 5);

      container.innerHTML = `
        <div class="demo-notice-banner" style="margin-bottom: 1.5rem;">
          <div>
            <strong>Production Security Note:</strong> This dashboard operates on client-side LocalStorage for demonstration. Production environments must authenticate admins via backend JWT/session middleware and store records in MongoDB or MySQL.
          </div>
        </div>

        <div class="admin-kpi-grid">
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Registered Users</span>
            <div class="admin-kpi-value" style="color: var(--accent-purple);">${users.length}</div>
            <span class="admin-kpi-sub">${users.filter(u => u.status === 'active').length} active accounts</span>
          </div>
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Movies &amp; Web Series</span>
            <div class="admin-kpi-value" style="color: var(--text-primary);">${catalog.length}</div>
            <span class="admin-kpi-sub">${movieCount} Movies • ${seriesCount} Series</span>
          </div>
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Active Subscribers</span>
            <div class="admin-kpi-value" style="color: var(--color-success);">${activeSubs.length}</div>
            <span class="admin-kpi-sub">${subs.filter(s => s.status === 'Expired').length} expired • ${subs.filter(s => s.status === 'Cancelled').length} cancelled</span>
          </div>
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Demo Revenue (Simulated)</span>
            <div class="admin-kpi-value text-gradient">₹${demoRevenue.toLocaleString('en-IN')}</div>
            <span class="admin-kpi-sub">From ${txns.filter(t => t.status === 'Successful').length} simulated checkouts</span>
          </div>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-header">
            <h2 style="font-size: var(--font-size-lg); font-weight: 700;">Recent Demo Transactions</h2>
            <span class="badge badge-demo">Simulated Data</span>
          </div>
          <div class="table-responsive">
            <table class="sf-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>User</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                ${recentTxns.length === 0 ? '<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No demo transactions recorded yet.</td></tr>' : recentTxns.map(t => {
                  const statusClass = t.status === 'Successful' ? 'badge-status-active' : t.status === 'Pending' ? 'badge-status-pending' : 'badge-status-failed';
                  return `
                    <tr>
                      <td><code style="color: var(--accent-purple);">${escapeHtml(t.transactionRef)}</code></td>
                      <td>${escapeHtml(t.userName)}</td>
                      <td>${escapeHtml(t.planName)}</td>
                      <td>₹${t.amount}</td>
                      <td><span class="badge ${statusClass}">${escapeHtml(t.status)}</span></td>
                      <td>${Subscription.formatDate(t.createdAt)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    },

    /**
     * B. Movie & Series Management
     */
    renderMoviesSection: function (container) {
      const Storage = window.StreamFlix.Storage;
      let items = Storage.getAllCatalogItems();

      if (movieTypeFilter !== 'all') {
        items = items.filter(i => i.type === movieTypeFilter);
      }
      if (movieTierFilter === 'free') {
        items = items.filter(i => !i.isPremium || i.requiredPlan === 'free');
      } else if (movieTierFilter === 'premium') {
        items = items.filter(i => i.isPremium && i.requiredPlan !== 'free');
      }
      if (movieSearchTerm.trim()) {
        const q = movieSearchTerm.trim().toLowerCase();
        items = items.filter(
          i => i.title.toLowerCase().includes(q) || (i.genre || '').toLowerCase().includes(q)
        );
      }

      container.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-header">
            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;">
              <input type="text" id="admin-movie-search" class="form-input" placeholder="Search title or genre..." value="${escapeHtml(movieSearchTerm)}" style="width: 230px; padding: 0.55rem 0.9rem;" />
              <select id="admin-movie-type-filter" class="select-control">
                <option value="all" ${movieTypeFilter === 'all' ? 'selected' : ''}>All Types</option>
                <option value="movie" ${movieTypeFilter === 'movie' ? 'selected' : ''}>Movies</option>
                <option value="series" ${movieTypeFilter === 'series' ? 'selected' : ''}>Web Series</option>
              </select>
              <select id="admin-movie-tier-filter" class="select-control">
                <option value="all" ${movieTierFilter === 'all' ? 'selected' : ''}>All Tiers</option>
                <option value="free" ${movieTierFilter === 'free' ? 'selected' : ''}>Free</option>
                <option value="premium" ${movieTierFilter === 'premium' ? 'selected' : ''}>Premium</option>
              </select>
            </div>
            <button type="button" id="admin-add-movie-btn" class="btn btn-primary">+ Add Movie / Series</button>
          </div>

          <div class="table-responsive">
            <table class="sf-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Genre</th>
                  <th>Year</th>
                  <th>Access</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${items.length === 0 ? '<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No matching catalog items found.</td></tr>' : items.map(item => {
                  const isPrem = Boolean(item.isPremium && item.requiredPlan !== 'free');
                  return `
                    <tr>
                      <td>
                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                          <img src="${escapeHtml(item.poster)}" alt="${escapeHtml(item.title)}" style="width: 40px; height: 56px; object-fit: cover; border-radius: 6px; background: var(--bg-secondary);" />
                          <div>
                            <strong style="display: block;">${escapeHtml(item.title)}</strong>
                            <span style="font-size: 0.75rem; color: var(--text-muted);">★ ${item.rating || '8.0'} • ${escapeHtml(item.language || 'English')}</span>
                          </div>
                        </div>
                      </td>
                      <td><span class="badge badge-genre">${item.type === 'series' ? 'Series' : 'Movie'}</span></td>
                      <td>${escapeHtml(item.genre)}</td>
                      <td>${item.year}</td>
                      <td>
                        <button type="button" class="badge ${isPrem ? 'badge-premium' : 'badge-free'} btn-toggle-tier" data-id="${escapeHtml(item.id)}" title="Click to toggle Free / Premium" style="cursor:pointer;">
                          ${isPrem ? `Premium (${escapeHtml(item.requiredPlan)})` : 'Free'}
                        </button>
                      </td>
                      <td>
                        <div style="display: flex; gap: 0.5rem;">
                          <button type="button" class="btn btn-secondary btn-edit-movie" data-id="${escapeHtml(item.id)}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem;">Edit</button>
                          <button type="button" class="btn btn-danger-outline btn-delete-movie" data-id="${escapeHtml(item.id)}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem;">Delete</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      const searchInput = document.getElementById('admin-movie-search');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          movieSearchTerm = e.target.value;
          this.renderMoviesSection(container);
        });
      }

      document.getElementById('admin-movie-type-filter').addEventListener('change', (e) => {
        movieTypeFilter = e.target.value;
        this.renderMoviesSection(container);
      });

      document.getElementById('admin-movie-tier-filter').addEventListener('change', (e) => {
        movieTierFilter = e.target.value;
        this.renderMoviesSection(container);
      });

      document.getElementById('admin-add-movie-btn').addEventListener('click', () => {
        this.openMovieModal(null);
      });

      container.querySelectorAll('.btn-edit-movie').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = Storage.getCatalogItemById(btn.getAttribute('data-id'));
          if (item) this.openMovieModal(item);
        });
      });

      container.querySelectorAll('.btn-toggle-tier').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!window.StreamFlix.Auth.requireAdmin().authorized) return;
          const item = Storage.getCatalogItemById(btn.getAttribute('data-id'));
          if (!item) return;
          const nextPremium = !(item.isPremium && item.requiredPlan !== 'free');
          Storage.saveCatalogItem({
            ...item,
            isPremium: nextPremium,
            requiredPlan: nextPremium ? 'premium' : 'free'
          });
          Storage.addAdminLog('TOGGLE_CONTENT_TIER', `${item.title} set to ${nextPremium ? 'Premium' : 'Free'}`);
          window.StreamFlix.Components.showToast(`"${item.title}" updated to ${nextPremium ? 'Premium' : 'Free'}.`, 'success');
          this.renderMoviesSection(container);
        });
      });

      container.querySelectorAll('.btn-delete-movie').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!window.StreamFlix.Auth.requireAdmin().authorized) return;
          const id = btn.getAttribute('data-id');
          const item = Storage.getCatalogItemById(id);
          if (!item) return;
          if (!window.confirm(`Delete "${item.title}" from the StreamFlix catalog?`)) return;
          Storage.deleteCatalogItem(id);
          Storage.addAdminLog('DELETE_CATALOG_ITEM', `Deleted ${item.title} (${id})`);
          window.StreamFlix.Components.showToast(`Deleted "${item.title}".`, 'info');
          this.renderMoviesSection(container);
        });
      });
    },

    bindMovieModal: function () {
      const modal = document.getElementById('admin-movie-modal');
      const closeBtn = document.getElementById('admin-movie-modal-close');
      const cancelBtn = document.getElementById('admin-movie-cancel');
      const form = document.getElementById('admin-movie-form');

      const closeModal = () => {
        if (modal) modal.classList.remove('active');
      };

      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) closeModal();
        });
      }

      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          if (!window.StreamFlix.Auth.requireAdmin().authorized) return;

          const Storage = window.StreamFlix.Storage;
          const id = document.getElementById('movie-form-id').value;
          const existing = id ? Storage.getCatalogItemById(id) : null;
          const type = document.getElementById('movie-form-type').value;
          const tierVal = document.getElementById('movie-form-tier').value;
          const durationInput = document.getElementById('movie-form-duration').value.trim();
          const castRaw = document.getElementById('movie-form-cast').value;
          const directorVal = document.getElementById('movie-form-director').value.trim();

          const payload = {
            ...(existing || {}),
            id: id || `${type === 'series' ? 'ser' : 'mov'}_${Date.now()}`,
            title: document.getElementById('movie-form-title').value.trim(),
            type: type,
            genre: document.getElementById('movie-form-genre').value.trim(),
            language: document.getElementById('movie-form-language').value.trim() || 'English',
            year: Number(document.getElementById('movie-form-year').value) || 2025,
            rating: Number(document.getElementById('movie-form-rating').value) || 8.0,
            poster: document.getElementById('movie-form-poster').value.trim(),
            backdrop:
              document.getElementById('movie-form-backdrop').value.trim() ||
              document.getElementById('movie-form-poster').value.trim(),
            videoUrl:
              document.getElementById('movie-form-video').value.trim() ||
              'https://www.youtube.com/embed/5PSNL1qE6VY',
            description: document.getElementById('movie-form-description').value.trim(),
            cast: castRaw
              ? castRaw.split(',').map(s => s.trim()).filter(Boolean)
              : ['Featured Cast'],
            isPremium: tierVal !== 'free',
            requiredPlan: tierVal,
            isPopular: existing ? existing.isPopular : true,
            isTrending: existing ? existing.isTrending : true,
            isRecommended: existing ? existing.isRecommended : true
          };

          if (type === 'movie') {
            payload.duration = durationInput || '2h 00m';
            payload.director = directorVal || 'StreamFlix Studios';
          } else {
            payload.seasons = parseInt(durationInput, 10) || (existing && existing.seasons) || 1;
            payload.creator = directorVal || 'StreamFlix Originals';
          }

          Storage.saveCatalogItem(payload);
          Storage.addAdminLog(id ? 'EDIT_CATALOG_ITEM' : 'ADD_CATALOG_ITEM', `${payload.title} (${payload.id})`);
          window.StreamFlix.Components.showToast(
            id ? `Updated "${payload.title}".` : `Added "${payload.title}" to catalog.`,
            'success'
          );
          closeModal();
          this.renderCurrentSection();
        });
      }
    },

    openMovieModal: function (item) {
      const modal = document.getElementById('admin-movie-modal');
      const titleEl = document.getElementById('admin-movie-modal-title');
      if (!modal) return;

      titleEl.textContent = item ? `Edit: ${item.title}` : 'Add New Movie / Web Series';
      document.getElementById('movie-form-id').value = item ? item.id : '';
      document.getElementById('movie-form-title').value = item ? item.title : '';
      document.getElementById('movie-form-type').value = item ? item.type : 'movie';
      document.getElementById('movie-form-genre').value = item ? item.genre : '';
      document.getElementById('movie-form-language').value = item ? item.language || 'English' : 'English';
      document.getElementById('movie-form-year').value = item ? item.year : 2025;
      document.getElementById('movie-form-rating').value = item ? item.rating : 8.5;
      document.getElementById('movie-form-duration').value = item
        ? item.type === 'movie'
          ? item.duration || '2h 00m'
          : `${item.seasons || 1} Seasons`
        : '2h 05m';
      document.getElementById('movie-form-tier').value = item
        ? item.isPremium
          ? item.requiredPlan || 'premium'
          : 'free'
        : 'free';
      document.getElementById('movie-form-poster').value = item
        ? item.poster
        : 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80';
      document.getElementById('movie-form-backdrop').value = item ? item.backdrop || '' : '';
      document.getElementById('movie-form-video').value = item
        ? item.videoUrl || 'https://www.youtube.com/embed/5PSNL1qE6VY'
        : 'https://www.youtube.com/embed/5PSNL1qE6VY';
      document.getElementById('movie-form-director').value = item ? item.director || item.creator || '' : '';
      document.getElementById('movie-form-cast').value = item && item.cast ? item.cast.join(', ') : '';
      document.getElementById('movie-form-description').value = item ? item.description : '';

      modal.classList.add('active');
    },

    /**
     * C. User Management
     */
    renderUsersSection: function (container) {
      const Storage = window.StreamFlix.Storage;
      const Subscription = window.StreamFlix.Subscription;
      const currentAdmin = window.StreamFlix.Auth.getCurrentUser();

      let users = Storage.getSanitizedUsers();
      if (userSearchTerm.trim()) {
        const q = userSearchTerm.trim().toLowerCase();
        users = users.filter(
          u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
        );
      }

      container.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-header">
            <input type="text" id="admin-user-search" class="form-input" placeholder="Search users by name or email..." value="${escapeHtml(userSearchTerm)}" style="width: 280px; padding: 0.55rem 0.9rem;" />
            <span style="font-size: var(--font-size-xs); color: var(--text-muted);">Showing ${users.length} registered accounts</span>
          </div>

          <div class="table-responsive">
            <table class="sf-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Subscription</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${users.length === 0 ? '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No matching users found.</td></tr>' : users.map(u => {
                  const sub = Subscription.getUserSubscription(u.id);
                  const subBadgeClass = !sub
                    ? 'badge-year'
                    : sub.status === 'Active'
                      ? 'badge-status-active'
                      : sub.status === 'Expired'
                        ? 'badge-status-expired'
                        : 'badge-status-cancelled';
                  const isSelf = currentAdmin && currentAdmin.id === u.id;

                  return `
                    <tr>
                      <td>
                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                          <img src="${escapeHtml(u.avatar)}" alt="${escapeHtml(u.name)}" style="width: 38px; height: 38px; border-radius: 50%; object-fit: cover;" />
                          <div>
                            <strong style="display: block;">${escapeHtml(u.name)} ${isSelf ? '<span style="color: var(--accent-purple); font-size:0.75rem;">(You)</span>' : ''}</strong>
                            <span style="font-size: 0.78rem; color: var(--text-muted);">${escapeHtml(u.email)}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span class="badge ${u.role === 'admin' ? 'badge-type' : 'badge-genre'}">${escapeHtml(u.role)}</span>
                      </td>
                      <td>
                        ${sub ? `<span class="badge ${subBadgeClass}">${escapeHtml(sub.planName)} • ${escapeHtml(sub.status)}</span>` : '<span class="badge badge-year">No Plan</span>'}
                      </td>
                      <td>
                        <span class="badge ${u.status === 'active' ? 'badge-status-active' : 'badge-status-expired'}">
                          ${u.status === 'active' ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td>
                        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                          <button type="button" class="btn btn-secondary btn-toggle-user-role" data-id="${escapeHtml(u.id)}" ${isSelf ? 'disabled title="Cannot demote active self"' : ''} style="padding: 0.35rem 0.7rem; font-size: 0.75rem;">
                            ${u.role === 'admin' ? 'Make User' : 'Make Admin'}
                          </button>
                          <button type="button" class="btn ${u.status === 'active' ? 'btn-danger-outline' : 'btn-outline'} btn-toggle-user-status" data-id="${escapeHtml(u.id)}" ${isSelf ? 'disabled title="Cannot deactivate active self"' : ''} style="padding: 0.35rem 0.7rem; font-size: 0.75rem;">
                            ${u.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('admin-user-search').addEventListener('input', (e) => {
        userSearchTerm = e.target.value;
        this.renderUsersSection(container);
      });

      container.querySelectorAll('.btn-toggle-user-role').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!window.StreamFlix.Auth.requireAdmin().authorized) return;
          const uid = btn.getAttribute('data-id');
          if (currentAdmin && uid === currentAdmin.id) return;
          const target = Storage.findUserById(uid);
          if (!target) return;

          const newRole = target.role === 'admin' ? 'user' : 'admin';
          Storage.saveUser({ ...target, role: newRole });
          Storage.addAdminLog('UPDATE_USER_ROLE', `${target.email} -> ${newRole}`);
          window.StreamFlix.Components.showToast(`Updated ${target.name}'s role to ${newRole}.`, 'success');
          this.renderUsersSection(container);
        });
      });

      container.querySelectorAll('.btn-toggle-user-status').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!window.StreamFlix.Auth.requireAdmin().authorized) return;
          const uid = btn.getAttribute('data-id');
          if (currentAdmin && uid === currentAdmin.id) return;
          const target = Storage.findUserById(uid);
          if (!target) return;

          const newStatus = target.status === 'active' ? 'inactive' : 'active';
          Storage.saveUser({ ...target, status: newStatus });
          Storage.addAdminLog('UPDATE_USER_STATUS', `${target.email} -> ${newStatus}`);
          window.StreamFlix.Components.showToast(
            `${target.name}'s account is now ${newStatus === 'active' ? 'Active' : 'Deactivated'}.`,
            'info'
          );
          this.renderUsersSection(container);
        });
      });
    },

    /**
     * D. Subscription Management
     */
    renderSubscriptionsSection: function (container) {
      const Storage = window.StreamFlix.Storage;
      const Subscription = window.StreamFlix.Subscription;

      let subs = Storage.getAllSubscriptions();
      if (subStatusFilter !== 'all') {
        subs = subs.filter(s => s.status.toLowerCase() === subStatusFilter);
      }

      container.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-header">
            <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
              <select id="admin-sub-status-filter" class="select-control">
                <option value="all" ${subStatusFilter === 'all' ? 'selected' : ''}>All Subscriptions</option>
                <option value="active" ${subStatusFilter === 'active' ? 'selected' : ''}>Active Only</option>
                <option value="expired" ${subStatusFilter === 'expired' ? 'selected' : ''}>Expired Only</option>
                <option value="cancelled" ${subStatusFilter === 'cancelled' ? 'selected' : ''}>Cancelled Only</option>
              </select>
              <span class="badge badge-demo">Demo Subscriptions</span>
            </div>
            <span style="font-size: var(--font-size-xs); color: var(--text-muted);">${subs.length} subscription records</span>
          </div>

          <div class="table-responsive">
            <table class="sf-table">
              <thead>
                <tr>
                  <th>Subscriber</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Expiry Date</th>
                  <th>Demo Controls</th>
                </tr>
              </thead>
              <tbody>
                ${subs.length === 0 ? '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No subscriptions match this filter.</td></tr>' : subs.map(s => {
                  const user = Storage.findUserById(s.userId);
                  const statusClass = s.status === 'Active' ? 'badge-status-active' : s.status === 'Expired' ? 'badge-status-expired' : 'badge-status-cancelled';
                  const daysLeft = s.status === 'Active' ? Subscription.getDaysRemaining(s.expiryDate) : 0;

                  return `
                    <tr>
                      <td>
                        <strong style="display: block;">${escapeHtml(user ? user.name : s.userId)}</strong>
                        <span style="font-size: 0.78rem; color: var(--text-muted);">${escapeHtml(user ? user.email : 'Unknown')}</span>
                      </td>
                      <td>
                        <strong>${escapeHtml(s.planName)}</strong>
                        <span style="display: block; font-size: 0.75rem; color: var(--text-muted);">₹${s.price}/mo • ${escapeHtml(s.quality)}</span>
                      </td>
                      <td><span class="badge ${statusClass}">${escapeHtml(s.status)}</span></td>
                      <td>
                        <span>${Subscription.formatDate(s.expiryDate)}</span>
                        <span style="display: block; font-size: 0.75rem; color: var(--text-muted);">
                          ${s.status === 'Active' ? `${daysLeft} days remaining` : s.status}
                        </span>
                      </td>
                      <td>
                        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                          ${s.status === 'Active' ? `
                            <button type="button" class="btn btn-danger-outline btn-demo-expire-sub" data-uid="${escapeHtml(s.userId)}" style="padding: 0.35rem 0.7rem; font-size: 0.75rem;">Simulate Expiry</button>
                          ` : `
                            <button type="button" class="btn btn-outline btn-demo-reactivate-sub" data-uid="${escapeHtml(s.userId)}" style="padding: 0.35rem 0.7rem; font-size: 0.75rem;">Reactivate 30d</button>
                          `}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('admin-sub-status-filter').addEventListener('change', (e) => {
        subStatusFilter = e.target.value;
        this.renderSubscriptionsSection(container);
      });

      container.querySelectorAll('.btn-demo-expire-sub').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!window.StreamFlix.Auth.requireAdmin().authorized) return;
          const uid = btn.getAttribute('data-uid');
          Subscription.expireSubscription(uid);
          Storage.addAdminLog('SIMULATE_EXPIRY', `Marked subscription expired for ${uid}`);
          window.StreamFlix.Components.showToast('Subscription marked Expired for demo testing.', 'info');
          this.renderSubscriptionsSection(container);
        });
      });

      container.querySelectorAll('.btn-demo-reactivate-sub').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!window.StreamFlix.Auth.requireAdmin().authorized) return;
          const uid = btn.getAttribute('data-uid');
          Subscription.reactivateSubscription(uid);
          Storage.addAdminLog('REACTIVATE_SUBSCRIPTION', `Reactivated subscription for ${uid}`);
          window.StreamFlix.Components.showToast('Subscription reactivated for 30 days.', 'success');
          this.renderSubscriptionsSection(container);
        });
      });
    },

    /**
     * E. Payment Management
     */
    renderPaymentsSection: function (container) {
      const Storage = window.StreamFlix.Storage;
      const Subscription = window.StreamFlix.Subscription;

      let txns = Storage.getTransactions();
      if (paymentStatusFilter !== 'all') {
        txns = txns.filter(t => t.status === paymentStatusFilter);
      }
      if (paymentSearchTerm.trim()) {
        const q = paymentSearchTerm.trim().toLowerCase();
        txns = txns.filter(
          t =>
            (t.transactionRef || '').toLowerCase().includes(q) ||
            (t.userName || '').toLowerCase().includes(q) ||
            (t.userEmail || '').toLowerCase().includes(q)
        );
      }

      container.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-header">
            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;">
              <input type="text" id="admin-payment-search" class="form-input" placeholder="Search Transaction ID or User..." value="${escapeHtml(paymentSearchTerm)}" style="width: 240px; padding: 0.55rem 0.9rem;" />
              <select id="admin-payment-status-filter" class="select-control">
                <option value="all" ${paymentStatusFilter === 'all' ? 'selected' : ''}>All Statuses</option>
                <option value="Successful" ${paymentStatusFilter === 'Successful' ? 'selected' : ''}>Successful</option>
                <option value="Pending" ${paymentStatusFilter === 'Pending' ? 'selected' : ''}>Pending</option>
                <option value="Failed" ${paymentStatusFilter === 'Failed' ? 'selected' : ''}>Failed</option>
              </select>
            </div>
            <span class="badge badge-demo">Simulated Demo Ledger</span>
          </div>

          <div class="table-responsive">
            <table class="sf-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Customer</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                ${txns.length === 0 ? '<tr><td colspan="7" style="text-align:center; color:var(--text-muted);">No matching demo transactions found.</td></tr>' : txns.map(t => {
                  const statusClass = t.status === 'Successful' ? 'badge-status-active' : t.status === 'Pending' ? 'badge-status-pending' : 'badge-status-failed';
                  return `
                    <tr>
                      <td><code style="color: var(--accent-purple);">${escapeHtml(t.transactionRef)}</code></td>
                      <td>
                        <strong style="display:block;">${escapeHtml(t.userName)}</strong>
                        <span style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(t.userEmail)}</span>
                      </td>
                      <td>${escapeHtml(t.planName)}</td>
                      <td><strong>₹${t.amount}</strong></td>
                      <td>${escapeHtml(t.method)}</td>
                      <td><span class="badge ${statusClass}">${escapeHtml(t.status)}</span></td>
                      <td>${Subscription.formatDate(t.createdAt)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('admin-payment-search').addEventListener('input', (e) => {
        paymentSearchTerm = e.target.value;
        this.renderPaymentsSection(container);
      });

      document.getElementById('admin-payment-status-filter').addEventListener('change', (e) => {
        paymentStatusFilter = e.target.value;
        this.renderPaymentsSection(container);
      });
    },

    /**
     * F. Analytics (Clearly Labelled Demo Data & Charts)
     */
    renderAnalyticsSection: function (container) {
      const Storage = window.StreamFlix.Storage;
      const users = Storage.getSanitizedUsers();
      const subs = Storage.getAllSubscriptions();
      const activeSubs = subs.filter(s => s.status === 'Active');
      const catalog = Storage.getAllCatalogItems();
      const watchlistsMap = Storage.getAllWatchlistsMap();
      const txns = Storage.getTransactions();

      const successfulTxns = txns.filter(t => t.status === 'Successful');
      const demoRevTotal = successfulTxns.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

      // Plan distribution counts
      const planCounts = {
        basic: subs.filter(s => s.planId === 'basic').length,
        standard: subs.filter(s => s.planId === 'standard').length,
        premium: subs.filter(s => s.planId === 'premium').length
      };
      const totalPlanCount = Math.max(1, planCounts.basic + planCounts.standard + planCounts.premium);

      // Most popular movies/series (by watchlist saves + rating)
      const saveFrequency = {};
      Object.values(watchlistsMap).forEach(arr => {
        if (Array.isArray(arr)) {
          arr.forEach(id => {
            saveFrequency[id] = (saveFrequency[id] || 0) + 1;
          });
        }
      });

      const popularItems = [...catalog]
        .map(item => ({
          ...item,
          popularityScore: Math.round((Number(item.rating) || 8) * 10 + (saveFrequency[item.id] || 0) * 12 + (item.isTrending ? 8 : 0))
        }))
        .sort((a, b) => b.popularityScore - a.popularityScore)
        .slice(0, 5);
      const maxPop = Math.max(1, ...popularItems.map(i => i.popularityScore));

      // Simulated Monthly Demo Revenue Chart (baseline demo series + current month live demo total)
      const monthlyDemoData = [
        { month: 'Jul', amount: 1490 },
        { month: 'Aug', amount: 1890 },
        { month: 'Sep', amount: 2290 },
        { month: 'Oct', amount: 2780 },
        { month: 'Nov', amount: 3180 },
        { month: 'Dec', amount: Math.max(990, demoRevTotal) }
      ];
      const maxMonthRev = Math.max(1, ...monthlyDemoData.map(m => m.amount));

      container.innerHTML = `
        <div class="demo-notice-banner" style="margin-bottom: 1.5rem;">
          <div>
            <strong>Demo Analytics Notice:</strong> Revenue figures and historical monthly bars below represent <strong>simulated demo data</strong> combined with local browser transactions—not real financial billing.
          </div>
        </div>

        <div class="admin-kpi-grid">
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Total Users</span>
            <div class="admin-kpi-value" style="color: var(--accent-purple);">${users.length}</div>
            <span class="admin-kpi-sub">Registered in LocalStorage</span>
          </div>
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Active Subscriptions</span>
            <div class="admin-kpi-value" style="color: var(--color-success);">${activeSubs.length}</div>
            <span class="admin-kpi-sub">${Math.round((activeSubs.length / Math.max(1, users.length)) * 100)}% active ratio</span>
          </div>
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Catalog Titles</span>
            <div class="admin-kpi-value">${catalog.length}</div>
            <span class="admin-kpi-sub">${catalog.filter(c => c.isPremium).length} Premium • ${catalog.filter(c => !c.isPremium).length} Free</span>
          </div>
          <div class="admin-kpi-card">
            <span class="admin-kpi-label">Recorded Demo Revenue</span>
            <div class="admin-kpi-value text-gradient">₹${demoRevTotal.toLocaleString('en-IN')}</div>
            <span class="admin-kpi-sub">Simulated Transactions Only</span>
          </div>
        </div>

        <div class="admin-analytics-grid">
          <div class="admin-panel">
            <div class="admin-panel-header">
              <h2 style="font-size: var(--font-size-lg); font-weight: 700;">Most Popular Titles</h2>
              <span class="badge badge-genre">Top 5</span>
            </div>
            <div class="chart-bar-list">
              ${popularItems.map(item => `
                <div>
                  <div class="chart-bar-item-head">
                    <span><strong>${escapeHtml(item.title)}</strong> <small style="color: var(--text-muted);">(${escapeHtml(item.genre)})</small></span>
                    <span style="color: var(--color-warning); font-weight: 700;">★ ${item.rating}</span>
                  </div>
                  <div class="chart-bar-track">
                    <div class="chart-bar-fill" style="width: ${Math.round((item.popularityScore / maxPop) * 100)}%;"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="admin-panel">
            <div class="admin-panel-header">
              <h2 style="font-size: var(--font-size-lg); font-weight: 700;">Subscription Plan Distribution</h2>
              <span class="badge badge-demo">All Records</span>
            </div>
            <div class="chart-bar-list">
              ${[
                { label: 'Basic Plan (₹99/mo)', count: planCounts.basic, color: '#3b82f6' },
                { label: 'Standard Plan (₹199/mo)', count: planCounts.standard, color: '#8b5cf6' },
                { label: 'Premium Plan (₹299/mo)', count: planCounts.premium, color: '#ff2a5f' }
              ].map(p => {
                const pct = Math.round((p.count / totalPlanCount) * 100);
                return `
                  <div>
                    <div class="chart-bar-item-head">
                      <span><strong>${p.label}</strong></span>
                      <span>${p.count} (${pct}%)</span>
                    </div>
                    <div class="chart-bar-track">
                      <div class="chart-bar-fill" style="width: ${pct}%; background: ${p.color};"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-header">
            <h2 style="font-size: var(--font-size-lg); font-weight: 700;">Monthly Demo Revenue Trend</h2>
            <span class="badge badge-demo">Simulated Demo Data</span>
          </div>
          <div class="monthly-chart">
            ${monthlyDemoData.map(m => {
              const heightPct = Math.max(10, Math.round((m.amount / maxMonthRev) * 100));
              return `
                <div class="monthly-bar-col">
                  <span class="monthly-bar-val">₹${m.amount}</span>
                  <div class="monthly-bar-pill" style="height: ${heightPct}%;"></div>
                  <span class="monthly-bar-label">${m.month}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }
  };

  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Admin = AdminController;
})();
