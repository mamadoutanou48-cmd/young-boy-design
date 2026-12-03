import { createInitialDatabaseState } from '../data/seed';
import type {
  Category,
  DatabaseState,
  MenuItem,
  Order,
  OrderStatus,
  Restaurant,
  RestaurantTable,
} from '../types/database';

const STORAGE_KEY = 'teranga_qr_db_v1';
const BROADCAST_CHANNEL_NAME = 'teranga_qr_sync_v1';

export interface CreateOrderInput {
  tableNumber: number;
  customerNote: string;
  items: Array<{
    itemId: string;
    itemName: string;
    unitPrice: number;
    quantity: number;
    precision: string;
  }>;
}

/**
 * Interface abstraite prête pour une migration directe vers Supabase (@supabase/supabase-js).
 * Remplacer LocalStorageRepository par SupabaseRepository en conservant exactement cette signature.
 */
export interface RestaurantRepository {
  getState(): DatabaseState;
  subscribe(listener: (state: DatabaseState, meta?: { event: string; orderId?: string }) => void): () => void;

  updateRestaurant(patch: Partial<Pick<Restaurant, 'name' | 'city' | 'orders_paused'>>): DatabaseState;
  setTableCount(count: number): DatabaseState;

  upsertCategory(category: Omit<Category, 'id' | 'restaurant_id'> & { id?: string }): DatabaseState;
  deleteCategory(categoryId: string): DatabaseState;

  upsertItem(item: Omit<MenuItem, 'id' | 'restaurant_id'> & { id?: string }): DatabaseState;
  deleteItem(itemId: string): DatabaseState;
  toggleItemAvailability(itemId: string): DatabaseState;

  createOrder(input: CreateOrderInput): { state: DatabaseState; order: Order };
  updateOrderStatus(orderId: string, status: OrderStatus): DatabaseState;
  markOrderPaid(orderId: string): DatabaseState;
  resetDemoData(): DatabaseState;
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

class LocalStorageRepository implements RestaurantRepository {
  private listeners = new Set<(state: DatabaseState, meta?: { event: string; orderId?: string }) => void>();
  private channel: BroadcastChannel | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      if ('BroadcastChannel' in window) {
        this.channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        this.channel.onmessage = (event) => {
          const payload = event.data as { state?: DatabaseState; event?: string; orderId?: string } | undefined;
          const nextState = payload?.state ?? this.readFromStorage();
          this.notifyListeners(nextState, {
            event: payload?.event ?? 'sync',
            orderId: payload?.orderId,
          });
        };
      }

      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
          const nextState = this.readFromStorage();
          this.notifyListeners(nextState, { event: 'storage' });
        }
      });
    }
  }

  private readFromStorage(): DatabaseState {
    if (typeof window === 'undefined') {
      return createInitialDatabaseState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createInitialDatabaseState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw) as DatabaseState;
      if (!parsed || !parsed.restaurant || !Array.isArray(parsed.items)) {
        const initial = createInitialDatabaseState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      return parsed;
    } catch {
      const initial = createInitialDatabaseState();
      return initial;
    }
  }

  private writeToStorage(state: DatabaseState, meta?: { event: string; orderId?: string }): DatabaseState {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignorer les erreurs de quota éventuelles
      }
      if (this.channel) {
        this.channel.postMessage({ state, ...meta });
      }
    }
    this.notifyListeners(state, meta);
    return state;
  }

  private notifyListeners(state: DatabaseState, meta?: { event: string; orderId?: string }) {
    this.listeners.forEach((listener) => {
      listener(state, meta);
    });
  }

  getState(): DatabaseState {
    return this.readFromStorage();
  }

  subscribe(listener: (state: DatabaseState, meta?: { event: string; orderId?: string }) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  updateRestaurant(patch: Partial<Pick<Restaurant, 'name' | 'city' | 'orders_paused'>>): DatabaseState {
    const state = this.readFromStorage();
    const next: DatabaseState = {
      ...state,
      restaurant: {
        ...state.restaurant,
        ...patch,
      },
    };
    return this.writeToStorage(next, { event: 'restaurant_updated' });
  }

  setTableCount(count: number): DatabaseState {
    const clamped = Math.max(1, Math.min(40, Math.round(count)));
    const state = this.readFromStorage();
    const tables: RestaurantTable[] = Array.from({ length: clamped }, (_, idx) => {
      const num = idx + 1;
      const existing = state.tables.find((t) => t.number === num);
      return (
        existing ?? {
          id: `table-${num}`,
          restaurant_id: state.restaurant.id,
          number: num,
          label: `Table ${num}`,
          active: true,
        }
      );
    });
    const next: DatabaseState = { ...state, tables };
    return this.writeToStorage(next, { event: 'tables_updated' });
  }

  upsertCategory(category: Omit<Category, 'id' | 'restaurant_id'> & { id?: string }): DatabaseState {
    const state = this.readFromStorage();
    const exists = category.id ? state.categories.some((c) => c.id === category.id) : false;
    const categories = exists
      ? state.categories.map((c) => (c.id === category.id ? { ...c, ...category } : c))
      : [
          ...state.categories,
          {
            id: category.id ?? generateId('cat'),
            restaurant_id: state.restaurant.id,
            name: category.name.trim(),
            sort_order: category.sort_order ?? state.categories.length + 1,
          },
        ];

    categories.sort((a, b) => a.sort_order - b.sort_order);
    return this.writeToStorage({ ...state, categories }, { event: 'menu_updated' });
  }

  deleteCategory(categoryId: string): DatabaseState {
    const state = this.readFromStorage();
    const categories = state.categories.filter((c) => c.id !== categoryId);
    const items = state.items.filter((item) => item.category_id !== categoryId);
    return this.writeToStorage({ ...state, categories, items }, { event: 'menu_updated' });
  }

  upsertItem(item: Omit<MenuItem, 'id' | 'restaurant_id'> & { id?: string }): DatabaseState {
    const state = this.readFromStorage();
    const exists = item.id ? state.items.some((i) => i.id === item.id) : false;
    const items = exists
      ? state.items.map((i) => (i.id === item.id ? { ...i, ...item } : i))
      : [
          ...state.items,
          {
            ...item,
            id: item.id ?? generateId('item'),
            restaurant_id: state.restaurant.id,
          },
        ];
    return this.writeToStorage({ ...state, items }, { event: 'menu_updated' });
  }

  deleteItem(itemId: string): DatabaseState {
    const state = this.readFromStorage();
    const items = state.items.filter((i) => i.id !== itemId);
    return this.writeToStorage({ ...state, items }, { event: 'menu_updated' });
  }

  toggleItemAvailability(itemId: string): DatabaseState {
    const state = this.readFromStorage();
    const items = state.items.map((i) =>
      i.id === itemId ? { ...i, disponible: !i.disponible } : i
    );
    return this.writeToStorage({ ...state, items }, { event: 'menu_updated' });
  }

  createOrder(input: CreateOrderInput): { state: DatabaseState; order: Order } {
    const state = this.readFromStorage();
    const nowIso = new Date().toISOString();
    const orderId = generateId('ord');
    const nextNumber = 105 + state.orders.length;

    const order: Order = {
      id: orderId,
      order_code: `CMD-${nextNumber}`,
      restaurant_id: state.restaurant.id,
      table_number: input.tableNumber,
      status: 'recue',
      payment_mode: 'payer_a_table',
      payment_status: 'en_attente',
      customer_note: input.customerNote.trim(),
      created_at: nowIso,
      updated_at: nowIso,
      items: input.items.map((line) => ({
        id: generateId('oi'),
        order_id: orderId,
        item_id: line.itemId,
        item_name: line.itemName,
        unit_price: line.unitPrice,
        quantity: line.quantity,
        precision: line.precision.trim(),
      })),
    };

    const next: DatabaseState = {
      ...state,
      orders: [order, ...state.orders],
    };

    this.writeToStorage(next, { event: 'order_created', orderId: order.id });
    return { state: next, order };
  }

  updateOrderStatus(orderId: string, status: OrderStatus): DatabaseState {
    const state = this.readFromStorage();
    const nowIso = new Date().toISOString();
    const orders = state.orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            status,
            updated_at: nowIso,
          }
        : order
    );
    return this.writeToStorage({ ...state, orders }, { event: 'order_status_updated', orderId });
  }

  markOrderPaid(orderId: string): DatabaseState {
    const state = this.readFromStorage();
    const nowIso = new Date().toISOString();
    const orders: Order[] = state.orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            payment_status: order.payment_status === 'regle' ? 'en_attente' : 'regle',
            updated_at: nowIso,
          }
        : order
    );
    return this.writeToStorage({ ...state, orders }, { event: 'order_updated', orderId });
  }

  resetDemoData(): DatabaseState {
    const fresh = createInitialDatabaseState();
    return this.writeToStorage(fresh, { event: 'reset' });
  }
}

export const restaurantRepository: RestaurantRepository = new LocalStorageRepository();
