import { useEffect, useMemo, useState } from 'react';
import { Bell, BellOff, PauseCircle, PlayCircle, RotateCcw } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { AdminLoginGate } from '../components/AdminLoginGate';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useRestaurantData } from '../hooks/useRestaurantData';
import type { Order, OrderStatus } from '../types/database';
import {
  formatElapsedSince,
  formatFCFA,
  formatRelativeMinutes,
} from '../utils/format';
import { playKitchenChime, unlockKitchenAudio } from '../utils/sound';

interface ColumnConfig {
  status: OrderStatus;
  title: string;
  actionLabel: string;
  nextStatus: OrderStatus;
  emptyText: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    status: 'recue',
    title: 'Nouvelles',
    actionLabel: 'Accepter',
    nextStatus: 'en_preparation',
    emptyText: 'Aucune nouvelle commande en attente.',
  },
  {
    status: 'en_preparation',
    title: 'En préparation',
    actionLabel: 'Marquer prête',
    nextStatus: 'prete',
    emptyText: 'Aucun plat actuellement au feu.',
  },
  {
    status: 'prete',
    title: 'Prêtes',
    actionLabel: 'Servie',
    nextStatus: 'servie',
    emptyText: 'Aucune assiette en attente de service.',
  },
];

export function AdminKitchenPage() {
  const { isAuthenticated, login, logout } = useAdminAuth();
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [recentAlertCode, setRecentAlertCode] = useState<string | null>(null);

  const { state, repository } = useRestaurantData({
    onNewOrder: (orderId) => {
      if (soundEnabled) {
        playKitchenChime();
      }
      const created = repository.getState().orders.find((o) => o.id === orderId);
      if (created) {
        setRecentAlertCode(`${created.order_code} · Table N° ${created.table_number}`);
      }
    },
  });

  // Rafraîchir le chronomètre chaque seconde
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Déverrouiller l'audio Web Audio dès la première interaction sur la tablette cuisine
  useEffect(() => {
    if (!isAuthenticated) return;
    const handlePointer = () => unlockKitchenAudio();
    window.addEventListener('pointerdown', handlePointer, { once: true });
    return () => window.removeEventListener('pointerdown', handlePointer);
  }, [isAuthenticated]);

  // Effacer la bannière de notification après quelques secondes
  useEffect(() => {
    if (!recentAlertCode) return;
    const t = window.setTimeout(() => setRecentAlertCode(null), 6000);
    return () => window.clearTimeout(t);
  }, [recentAlertCode]);

  const ordersByStatus = useMemo(() => {
    const grouped: Record<OrderStatus, Order[]> = {
      recue: [],
      en_preparation: [],
      prete: [],
      servie: [],
    };
    state.orders.forEach((order) => {
      grouped[order.status].push(order);
    });
    // Les plus anciennes en haut dans la file cuisine pour respecter l'ordre d'arrivée
    grouped.recue.sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    grouped.en_preparation.sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    grouped.prete.sort(
      (a, b) => new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime()
    );
    return grouped;
  }, [state.orders]);

  if (!isAuthenticated) {
    return <AdminLoginGate onLogin={login} />;
  }

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      unlockKitchenAudio();
      playKitchenChime();
    }
  };

  const togglePause = () => {
    repository.updateRestaurant({
      orders_paused: !state.restaurant.orders_paused,
    });
  };

  return (
    <AdminLayout restaurantName={state.restaurant.name} onLogout={logout}>
      {/* Barre d'outils cuisine */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#2D271E] pb-5 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#F6F1E8] sm:text-3xl">
            Écran Cuisine
          </h1>
          <p className="mt-1 text-sm text-[#B8AC97] tabular-nums">
            {ordersByStatus.recue.length} nouvelle(s) ·{' '}
            {ordersByStatus.en_preparation.length} en préparation ·{' '}
            {ordersByStatus.prete.length} prête(s)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleSound}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              soundEnabled
                ? 'border-[#3E362A] bg-[#211C15] text-[#F6F1E8] hover:border-[#D4AF6A]'
                : 'border-[#3E362A] bg-[#1C1812] text-[#8E8371]'
            }`}
          >
            {soundEnabled ? (
              <Bell className="h-4 w-4 text-[#D4AF6A]" strokeWidth={1.75} />
            ) : (
              <BellOff className="h-4 w-4" strokeWidth={1.75} />
            )}
            <span>{soundEnabled ? 'Alerte sonore active' : 'Son coupé'}</span>
          </button>

          <button
            type="button"
            onClick={togglePause}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              state.restaurant.orders_paused
                ? 'bg-[#D4AF6A] text-[#17140F] hover:bg-[#DEC083]'
                : 'border border-[#473D2E] bg-[#252018] text-[#F6F1E8] hover:border-[#D4AF6A]'
            }`}
          >
            {state.restaurant.orders_paused ? (
              <>
                <PlayCircle className="h-4 w-4" strokeWidth={1.75} />
                <span>Reprendre les commandes</span>
              </>
            ) : (
              <>
                <PauseCircle className="h-4 w-4 text-[#D4AF6A]" strokeWidth={1.75} />
                <span>Mettre les commandes en pause</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => repository.resetDemoData()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#352E24] bg-[#1C1812] px-4 py-2 text-xs font-medium text-[#B8AC97] transition-colors hover:border-[#D4AF6A] hover:text-[#F6F1E8] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            <span>Réinitialiser démo</span>
          </button>
        </div>
      </div>

      {/* Alerte nouvelle commande */}
      {recentAlertCode && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-[#D4AF6A] bg-[#262016] px-5 py-3.5 text-sm text-[#F6F1E8]"
        >
          <span>
            Nouvelle commande reçue :{' '}
            <strong className="text-[#D4AF6A]">{recentAlertCode}</strong>
          </span>
          <button
            type="button"
            onClick={() => setRecentAlertCode(null)}
            className="min-h-[44px] px-2 text-xs font-medium text-[#C2B7A3] hover:text-[#F6F1E8]"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Tableau à 3 colonnes */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const list = ordersByStatus[col.status];
          return (
            <section
              key={col.status}
              aria-label={col.title}
              className="flex flex-col rounded-2xl border border-[#2D271E] bg-[#1C1812] p-4"
            >
              <div className="mb-4 flex items-center justify-between border-b border-[#2D271E] pb-3">
                <h2 className="font-serif text-xl font-semibold text-[#F6F1E8]">
                  {col.title}
                </h2>
                <span className="text-sm font-semibold text-[#D4AF6A] tabular-nums">
                  {list.length}
                </span>
              </div>

              {list.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#2F2920] p-8 text-center text-sm text-[#857A69]">
                  {col.emptyText}
                </div>
              ) : (
                <div className="space-y-4">
                  {list.map((order) => {
                    const orderTotal = order.items.reduce(
                      (sum, line) => sum + line.unit_price * line.quantity,
                      0
                    );
                    const elapsed = formatElapsedSince(order.created_at, nowMs);
                    const relative = formatRelativeMinutes(order.created_at, nowMs);

                    return (
                      <article
                        key={order.id}
                        className="rounded-2xl border border-[#362F24] bg-[#231E17] p-4"
                      >
                        <div className="flex items-start justify-between gap-3 border-b border-[#322B21] pb-3">
                          <div>
                            <div className="flex items-center gap-2 text-xs text-[#BFB39F]">
                              <span className="font-semibold text-[#D4AF6A] tabular-nums">
                                {order.order_code}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{relative}</span>
                            </div>
                            <h3 className="mt-1 font-serif text-xl font-semibold text-[#F6F1E8] tabular-nums">
                              Table N° {order.table_number}
                            </h3>
                          </div>

                          <div className="text-right">
                            <span className="text-sm font-semibold text-[#F6F1E8] tabular-nums">
                              {elapsed}
                            </span>
                            <p className="mt-0.5 text-xs text-[#A89C88]">Temps écoulé</p>
                          </div>
                        </div>

                        <ul className="mt-3 space-y-2">
                          {order.items.map((line) => (
                            <li key={line.id} className="text-sm text-[#F6F1E8]">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-medium">
                                  <span className="mr-1.5 font-semibold text-[#D4AF6A] tabular-nums">
                                    {line.quantity} ×
                                  </span>
                                  {line.item_name}
                                </span>
                              </div>
                              {line.precision && (
                                <p className="mt-0.5 pl-6 text-xs text-[#D4AF6A]">
                                  Précision : {line.precision}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>

                        {order.customer_note && (
                          <div className="mt-3 rounded-xl border border-[#3B3327] bg-[#1A1611] px-3.5 py-2.5 text-xs leading-relaxed text-[#E8DFCE]">
                            <span className="font-semibold text-[#D4AF6A]">
                              Précision client :{' '}
                            </span>
                            {order.customer_note}
                          </div>
                        )}

                        <div className="mt-4 flex items-center justify-between border-t border-[#322B21] pt-3 text-xs">
                          <button
                            type="button"
                            onClick={() => repository.markOrderPaid(order.id)}
                            className="min-h-[44px] text-left font-medium text-[#BFB39F] underline-offset-4 hover:text-[#F6F1E8] hover:underline"
                          >
                            {order.payment_status === 'regle'
                              ? 'Paiement : Réglé à table'
                              : 'Paiement : À payer à table'}
                          </button>
                          <span className="font-semibold text-[#F6F1E8] tabular-nums">
                            {formatFCFA(orderTotal)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            repository.updateOrderStatus(order.id, col.nextStatus)
                          }
                          className={`mt-3 min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                            col.status === 'recue'
                              ? 'bg-[#D4AF6A] text-[#17140F] hover:bg-[#DEC083]'
                              : 'bg-[#F6F1E8] text-[#17140F] hover:bg-[#E7DEC9]'
                          }`}
                        >
                          {col.actionLabel}
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Historique récent des commandes servies */}
      {ordersByStatus.servie.length > 0 && (
        <section className="mt-8 rounded-2xl border border-[#2D271E] bg-[#1C1812] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-[#F6F1E8]">
              Commandes servies ({ordersByStatus.servie.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#2D271E] text-xs text-[#9E927E]">
                  <th className="py-2.5 pr-4 font-medium">Commande</th>
                  <th className="py-2.5 pr-4 font-medium">Table</th>
                  <th className="py-2.5 pr-4 font-medium">Articles</th>
                  <th className="py-2.5 pr-4 font-medium">Règlement</th>
                  <th className="py-2.5 text-right font-medium">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#28221A]">
                {ordersByStatus.servie.map((order) => {
                  const total = order.items.reduce(
                    (s, l) => s + l.unit_price * l.quantity,
                    0
                  );
                  return (
                    <tr key={order.id} className="text-[#E5DCCB]">
                      <td className="py-3 pr-4 font-medium tabular-nums">
                        {order.order_code}
                      </td>
                      <td className="py-3 pr-4 tabular-nums">
                        Table N° {order.table_number}
                      </td>
                      <td className="py-3 pr-4 text-xs text-[#BFB39F]">
                        {order.items
                          .map((i) => `${i.quantity}× ${i.item_name}`)
                          .join(', ')}
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          onClick={() => repository.markOrderPaid(order.id)}
                          className={`min-h-[44px] text-xs font-medium underline-offset-4 hover:underline ${
                            order.payment_status === 'regle'
                              ? 'text-[#D4AF6A]'
                              : 'text-[#BFB39F]'
                          }`}
                        >
                          {order.payment_status === 'regle'
                            ? 'Réglé à table'
                            : 'Marquer réglé'}
                        </button>
                      </td>
                      <td className="py-3 text-right font-semibold tabular-nums">
                        {formatFCFA(total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </AdminLayout>
  );
}
