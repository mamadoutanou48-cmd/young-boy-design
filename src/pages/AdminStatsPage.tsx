import { useMemo, useState } from 'react';
import { BarChart3, Receipt, TrendingUp, Utensils } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { AdminLoginGate } from '../components/AdminLoginGate';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useRestaurantData } from '../hooks/useRestaurantData';
import { formatFCFA, ORDER_STATUS_META } from '../utils/format';

function isSameLocalDay(isoDate: string, referenceDate: Date): boolean {
  const d = new Date(isoDate);
  return (
    d.getFullYear() === referenceDate.getFullYear() &&
    d.getMonth() === referenceDate.getMonth() &&
    d.getDate() === referenceDate.getDate()
  );
}

interface TopDishStat {
  key: string;
  name: string;
  categoryName: string;
  quantity: number;
  revenue: number;
}

export function AdminStatsPage() {
  const { isAuthenticated, login, logout } = useAdminAuth();
  const { state } = useRestaurantData();
  const { restaurant, orders, items, categories } = state;

  const [period, setPeriod] = useState<'today' | 'all'>('today');

  const filteredOrders = useMemo(() => {
    if (period === 'all') return orders;
    const today = new Date();
    return orders.filter((order) => isSameLocalDay(order.created_at, today));
  }, [orders, period]);

  const stats = useMemo(() => {
    const totalOrders = filteredOrders.length;
    let totalRevenue = 0;
    let servedCount = 0;
    let settledRevenue = 0;

    const categoryById = new Map<string, string>();
    categories.forEach((c) => categoryById.set(c.id, c.name));

    const itemCategoryById = new Map<string, string>();
    items.forEach((it) => {
      itemCategoryById.set(it.id, categoryById.get(it.category_id) ?? 'Spécialité');
    });

    const dishTotals = new Map<string, TopDishStat>();

    filteredOrders.forEach((order) => {
      if (order.status === 'servie') {
        servedCount += 1;
      }

      const orderSum = order.items.reduce(
        (sum, line) => sum + line.unit_price * line.quantity,
        0
      );
      totalRevenue += orderSum;
      if (order.payment_status === 'regle') {
        settledRevenue += orderSum;
      }

      order.items.forEach((line) => {
        const key = line.item_id || line.item_name;
        const existing = dishTotals.get(key);
        const lineRevenue = line.unit_price * line.quantity;
        if (existing) {
          existing.quantity += line.quantity;
          existing.revenue += lineRevenue;
        } else {
          dishTotals.set(key, {
            key,
            name: line.item_name,
            categoryName: itemCategoryById.get(line.item_id) ?? 'Spécialité',
            quantity: line.quantity,
            revenue: lineRevenue,
          });
        }
      });
    });

    const topThreeDishes = Array.from(dishTotals.values())
      .sort((a, b) => {
        if (b.quantity !== a.quantity) return b.quantity - a.quantity;
        if (b.revenue !== a.revenue) return b.revenue - a.revenue;
        return a.name.localeCompare(b.name, 'fr');
      })
      .slice(0, 3);

    const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    return {
      totalOrders,
      totalRevenue,
      servedCount,
      activeCount: totalOrders - servedCount,
      settledRevenue,
      averageOrderValue,
      topThreeDishes,
    };
  }, [filteredOrders, items, categories]);

  if (!isAuthenticated) {
    return <AdminLoginGate onLogin={login} />;
  }

  const maxTopQuantity = stats.topThreeDishes[0]?.quantity ?? 1;
  const formattedToday = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <AdminLayout restaurantName={restaurant.name} onLogout={logout}>
      {/* En-tête de page */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#2D271E] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium capitalize text-[#D4AF6A]">{formattedToday}</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[#F6F1E8] sm:text-3xl">
            Statistiques de service
          </h1>
          <p className="mt-1 text-sm text-[#B8AC97]">
            Suivi dynamique des commandes et du chiffre d’affaires calculés depuis les ventes
            enregistrées.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-xl border border-[#352E24] bg-[#1C1812] p-1 self-start sm:self-auto"
          role="group"
          aria-label="Période des statistiques"
        >
          <button
            type="button"
            onClick={() => setPeriod('today')}
            className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              period === 'today'
                ? 'bg-[#D4AF6A] text-[#17140F]'
                : 'text-[#B8AC97] hover:text-[#F6F1E8]'
            }`}
          >
            Aujourd’hui
          </button>
          <button
            type="button"
            onClick={() => setPeriod('all')}
            className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              period === 'all'
                ? 'bg-[#D4AF6A] text-[#17140F]'
                : 'text-[#B8AC97] hover:text-[#F6F1E8]'
            }`}
          >
            Toutes les commandes
          </button>
        </div>
      </div>

      {/* Indicateurs clés */}
      <section
        aria-label="Indicateurs principaux"
        className="grid grid-cols-1 gap-5 md:grid-cols-3"
      >
        <article className="rounded-2xl border border-[#322B21] bg-[#201C16] p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#BFB39F]">
              Nombre total de commandes
            </span>
            <Receipt className="h-4 w-4 text-[#D4AF6A]" strokeWidth={1.75} />
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-[#F6F1E8] tabular-nums">
            {stats.totalOrders}
          </p>
          <p className="mt-3 text-xs text-[#A89C88] tabular-nums">
            {stats.activeCount} en cours · {stats.servedCount} servie(s)
          </p>
        </article>

        <article className="rounded-2xl border border-[#322B21] bg-[#201C16] p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#BFB39F]">
              Chiffre d’affaires cumulé
            </span>
            <TrendingUp className="h-4 w-4 text-[#D4AF6A]" strokeWidth={1.75} />
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-[#D4AF6A] tabular-nums">
            {formatFCFA(stats.totalRevenue)}
          </p>
          <p className="mt-3 text-xs text-[#A89C88] tabular-nums">
            Panier moyen : {formatFCFA(stats.averageOrderValue)}
          </p>
        </article>

        <article className="rounded-2xl border border-[#322B21] bg-[#201C16] p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#BFB39F]">
              Encaissement à table
            </span>
            <BarChart3 className="h-4 w-4 text-[#D4AF6A]" strokeWidth={1.75} />
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-[#F6F1E8] tabular-nums">
            {formatFCFA(stats.settledRevenue)}
          </p>
          <p className="mt-3 text-xs text-[#A89C88] tabular-nums">
            En attente : {formatFCFA(Math.max(0, stats.totalRevenue - stats.settledRevenue))}
          </p>
        </article>
      </section>

      {/* Classement des 3 plats les plus commandés */}
      <section className="mt-8 rounded-2xl border border-[#322B21] bg-[#1C1812] p-6">
        <div className="flex flex-col justify-between gap-2 border-b border-[#2D271E] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#F6F1E8]">
              Top 3 des plats les plus commandés
            </h2>
            <p className="mt-1 text-xs text-[#A89C88]">
              {period === 'today'
                ? 'Classement établi sur les commandes passées aujourd’hui.'
                : 'Classement établi sur l’ensemble des commandes enregistrées.'}
            </p>
          </div>
          <span className="text-xs font-medium text-[#D4AF6A] tabular-nums">
            {stats.topThreeDishes.length} / 3 affichés
          </span>
        </div>

        {stats.topThreeDishes.length === 0 ? (
          <div className="py-12 text-center">
            <Utensils className="mx-auto h-7 w-7 text-[#8C6D32]" strokeWidth={1.5} />
            <p className="mt-3 font-serif text-lg font-semibold text-[#F6F1E8]">
              Aucune commande enregistrée pour cette période
            </p>
            <p className="mt-1 text-sm text-[#A89C88]">
              Dès qu’un client envoie une commande depuis sa table, le classement se mettra à jour.
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-[#2A241B]">
            {stats.topThreeDishes.map((dish, index) => {
              const barPercent = Math.max(
                12,
                Math.round((dish.quantity / maxTopQuantity) * 100)
              );

              return (
                <div
                  key={dish.key}
                  className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4 sm:items-center">
                    <span className="font-serif text-2xl font-semibold text-[#D4AF6A] tabular-nums">
                      0{index + 1}.
                    </span>
                    <div>
                      <p className="text-base font-semibold text-[#F6F1E8]">
                        {dish.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#A89C88]">
                        {dish.categoryName} ·{' '}
                        <span className="tabular-nums">
                          {formatFCFA(dish.revenue)} générés
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:min-w-[260px] sm:justify-end">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#2B251C] sm:max-w-[160px]">
                      <div
                        className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                        style={{ width: `${barPercent}%` }}
                      />
                    </div>
                    <span className="min-w-[95px] text-right text-sm font-semibold text-[#F6F1E8] tabular-nums">
                      {dish.quantity} {dish.quantity > 1 ? 'commandés' : 'commandé'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Détail des commandes de la période */}
      {filteredOrders.length > 0 && (
        <section className="mt-8 rounded-2xl border border-[#322B21] bg-[#1C1812] p-6">
          <h2 className="font-serif text-xl font-semibold text-[#F6F1E8]">
            Détail des commandes ({filteredOrders.length})
          </h2>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#2D271E] text-xs text-[#9E927E]">
                  <th className="py-2.5 pr-4 font-medium">Référence</th>
                  <th className="py-2.5 pr-4 font-medium">Table</th>
                  <th className="py-2.5 pr-4 font-medium">Statut</th>
                  <th className="py-2.5 pr-4 font-medium">Articles</th>
                  <th className="py-2.5 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#28221A]">
                {filteredOrders.map((order) => {
                  const total = order.items.reduce(
                    (sum, line) => sum + line.unit_price * line.quantity,
                    0
                  );
                  const count = order.items.reduce(
                    (sum, line) => sum + line.quantity,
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
                      <td className="py-3 pr-4 text-xs text-[#D4AF6A]">
                        {ORDER_STATUS_META[order.status].label}
                      </td>
                      <td className="py-3 pr-4 text-xs text-[#BFB39F] tabular-nums">
                        {count} {count > 1 ? 'articles' : 'article'}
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
