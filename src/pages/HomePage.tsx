import { Link } from 'react-router-dom';
import { ArrowRight, ChefHat, QrCode, Smartphone, UtensilsCrossed } from 'lucide-react';
import { useRestaurantData } from '../hooks/useRestaurantData';

export function HomePage() {
  const { state } = useRestaurantData();
  const { restaurant, tables, orders } = state;
  const activeOrdersCount = orders.filter((o) => o.status !== 'servie').length;

  return (
    <div className="min-h-screen bg-[#F6F1E8] text-[#17140F]">
      {/* Barre supérieure 3 zones */}
      <header className="border-b border-[#E6DCC8] bg-[#FFFCF6]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
          <Link
            to="/"
            className="font-serif text-xl font-semibold tracking-tight text-[#17140F] whitespace-nowrap shrink-0"
          >
            {restaurant.name}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5346]">
            <Link
              to={`/r/${restaurant.slug}/t/1`}
              className="hover:text-[#17140F] transition-colors whitespace-nowrap shrink-0"
            >
              Menu Table 1
            </Link>
            <Link
              to="/admin"
              className="hover:text-[#17140F] transition-colors whitespace-nowrap shrink-0"
            >
              Écran Cuisine
            </Link>
            <Link
              to="/admin/menu"
              className="hover:text-[#17140F] transition-colors whitespace-nowrap shrink-0"
            >
              Gestion Carte
            </Link>
            <Link
              to="/admin/qr"
              className="hover:text-[#17140F] transition-colors whitespace-nowrap shrink-0"
            >
              Codes QR
            </Link>
          </nav>

          <Link
            to="/admin"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#17140F] px-5 py-2.5 text-xs font-semibold text-[#F6F1E8] transition-colors hover:bg-[#2B251C] whitespace-nowrap shrink-0"
          >
            Ouvrir la cuisine
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 lg:py-16">
        {/* En-tête éditorial */}
        <section className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[#7A6234]">
              {restaurant.city} · Commande à table sans application
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-[#17140F] sm:text-5xl [text-wrap:balance]">
              L’hospitalité sénégalaise, du QR code à l’assiette.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C5346]">
              Vos convives scannent le code posé sur leur table, parcourent la carte en français,
              commandent en quelques secondes et suivent la préparation en direct depuis leur
              téléphone.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={`/r/${restaurant.slug}/t/1`}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#17140F] transition-colors hover:bg-[#DEC083]"
              >
                <Smartphone className="h-4 w-4" strokeWidth={1.75} />
                <span>Tester le menu client (Table 1)</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>

              <Link
                to="/admin"
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl border border-[#D8CCB6] bg-[#FFFCF6] px-6 py-3 text-sm font-semibold text-[#17140F] transition-colors hover:border-[#17140F]"
              >
                <ChefHat className="h-4 w-4" strokeWidth={1.75} />
                <span>Écran Cuisine ({activeOrdersCount} en cours)</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full overflow-hidden rounded-2xl border border-[#E6DCC8] bg-[#FFFCF6]">
              <img
                src="/src/assets/images/thieboudienne_rouge_1796201563554.jpg"
                alt="Thiéboudienne rouge royal servi à La Table Teranga"
                referrerPolicy="no-referrer"
                className="h-full min-h-[260px] w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Accès direct par table */}
        <section className="mt-14 border-t border-[#E6DCC8] pt-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#17140F]">
                Simuler un scan client par table
              </h2>
              <p className="mt-1.5 text-sm text-[#5C5346]">
                Choisissez une table pour ouvrir son menu dédié et envoyer une commande vers la
                cuisine.
              </p>
            </div>
            <Link
              to="/admin/qr"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#17140F] underline-offset-4 hover:underline"
            >
              <QrCode className="h-4 w-4 text-[#8C6D32]" strokeWidth={1.75} />
              <span>Imprimer les cartes QR en PDF</span>
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {tables.map((table) => (
              <Link
                key={table.id}
                to={`/r/${restaurant.slug}/t/${table.number}`}
                className="flex min-h-[56px] flex-col items-center justify-center rounded-2xl border border-[#E6DCC8] bg-[#FFFCF6] px-4 py-3 text-center transition-colors hover:border-[#D4AF6A] hover:bg-[#FAF5EB]"
              >
                <span className="text-xs text-[#6E6353]">Table</span>
                <span className="font-serif text-lg font-semibold text-[#17140F] tabular-nums">
                  N° {table.number}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Modules du prototype */}
        <section className="mt-14 grid grid-cols-1 gap-6 border-t border-[#E6DCC8] pt-12 md:grid-cols-3">
          <Link
            to="/admin"
            className="group rounded-2xl border border-[#E6DCC8] bg-[#FFFCF6] p-6 transition-colors hover:border-[#D4AF6A]"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#17140F] text-[#D4AF6A]">
              <ChefHat className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="font-serif text-xl font-semibold text-[#17140F]">
              Écran Cuisine en direct
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5346]">
              Trois colonnes (Nouvelles, En préparation, Prêtes), alerte sonore à chaque commande et
              mise en pause instantanée.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#17140F]">
              <span>Ouvrir l’écran tablette</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            to="/admin/menu"
            className="group rounded-2xl border border-[#E6DCC8] bg-[#FFFCF6] p-6 transition-colors hover:border-[#D4AF6A]"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#17140F] text-[#D4AF6A]">
              <UtensilsCrossed className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="font-serif text-xl font-semibold text-[#17140F]">
              Gestion de la Carte
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5346]">
              Ajoutez ou modifiez vos catégories et plats en FCFA, et basculez la disponibilité
              « Épuisé » en un geste.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#17140F]">
              <span>Gérer les plats</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            to="/admin/qr"
            className="group rounded-2xl border border-[#E6DCC8] bg-[#FFFCF6] p-6 transition-colors hover:border-[#D4AF6A]"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#17140F] text-[#D4AF6A]">
              <QrCode className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="font-serif text-xl font-semibold text-[#17140F]">
              Générateur de Codes QR
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5346]">
              Définissez le nombre de tables, prévisualisez chaque QR code et exportez vos cartes
              prêtes à imprimer en PDF.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#17140F]">
              <span>Créer les cartes QR</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </section>
      </main>
    </div>
  );
}
