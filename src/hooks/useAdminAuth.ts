import { useCallback, useState } from 'react';
import { DEFAULT_RESTAURANT_ID } from '../data/seed';
import type { AdminSession } from '../types/database';

const ADMIN_SESSION_KEY = 'teranga_admin_session_v1';

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'chef@tableteranga.sn',
  password: 'teranga2026',
};

function readSession(): AdminSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    return parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

export function useAdminAuth() {
  const [session, setSession] = useState<AdminSession | null>(() => readSession());

  const login = useCallback((email: string, password: string): { ok: boolean; error?: string } => {
    const normalizedEmail = email.trim().toLowerCase();
    const expectedEmail = DEMO_ADMIN_CREDENTIALS.email.toLowerCase();

    if (!normalizedEmail || !password) {
      return { ok: false, error: 'Veuillez renseigner votre adresse e-mail et votre mot de passe.' };
    }

    if (normalizedEmail !== expectedEmail || password !== DEMO_ADMIN_CREDENTIALS.password) {
      return {
        ok: false,
        error: 'Identifiants incorrects. Utilisez les accès de démonstration ci-dessous.',
      };
    }

    const nextSession: AdminSession = {
      email: normalizedEmail,
      restaurant_id: DEFAULT_RESTAURANT_ID,
      signed_in_at: new Date().toISOString(),
    };
    window.localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(ADMIN_SESSION_KEY);
    setSession(null);
  }, []);

  return {
    session,
    isAuthenticated: Boolean(session),
    login,
    logout,
  };
}
