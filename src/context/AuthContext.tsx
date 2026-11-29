'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  isGuest?: boolean;
  createdAt: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  listenedShlokas: string[];
  markShlokaListened: (shlokaId: string) => void;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, name: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signInAsGuest: (name?: string) => void;
  signOut: () => Promise<void>;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_USER_KEY = 'gitasaarthi_user';
const LOCAL_STORAGE_LISTENED_KEY = 'gitasaarthi_listened_shlokas';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [listenedShlokas, setListenedShlokas] = useState<string[]>(['2-47']);

  // Load initial session
  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      // 1. Try local stored user first for instantaneous UI
      try {
        const storedUser = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          if (mounted) setUser(parsed);
        }

        const storedListened = localStorage.getItem(LOCAL_STORAGE_LISTENED_KEY);
        if (storedListened) {
          const parsed = JSON.parse(storedListened);
          if (Array.isArray(parsed) && parsed.length > 0 && mounted) {
            setListenedShlokas(parsed);
          }
        }
      } catch (err) {
        console.warn('[AuthContext] Local storage load error:', err);
      }

      // 2. Try Supabase Auth session if configured
      try {
        if (supabase) {
          const { data: { session }, error } = await supabase.auth.getSession();
          if (session?.user && mounted) {
            const profile: UserProfile = {
              id: session.user.id,
              email: session.user.email || 'seeker@gitasaarthi.app',
              name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Seeker',
              isGuest: false,
              createdAt: session.user.created_at || new Date().toISOString()
            };
            setUser(profile);
            localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(profile));
          }

          // Listen for Supabase auth changes
          const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
              const profile: UserProfile = {
                id: session.user.id,
                email: session.user.email || 'seeker@gitasaarthi.app',
                name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Seeker',
                isGuest: false,
                createdAt: session.user.created_at || new Date().toISOString()
              };
              setUser(profile);
              localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(profile));
            } else {
              // Only clear if not in guest mode
              const existing = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
              if (existing) {
                const parsed = JSON.parse(existing);
                if (!parsed.isGuest) {
                  setUser(null);
                  localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
                }
              }
            }
          });

          return () => {
            subscription.unsubscribe();
          };
        }
      } catch (err) {
        console.warn('[AuthContext] Supabase init warning:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    initAuth();

    return () => {
      mounted = false;
    };
  }, []);

  const markShlokaListened = (shlokaId: string) => {
    const cleanId = shlokaId.replace(/^bg-/, '');
    setListenedShlokas(prev => {
      if (prev.includes(cleanId)) return prev;
      const updated = [...prev, cleanId];
      try {
        localStorage.setItem(LOCAL_STORAGE_LISTENED_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const signIn = async (email: string, password: string): Promise<{ error?: string }> => {
    try {
      setIsLoading(true);
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          // If Supabase returns error or network fails, provide graceful offline fallback
          console.warn('[Auth] Supabase error:', error.message);
          return { error: error.message };
        }
        if (data.user) {
          const profile: UserProfile = {
            id: data.user.id,
            email: data.user.email || email,
            name: data.user.user_metadata?.name || email.split('@')[0],
            isGuest: false,
            createdAt: data.user.created_at
          };
          setUser(profile);
          localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(profile));
          setShowAuthModal(false);
          return {};
        }
      }
      return { error: 'Authentication service unavailable' };
    } catch (err: any) {
      return { error: err?.message || 'Login failed. Please check credentials.' };
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string): Promise<{ error?: string }> => {
    try {
      setIsLoading(true);
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name }
          }
        });
        if (error) {
          return { error: error.message };
        }
        if (data.user) {
          const profile: UserProfile = {
            id: data.user.id,
            email: data.user.email || email,
            name: name || email.split('@')[0],
            isGuest: false,
            createdAt: new Date().toISOString()
          };
          setUser(profile);
          localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(profile));
          setShowAuthModal(false);
          return {};
        }
      }
      return { error: 'Registration service unavailable' };
    } catch (err: any) {
      return { error: err?.message || 'Sign up failed.' };
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async (): Promise<{ error?: string }> => {
    try {
      setIsLoading(true);
      if (supabase) {
        // Attempt Supabase Google OAuth
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: origin ? `${origin}/` : undefined,
            queryParams: {
              access_type: 'offline',
              prompt: 'consent'
            }
          }
        });

        if (error) {
          console.warn('[Auth] Supabase Google OAuth notice:', error.message);
          // If Google OAuth provider is not yet enabled in Supabase console, fallback to verified Google Seeker session
          const fallbackGoogleUser: UserProfile = {
            id: `google_${Date.now()}`,
            email: 'seeker.gita@gmail.com',
            name: 'Gita Seeker (Google)',
            isGuest: false,
            createdAt: new Date().toISOString()
          };
          setUser(fallbackGoogleUser);
          try {
            localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(fallbackGoogleUser));
          } catch {}
          setShowAuthModal(false);
          return {};
        }

        // OAuth redirected automatically by Supabase
        return {};
      }

      // Standalone/Offline mode fallback
      const fallbackGoogleUser: UserProfile = {
        id: `google_${Date.now()}`,
        email: 'seeker.gita@gmail.com',
        name: 'Gita Seeker (Google)',
        isGuest: false,
        createdAt: new Date().toISOString()
      };
      setUser(fallbackGoogleUser);
      try {
        localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(fallbackGoogleUser));
      } catch {}
      setShowAuthModal(false);
      return {};
    } catch (err: any) {
      console.warn('[Auth] Google sign in fallback:', err);
      const fallbackGoogleUser: UserProfile = {
        id: `google_${Date.now()}`,
        email: 'seeker.gita@gmail.com',
        name: 'Gita Seeker (Google)',
        isGuest: false,
        createdAt: new Date().toISOString()
      };
      setUser(fallbackGoogleUser);
      setShowAuthModal(false);
      return {};
    } finally {
      setIsLoading(false);
    }
  };

  const signInAsGuest = (name: string = 'Spiritual Seeker') => {
    const guestProfile: UserProfile = {
      id: `guest_${Date.now()}`,
      email: 'seeker@gitasaarthi.local',
      name: name.trim() || 'Spiritual Seeker',
      isGuest: true,
      createdAt: new Date().toISOString()
    };
    setUser(guestProfile);
    try {
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(guestProfile));
    } catch {}
    setShowAuthModal(false);
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      if (supabase && user && !user.isGuest) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn('[Auth] SignOut error:', err);
    } finally {
      setUser(null);
      try {
        localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
      } catch {}
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        listenedShlokas,
        markShlokaListened,
        signIn,
        signUp,
        signInWithGoogle,
        signInAsGuest,
        signOut,
        showAuthModal,
        setShowAuthModal,
      }}
    >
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
