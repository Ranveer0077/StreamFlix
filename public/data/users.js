/**
 * StreamFlix - Pre-seeded Mock Users Dataset
 * Default demo users for client-side authentication testing.
 */

const USERS_DATA = [
  {
    id: "usr_101",
    name: "Alex Morgan",
    email: "user@streamflix.com",
    password: "password123",
    role: "user",
    status: "active",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    watchlist: ["mov_101", "ser_201", "mov_102"],
    createdAt: "2024-01-15T10:00:00.000Z"
  },
  {
    id: "usr_102",
    name: "Sophia Chen",
    email: "sophia@streamflix.com",
    password: "password123",
    role: "user",
    status: "active",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    watchlist: ["mov_105", "ser_203"],
    createdAt: "2024-02-20T14:30:00.000Z"
  }
];

if (typeof window !== 'undefined') {
  window.StreamFlixData = window.StreamFlixData || {};
  window.StreamFlixData.users = USERS_DATA;
}
