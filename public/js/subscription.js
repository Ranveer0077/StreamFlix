/**
 * StreamFlix - Subscription Plans & Access Control Module (subscription.js)
 * System Design Architecture: Membership Lifecycle & Content Gating Subsystem
 */

(function () {
  const TIER_LEVELS = {
    free: 0,
    basic: 1,
    standard: 2,
    premium: 3
  };

  const SubscriptionManager = {
    TIER_LEVELS: TIER_LEVELS,

    /**
     * Retrieve all configured membership plans
     */
    getPlans: function () {
      return window.StreamFlix.Storage.getPlans();
    },

    getPlanById: function (planId) {
      return window.StreamFlix.Storage.getPlanById(planId);
    },

    /**
     * Get subscription record for a specific user (with automatic expiry evaluation)
     */
    getUserSubscription: function (userId) {
      if (!userId) return null;
      return window.StreamFlix.Storage.getUserSubscription(userId);
    },

    /**
     * Get subscription record for the currently logged-in user
     */
    getCurrentUserSubscription: function () {
      const user = window.StreamFlix.Auth.getCurrentUser();
      if (!user) return null;
      return this.getUserSubscription(user.id);
    },

    /**
     * Activate or upgrade a user's subscription for 30 days
     */
    activateSubscription: function (userId, planId) {
      const Storage = window.StreamFlix.Storage;
      const plan = this.getPlanById(planId);
      if (!userId || !plan) {
        return { success: false, message: 'Invalid user or subscription plan selected.' };
      }

      const now = new Date();
      const expiry = new Date(now.getTime());
      expiry.setDate(expiry.getDate() + (plan.durationDays || 30));

      const existing = this.getUserSubscription(userId);
      const record = {
        id: existing ? existing.id : 'sub_' + Date.now(),
        userId: userId,
        planId: plan.id,
        planName: plan.name,
        price: plan.price,
        quality: plan.quality,
        maxDevices: plan.maxDevices,
        status: 'Active',
        startDate: now.toISOString(),
        expiryDate: expiry.toISOString(),
        createdAt: existing ? existing.createdAt : now.toISOString(),
        isDemo: true
      };

      const saved = Storage.saveUserSubscription(record);
      return { success: true, subscription: saved };
    },

    /**
     * Cancel an active subscription
     */
    cancelSubscription: function (userId) {
      const Storage = window.StreamFlix.Storage;
      const existing = this.getUserSubscription(userId);
      if (!existing) {
        return { success: false, message: 'No subscription found to cancel.' };
      }

      if (existing.status === 'Cancelled') {
        return { success: false, message: 'Subscription is already cancelled.' };
      }

      const updated = Storage.saveUserSubscription({
        ...existing,
        status: 'Cancelled',
        cancelledAt: new Date().toISOString()
      });

      return { success: true, subscription: updated, message: 'Your subscription has been cancelled.' };
    },

    /**
     * Admin/Demo helper: mark a subscription expired immediately for testing restrictions
     */
    expireSubscription: function (userId) {
      const Storage = window.StreamFlix.Storage;
      const existing = this.getUserSubscription(userId);
      if (!existing) {
        return { success: false, message: 'No subscription record found for this user.' };
      }

      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const updated = Storage.saveUserSubscription({
        ...existing,
        status: 'Expired',
        expiryDate: yesterday
      });
      return { success: true, subscription: updated };
    },

    /**
     * Admin/Demo helper: reactivate/extend a subscription by 30 days
     */
    reactivateSubscription: function (userId) {
      const existing = this.getUserSubscription(userId);
      if (!existing) {
        return { success: false, message: 'No subscription record found for this user.' };
      }
      return this.activateSubscription(userId, existing.planId);
    },

    /**
     * Format ISO date cleanly for UI display
     */
    formatDate: function (isoString) {
      if (!isoString) return 'N/A';
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return 'N/A';
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    },

    /**
     * Compute days remaining until expiry
     */
    getDaysRemaining: function (expiryDate) {
      if (!expiryDate) return 0;
      const diffMs = new Date(expiryDate).getTime() - Date.now();
      return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    },

    /**
     * Check whether the current user is eligible to stream a catalog item
     */
    canWatchItem: function (item) {
      if (!item) {
        return { allowed: false, code: 'NOT_FOUND', reason: 'Content item could not be found.' };
      }

      const requiredKey = item.isPremium ? item.requiredPlan || 'premium' : 'free';
      const requiredTier = TIER_LEVELS[requiredKey] !== undefined ? TIER_LEVELS[requiredKey] : 0;

      // Free content is open to everyone
      if (requiredTier === 0) {
        return { allowed: true, code: 'FREE', reason: 'Free to stream' };
      }

      const Auth = window.StreamFlix.Auth;
      const user = Auth.getCurrentUser();
      const requiredPlanObj = this.getPlanById(requiredKey) || this.getPlanById('premium');

      if (!user) {
        return {
          allowed: false,
          code: 'LOGIN_REQUIRED',
          requiredPlan: requiredPlanObj,
          reason: `Sign in and subscribe to ${requiredPlanObj.name} (₹${requiredPlanObj.price}/mo) or higher to stream "${item.title}".`
        };
      }

      const sub = this.getUserSubscription(user.id);
      if (!sub) {
        return {
          allowed: false,
          code: 'NO_SUBSCRIPTION',
          requiredPlan: requiredPlanObj,
          reason: `"${item.title}" is Premium content. Choose a membership plan starting at ₹99/month (requires ${requiredPlanObj.name}).`
        };
      }

      if (sub.status === 'Expired') {
        return {
          allowed: false,
          code: 'EXPIRED',
          subscription: sub,
          requiredPlan: requiredPlanObj,
          reason: `Your ${sub.planName} expired on ${this.formatDate(sub.expiryDate)}. Renew your plan to unlock "${item.title}".`
        };
      }

      if (sub.status === 'Cancelled') {
        return {
          allowed: false,
          code: 'CANCELLED',
          subscription: sub,
          requiredPlan: requiredPlanObj,
          reason: `Your ${sub.planName} is currently Cancelled. Subscribe again to stream "${item.title}".`
        };
      }

      const userTier = TIER_LEVELS[sub.planId] || 0;
      if (userTier < requiredTier) {
        return {
          allowed: false,
          code: 'UPGRADE_REQUIRED',
          subscription: sub,
          requiredPlan: requiredPlanObj,
          reason: `"${item.title}" requires ${requiredPlanObj.name} (₹${requiredPlanObj.price}/mo). Your current plan is ${sub.planName}.`
        };
      }

      return {
        allowed: true,
        code: 'ACTIVE',
        subscription: sub,
        reason: `Streaming unlocked with ${sub.planName}`
      };
    },

    /**
     * Helper label for item access tier
     */
    getItemTierBadge: function (item) {
      if (!item || !item.isPremium || item.requiredPlan === 'free') {
        return { label: 'Free', className: 'badge-free', isPremium: false };
      }
      const plan = this.getPlanById(item.requiredPlan);
      const planTag = plan ? plan.shortName : 'Premium';
      return {
        label: item.requiredPlan === 'premium' ? 'Premium 4K' : `${planTag}+`,
        className: 'badge-premium',
        isPremium: true
      };
    }
  };

  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Subscription = SubscriptionManager;
})();
