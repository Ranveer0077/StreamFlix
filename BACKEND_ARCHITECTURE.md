# StreamFlix — Production Backend & Security Integration Blueprint

This document outlines how to transition the **StreamFlix** frontend demo (`LocalStorage` + simulated flows) into a production-ready full-stack OTT platform using **Node.js**, **Express**, and **MongoDB** (or **MySQL**), with **Razorpay** payment verification.

---

## 1. Why a Backend is Required for Production

The current HTML/CSS/Vanilla JS build runs purely in the browser using `LocalStorage` for demonstration:
- **Client-side storage is user-editable:** Any browser user can inspect or modify `localStorage` keys via DevTools.
- **Admin RBAC:** Client-side guards in `js/admin.js` prevent accidental navigation and block normal user UI, **but production-grade admin authorization MUST be enforced by backend middleware** verifying signed HTTP-only cookies or JWTs.
- **Payment Verification:** Real payments require secret gateway keys (`RAZORPAY_KEY_SECRET`) that must **never** exist in frontend JavaScript. Payment status must be verified via HMAC-SHA256 signatures and webhooks on the server.
- **Password Security:** Production authentication must use `bcrypt` or `argon2` hashing on the server with rate-limiting and TLS/HTTPS.

---

## 2. Recommended Backend Folder Structure

```text
streamflix-backend/
├── package.json
├── .env.example                 # PORT, MONGO_URI / MYSQL_URL, JWT_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
├── src/
│   ├── server.js                # Express app bootstrap & middleware
│   ├── config/
│   │   ├── db.js                # MongoDB (Mongoose) or MySQL (Prisma/mysql2) connection
│   │   └── razorpay.js          # Razorpay SDK initialization using env secrets
│   ├── middleware/
│   │   ├── authMiddleware.js    # Verifies JWT / session cookie -> req.user
│   │   └── roleMiddleware.js    # requireAdmin: rejects non-admin requests with HTTP 403
│   ├── models/
│   │   ├── User.js              # id, name, email, passwordHash, role ('user'|'admin'), status
│   │   ├── Movie.js             # title, type, genre, language, year, rating, isPremium, requiredPlan
│   │   ├── Subscription.js      # userId, planId, status ('Active'|'Expired'|'Cancelled'), startDate, expiryDate
│   │   └── Transaction.js       # transactionRef, gatewayOrderId, gatewayPaymentId, userId, planId, amount, status
│   ├── routes/
│   │   ├── authRoutes.js        # POST /api/auth/register, /api/auth/login, /api/auth/logout, GET /api/auth/me
│   │   ├── catalogRoutes.js     # GET /api/catalog, GET /api/catalog/:id, GET /api/stream/:id (checks active sub)
│   │   ├── subscriptionRoutes.js# GET /api/plans, GET /api/subscriptions/me, POST /api/subscriptions/cancel
│   │   ├── paymentRoutes.js     # POST /api/payments/razorpay/create-order, /verify-signature, /webhook
│   │   └── adminRoutes.js       # Protected by authMiddleware + requireAdmin
│   └── controllers/
│       ├── authController.js
│       ├── paymentController.js
│       └── adminController.js
```

---

## 3. Razorpay Integration Flow (Ready in `js/payment.js`)

`js/payment.js` includes `RazorpayGatewayAdapter` configured for the following server flow:

1. **Create Order (`POST /api/payments/razorpay/create-order`)**:
   - Authenticated user picks a plan (`basic` ₹99, `standard` ₹199, `premium` ₹299).
   - Backend looks up authoritative plan price from DB (never trusts client-submitted amount), creates a Razorpay order via `razorpay.orders.create({ amount: price * 100, currency: 'INR' })`, and saves a `Pending` transaction.
2. **Checkout Modal**:
   - Frontend loads Razorpay Checkout JS using only the public `key_id` and `order_id`.
   - Card numbers, CVVs, and UPI PINs are handled directly inside Razorpay's PCI-DSS compliant iframe—never touching StreamFlix's servers or LocalStorage.
3. **Signature Verification (`POST /api/payments/razorpay/verify-signature`)**:
   - Backend computes `HMAC_SHA256(order_id + "|" + payment_id, process.env.RAZORPAY_KEY_SECRET)` and compares via `crypto.timingSafeEqual`.
   - Only after cryptographic verification does the backend mark the transaction `Successful` and activate the user's `Subscription` for 30 days.
4. **Webhook (`POST /api/payments/razorpay/webhook`)**:
   - Handles asynchronous UPI / bank confirmations (`payment.captured`, `payment.failed`) to resolve `Pending` transactions reliably.

---

## 4. Database Schema Mapping (MongoDB / MySQL)

| LocalStorage Key (Demo) | Production Collection / Table | Key Fields |
|---|---|---|
| `streamflix_users_db` | `users` | `id`, `name`, `email`, `password_hash`, `role`, `status`, `created_at` |
| `streamflix_catalog_items` | `catalog_items` | `id`, `title`, `type`, `genre`, `language`, `year`, `rating`, `is_premium`, `required_plan` |
| `streamflix_user_watchlist` | `watchlists` | `user_id`, `item_id`, `created_at` |
| `streamflix_subscriptions` | `subscriptions` | `id`, `user_id`, `plan_id`, `status`, `start_date`, `expiry_date` |
| `streamflix_demo_transactions` | `transactions` | `id`, `transaction_ref`, `gateway_order_id`, `user_id`, `plan_id`, `amount`, `method`, `status` |
