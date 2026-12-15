/**
 * StreamFlix - Simulated Demo Payment Module (payment.js)
 * System Design Architecture: Checkout & Gateway Adapter Layer
 *
 * IMPORTANT SECURITY NOTICE:
 * 1. This module implements a clearly labelled SIMULATED demo payment flow.
 * 2. Real card numbers, CVV, UPI PINs, or banking passwords are NEVER collected or stored.
 * 3. No real money is transferred in this frontend demo.
 * 4. Production integration with Razorpay (or Stripe) must create orders and verify
 *    cryptographic payment signatures exclusively on a secure backend server.
 */

(function () {
  const SUPPORTED_METHODS = ['UPI', 'Debit Card', 'Credit Card'];
  const ALLOWED_STATUSES = ['Successful', 'Pending', 'Failed'];

  /**
   * Production Gateway Integration Adapter Structure (Razorpay-Ready Stub)
   * Keeps frontend decoupled from gateway specifics when migrating to Node.js/Express.
   */
  const RazorpayGatewayAdapter = {
    provider: 'Razorpay',
    mode: 'DEMO_SIMULATION',
    endpoints: {
      createOrder: '/api/payments/razorpay/create-order',
      verifyPayment: '/api/payments/razorpay/verify-signature'
    },

    /**
     * In production:
     * 1. POST to endpoints.createOrder (authenticated) -> backend creates order with Razorpay Secret Key.
     * 2. Open window.Razorpay({ key: PUBLIC_KEY_ID, order_id, handler: ... }).
     * 3. POST razorpay_payment_id, razorpay_order_id, razorpay_signature to endpoints.verifyPayment.
     * 4. Backend verifies HMAC-SHA256 signature and activates subscription in MongoDB/MySQL.
     */
    prepareOrderPayload: function (plan, user) {
      return {
        planId: plan.id,
        amountPaise: plan.price * 100,
        currency: plan.currency || 'INR',
        customer: {
          userId: user.id,
          name: user.name,
          email: user.email
        },
        mode: this.mode
      };
    }
  };

  const PaymentManager = {
    SUPPORTED_METHODS: SUPPORTED_METHODS,
    ALLOWED_STATUSES: ALLOWED_STATUSES,
    GatewayAdapter: RazorpayGatewayAdapter,

    /**
     * Generate a unique demo transaction reference
     */
    generateTransactionRef: function () {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
      return `DEMO_TXN_${y}${m}${d}_${rand}`;
    },

    /**
     * Process a clearly-labelled simulated payment (no sensitive credentials collected)
     */
    processSimulatedPayment: function ({ user, planId, method, simulatedStatus = 'Successful', payerLabel = '' }) {
      const Storage = window.StreamFlix.Storage;
      const Subscription = window.StreamFlix.Subscription;

      if (!user || !user.id) {
        return { success: false, message: 'Please sign in before completing demo checkout.' };
      }

      const plan = Subscription.getPlanById(planId);
      if (!plan) {
        return { success: false, message: 'Selected subscription plan does not exist.' };
      }

      if (!SUPPORTED_METHODS.includes(method)) {
        return { success: false, message: 'Please choose a valid payment method (UPI, Debit Card, or Credit Card).' };
      }

      const finalStatus = ALLOWED_STATUSES.includes(simulatedStatus) ? simulatedStatus : 'Successful';

      // Build sanitized non-sensitive method label
      const cleanLabel = String(payerLabel || '').replace(/[0-9]{12,19}/g, '[REDACTED]').trim();
      const methodLabel = cleanLabel
        ? `${method} • ${cleanLabel.slice(0, 32)} (Simulated)`
        : `Simulated ${method} Flow`;

      const transactionRef = this.generateTransactionRef();

      let note = 'Simulated demo payment — no real money transferred.';
      if (finalStatus === 'Pending') {
        note = 'Simulated pending status — real verification awaits backend gateway webhook.';
      } else if (finalStatus === 'Failed') {
        note = 'Simulated failed payment — subscription was not activated.';
      }

      const txn = Storage.addTransaction({
        transactionRef: transactionRef,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        planId: plan.id,
        planName: plan.name,
        amount: plan.price,
        currency: plan.currency || 'INR',
        method: method,
        methodLabel: methodLabel,
        status: finalStatus,
        isDemo: true,
        note: note
      });

      let subscription = Subscription.getUserSubscription(user.id);
      if (finalStatus === 'Successful') {
        const activation = Subscription.activateSubscription(user.id, plan.id);
        if (activation.success) {
          subscription = activation.subscription;
        }
      }

      return {
        success: finalStatus === 'Successful',
        status: finalStatus,
        transaction: txn,
        subscription: subscription,
        plan: plan,
        message:
          finalStatus === 'Successful'
            ? `Simulated payment recorded (${transactionRef}). ${plan.name} is now Active in demo mode.`
            : finalStatus === 'Pending'
              ? `Simulated payment marked Pending (${transactionRef}). Subscription remains unchanged until verified.`
              : `Simulated payment marked Failed (${transactionRef}). No subscription changes were applied.`
      };
    },

    getUserPaymentHistory: function (userId) {
      return window.StreamFlix.Storage.getUserTransactions(userId);
    }
  };

  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Payment = PaymentManager;
})();
