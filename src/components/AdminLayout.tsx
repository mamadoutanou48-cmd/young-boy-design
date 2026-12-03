import { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';

interface AdminLayoutProps {
  restaurantName: string;
  onLogout: () => void;
  children: ReactNode;
}

export function AdminLayout({
  restaurantName,
  onLogout,
  children,
}: AdminLayoutProps) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-[44px] items-center whitespace-nowrap shrink-0 text-sm font-medium transition-colors border-b-2 ${
      isActive
        ? 'border-[#D4AF6A] text-[#F6F1E8]'
        : 'border-transparent text-[#B5A994] hover:text-[#F6F1E8]'
    }`;

  return (
    <div className="min-h-screen bg-[#17140F] text-[#F6F1E8]">
      {/* Barre supérieure 3 zones */}
      <header className="sticky top-0 z-30 border-b border-[#2D271E] bg-[#17140F]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:gap-8">
          <Link
            to="/"
            className="font-serif text-lg font-semibold tracking-tight text-[#F6F1E8] whitespace-nowrap shrink-0"
          >
            {restaurantName}
          </Link>

          <nav className="flex items-center gap-5 overflow-x-auto no-scrollbar sm:gap-7">
            <NavLink to="/admin" end className={linkClass}>
              Cuisine
            </NavLink>
            <NavLink to="/admin/menu" className={linkClass}>
              Carte &amp; Plats
            </NavLink>
            <NavLink to="/admin/qr" className={linkClass}>
              Codes QR
            </NavLink>
            <NavLink to="/admin/statistiques" className={linkClass}>
              Statistiques
            </NavLink>
            <Link
              to="/r/la-table-teranga/t/1"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center whitespace-nowrap shrink-0 text-sm font-medium text-[#D4AF6A] transition-colors hover:text-[#E5C68A]"
            >
              Menu Table 1
            </Link>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#352E24] bg-[#211C15] px-4 py-2 text-xs font-medium text-[#E8DFCE] transition-colors hover:border-[#D4AF6A] hover:text-[#F6F1E8] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        {children}
      </main>
    </div>
  );
}
