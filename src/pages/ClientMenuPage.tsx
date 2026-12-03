import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Utensils,
  X,
} from 'lucide-react';
import { DishPhoto } from '../components/DishPhoto';
import { useRestaurantData } from '../hooks/useRestaurantData';
import type { CartItem, MenuItem, OrderStatus } from '../types/database';
import { formatFCFA, ORDER_STATUS_META } from '../utils/format';

const ORDER_STEPS: OrderStatus[] = ['recue', 'en_preparation', 'prete', 'servie'];

function activeOrderStorageKey(tableNumber: number): string {
  return `teranga_active_order_table_${tableNumber}`;
}

export function ClientMenuPage() {
  const { table } = useParams<{ restaurant: string; table: string }>();
  const parsedTable = Number.parseInt(table ?? '1', 10);
  const tableNumber = Number.isFinite(parsedTable) && parsedTable > 0 ? parsedTable : 1;

  const { state, repository } = useRestaurantData();
  const { restaurant, categories, items, orders } = state;

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerNote, setCustomerNote] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'menu' | 'tracking'>('menu');

  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(activeOrderStorageKey(tableNumber));
  });

  // Synchroniser l'identifiant de commande suivie si l'utilisateur change de table
  useEffect(() => {
    const saved = window.localStorage.getItem(activeOrderStorageKey(tableNumber));
    setTrackedOrderId(saved);
    setCart([]);
    setCustomerNote('');
    setIsCartOpen(false);
    setViewMode('menu');
  }, [tableNumber]);

  const activeOrder = useMemo(() => {
    if (!trackedOrderId) return null;
    return orders.find((o) => o.id === trackedOrderId) ?? null;
  }, [orders, trackedOrderId]);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sort_order - b.sort_order),
    [categories]
  );

  const visibleItems = useMemo(() => {
    const filtered =
      selectedCategoryId === 'all'
        ? items
        : items.filter((item) => item.category_id === selectedCategoryId);
    return [...filtered].sort((a, b) => a.sort_order - b.sort_order);
  }, [items, selectedCategoryId]);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const cartTotalItems = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartTotalPrice = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [cart]
  );

  const getItemQty = (itemId: string): number =>
    cart.find((c) => c.item.id === itemId)?.quantity ?? 0;

  const addToCart = (item: MenuItem) => {
    if (!item.disponible || restaurant.orders_paused) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { item, quantity: 1, precision: '' }];
    });
  };

  const updateCartQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.item.id === itemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const updateCartItemPrecision = (itemId: string, precision: string) => {
    setCart((prev) =>
      prev.map((c) => (c.item.id === itemId ? { ...c, precision } : c))
    );
  };

  const handleSubmitOrder = () => {
    if (cart.length === 0 || restaurant.orders_paused) return;

    const { order } = repository.createOrder({
      tableNumber,
      customerNote,
      items: cart.map((entry) => ({
        itemId: entry.item.id,
        itemName: entry.item.name,
        unitPrice: entry.item.price,
        quantity: entry.quantity,
        precision: entry.precision,
      })),
    });

    window.localStorage.setItem(activeOrderStorageKey(tableNumber), order.id);
    setTrackedOrderId(order.id);
    setCart([]);
    setCustomerNote('');
    setIsCartOpen(false);
    setViewMode('tracking');
  };

  const handleFinishTracking = () => {
    window.localStorage.removeItem(activeOrderStorageKey(tableNumber));
    setTrackedOrderId(null);
    setViewMode('menu');
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8] pb-24 text-[#17140F]">
      {/* En-tête mobile-first compact (56px) */}
      <header className="sticky top-0 z-30 h-14 border-b border-[#E6DCC8] bg-[#FFFCF6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate font-serif text-lg font-semibold text-[#17140F] sm:text-xl">
              {restaurant.name}
            </h1>
          </div>

          <span className="inline-flex shrink-0 items-center rounded-full border border-[#E6DCC8] bg-[#F6F1E8] px-3.5 py-1.5 text-xs font-semibold text-[#17140F] tabular-nums whitespace-nowrap">
            Table N° {tableNumber}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-8">
        {/* Bandeau de commande en pause */}
        {restaurant.orders_paused && (
          <div
            role="status"
            className="mb-5 rounded-2xl border border-[#D4AF6A] bg-[#FFFCF6] p-4 text-sm text-[#17140F]"
          >
            <p className="font-semibold">Commandes momentanément en pause</p>
            <p className="mt-1 text-xs leading-relaxed text-[#5C5346]">
              La cuisine prépare un afflux de commandes. Vous pouvez consulter la carte et passer
              commande directement auprès de votre serveur.
            </p>
          </div>
        )}

        {/* Vue Suivi de commande en direct */}
        {viewMode === 'tracking' && activeOrder ? (
          <section className="mx-auto max-w-2xl">
            <div className="rounded-2xl border border-[#E6DCC8] bg-[#FFFCF6] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DCC8] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#7A6234]">
                    Suivi en direct · Table N° {activeOrder.table_number}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#17140F]">
                    {ORDER_STATUS_META[activeOrder.status].clientTitle}
                  </h2>
                </div>
                <span className="text-sm font-semibold text-[#17140F] tabular-nums">
                  {activeOrder.order_code}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#5C5346]">
                {ORDER_STATUS_META[activeOrder.status].clientMessage}
              </p>

              {/* Étapes de suivi */}
              <div className="mt-7 space-y-3">
                {ORDER_STEPS.map((step, index) => {
                  const currentStepIndex = ORDER_STATUS_META[activeOrder.status].stepIndex;
                  const isDone = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  const meta = ORDER_STATUS_META[step];

                  return (
                    <div
                      key={step}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3.5 transition-colors ${
                        isCurrent
                          ? 'border-[#D4AF6A] bg-[#FAF5EB]'
                          : isDone
                          ? 'border-[#E6DCC8] bg-[#FFFCF6]'
                          : 'border-[#EDE5D6] bg-[#F9F5ED] opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                            isDone
                              ? 'bg-[#17140F] text-[#D4AF6A]'
                              : 'border border-[#D8CCB6] bg-[#FFFCF6] text-[#786F60]'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                          ) : (
                            index + 1
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#17140F]">{meta.label}</p>
                          {isCurrent && (
                            <p className="text-xs text-[#6E6353]">Statut actuel</p>
                          )}
                        </div>
                      </div>

                      {isCurrent && (
                        <Clock className="h-4 w-4 text-[#8C6D32]" strokeWidth={1.75} />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Détail de la commande */}
              <div className="mt-7 border-t border-[#E6DCC8] pt-5">
                <h3 className="font-serif text-lg font-semibold text-[#17140F]">
                  Récapitulatif
                </h3>
                <ul className="mt-3 divide-y divide-[#EFE7D8]">
                  {activeOrder.items.map((line) => (
                    <li
                      key={line.id}
                      className="flex items-start justify-between gap-4 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#17140F]">
                          <span className="tabular-nums">{line.quantity} × </span>
                          {line.item_name}
                        </p>
                        {line.precision && (
                          <p className="mt-0.5 text-xs text-[#6E6353]">
                            Précision : {line.precision}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-medium text-[#17140F] tabular-nums">
                        {formatFCFA(line.unit_price * line.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {activeOrder.customer_note && (
                  <div className="mt-3 rounded-xl bg-[#F6F1E8] px-4 py-3 text-xs text-[#4C4438]">
                    <span className="font-semibold text-[#17140F]">
                      Précision pour la cuisine :{' '}
                    </span>
                    {activeOrder.customer_note}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-[#E6DCC8] pt-4">
                  <span className="text-xs font-medium text-[#6E6353]">
                    Règlement : Payer à table
                  </span>
                  <span className="font-serif text-xl font-semibold text-[#17140F] tabular-nums">
                    {formatFCFA(
                      activeOrder.items.reduce(
                        (sum, l) => sum + l.unit_price * l.quantity,
                        0
                      )
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setViewMode('menu')}
                  className="min-h-[46px] flex-1 rounded-xl border border-[#D8CCB6] bg-[#FFFCF6] px-5 py-2.5 text-sm font-semibold text-[#17140F] transition-colors hover:border-[#17140F]"
                >
                  Retourner au menu
                </button>
                {activeOrder.status === 'servie' && (
                  <button
                    type="button"
                    onClick={handleFinishTracking}
                    className="min-h-[46px] flex-1 rounded-xl bg-[#17140F] px-5 py-2.5 text-sm font-semibold text-[#F6F1E8] transition-colors hover:bg-[#2B251C]"
                  >
                    Nouvelle commande
                  </button>
                )}
              </div>
            </div>
          </section>
        ) : (
          <>
            {/* Rappel discret de commande en cours si le client consulte à nouveau la carte */}
            {activeOrder && (
              <button
                type="button"
                onClick={() => setViewMode('tracking')}
                className="mb-5 flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-[#D4AF6A] bg-[#FFFCF6] px-4 py-3 text-left transition-colors hover:bg-[#FAF5EB]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#7A6234]">
                    Commande en cours · {activeOrder.order_code}
                  </p>
                  <p className="truncate text-sm font-semibold text-[#17140F]">
                    Statut : {ORDER_STATUS_META[activeOrder.status].label} — Voir le suivi en direct
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#17140F]" />
              </button>
            )}

            {/* Onglets de catégories */}
            <nav
              aria-label="Catégories du menu"
              className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
            >
              <button
                type="button"
                onClick={() => setSelectedCategoryId('all')}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  selectedCategoryId === 'all'
                    ? 'bg-[#17140F] text-[#F6F1E8]'
                    : 'border border-[#E6DCC8] bg-[#FFFCF6] text-[#4D4438] hover:border-[#D4AF6A] hover:text-[#17140F]'
                }`}
              >
                Toute la carte
              </button>

              {sortedCategories.map((cat) => {
                const isActive = selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#17140F] text-[#F6F1E8]'
                        : 'border border-[#E6DCC8] bg-[#FFFCF6] text-[#4D4438] hover:border-[#D4AF6A] hover:text-[#17140F]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </nav>

            {/* Grille de plats */}
            {visibleItems.length === 0 ? (
              <div className="rounded-2xl border border-[#E6DCC8] bg-[#FFFCF6] p-10 text-center">
                <Utensils className="mx-auto h-7 w-7 text-[#8C6D32]" strokeWidth={1.5} />
                <p className="mt-3 font-serif text-lg font-semibold text-[#17140F]">
                  Aucun plat dans cette catégorie
                </p>
                <p className="mt-1 text-sm text-[#5C5346]">
                  Sélectionnez une autre rubrique pour découvrir nos spécialités.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {visibleItems.map((item) => {
                  const qty = getItemQty(item.id);
                  const categoryLabel = categoryNameById.get(item.category_id) ?? 'Spécialité';
                  const disabled = !item.disponible || restaurant.orders_paused;

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[#E6DCC8] bg-[#FFFCF6]"
                    >
                      <DishPhoto
                        src={item.photo_url}
                        alt={item.name}
                        categoryLabel={categoryLabel}
                        unavailable={!item.disponible}
                        className="aspect-[4/3] w-full"
                      />

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="text-xs font-medium text-[#7A6234]">
                            {categoryLabel}
                          </p>
                          <h2 className="mt-1 font-serif text-lg font-semibold leading-snug text-[#17140F]">
                            {item.name}
                          </h2>
                          <p className="mt-2 text-sm leading-relaxed text-[#5C5346]">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EFE7D8] pt-4">
                          <span className="text-base font-semibold text-[#17140F] tabular-nums">
                            {formatFCFA(item.price)}
                          </span>

                          {!item.disponible ? (
                            <span className="inline-flex min-h-[44px] items-center rounded-xl border border-[#E6DCC8] bg-[#F6F1E8] px-4 text-xs font-medium text-[#786F60]">
                              Épuisé
                            </span>
                          ) : qty === 0 ? (
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() => addToCart(item)}
                              aria-label={`Ajouter ${item.name} au panier`}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#17140F] px-3.5 text-[#F6F1E8] transition-colors hover:bg-[#2C261D] disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <Plus className="h-5 w-5" strokeWidth={2} />
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.id, -1)}
                                aria-label={`Retirer un ${item.name}`}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D8CCB6] bg-[#F6F1E8] text-[#17140F] transition-colors hover:border-[#17140F]"
                              >
                                <Minus className="h-4 w-4" strokeWidth={2} />
                              </button>
                              <span className="min-w-[28px] text-center text-sm font-semibold text-[#17140F] tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => updateCartQty(item.id, 1)}
                                aria-label={`Ajouter un ${item.name}`}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#17140F] text-[#F6F1E8] transition-colors hover:bg-[#2C261D] disabled:opacity-45"
                              >
                                <Plus className="h-4 w-4" strokeWidth={2} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Barre fixe en bas lorsque le panier contient au moins 1 article */}
      {cartTotalItems > 0 && viewMode === 'menu' && !isCartOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E6DCC8] bg-[#F6F1E8]/95 px-4 py-2.5 backdrop-blur-md">
          <div className="mx-auto max-w-6xl">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl bg-[#17140F] px-5 py-3 text-sm font-semibold text-[#F6F1E8] transition-colors hover:bg-[#2A241B] active:scale-[0.99]"
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <ShoppingBag className="h-4 w-4 text-[#D4AF6A]" strokeWidth={1.75} />
                <span>
                  Voir mon panier ·{' '}
                  <span className="tabular-nums">
                    {cartTotalItems} {cartTotalItems > 1 ? 'articles' : 'article'}
                  </span>
                </span>
              </span>
              <span className="text-[#D4AF6A] tabular-nums whitespace-nowrap">
                {formatFCFA(cartTotalPrice)}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Tiroir / Feuille Panier */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#17140F]/55 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Panier de la table"
        >
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-t-3xl border border-[#E6DCC8] bg-[#FFFCF6] sm:rounded-2xl">
            {/* Poignée mobile */}
            <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#DFD3BE] sm:hidden" />

            <div className="flex items-center justify-between border-b border-[#E6DCC8] px-5 py-4">
              <div>
                <p className="text-xs font-medium text-[#7A6234]">
                  Table N° {tableNumber}
                </p>
                <h2 className="font-serif text-xl font-semibold text-[#17140F]">
                  Votre commande
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Fermer le panier"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E6DCC8] bg-[#F6F1E8] text-[#17140F] transition-colors hover:border-[#17140F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#5C5346]">
                  Votre panier est vide.
                </p>
              ) : (
                <div className="space-y-4">
                  {cart.map((entry) => (
                    <div
                      key={entry.item.id}
                      className="border-b border-[#EFE7D8] pb-4 last:border-b-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-[#17140F]">{entry.item.name}</p>
                          <p className="mt-0.5 text-xs text-[#6E6353] tabular-nums">
                            {formatFCFA(entry.item.price)} l’unité
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateCartQty(entry.item.id, -1)}
                            aria-label={`Diminuer ${entry.item.name}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D8CCB6] bg-[#F6F1E8] text-[#17140F]"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="min-w-[26px] text-center text-sm font-semibold tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(entry.item.id, 1)}
                            aria-label={`Augmenter ${entry.item.name}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#17140F] text-[#F6F1E8]"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-3">
                        <input
                          type="text"
                          value={entry.precision}
                          onChange={(e) =>
                            updateCartItemPrecision(entry.item.id, e.target.value)
                          }
                          placeholder="Note sur ce plat (facultatif)"
                          className="min-h-[44px] flex-1 rounded-xl border border-[#E6DCC8] bg-[#F6F1E8] px-3 text-xs text-[#17140F] placeholder:text-[#8A7E6D] focus:border-[#D4AF6A] focus:outline-none"
                        />
                        <span className="shrink-0 text-sm font-semibold text-[#17140F] tabular-nums">
                          {formatFCFA(entry.item.price * entry.quantity)}
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="pt-1">
                    <label
                      htmlFor="kitchen-note"
                      className="mb-1.5 block text-xs font-semibold text-[#17140F]"
                    >
                      Précision pour la cuisine
                    </label>
                    <textarea
                      id="kitchen-note"
                      rows={2}
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder="Allergie, cuisson, sans piment, sauce à part…"
                      className="w-full rounded-xl border border-[#E6DCC8] bg-[#F6F1E8] px-3.5 py-2.5 text-sm text-[#17140F] placeholder:text-[#8A7E6D] focus:border-[#D4AF6A] focus:outline-none"
                    />
                  </div>

                  <div className="rounded-xl border border-[#E6DCC8] bg-[#F6F1E8] px-4 py-3 text-xs text-[#4D4438]">
                    <span className="font-semibold text-[#17140F]">Payer à table</span> — Aucun
                    paiement en ligne requis. Le règlement s’effectue directement auprès de votre
                    serveur.
                  </div>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#E6DCC8] bg-[#FFFCF6] px-5 py-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-[#5C5346]">Total</span>
                  <span className="font-serif text-2xl font-semibold text-[#17140F] tabular-nums">
                    {formatFCFA(cartTotalPrice)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={restaurant.orders_paused}
                  onClick={handleSubmitOrder}
                  className="min-h-[48px] w-full rounded-xl bg-[#D4AF6A] px-5 py-3 text-sm font-semibold text-[#17140F] transition-colors hover:bg-[#DEC083] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Envoyer la commande
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
