"use client";

import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase, isMockMode } from "@/lib/supabase";
import { MOCK_USER_ID } from "@/mock/mockDb";

interface AuthUser {
  id: string;
  email: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signInWithEmail: (email: string) => Promise<void>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
}

const DEMO_KEY = "sumi.demo-session";
const DEMO_USER: AuthUser = { id: MOCK_USER_ID, email: "demo@example.test" };
const AuthContext = createContext<AuthContextValue | null>(null);

const toUser = (u: User | null | undefined): AuthUser | null =>
  u ? { id: u.id, email: u.email ?? null } : null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isMockMode) {
      setUser(localStorage.getItem(DEMO_KEY) ? DEMO_USER : null);
      setLoading(false);
      return;
    }
    const supabase = getSupabase();
    supabase.auth.getSession().then(({ data }) => {
      setUser(toUser(data.session?.user));
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(toUser(session?.user));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signInWithEmail = useCallback(async (email: string) => {
    const { error } = await getSupabase().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/feed` },
    });
    if (error) throw error;
  }, []);

  const signInDemo = useCallback(() => {
    localStorage.setItem(DEMO_KEY, "1");
    setUser(DEMO_USER);
  }, []);

  const signOut = useCallback(async () => {
    if (isMockMode) {
      localStorage.removeItem(DEMO_KEY);
      setUser(null);
      return;
    }
    await getSupabase().auth.signOut();
  }, []);

  const value = useMemo(
    () => ({ user, loading, signInWithEmail, signInDemo, signOut }),
    [user, loading, signInWithEmail, signInDemo, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>.");
  return ctx;
}
