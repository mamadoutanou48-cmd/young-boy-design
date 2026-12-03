export type OrderStatus = 'recue' | 'en_preparation' | 'prete' | 'servie';

export type PaymentMode = 'payer_a_table';
export type PaymentStatus = 'en_attente' | 'regle';

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  city: string;
  currency: 'FCFA';
  orders_paused: boolean;
  created_at: string;
}

export interface RestaurantTable {
  id: string;
  restaurant_id: string;
  number: number;
  label: string;
  active: boolean;
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  photo_url: string;
  disponible: boolean;
  sort_order: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  item_id: string;
  item_name: string;
  unit_price: number;
  quantity: number;
  precision: string;
}

export interface Order {
  id: string;
  order_code: string;
  restaurant_id: string;
  table_number: number;
  status: OrderStatus;
  payment_mode: PaymentMode;
  payment_status: PaymentStatus;
  customer_note: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
  precision: string;
}

export interface AdminSession {
  email: string;
  restaurant_id: string;
  signed_in_at: string;
}

export interface DatabaseState {
  restaurant: Restaurant;
  tables: RestaurantTable[];
  categories: Category[];
  items: MenuItem[];
  orders: Order[];
}
