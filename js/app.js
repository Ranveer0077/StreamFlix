/**
 * StreamFlix - Application Master Entrypoint (app.js)
 * System Design Architecture: Application Orchestration, Routing & Component Injection
 */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Core Storage Engine
    if (window.StreamFlix && window.StreamFlix.Storage) {
      window.StreamFlix.Storage.init();
    }

    // 2. Initialize Video Player System
    if (window.StreamFlix && window.StreamFlix.Player) {
      window.StreamFlix.Player.init();
    }

    // 3. Inject Navbar & Footer Components (skip standard chrome on dedicated admin page)
    const pageKey = document.body.getAttribute('data-page') || 'home';
    const headerPlaceholder = document.getElementById('app-header');
    const footerPlaceholder = document.getElementById('app-footer');

    if (headerPlaceholder && window.StreamFlix.Components) {
      headerPlaceholder.innerHTML = window.StreamFlix.Components.renderNavbar(pageKey);
    }

    if (footerPlaceholder && window.StreamFlix.Components) {
      footerPlaceholder.innerHTML = window.StreamFlix.Components.renderFooter();
    }

    // 4. Bind Global Event Listeners
    bindGlobalEvents();

    // 5. Route to Page Specific Controllers
    switch (pageKey) {
      case 'home':
        initHomePage();
        break;
      case 'movies':
        if (window.StreamFlix.Catalog) window.StreamFlix.Catalog.initCatalogPage('movie');
        break;
      case 'series':
        if (window.StreamFlix.Catalog) window.StreamFlix.Catalog.initCatalogPage('series');
        break;
      case 'details':
        if (window.StreamFlix.Catalog) window.StreamFlix.Catalog.initDetailsPage();
        break;
      case 'watchlist':
        if (window.StreamFlix.Catalog) window.StreamFlix.Catalog.initWatchlistPage();
        break;
      case 'login':
        initLoginPage();
        break;
      case 'signup':
        initSignupPage();
        break;
      case 'profile':
        initProfilePage();
        break;
      case 'subscriptions':
        initSubscriptionsPage();
        break;
      case 'checkout':
        initCheckoutPage();
        break;
    }
  });

  function getSafeRedirectUrl(fallback) {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get('redirect');
    if (redirect && /^[a-zA-Z0-9_.-]+\.html(\?[a-zA-Z0-9_=&%-]*)?$/.test(redirect)) {
      return redirect;
    }
    return fallback;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Bind Global Watchlist, Navbar Scroll, Mobile Drawer
   */
  function bindGlobalEvents() {
    window.addEventListener('scroll', () => {
      const navbar = document.getElementById('main-navbar');
      if (navbar) {
        if (window.scrollY > 40) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
      }
    });

    document.addEventListener('click', (e) => {
      const toggle = e.target.closest('#mobile-nav-toggle');
      if (toggle) {
        const menu = document.getElementById('nav-menu');
        if (menu) menu.classList.toggle('mobile-active');
      }
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-watchlist-toggle');
      if (btn) {
        e.preventDefault();
        const itemId = btn.getAttribute('data-id');
        if (itemId && window.StreamFlix.Watchlist) {
          const res = window.StreamFlix.Watchlist.toggleWatchlist(itemId);

          const svg = btn.querySelector('svg');
          const textSpan = btn.querySelector('span');

          if (res.added) {
            if (svg) svg.setAttribute('fill', 'currentColor');
            if (textSpan) textSpan.textContent = 'In Watchlist';
          } else {
            if (svg) svg.setAttribute('fill', 'none');
            if (textSpan) textSpan.textContent = 'Add to My List';
          }

          if (window.StreamFlix.Components) {
            window.StreamFlix.Components.showToast(res.message, 'success');
          }

          const pageKey = document.body.getAttribute('data-page');
          if (pageKey === 'watchlist' && window.StreamFlix.Catalog) {
            window.StreamFlix.Catalog.initWatchlistPage();
          }
        }
      }
    });
  }

  /**
   * Home Page Initialization
   */
  function initHomePage() {
    const Storage = window.StreamFlix.Storage;
    const Components = window.StreamFlix.Components;

    const heroPlaceholder = document.getElementById('hero-spotlight-container');
    const trendingContainer = document.getElementById('trending-carousel-container');
    const popularMoviesContainer = document.getElementById('popular-movies-container');
    const popularSeriesContainer = document.getElementById('popular-series-container');
    const recommendedContainer = document.getElementById('recommended-container');

    const all = Storage.getAllCatalogItems();
    const movies = all.filter(i => i.type === 'movie');
    const series = all.filter(i => i.type === 'series');

    const featured = all.find(item => item.id === 'mov_101') || all[0];
    if (heroPlaceholder && featured) {
      heroPlaceholder.innerHTML = Components.renderHeroBanner(featured);
    }

    if (trendingContainer) {
      const trending = all.filter(i => i.isTrending);
      const cards = trending.map(i => Components.renderMovieCard(i)).join('');
      trendingContainer.innerHTML = `
        ${Components.renderSectionHeader('Trending Now', 'movies.html')}
        <div class="scroll-row-wrapper">
          <div class="scroll-row">${cards}</div>
        </div>
      `;
    }

    if (popularMoviesContainer) {
      const popularMov = movies.filter(i => i.isPopular).slice(0, 4);
      const cards = popularMov.map(i => Components.renderMovieCard(i)).join('');
      popularMoviesContainer.innerHTML = `
        ${Components.renderSectionHeader('Popular Movies', 'movies.html')}
        <div class="content-grid">${cards}</div>
      `;
    }

    if (popularSeriesContainer) {
      const popularSer = series.filter(i => i.isPopular).slice(0, 4);
      const cards = popularSer.map(i => Components.renderMovieCard(i)).join('');
      popularSeriesContainer.innerHTML = `
        ${Components.renderSectionHeader('Popular Web Series', 'series.html')}
        <div class="content-grid">${cards}</div>
      `;
    }

    if (recommendedContainer) {
      const recommended = all.filter(i => i.isRecommended).slice(0, 4);
      const cards = recommended.map(i => Components.renderMovieCard(i)).join('');
      recommendedContainer.innerHTML = `
        ${Components.renderSectionHeader('Recommended For You', 'movies.html')}
        <div class="content-grid">${cards}</div>
      `;
    }
  }

  /**
   * Login Page Initialization
   */
  function initLoginPage() {
    const Auth = window.StreamFlix.Auth;
    const form = document.getElementById('login-form');
    if (!form) return;

    if (Auth.isAuthenticated()) {
      window.location.href = getSafeRedirectUrl('profile.html');
      return;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      const result = Auth.login(email, password);

      if (result.success) {
        if (window.StreamFlix.Components) {
          window.StreamFlix.Components.showToast('Welcome back, ' + result.user.name + '!', 'success');
        }
        const defaultTarget = result.user.role === 'admin' ? 'admin.html' : 'index.html';
        const target = getSafeRedirectUrl(defaultTarget);
        setTimeout(() => {
          window.location.href = target;
        }, 650);
      } else {
        const errorAlert = document.getElementById('login-error-alert');
        if (errorAlert) {
          errorAlert.textContent = result.message;
          errorAlert.style.display = 'block';
        }
      }
    });
  }

  /**
   * Signup Page Initialization
   */
  function initSignupPage() {
    const Auth = window.StreamFlix.Auth;
    const form = document.getElementById('signup-form');
    if (!form) return;

    if (Auth.isAuthenticated()) {
      window.location.href = getSafeRedirectUrl('profile.html');
      return;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('signup-name').value;
      const email = document.getElementById('signup-email').value;
      const password = document.getElementById('signup-password').value;
      const confirmPassword = document.getElementById('signup-confirm-password').value;

      const result = Auth.signup(name, email, password, confirmPassword);

      if (result.success) {
        if (window.StreamFlix.Components) {
          window.StreamFlix.Components.showToast('Account created successfully!', 'success');
        }
        const target = getSafeRedirectUrl('profile.html');
        setTimeout(() => {
          window.location.href = target;
        }, 650);
      } else {
        const errorAlert = document.getElementById('signup-error-alert');
        if (errorAlert) {
          errorAlert.textContent = result.message;
          errorAlert.style.display = 'block';
        }
      }
    });
  }

  /**
   * Profile Page Initialization (User Info, Subscription, Payment History, Watchlist, Logout)
   */
  function initProfilePage() {
    const Auth = window.StreamFlix.Auth;
    const Watchlist = window.StreamFlix.Watchlist;
    const Components = window.StreamFlix.Components;
    const Subscription = window.StreamFlix.Subscription;
    const Payment = window.StreamFlix.Payment;

    const user = Auth.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html?redirect=profile.html';
      return;
    }

    const nameEl = document.getElementById('profile-user-name');
    const emailEl = document.getElementById('profile-user-email');
    const avatarEl = document.getElementById('profile-user-avatar');
    const countEl = document.getElementById('profile-watchlist-count');
    const previewContainer = document.getElementById('profile-watchlist-preview');
    const logoutBtn = document.getElementById('profile-logout-btn');
    const adminLink = document.getElementById('profile-admin-link');

    if (nameEl) nameEl.textContent = user.name;
    if (emailEl) emailEl.textContent = user.email;
    if (avatarEl) avatarEl.src = user.avatar;
    if (adminLink && user.role === 'admin') {
      adminLink.style.display = 'inline-flex';
    }

    const renderSubscriptionSection = () => {
      const sub = Subscription.getUserSubscription(user.id);
      const planBadgeEl = document.getElementById('profile-plan-badge');
      const roleBadgeEl = document.getElementById('profile-role-badge');
      const qualityStatEl = document.getElementById('profile-quality-stat');
      const devicesStatEl = document.getElementById('profile-devices-stat');
      const subCardEl = document.getElementById('profile-subscription-card');

      if (roleBadgeEl) {
        roleBadgeEl.textContent = user.role === 'admin' ? 'Administrator' : 'Member';
      }

      if (planBadgeEl) {
        planBadgeEl.textContent = sub ? `${sub.planName} (${sub.status})` : 'No Active Plan';
      }

      if (qualityStatEl) {
        qualityStatEl.textContent = sub && sub.status === 'Active' ? sub.quality : 'Free Tier';
      }

      if (devicesStatEl) {
        devicesStatEl.textContent =
          sub && sub.status === 'Active'
            ? `${sub.maxDevices} ${sub.maxDevices === 1 ? 'Device' : 'Devices'}`
            : '0 Devices';
      }

      if (!subCardEl) return;

      if (!sub) {
        subCardEl.innerHTML = `
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap;">
            <div>
              <span class="badge badge-status-cancelled" style="margin-bottom: 0.65rem;">Inactive</span>
              <h3 style="font-size: var(--font-size-xl); font-weight: 800; margin-bottom: 0.35rem;">No Subscription Selected</h3>
              <p style="color: var(--text-secondary); font-size: var(--font-size-sm);">
                Subscribe to Basic (₹99/mo), Standard (₹199/mo), or Premium (₹299/mo) to unlock exclusive movies and series.
              </p>
            </div>
            <a href="subscriptions.html" class="btn btn-primary">Choose a Plan</a>
          </div>
        `;
        return;
      }

      const statusClass =
        sub.status === 'Active'
          ? 'badge-status-active'
          : sub.status === 'Expired'
            ? 'badge-status-expired'
            : 'badge-status-cancelled';
      const daysLeft = sub.status === 'Active' ? Subscription.getDaysRemaining(sub.expiryDate) : 0;

      subCardEl.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
          <div>
            <div style="display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap; margin-bottom: 0.35rem;">
              <h3 style="font-size: var(--font-size-xl); font-weight: 800;">${escapeHtml(sub.planName)}</h3>
              <span class="badge ${statusClass}">${escapeHtml(sub.status)}</span>
              <span class="badge badge-demo">Demo Subscription</span>
            </div>
            <p style="font-size: var(--font-size-sm); color: var(--text-secondary);">
              ${sub.status === 'Active'
                ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} remaining in current billing cycle.`
                : sub.status === 'Expired'
                  ? 'Your membership expired. Renew or upgrade to restore premium access.'
                  : 'Your membership was cancelled. Re-subscribe anytime.'}
            </p>
          </div>
          <div style="font-size: var(--font-size-2xl); font-weight: 800;">
            ₹${sub.price}<span style="font-size: var(--font-size-xs); color: var(--text-muted); font-weight: 500;">/month</span>
          </div>
        </div>

        <div class="subscription-card-grid">
          <div class="subscription-meta-item">
            <span class="subscription-meta-label">Status</span>
            <span class="subscription-meta-value">${escapeHtml(sub.status)}</span>
          </div>
          <div class="subscription-meta-item">
            <span class="subscription-meta-label">Video Quality</span>
            <span class="subscription-meta-value">${escapeHtml(sub.quality)}</span>
          </div>
          <div class="subscription-meta-item">
            <span class="subscription-meta-label">Device Limit</span>
            <span class="subscription-meta-value">${sub.maxDevices} ${sub.maxDevices === 1 ? 'Device' : 'Devices'}</span>
          </div>
          <div class="subscription-meta-item">
            <span class="subscription-meta-label">Expiry Date</span>
            <span class="subscription-meta-value">${Subscription.formatDate(sub.expiryDate)}</span>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
          <a href="subscriptions.html" class="btn btn-primary">
            ${sub.status === 'Active' ? 'Upgrade / Switch Plan' : 'Choose New Plan'}
          </a>
          ${sub.status !== 'Active' ? `
            <a href="checkout.html?plan=${encodeURIComponent(sub.planId)}" class="btn btn-secondary">
              Renew ${escapeHtml(sub.planName)}
            </a>
          ` : `
            <button type="button" id="profile-cancel-sub-btn" class="btn btn-danger-outline">
              Cancel Subscription
            </button>
          `}
        </div>
      `;

      const cancelBtn = document.getElementById('profile-cancel-sub-btn');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          if (!window.confirm('Cancel your current StreamFlix demo subscription?')) return;
          const res = Subscription.cancelSubscription(user.id);
          if (res.success) {
            Components.showToast(res.message, 'info');
            renderSubscriptionSection();
          } else {
            Components.showToast(res.message, 'error');
          }
        });
      }
    };

    const renderPaymentHistorySection = () => {
      const container = document.getElementById('profile-payment-history');
      if (!container) return;

      const txns = Payment.getUserPaymentHistory(user.id);
      if (txns.length === 0) {
        container.innerHTML = Components.renderEmptyState(
          'No Demo Transactions Yet',
          'When you complete a simulated checkout for a plan, your transaction reference and status will appear here.',
          null,
          'View Plans',
          'subscriptions.html'
        );
        return;
      }

      const rows = txns
        .map(t => {
          const statusClass =
            t.status === 'Successful'
              ? 'badge-status-active'
              : t.status === 'Pending'
                ? 'badge-status-pending'
                : 'badge-status-failed';
          return `
            <tr>
              <td><code style="color: var(--accent-purple); font-size: 0.78rem;">${escapeHtml(t.transactionRef)}</code></td>
              <td><strong>${escapeHtml(t.planName)}</strong></td>
              <td>₹${Number(t.amount).toLocaleString('en-IN')}</td>
              <td>${escapeHtml(t.method)}</td>
              <td><span class="badge ${statusClass}">${escapeHtml(t.status)}</span></td>
              <td style="color: var(--text-secondary);">${Subscription.formatDate(t.createdAt)}</td>
            </tr>
          `;
        })
        .join('');

      container.innerHTML = `
        <div class="table-responsive">
          <table class="sf-table">
            <thead>
              <tr>
                <th>Transaction Ref</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    };

    renderSubscriptionSection();
    renderPaymentHistorySection();

    const watchlistItems = Watchlist.getWatchlistItems();
    if (countEl) countEl.textContent = watchlistItems.length;

    if (previewContainer) {
      if (watchlistItems.length === 0) {
        previewContainer.innerHTML = Components.renderEmptyState(
          'No Saved Titles',
          'Add movies or series to your watchlist to see them here.',
          null,
          'Browse Movies',
          'movies.html'
        );
      } else {
        const previewCards = watchlistItems.slice(0, 3).map(item => Components.renderMovieCard(item)).join('');
        previewContainer.innerHTML = `<div class="content-grid">${previewCards}</div>`;
      }
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        Auth.logout();
      });
    }
  }

  /**
   * Subscription Plans Page Initialization
   */
  function initSubscriptionsPage() {
    const Auth = window.StreamFlix.Auth;
    const Subscription = window.StreamFlix.Subscription;

    const container = document.getElementById('pricing-cards-container');
    const bannerEl = document.getElementById('current-plan-banner');
    if (!container || !Subscription) return;

    const user = Auth.getCurrentUser();
    const currentSub = user ? Subscription.getUserSubscription(user.id) : null;
    const plans = Subscription.getPlans();

    if (bannerEl && user) {
      if (currentSub) {
        const statusClass =
          currentSub.status === 'Active'
            ? 'badge-status-active'
            : currentSub.status === 'Expired'
              ? 'badge-status-expired'
              : 'badge-status-cancelled';
        bannerEl.innerHTML = `
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1rem 1.35rem; margin-bottom: 2rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
            <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
              <span style="color: var(--text-secondary); font-size: var(--font-size-sm);">Signed in as <strong>${escapeHtml(user.name)}</strong>:</span>
              <span class="badge badge-type">${escapeHtml(currentSub.planName)}</span>
              <span class="badge ${statusClass}">${escapeHtml(currentSub.status)}</span>
              <span style="color: var(--text-muted); font-size: var(--font-size-xs);">Expires: ${Subscription.formatDate(currentSub.expiryDate)}</span>
            </div>
            <a href="profile.html" class="section-view-all">Manage in Profile &rarr;</a>
          </div>
        `;
      }
    }

    container.innerHTML = plans
      .map(plan => {
        const isCurrentActive = currentSub && currentSub.planId === plan.id && currentSub.status === 'Active';
        const isUpgrade =
          currentSub &&
          currentSub.status === 'Active' &&
          (Subscription.TIER_LEVELS[plan.id] || 0) > (Subscription.TIER_LEVELS[currentSub.planId] || 0);

        let btnText = 'Subscribe Now';
        let btnClass = plan.highlighted ? 'btn-primary' : 'btn-outline';
        let btnDisabled = '';

        if (isCurrentActive) {
          btnText = 'Current Active Plan';
          btnClass = 'btn-secondary';
          btnDisabled = 'disabled style="opacity: 0.7; cursor: default;"';
        } else if (isUpgrade) {
          btnText = 'Upgrade Now';
          btnClass = 'btn-primary';
        } else if (currentSub && currentSub.planId === plan.id && currentSub.status !== 'Active') {
          btnText = 'Renew Plan';
          btnClass = 'btn-primary';
        }

        const featuresHtml = plan.features
          .map(
            f => `
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>${escapeHtml(f)}</span>
            </li>
          `
          )
          .join('');

        return `
          <article class="pricing-card ${plan.highlighted ? 'highlighted' : ''}">
            ${plan.highlighted ? `<span class="pricing-popular-tag">${escapeHtml(plan.badge || 'Recommended')}</span>` : ''}
            <h2 class="pricing-plan-name">${escapeHtml(plan.name)}</h2>
            <p class="pricing-plan-desc">${escapeHtml(plan.description)}</p>

            <div class="pricing-price-row">
              <span class="pricing-amount text-gradient">${plan.symbol}${plan.price}</span>
              <span class="pricing-period">/ ${plan.interval}</span>
            </div>

            <div class="pricing-specs">
              <div class="pricing-spec-pill">
                <span class="pricing-spec-label">Video Quality</span>
                <span class="pricing-spec-value">${escapeHtml(plan.qualityShort)}</span>
              </div>
              <div class="pricing-spec-pill">
                <span class="pricing-spec-label">Screens</span>
                <span class="pricing-spec-value">${escapeHtml(plan.devicesLabel)}</span>
              </div>
            </div>

            <ul class="pricing-features">${featuresHtml}</ul>

            <button
              type="button"
              class="btn ${btnClass} btn-subscribe-plan"
              data-plan="${escapeHtml(plan.id)}"
              ${btnDisabled}
              style="width: 100%;"
            >
              ${btnText}
            </button>
          </article>
        `;
      })
      .join('');

    container.querySelectorAll('.btn-subscribe-plan').forEach(btn => {
      if (btn.disabled) return;
      btn.addEventListener('click', () => {
        const planId = btn.getAttribute('data-plan');
        const checkoutUrl = `checkout.html?plan=${encodeURIComponent(planId)}`;
        if (!Auth.isAuthenticated()) {
          window.StreamFlix.Components.showToast('Please sign in to proceed to demo checkout.', 'info');
          setTimeout(() => {
            window.location.href = `login.html?redirect=${encodeURIComponent(checkoutUrl)}`;
          }, 450);
          return;
        }
        window.location.href = checkoutUrl;
      });
    });
  }

  /**
   * Demo Checkout Page Initialization
   */
  function initCheckoutPage() {
    const Auth = window.StreamFlix.Auth;
    const Subscription = window.StreamFlix.Subscription;
    const Payment = window.StreamFlix.Payment;
    const Components = window.StreamFlix.Components;

    const root = document.getElementById('checkout-root');
    if (!root) return;

    const user = Auth.getCurrentUser();
    const params = new URLSearchParams(window.location.search);
    const requestedPlanId = params.get('plan') || 'premium';
    const plan = Subscription.getPlanById(requestedPlanId) || Subscription.getPlanById('premium');

    if (!user) {
      const target = `checkout.html?plan=${encodeURIComponent(plan.id)}`;
      root.innerHTML = Components.renderEmptyState(
        'Sign In Required for Checkout',
        'Please sign in to your StreamFlix account to associate this demo subscription and transaction history.',
        null,
        'Sign In to Continue',
        `login.html?redirect=${encodeURIComponent(target)}`
      );
      return;
    }

    let selectedMethod = 'UPI';
    let selectedOutcome = 'Successful';

    const renderCheckoutForm = () => {
      const methodFieldsHtml =
        selectedMethod === 'UPI'
          ? `
            <div class="form-group">
              <label class="form-label" for="demo-payer-label">Demo UPI ID Label (Optional — Do NOT enter real UPI PIN)</label>
              <input type="text" id="demo-payer-label" class="form-input" placeholder="e.g. demo-user@okaxis" maxlength="40" />
            </div>
          `
          : `
            <div class="form-group">
              <label class="form-label" for="demo-payer-label">Cardholder Display Name (Demo Only — No Card Number / CVV Collected)</label>
              <input type="text" id="demo-payer-label" class="form-input" value="${escapeHtml(user.name)}" maxlength="40" />
            </div>
          `;

      root.innerHTML = `
        <div class="checkout-grid">
          <div class="checkout-panel">
            <h2 style="font-size: var(--font-size-xl); font-weight: 800; margin-bottom: 0.4rem;">Select Payment Method</h2>
            <p style="font-size: var(--font-size-sm); color: var(--text-secondary); margin-bottom: 1.5rem;">
              Choose a simulated payment option below. Real banking credentials are never requested.
            </p>

            <div class="payment-method-grid" id="payment-method-grid">
              <button type="button" class="payment-method-option ${selectedMethod === 'UPI' ? 'selected' : ''}" data-method="UPI">
                <span class="payment-method-title">UPI</span>
                <span class="payment-method-sub">Simulated UPI App</span>
              </button>
              <button type="button" class="payment-method-option ${selectedMethod === 'Debit Card' ? 'selected' : ''}" data-method="Debit Card">
                <span class="payment-method-title">Debit Card</span>
                <span class="payment-method-sub">Simulated Card</span>
              </button>
              <button type="button" class="payment-method-option ${selectedMethod === 'Credit Card' ? 'selected' : ''}" data-method="Credit Card">
                <span class="payment-method-title">Credit Card</span>
                <span class="payment-method-sub">Simulated Card</span>
              </button>
            </div>

            <form id="demo-checkout-form">
              ${methodFieldsHtml}

              <div class="form-group">
                <label class="form-label" for="demo-status-select">Simulated Gateway Response (For Demo Testing)</label>
                <select id="demo-status-select" class="select-control" style="width: 100%; padding: 0.75rem 1rem;">
                  <option value="Successful" ${selectedOutcome === 'Successful' ? 'selected' : ''}>Successful — Activate Demo Subscription</option>
                  <option value="Pending" ${selectedOutcome === 'Pending' ? 'selected' : ''}>Pending — Hold for Backend Verification</option>
                  <option value="Failed" ${selectedOutcome === 'Failed' ? 'selected' : ''}>Failed — Simulated Payment Decline</option>
                </select>
              </div>

              <div class="security-box">
                <strong>Security &amp; Gateway Readiness:</strong> This demo intentionally omits card number, CVV, and UPI PIN fields. In production, checkout opens the Razorpay SDK order modal and verifies signatures via a Node.js + Express backend.
              </div>

              <div id="checkout-error-box" style="display: none; background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.35); color: var(--color-danger); padding: 0.75rem 1rem; border-radius: var(--radius-md); margin-bottom: 1rem; font-size: var(--font-size-sm);"></div>

              <button type="submit" id="checkout-submit-btn" class="btn btn-primary" style="width: 100%; padding: 0.9rem; font-size: var(--font-size-base);">
                Simulate Payment of ₹${plan.price}
              </button>
            </form>
          </div>

          <aside class="checkout-panel">
            <span class="badge badge-demo" style="margin-bottom: 0.75rem;">Order Summary</span>
            <h2 style="font-size: var(--font-size-xl); font-weight: 800; margin-bottom: 0.35rem;">${escapeHtml(plan.name)}</h2>
            <p style="font-size: var(--font-size-sm); color: var(--text-secondary); margin-bottom: 1.5rem;">
              ${escapeHtml(plan.description)}
            </p>

            <div style="display: flex; flex-direction: column; gap: 0.85rem; padding: 1.25rem 0; border-top: 1px solid var(--border-subtle); border-bottom: 1px solid var(--border-subtle); margin-bottom: 1.25rem; font-size: var(--font-size-sm);">
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-secondary);">Account</span>
                <strong>${escapeHtml(user.email)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-secondary);">Video Quality</span>
                <strong>${escapeHtml(plan.quality)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-secondary);">Devices Allowed</span>
                <strong>${escapeHtml(plan.devicesLabel)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-secondary);">Billing Duration</span>
                <strong>30 Days (Demo)</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--text-secondary);">Gateway Mode</span>
                <strong>Simulated (Razorpay-Ready)</strong>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: baseline;">
              <span style="font-size: var(--font-size-base); font-weight: 700;">Total Demo Amount</span>
              <span style="font-size: 2rem; font-weight: 800;" class="text-gradient">₹${plan.price}</span>
            </div>
          </aside>
        </div>
      `;

      root.querySelectorAll('.payment-method-option').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedMethod = btn.getAttribute('data-method');
          const statusSel = document.getElementById('demo-status-select');
          if (statusSel) selectedOutcome = statusSel.value;
          renderCheckoutForm();
        });
      });

      const statusSelect = document.getElementById('demo-status-select');
      if (statusSelect) {
        statusSelect.addEventListener('change', () => {
          selectedOutcome = statusSelect.value;
        });
      }

      const form = document.getElementById('demo-checkout-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const submitBtn = document.getElementById('checkout-submit-btn');
          const payerInput = document.getElementById('demo-payer-label');
          const payerLabel = payerInput ? payerInput.value : '';
          const statusVal = document.getElementById('demo-status-select').value;

          submitBtn.disabled = true;
          submitBtn.textContent = 'Processing Simulated Flow...';

          setTimeout(() => {
            const result = Payment.processSimulatedPayment({
              user: user,
              planId: plan.id,
              method: selectedMethod,
              simulatedStatus: statusVal,
              payerLabel: payerLabel
            });

            renderConfirmationScreen(result);
          }, 500);
        });
      }
    };

    const renderConfirmationScreen = (result) => {
      const txn = result.transaction;
      if (!txn) {
        Components.showToast(result.message || 'Checkout failed.', 'error');
        renderCheckoutForm();
        return;
      }

      const iconType =
        txn.status === 'Successful' ? 'success' : txn.status === 'Pending' ? 'pending' : 'failed';
      const badgeClass =
        txn.status === 'Successful'
          ? 'badge-status-active'
          : txn.status === 'Pending'
            ? 'badge-status-pending'
            : 'badge-status-failed';

      const iconSvg =
        txn.status === 'Successful'
          ? `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`
          : txn.status === 'Pending'
            ? `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`
            : `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

      const titleText =
        txn.status === 'Successful'
          ? 'Demo Payment Simulation Recorded'
          : txn.status === 'Pending'
            ? 'Simulated Payment Pending'
            : 'Simulated Payment Failed';

      root.innerHTML = `
        <div class="confirmation-card">
          <div class="confirmation-icon ${iconType}">${iconSvg}</div>
          <span class="badge ${badgeClass}" style="margin-bottom: 0.75rem;">Status: ${escapeHtml(txn.status)}</span>
          <span class="badge badge-demo" style="margin-bottom: 0.75rem;">Simulated Demo — No Real Funds Moved</span>
          <h2 style="font-size: var(--font-size-2xl); font-weight: 800; margin-bottom: 0.5rem;">${titleText}</h2>
          <p style="color: var(--text-secondary); font-size: var(--font-size-sm); margin-bottom: 1.75rem;">
            ${escapeHtml(result.message)}
          </p>

          <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.25rem; text-align: left; display: grid; gap: 0.7rem; font-size: var(--font-size-sm); margin-bottom: 1.75rem;">
            <div style="display: flex; justify-content: space-between; gap: 1rem;">
              <span style="color: var(--text-muted);">Transaction Reference</span>
              <code style="color: var(--accent-purple);">${escapeHtml(txn.transactionRef)}</code>
            </div>
            <div style="display: flex; justify-content: space-between; gap: 1rem;">
              <span style="color: var(--text-muted);">Selected Plan</span>
              <strong>${escapeHtml(txn.planName)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; gap: 1rem;">
              <span style="color: var(--text-muted);">Simulated Amount</span>
              <strong>₹${txn.amount}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; gap: 1rem;">
              <span style="color: var(--text-muted);">Payment Method</span>
              <strong>${escapeHtml(txn.method)}</strong>
            </div>
            ${result.subscription && txn.status === 'Successful' ? `
              <div style="display: flex; justify-content: space-between; gap: 1rem;">
                <span style="color: var(--text-muted);">Valid Until</span>
                <strong>${Subscription.formatDate(result.subscription.expiryDate)}</strong>
              </div>
            ` : ''}
          </div>

          <div style="display: flex; justify-content: center; gap: 0.85rem; flex-wrap: wrap;">
            <a href="profile.html" class="btn btn-primary">Go to My Profile</a>
            <a href="movies.html" class="btn btn-secondary">Explore Movies</a>
            ${txn.status !== 'Successful' ? `
              <button type="button" id="retry-demo-checkout" class="btn btn-outline">Retry Demo Checkout</button>
            ` : ''}
          </div>
        </div>
      `;

      const retryBtn = document.getElementById('retry-demo-checkout');
      if (retryBtn) {
        retryBtn.addEventListener('click', renderCheckoutForm);
      }

      Components.showToast(result.message, txn.status === 'Successful' ? 'success' : 'info');
    };

    renderCheckoutForm();
  }
})();
