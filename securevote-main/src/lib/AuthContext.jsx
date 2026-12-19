import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured) { setAuthError({ type: 'configuration', message: 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your deployment environment.' }); setIsLoadingAuth(false); return undefined; }
    let alive = true;
    const loadProfile = async (authUser) => {
      if (!authUser) { if (alive) { setUser(null); setIsAuthenticated(false); } return; }
      const { data: profile, error } = await supabase.from('profiles').select('full_name,role').eq('id', authUser.id).maybeSingle();
      if (!alive) return;
      if (error) setAuthError({ type: 'profile', message: error.message }); else setAuthError(null);
      setUser({ ...authUser, full_name: profile?.full_name || authUser.user_metadata?.full_name || authUser.email, role: profile?.role || 'voter' });
      setIsAuthenticated(true);
    };
    supabase.auth.getSession().then(({ data, error }) => { if (error) setAuthError({ type: 'session', message: error.message }); return loadProfile(data?.session?.user ?? null); }).catch((e) => setAuthError({ type: 'session', message: e.message })).finally(() => { if (alive) setIsLoadingAuth(false); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { Promise.resolve().then(() => loadProfile(session?.user ?? null)).catch((e) => { if (alive) setAuthError({ type: 'profile', message: e.message }); }).finally(() => { if (alive) setIsLoadingAuth(false); }); });
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);

  const logout = async (redirect = true) => { if (!supabase) return; const { error } = await supabase.auth.signOut(); if (error) throw error; setUser(null); setIsAuthenticated(false); if (redirect) window.location.assign('/#/login'); };
  const navigateToLogin = () => window.location.assign('/#/login');
  return <AuthContext.Provider value={{ user, isAuthenticated, isLoadingAuth, isLoadingPublicSettings: false, authError, appPublicSettings: null, logout, navigateToLogin, checkAppState: async () => {} }}>{children}</AuthContext.Provider>;
};
export const useAuth = () => { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used within an AuthProvider'); return context; };
