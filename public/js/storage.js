/**
 * StreamFlix - LocalStorage Data Layer (storage.js)
 * System Design Architecture: Client-Side State Persistence Layer
 *
 * NOTE: LocalStorage is used strictly for frontend demonstration.
 * In production, all persistence, authentication, authorization, and payment
 * verification must run on a secure backend (Node.js + Express + MongoDB/MySQL).
 */

(function () {
  const KEYS = {
    USERS: 'streamflix_users_db',
    ACTIVE_USER: 'streamflix_active_session',
    WATCHLIST: 'streamflix_user_watchlist',
    RATINGS: 'streamflix_user_ratings',
    SUBSCRIPTIONS: 'streamflix_subscriptions',
    TRANSACTIONS: 'streamflix_demo_transactions',
    CATALOG: 'streamflix_catalog_items',
    ADMIN_LOGS: 'streamflix_admin_logs'
  };

  /**
   * Compact synchronous SHA-256 implementation for client-side demo hashing
   * so plain-text passwords are never persisted in LocalStorage.
   */
  function sha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }

    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;

    const hash = [];
    const k = [];
    let primeCounter = 0;

    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += '\x80';
    while ((ascii.length % 64) - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      const workingHash = hash.slice(0);

      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = workingHash[0];
        const e = workingHash[4];
        const temp1 =
          workingHash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & workingHash[5]) ^ (~e & workingHash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & workingHash[1]) ^ (a & workingHash[2]) ^ (workingHash[1] & workingHash[2]));

        workingHash.unshift((temp1 + temp2) | 0);
        workingHash[4] = (workingHash[4] + temp1) | 0;
        workingHash.pop();
      }

      for (let i = 0; i < 8; i++) {
        hash[i] = (workingHash[i] + oldHash[i]) | 0;
      }
    }

    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === undefined) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (err) {
      console.error(`LocalStorage read error for key "${key}":`, err);
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`LocalStorage write error for key "${key}":`, err);
      return false;
    }
  }

  function addDaysISO(date, days) {
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }

  const StorageManager = {
    KEYS: KEYS,

    /**
     * Password Hashing Helpers (no plain-text password persisted in LocalStorage)
     */
    generateSalt: function () {
      const randomPart = Math.random().toString(36).slice(2, 10);
      const timePart = Date.now().toString(36);
      return `sf_${timePart}_${randomPart}`;
    },

    hashPassword: function (password, salt) {
      const normalized = unescape(encodeURIComponent(String(password || '') + ':' + String(salt || '')));
      return sha256(normalized);
    },

    verifyPassword: function (password, userRecord) {
      if (!userRecord) return false;
      if (userRecord.passwordHash && userRecord.salt) {
        return this.hashPassword(password, userRecord.salt) === userRecord.passwordHash;
      }
      // Backwards compatibility for unmigrated in-memory records
      if (typeof userRecord.password === 'string') {
        return userRecord.password === password;
      }
      return false;
    },

    sanitizeUser: function (userRecord) {
      if (!userRecord) return null;
      const sanitized = { ...userRecord };
      delete sanitized.password;
      delete sanitized.passwordHash;
      delete sanitized.salt;
      sanitized.role = sanitized.role || 'user';
      sanitized.status = sanitized.status || 'active';
      return sanitized;
    },

    /**
     * Initialize LocalStorage safely without overwriting existing user/watchlist data
     */
    init: function () {
      try {
        // 1. Initialize & normalize Users DB
        if (localStorage.getItem(KEYS.USERS) === null) {
          const defaultUsers =
            window.StreamFlixData && Array.isArray(window.StreamFlixData.users)
              ? window.StreamFlixData.users
              : [];
          const preparedUsers = defaultUsers.map(u => this._prepareUserRecord(u));
          safeWriteJSON(KEYS.USERS, preparedUsers);
        } else {
          // Migrate any legacy plain-text password records in-place without deleting existing users
          const existingUsers = safeReadJSON(KEYS.USERS, []);
          if (Array.isArray(existingUsers)) {
            let changed = false;
            const migrated = existingUsers.map(u => {
              const needsMigration = Boolean(u.password) || !u.role || !u.status;
              if (needsMigration) changed = true;
              return this._prepareUserRecord(u);
            });
            if (changed) safeWriteJSON(KEYS.USERS, migrated);
          }
        }

        // 2. Initialize Watchlist if missing
        if (localStorage.getItem(KEYS.WATCHLIST) === null) {
          const initialWatchlist = {};
          const seedUsers =
            window.StreamFlixData && Array.isArray(window.StreamFlixData.users)
              ? window.StreamFlixData.users
              : [];
          seedUsers.forEach(u => {
            if (u.watchlist) initialWatchlist[u.id] = [...u.watchlist];
          });
          safeWriteJSON(KEYS.WATCHLIST, initialWatchlist);
        }

        // 3. Initialize Catalog in LocalStorage if missing (preserves admin edits/deletes)
        if (localStorage.getItem(KEYS.CATALOG) === null) {
          const movies =
            window.StreamFlixData && Array.isArray(window.StreamFlixData.movies)
              ? window.StreamFlixData.movies
              : [];
          const series =
            window.StreamFlixData && Array.isArray(window.StreamFlixData.series)
              ? window.StreamFlixData.series
              : [];
          const combined = [...movies, ...series].map(item => ({
            ...item,
            isPremium: typeof item.isPremium === 'boolean' ? item.isPremium : false,
            requiredPlan: item.requiredPlan || (item.isPremium ? 'standard' : 'free')
          }));
          safeWriteJSON(KEYS.CATALOG, combined);
        }

        // 4. Initialize Demo Subscriptions if missing
        if (localStorage.getItem(KEYS.SUBSCRIPTIONS) === null) {
          const now = new Date();
          const demoSubs = [
            {
              id: 'sub_demo_101',
              userId: 'usr_101',
              planId: 'basic',
              planName: 'Basic Plan',
              price: 99,
              quality: 'Standard (480p)',
              maxDevices: 1,
              status: 'Active',
              startDate: addDaysISO(now, -5),
              expiryDate: addDaysISO(now, 25),
              createdAt: addDaysISO(now, -5),
              updatedAt: addDaysISO(now, -5),
              isDemo: true
            },
            {
              id: 'sub_demo_102',
              userId: 'usr_102',
              planId: 'standard',
              planName: 'Standard Plan',
              price: 199,
              quality: 'Full HD (1080p)',
              maxDevices: 2,
              status: 'Expired',
              startDate: addDaysISO(now, -35),
              expiryDate: addDaysISO(now, -5),
              createdAt: addDaysISO(now, -35),
              updatedAt: addDaysISO(now, -5),
              isDemo: true
            }
          ];
          safeWriteJSON(KEYS.SUBSCRIPTIONS, demoSubs);
        }

        // 5. Initialize Demo Transactions if missing (NO sensitive card/UPI credentials)
        if (localStorage.getItem(KEYS.TRANSACTIONS) === null) {
          const now = new Date();
          const demoTxns = [
            {
              id: 'txn_demo_101',
              transactionRef: 'DEMO_TXN_20261203_9012',
              userId: 'usr_101',
              userName: 'Alex Morgan',
              userEmail: 'user@streamflix.com',
              planId: 'basic',
              planName: 'Basic Plan',
              amount: 99,
              currency: 'INR',
              method: 'UPI',
              methodLabel: 'Simulated UPI Flow',
              status: 'Successful',
              isDemo: true,
              note: 'Simulated demo checkout — no real money transferred',
              createdAt: addDaysISO(now, -5)
            },
            {
              id: 'txn_demo_102',
              transactionRef: 'DEMO_TXN_20261103_4481',
              userId: 'usr_102',
              userName: 'Sophia Chen',
              userEmail: 'sophia@streamflix.com',
              planId: 'standard',
              planName: 'Standard Plan',
              amount: 199,
              currency: 'INR',
              method: 'Credit Card',
              methodLabel: 'Simulated Card Flow',
              status: 'Successful',
              isDemo: true,
              note: 'Simulated demo checkout — no real money transferred',
              createdAt: addDaysISO(now, -35)
            },
            {
              id: 'txn_demo_103',
              transactionRef: 'DEMO_TXN_20261202_7730',
              userId: 'usr_102',
              userName: 'Sophia Chen',
              userEmail: 'sophia@streamflix.com',
              planId: 'premium',
              planName: 'Premium Plan',
              amount: 299,
              currency: 'INR',
              method: 'Debit Card',
              methodLabel: 'Simulated Card Flow',
              status: 'Failed',
              isDemo: true,
              note: 'Simulated failed renewal demo',
              createdAt: addDaysISO(now, -2)
            }
          ];
          safeWriteJSON(KEYS.TRANSACTIONS, demoTxns);
        }

        // 6. Initialize Admin Audit Logs if missing
        if (localStorage.getItem(KEYS.ADMIN_LOGS) === null) {
          safeWriteJSON(KEYS.ADMIN_LOGS, []);
        }

        // 7. Refresh active session role/status from DB so admin changes apply immediately
        const active = this.getActiveSession();
        if (active && active.id) {
          const freshUser = this.findUserById(active.id);
          if (!freshUser || freshUser.status === 'inactive') {
            this.clearSession();
          } else {
            this.setActiveSession(freshUser);
          }
        }
      } catch (err) {
        console.error('LocalStorage Initialization Error:', err);
      }
    },

    _prepareUserRecord: function (userObj) {
      const record = { ...userObj };
      record.role = record.role === 'admin' ? 'admin' : 'user';
      record.status = record.status === 'inactive' ? 'inactive' : 'active';
      record.createdAt = record.createdAt || new Date().toISOString();
      if (record.password && !record.passwordHash) {
        const salt = this.generateSalt();
        record.salt = salt;
        record.passwordHash = this.hashPassword(record.password, salt);
      }
      delete record.password;
      return record;
    },

    /**
     * Users Storage Operations
     */
    getUsers: function () {
      const users = safeReadJSON(KEYS.USERS, []);
      return Array.isArray(users) ? users : [];
    },

    getSanitizedUsers: function () {
      return this.getUsers().map(u => this.sanitizeUser(u));
    },

    saveUser: function (userObject) {
      const users = this.getUsers();
      const emailLower = String(userObject.email || '').trim().toLowerCase();
      const existingIndex = users.findIndex(
        u => (userObject.id && u.id === userObject.id) || (emailLower && u.email.toLowerCase() === emailLower)
      );

      if (existingIndex > -1) {
        const merged = { ...users[existingIndex], ...userObject };
        users[existingIndex] = this._prepareUserRecord(merged);
      } else {
        users.push(this._prepareUserRecord(userObject));
      }

      safeWriteJSON(KEYS.USERS, users);

      // Sync active session if updating current user
      const active = this.getActiveSession();
      if (active && userObject.id && active.id === userObject.id) {
        const updated = users.find(u => u.id === userObject.id);
        if (updated && updated.status === 'inactive') {
          this.clearSession();
        } else if (updated) {
          this.setActiveSession(updated);
        }
      }
    },

    findUserByEmail: function (email) {
      if (!email) return null;
      const users = this.getUsers();
      return users.find(u => u.email.toLowerCase() === String(email).trim().toLowerCase()) || null;
    },

    findUserById: function (userId) {
      if (!userId) return null;
      const users = this.getUsers();
      return users.find(u => u.id === userId) || null;
    },

    hasAdminAccount: function () {
      return this.getUsers().some(u => u.role === 'admin' && u.status !== 'inactive');
    },

    /**
     * Session Storage Operations
     */
    getActiveSession: function () {
      return safeReadJSON(KEYS.ACTIVE_USER, null);
    },

    setActiveSession: function (userObject) {
      if (userObject) {
        safeWriteJSON(KEYS.ACTIVE_USER, this.sanitizeUser(userObject));
      } else {
        localStorage.removeItem(KEYS.ACTIVE_USER);
      }
    },

    clearSession: function () {
      localStorage.removeItem(KEYS.ACTIVE_USER);
    },

    /**
     * Watchlist Storage Operations (Per-User basis)
     */
    getWatchlist: function (userId) {
      if (!userId) return [];
      const watchlistMap = safeReadJSON(KEYS.WATCHLIST, {});
      return Array.isArray(watchlistMap[userId]) ? watchlistMap[userId] : [];
    },

    saveWatchlist: function (userId, itemsArray) {
      if (!userId) return;
      const watchlistMap = safeReadJSON(KEYS.WATCHLIST, {});
      watchlistMap[userId] = Array.isArray(itemsArray) ? itemsArray : [];
      safeWriteJSON(KEYS.WATCHLIST, watchlistMap);
    },

    getAllWatchlistsMap: function () {
      return safeReadJSON(KEYS.WATCHLIST, {});
    },

    /**
     * Catalog Items Operations (Movies & Series persisted in LocalStorage)
     */
    getAllCatalogItems: function () {
      const stored = safeReadJSON(KEYS.CATALOG, null);
      if (Array.isArray(stored)) {
        return stored;
      }
      const movies =
        window.StreamFlixData && Array.isArray(window.StreamFlixData.movies)
          ? window.StreamFlixData.movies
          : [];
      const series =
        window.StreamFlixData && Array.isArray(window.StreamFlixData.series)
          ? window.StreamFlixData.series
          : [];
      return [...movies, ...series];
    },

    getCatalogItemById: function (id) {
      if (!id) return null;
      const all = this.getAllCatalogItems();
      return all.find(item => item.id === id) || null;
    },

    saveCatalogItem: function (itemObj) {
      if (!itemObj || !itemObj.title) return null;
      const catalog = this.getAllCatalogItems();
      const record = {
        ...itemObj,
        id: itemObj.id || `${itemObj.type === 'series' ? 'ser' : 'mov'}_${Date.now()}`,
        year: Number(itemObj.year) || new Date().getFullYear(),
        rating: Number(itemObj.rating) || 8.0,
        isPremium: Boolean(itemObj.isPremium),
        requiredPlan: itemObj.isPremium ? itemObj.requiredPlan || 'premium' : 'free',
        updatedAt: new Date().toISOString()
      };

      const idx = catalog.findIndex(c => c.id === record.id);
      if (idx > -1) {
        catalog[idx] = { ...catalog[idx], ...record };
      } else {
        catalog.unshift(record);
      }

      safeWriteJSON(KEYS.CATALOG, catalog);
      return record;
    },

    deleteCatalogItem: function (id) {
      const catalog = this.getAllCatalogItems();
      const filtered = catalog.filter(item => item.id !== id);
      safeWriteJSON(KEYS.CATALOG, filtered);
      return filtered.length !== catalog.length;
    },

    /**
     * Subscription Plans & User Subscriptions Storage
     */
    getPlans: function () {
      return window.StreamFlixData && Array.isArray(window.StreamFlixData.plans)
        ? window.StreamFlixData.plans
        : [];
    },

    getPlanById: function (planId) {
      return this.getPlans().find(p => p.id === planId) || null;
    },

    getAllSubscriptions: function () {
      const subs = safeReadJSON(KEYS.SUBSCRIPTIONS, []);
      if (!Array.isArray(subs)) return [];

      // Automatically evaluate expiry dates on read
      const now = Date.now();
      let changed = false;
      const evaluated = subs.map(sub => {
        if (sub.status === 'Active' && sub.expiryDate && new Date(sub.expiryDate).getTime() < now) {
          changed = true;
          return { ...sub, status: 'Expired', updatedAt: new Date().toISOString() };
        }
        return sub;
      });

      if (changed) {
        safeWriteJSON(KEYS.SUBSCRIPTIONS, evaluated);
      }
      return evaluated;
    },

    getUserSubscription: function (userId) {
      if (!userId) return null;
      const all = this.getAllSubscriptions();
      return all.find(s => s.userId === userId) || null;
    },

    saveUserSubscription: function (subscriptionRecord) {
      if (!subscriptionRecord || !subscriptionRecord.userId) return null;
      const all = this.getAllSubscriptions();
      const idx = all.findIndex(s => s.userId === subscriptionRecord.userId);
      const record = {
        ...subscriptionRecord,
        updatedAt: new Date().toISOString(),
        isDemo: true
      };

      if (idx > -1) {
        all[idx] = { ...all[idx], ...record };
      } else {
        all.unshift(record);
      }
      safeWriteJSON(KEYS.SUBSCRIPTIONS, all);
      return record;
    },

    /**
     * Demo Transactions Storage (Never stores card numbers, CVV, or UPI PINs)
     */
    getTransactions: function () {
      const txns = safeReadJSON(KEYS.TRANSACTIONS, []);
      return Array.isArray(txns) ? txns : [];
    },

    getUserTransactions: function (userId) {
      if (!userId) return [];
      return this.getTransactions()
        .filter(t => t.userId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    addTransaction: function (txnRecord) {
      const txns = this.getTransactions();
      const safeTxn = {
        id: txnRecord.id || 'txn_' + Date.now(),
        transactionRef: txnRecord.transactionRef,
        userId: txnRecord.userId,
        userName: txnRecord.userName || 'StreamFlix User',
        userEmail: txnRecord.userEmail || '',
        planId: txnRecord.planId,
        planName: txnRecord.planName,
        amount: Number(txnRecord.amount) || 0,
        currency: txnRecord.currency || 'INR',
        method: txnRecord.method || 'UPI',
        methodLabel: txnRecord.methodLabel || 'Simulated Payment',
        status: txnRecord.status || 'Successful',
        isDemo: true,
        note: txnRecord.note || 'Simulated demo checkout — no real money transferred',
        createdAt: txnRecord.createdAt || new Date().toISOString()
      };
      txns.unshift(safeTxn);
      safeWriteJSON(KEYS.TRANSACTIONS, txns);
      return safeTxn;
    },

    /**
     * Admin Audit Logs
     */
    getAdminLogs: function () {
      const logs = safeReadJSON(KEYS.ADMIN_LOGS, []);
      return Array.isArray(logs) ? logs : [];
    },

    addAdminLog: function (action, details) {
      const logs = this.getAdminLogs();
      const actor = this.getActiveSession();
      logs.unshift({
        id: 'log_' + Date.now(),
        action: action,
        details: details,
        actorEmail: actor ? actor.email : 'anonymous',
        createdAt: new Date().toISOString()
      });
      safeWriteJSON(KEYS.ADMIN_LOGS, logs.slice(0, 100));
    }
  };

  // Attach to global StreamFlix namespace
  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Storage = StorageManager;
})();
