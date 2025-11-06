import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth } from '../firebaseConfig';
// FIX: Updated Firebase imports to use the v9 compatibility library (`firebase/compat/*`) to resolve type errors and align with the v8-style syntax used throughout the component.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';

interface AuthContextType {
  currentUser: firebase.User | null;
  loading: boolean;
  signup: (email: string, password: string) => Promise<firebase.auth.UserCredential>;
  login: (email: string, password: string) => Promise<firebase.auth.UserCredential>;
  logout: () => Promise<void>;
  signInWithGoogle: () => Promise<firebase.auth.UserCredential>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // FIX: Updated User type to firebase.User for v8 compatibility.
  const [currentUser, setCurrentUser] = useState<firebase.User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // FIX: Updated to v8 onAuthStateChanged method.
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signup = (email: string, password: string) => {
    // FIX: Updated to v8 createUserWithEmailAndPassword method.
    return auth.createUserWithEmailAndPassword(email, password);
  };

  const login = (email: string, password: string) => {
    // FIX: Updated to v8 signInWithEmailAndPassword method.
    return auth.signInWithEmailAndPassword(email, password);
  };

  const logout = () => {
    // FIX: Updated to v8 signOut method.
    return auth.signOut();
  };

  const signInWithGoogle = () => {
    // FIX: Updated to v8 GoogleAuthProvider and signInWithPopup method.
    const provider = new firebase.auth.GoogleAuthProvider();
    return auth.signInWithPopup(provider);
  };

  const value = {
    currentUser,
    loading,
    signup,
    login,
    logout,
    signInWithGoogle,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};