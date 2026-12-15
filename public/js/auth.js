/**
 * StreamFlix - Authentication & Role-Based Access Module (auth.js)
 * System Design Architecture: Auth, Session & Client-Side Demo RBAC Subsystem
 *
 * SECURITY NOTE:
 * Client-side RBAC checks are provided for demo navigation and UI enforcement.
 * Production-grade admin authentication and authorization MUST be enforced
 * on the backend (e.g., Node.js/Express JWT + server-side role middleware).
 */

(function () {
  const AuthManager = {
    /**
     * Authenticate user with Email & Password
     */
    login: function (email, password) {
      const Storage = window.StreamFlix.Storage;
      if (!email || !password) {
        return { success: false, message: 'Please provide both email and password.' };
      }

      if (!this.isValidEmail(email)) {
        return { success: false, message: 'Please enter a valid email address.' };
      }

      const user = Storage.findUserByEmail(email);
      if (!user) {
        return { success: false, message: 'No account found with this email address.' };
      }

      if (user.status === 'inactive') {
        return {
          success: false,
          message: 'This account has been deactivated. Please contact an administrator.'
        };
      }

      if (!Storage.verifyPassword(password, user)) {
        return { success: false, message: 'Invalid password. Please try again.' };
      }

      // Successful Auth -> Save Sanitized Session (never contains password or hash)
      Storage.setActiveSession(user);
      return { success: true, user: Storage.sanitizeUser(user) };
    },

    /**
     * Register new user account (always assigns normal 'user' role)
     */
    signup: function (name, email, password, confirmPassword) {
      const Storage = window.StreamFlix.Storage;

      if (!name || !email || !password || !confirmPassword) {
        return { success: false, message: 'All fields are required.' };
      }

      if (!this.isValidEmail(email)) {
        return { success: false, message: 'Please enter a valid email address.' };
      }

      if (password !== confirmPassword) {
        return { success: false, message: 'Passwords do not match.' };
      }

      if (password.length < 6) {
        return { success: false, message: 'Password must be at least 6 characters long.' };
      }

      const existingUser = Storage.findUserByEmail(email);
      if (existingUser) {
        return { success: false, message: 'An account with this email already exists.' };
      }

      const salt = Storage.generateSalt();
      const newUser = {
        id: 'usr_' + Date.now(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        salt: salt,
        passwordHash: Storage.hashPassword(password, salt),
        role: 'user',
        status: 'active',
        avatar:
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        watchlist: [],
        createdAt: new Date().toISOString()
      };

      Storage.saveUser(newUser);
      Storage.setActiveSession(newUser);

      return { success: true, user: Storage.sanitizeUser(newUser) };
    },

    /**
     * First-time local Demo Admin initialization (only allowed when no active admin exists).
     * Avoids hardcoding any admin password or secret key in frontend JavaScript.
     */
    setupInitialDemoAdmin: function (name, email, password, confirmPassword) {
      const Storage = window.StreamFlix.Storage;

      if (Storage.hasAdminAccount()) {
        return {
          success: false,
          message: 'An administrator account already exists. Please sign in using your admin credentials.'
        };
      }

      if (!name || !email || !password || !confirmPassword) {
        return { success: false, message: 'All fields are required to configure the demo admin.' };
      }

      if (!this.isValidEmail(email)) {
        return { success: false, message: 'Please enter a valid email address.' };
      }

      if (password.length < 8) {
        return { success: false, message: 'Admin password must be at least 8 characters long.' };
      }

      if (password !== confirmPassword) {
        return { success: false, message: 'Passwords do not match.' };
      }

      const existingUser = Storage.findUserByEmail(email);
      if (existingUser) {
        return {
          success: false,
          message: 'This email is already registered as a user. Choose a separate admin email.'
        };
      }

      const salt = Storage.generateSalt();
      const adminUser = {
        id: 'adm_' + Date.now(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        salt: salt,
        passwordHash: Storage.hashPassword(password, salt),
        role: 'admin',
        status: 'active',
        avatar:
          'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
        watchlist: [],
        createdAt: new Date().toISOString()
      };

      Storage.saveUser(adminUser);
      Storage.setActiveSession(adminUser);
      Storage.addAdminLog('ADMIN_SETUP', `Initial demo admin initialized (${adminUser.email})`);

      return { success: true, user: Storage.sanitizeUser(adminUser) };
    },

    /**
     * End user session
     */
    logout: function () {
      const Storage = window.StreamFlix.Storage;
      Storage.clearSession();
      window.location.href = 'index.html';
    },

    /**
     * Get currently logged-in user object (verified against DB status & role)
     */
    getCurrentUser: function () {
      const Storage = window.StreamFlix.Storage;
      const session = Storage.getActiveSession();
      if (!session || !session.id) return null;

      const freshRecord = Storage.findUserById(session.id);
      if (!freshRecord || freshRecord.status === 'inactive') {
        Storage.clearSession();
        return null;
      }
      return Storage.sanitizeUser(freshRecord);
    },

    /**
     * Check if user session is active
     */
    isAuthenticated: function () {
      return !!this.getCurrentUser();
    },

    /**
     * Role-based access check
     */
    isAdmin: function () {
      const user = this.getCurrentUser();
      return Boolean(user && user.role === 'admin' && user.status === 'active');
    },

    hasRole: function (role) {
      const user = this.getCurrentUser();
      return Boolean(user && user.role === role);
    },

    /**
     * Enforce admin authorization before performing sensitive demo operations
     */
    requireAdmin: function () {
      if (!this.isAdmin()) {
        return {
          authorized: false,
          message: 'Unauthorized: Administrator privileges required.'
        };
      }
      return { authorized: true, user: this.getCurrentUser() };
    },

    /**
     * Validate email format
     */
    isValidEmail: function (email) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(String(email).toLowerCase());
    }
  };

  // Attach to global StreamFlix namespace
  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Auth = AuthManager;
})();
