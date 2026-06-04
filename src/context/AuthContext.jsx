import React, { createContext, useContext, useState, useEffect } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';

const AuthContext = createContext(null);

// Firebase configuration using Vite env vars
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if Firebase keys are fully configured
const isFirebaseConfigured =
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== 'YOUR_API_KEY' &&
  firebaseConfig.apiKey.trim() !== '';

let auth = null;
if (isFirebaseConfigured) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    console.log('Firebase Authentication initialized successfully.');
  } catch (error) {
    console.error('Error initializing Firebase:', error);
  }
} else {
  console.log('Firebase credentials not found. Operating in Demo/Mock Auth Mode.');
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(!auth);

  useEffect(() => {
    if (auth) {
      // Firebase auth listener
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        setUser(firebaseUser);
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Mock auth listener (Local Storage based)
      const mockUser = localStorage.getItem('demo_user');
      if (mockUser) {
        setUser({ email: mockUser, uid: 'mock-uid-' + mockUser });
      }
      setLoading(false);
      return () => {};
    }
  }, []);

  const login = async (email, password) => {
    if (auth) {
      return signInWithEmailAndPassword(auth, email, password);
    } else {
      // Mock logic: retrieve mock users database
      const users = JSON.parse(localStorage.getItem('demo_users') || '[]');
      const foundUser = users.find(u => u.email === email && u.password === password);
      
      if (!foundUser) {
        throw new Error('Invalid email or password (Demo Mode). Try signing up first!');
      }
      
      localStorage.setItem('demo_user', email);
      setUser({ email, uid: 'mock-uid-' + email });
      return { user: { email, uid: 'mock-uid-' + email } };
    }
  };

  const signup = async (email, password) => {
    if (auth) {
      return createUserWithEmailAndPassword(auth, email, password);
    } else {
      if (!email || !password || password.length < 6) {
        throw new Error('Password must be at least 6 characters (Demo Mode).');
      }
      
      const users = JSON.parse(localStorage.getItem('demo_users') || '[]');
      if (users.some(u => u.email === email)) {
        throw new Error('Email already registered (Demo Mode).');
      }
      
      // Save new user
      users.push({ email, password });
      localStorage.setItem('demo_users', JSON.stringify(users));
      
      // Auto login after sign up
      localStorage.setItem('demo_user', email);
      setUser({ email, uid: 'mock-uid-' + email });
      return { user: { email, uid: 'mock-uid-' + email } };
    }
  };

  const logout = async () => {
    if (auth) {
      return firebaseSignOut(auth);
    } else {
      localStorage.removeItem('demo_user');
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    isDemoMode,
    login,
    signup,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
