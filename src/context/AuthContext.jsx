import React, { createContext, useContext, useState, useEffect } from 'react';
import { USERS_DATA } from '../data/users.js';

const STORAGE_KEYS = {
  USERS: 'streamflix_users_db',
  ACTIVE_USER: 'streamflix_active_session',
  WATCHLIST: 'streamflix_user_watchlist'
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedSession = localStorage.getItem(STORAGE_KEYS.ACTIVE_USER);
      return savedSession ? JSON.parse(savedSession) : null;
    } catch (err) {
      console.error('Failed to parse active session from localStorage', err);
      return null;
    }
  });

  // Seed default users in localStorage if not already present
  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(USERS_DATA));
      }
      if (!localStorage.getItem(STORAGE_KEYS.WATCHLIST)) {
        const initialWatchlist = {};
        USERS_DATA.forEach(u => {
          if (u.watchlist) initialWatchlist[u.id] = u.watchlist;
        });
        localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(initialWatchlist));
      }
    } catch (err) {
      console.error('LocalStorage Init Error:', err);
    }
  }, []);

  const getUsers = () => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      return data ? JSON.parse(data) : USERS_DATA;
    } catch {
      return USERS_DATA;
    }
  };

  const login = (email, password) => {
    const users = getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const foundUser = users.find(u => u.email.toLowerCase() === cleanEmail);

    if (!foundUser) {
      return { success: false, error: 'No account found with this email address.' };
    }

    if (foundUser.password !== password) {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }

    const sessionData = { ...foundUser };
    delete sessionData.password;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, JSON.stringify(sessionData));
    setUser(sessionData);
    return { success: true, user: sessionData };
  };

  const signup = (name, email, password) => {
    const users = getUsers();
    const cleanEmail = email.trim().toLowerCase();

    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password: password,
      avatar: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 500)}?w=150&auto=format&fit=crop&q=80`,
      watchlist: [],
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    const sessionData = { ...newUser };
    delete sessionData.password;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, JSON.stringify(sessionData));
    setUser(sessionData);

    return { success: true, user: sessionData };
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_USER);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
