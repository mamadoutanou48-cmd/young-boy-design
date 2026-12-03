import { FormEvent, useState } from 'react';
import { Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEMO_ADMIN_CREDENTIALS } from '../hooks/useAdminAuth';

interface AdminLoginGateProps {
  onLogin: (email: string, password: string) => { ok: boolean; error?: string };
}

export function AdminLoginGate({ onLogin }: AdminLoginGateProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onLogin(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Connexion refusée.');
    } else {
      setError(null);
    }
  };

  const fillDemo = () => {
    setEmail(DEMO_ADMIN_CREDENTIALS.email);
    setPassword(DEMO_ADMIN_CREDENTIALS.password);
    setError(null);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#17140F] px-4 py-10 text-[#F6F1E8]">
      <div className="w-full max-w-md rounded-2xl border border-[#2F2920] bg-[#201C16] p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF6A]/40 bg-[#17140F] text-[#D4AF6A]">
            <Lock className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-xs font-medium text-[#D4AF6A]">Espace professionnel</p>
            <h1 className="font-serif text-2xl font-semibold text-[#F6F1E8]">
              Connexion Cuisine & Gestion
            </h1>
          </div>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-[#C2B7A3]">
          Accédez à l’écran cuisine en direct, à la gestion des plats et aux cartes QR des tables.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-medium text-[#D8CEBC]"
            >
              Adresse e-mail
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chef@tableteranga.sn"
              className="min-h-[44px] w-full rounded-xl border border-[#383127] bg-[#17140F] px-4 text-sm text-[#F6F1E8] placeholder:text-[#786F60] focus:border-[#D4AF6A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-medium text-[#D8CEBC]"
            >
              Mot de passe
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-[44px] w-full rounded-xl border border-[#383127] bg-[#17140F] px-4 text-sm text-[#F6F1E8] placeholder:text-[#786F60] focus:border-[#D4AF6A] focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#9B3B3B] bg-[#361A1A] px-4 py-3 text-xs text-[#F8D0D0]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="min-h-[46px] w-full rounded-xl bg-[#D4AF6A] px-5 py-2.5 text-sm font-semibold text-[#17140F] transition-colors hover:bg-[#DEC083] active:scale-[0.99]"
          >
            Se connecter
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-[#2F2920] bg-[#17140F] p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-[#BFB39F]">
              <p className="font-medium text-[#F6F1E8]">Accès de démonstration</p>
              <p className="mt-1 tabular-nums">E-mail : {DEMO_ADMIN_CREDENTIALS.email}</p>
              <p className="tabular-nums">Mot de passe : {DEMO_ADMIN_CREDENTIALS.password}</p>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="min-h-[44px] shrink-0 rounded-xl border border-[#3E362B] px-3.5 py-2 text-xs font-medium text-[#D4AF6A] transition-colors hover:border-[#D4AF6A] hover:bg-[#241F18] whitespace-nowrap"
            >
              Préremplir
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center text-xs font-medium text-[#B8AC97] underline-offset-4 hover:text-[#F6F1E8] hover:underline"
          >
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
