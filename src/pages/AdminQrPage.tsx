import { useEffect, useState } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../components/AdminLayout';
import { AdminLoginGate } from '../components/AdminLoginGate';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useRestaurantData } from '../hooks/useRestaurantData';
import { downloadQrCardsPdf, generateQrDataUrl } from '../utils/pdfQr';

export function AdminQrPage() {
  const { isAuthenticated, login, logout } = useAdminAuth();
  const { state, repository } = useRestaurantData();
  const { restaurant, tables } = state;

  const [tableCountInput, setTableCountInput] = useState<string>(String(tables.length));
  const [restaurantNameInput, setRestaurantNameInput] = useState<string>(restaurant.name);
  const [qrMap, setQrMap] = useState<Record<number, string>>({});
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    setTableCountInput(String(tables.length));
  }, [tables.length]);

  useEffect(() => {
    setRestaurantNameInput(restaurant.name);
  }, [restaurant.name]);

  useEffect(() => {
    let active = true;
    const generateAll = async () => {
      const entries = await Promise.all(
        tables.map(async (t) => {
          const url = `${origin}/r/${restaurant.slug}/t/${t.number}`;
          const dataUrl = await generateQrDataUrl(url, 280);
          return [t.number, dataUrl] as const;
        })
      );
      if (active) {
        setQrMap(Object.fromEntries(entries));
      }
    };
    generateAll();
    return () => {
      active = false;
    };
  }, [tables, restaurant.slug, origin]);

  if (!isAuthenticated) {
    return <AdminLoginGate onLogin={login} />;
  }

  const handleApplyConfig = () => {
    const num = Number.parseInt(tableCountInput, 10);
    if (Number.isFinite(num) && num >= 1 && num <= 40) {
      repository.setTableCount(num);
    }
    if (restaurantNameInput.trim()) {
      repository.updateRestaurant({ name: restaurantNameInput.trim() });
    }
  };

  const handleDownloadAllPdf = async () => {
    setIsExporting(true);
    try {
      await downloadQrCardsPdf(
        restaurant.name,
        tables.map((t) => ({
          tableNumber: t.number,
          url: `${origin}/r/${restaurant.slug}/t/${t.number}`,
        })),
        `qr-tables-${restaurant.slug}.pdf`
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadSinglePdf = async (tableNumber: number) => {
    await downloadQrCardsPdf(
      restaurant.name,
      [
        {
          tableNumber,
          url: `${origin}/r/${restaurant.slug}/t/${tableNumber}`,
        },
      ],
      `qr-table-${tableNumber}.pdf`
    );
  };

  return (
    <AdminLayout restaurantName={restaurant.name} onLogout={logout}>
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#2D271E] pb-5 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#F6F1E8] sm:text-3xl">
            Générateur de Codes QR
          </h1>
          <p className="mt-1 text-sm text-[#B8AC97]">
            Configurez vos tables, prévisualisez chaque chevalet et téléchargez vos cartes
            imprimables en PDF.
          </p>
        </div>

        <button
          type="button"
          disabled={isExporting}
          onClick={handleDownloadAllPdf}
          className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#17140F] transition-colors hover:bg-[#DEC083] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" strokeWidth={2} />
          <span>
            {isExporting
              ? 'Génération du PDF…'
              : `Télécharger en PDF (${tables.length} tables)`}
          </span>
        </button>
      </div>

      {/* Panneau de paramétrage */}
      <section className="mb-8 rounded-2xl border border-[#2D271E] bg-[#1C1812] p-5">
        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="rest-name-qr"
              className="mb-1.5 block text-xs font-medium text-[#D8CEBC]"
            >
              Nom affiché sur les cartes
            </label>
            <input
              id="rest-name-qr"
              type="text"
              value={restaurantNameInput}
              onChange={(e) => setRestaurantNameInput(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#383127] bg-[#17140F] px-4 text-sm text-[#F6F1E8] focus:border-[#D4AF6A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="table-count-qr"
              className="mb-1.5 block text-xs font-medium text-[#D8CEBC]"
            >
              Nombre de tables (1 à 40)
            </label>
            <input
              id="table-count-qr"
              type="number"
              min={1}
              max={40}
              value={tableCountInput}
              onChange={(e) => setTableCountInput(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#383127] bg-[#17140F] px-4 text-sm text-[#F6F1E8] tabular-nums focus:border-[#D4AF6A] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleApplyConfig}
            className="min-h-[44px] rounded-xl border border-[#473D2E] bg-[#252018] px-5 py-2.5 text-sm font-semibold text-[#F6F1E8] transition-colors hover:border-[#D4AF6A]"
          >
            Appliquer et générer
          </button>
        </div>
      </section>

      {/* Aperçu des cartes QR imprimables */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tables.map((t) => {
          const tablePath = `/r/${restaurant.slug}/t/${t.number}`;
          const qrSrc = qrMap[t.number];

          return (
            <article
              key={t.id}
              className="flex flex-col rounded-2xl border border-[#322B21] bg-[#201C16] p-4"
            >
              {/* Aperçu fidèle de la carte imprimée (ivoire #FFFCF6 + encre #17140F + or #D4AF6A) */}
              <div className="flex flex-col items-center rounded-xl border border-[#E6DCC8] bg-[#FFFCF6] px-5 py-6 text-center text-[#17140F]">
                <div className="mb-3 h-0.5 w-14 bg-[#D4AF6A]" />
                <p className="font-serif text-lg font-semibold leading-tight">
                  {restaurant.name}
                </p>
                <p className="mt-1.5 text-xs font-bold tracking-wider text-[#8C6D32] tabular-nums">
                  TABLE N° {t.number}
                </p>

                <div className="my-4 rounded-xl border border-[#E6DCC8] bg-[#FFFCF6] p-2.5">
                  {qrSrc ? (
                    <img
                      src={qrSrc}
                      alt={`QR code pour la table ${t.number}`}
                      className="h-36 w-36 object-contain"
                    />
                  ) : (
                    <div className="flex h-36 w-36 items-center justify-center text-xs text-[#6E6353]">
                      Génération…
                    </div>
                  )}
                </div>

                <p className="font-serif text-base font-semibold">
                  Scannez pour commander
                </p>
                <p className="mt-1 text-[11px] text-[#6E6353]">
                  Menu sans application · Payer à table
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <Link
                  to={tablePath}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#3B3327] bg-[#17140F] px-3 text-xs font-medium text-[#E5DCCB] transition-colors hover:border-[#D4AF6A] hover:text-[#F6F1E8]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Tester</span>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDownloadSinglePdf(t.number)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2A241B] px-3 text-xs font-semibold text-[#D4AF6A] transition-colors hover:bg-[#352D22]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </AdminLayout>
  );
}
