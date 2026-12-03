import type { DatabaseState } from '../types/database';

export const DEFAULT_RESTAURANT_ID = 'rest-teranga-01';
export const DEFAULT_RESTAURANT_SLUG = 'la-table-teranga';

export const PRESET_DISH_PHOTOS: Array<{ label: string; url: string }> = [
  {
    label: 'Thiéboudienne rouge',
    url: '/src/assets/images/thieboudienne_rouge_1796201563554.jpg',
  },
  {
    label: 'Poulet Yassa',
    url: '/src/assets/images/yassa_poulet_1796201564809.jpg',
  },
  {
    label: 'Mafé de bœuf',
    url: '/src/assets/images/mafe_boeuf_1796201564938.jpg',
  },
  {
    label: 'Dibi d’agneau',
    url: '/src/assets/images/dibi_agneau_1796201565885.jpg',
  },
  {
    label: 'Pastels au thon',
    url: '/src/assets/images/pastels_thon_1796201565136.jpg',
  },
  {
    label: 'Bissap & Gingembre',
    url: '/src/assets/images/bissap_gingembre_1796201566019.jpg',
  },
];

export function createInitialDatabaseState(): DatabaseState {
  const now = Date.now();
  const iso = (offsetMinutes: number) =>
    new Date(now - offsetMinutes * 60_000).toISOString();

  const tables = Array.from({ length: 8 }, (_, idx) => {
    const number = idx + 1;
    return {
      id: `table-${number}`,
      restaurant_id: DEFAULT_RESTAURANT_ID,
      number,
      label: `Table ${number}`,
      active: true,
    };
  });

  return {
    restaurant: {
      id: DEFAULT_RESTAURANT_ID,
      slug: DEFAULT_RESTAURANT_SLUG,
      name: 'La Table Teranga',
      city: 'Dakar, Plateau',
      currency: 'FCFA',
      orders_paused: false,
      created_at: iso(1200),
    },
    tables,
    categories: [
      { id: 'cat-entrees', restaurant_id: DEFAULT_RESTAURANT_ID, name: 'Entrées', sort_order: 1 },
      { id: 'cat-plats', restaurant_id: DEFAULT_RESTAURANT_ID, name: 'Plats', sort_order: 2 },
      { id: 'cat-desserts', restaurant_id: DEFAULT_RESTAURANT_ID, name: 'Desserts', sort_order: 3 },
      { id: 'cat-boissons', restaurant_id: DEFAULT_RESTAURANT_ID, name: 'Boissons', sort_order: 4 },
    ],
    items: [
      {
        id: 'item-pastels',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-entrees',
        name: 'Pastels au thon & sauce tomate',
        description:
          'Beignets croustillants garnis au thon frais, persil et épices douces, servis avec leur sauce tomate maison.',
        price: 2500,
        photo_url: '/src/assets/images/pastels_thon_1796201565136.jpg',
        disponible: true,
        sort_order: 1,
      },
      {
        id: 'item-salade-mangue',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-entrees',
        name: 'Salade avocat, mangue & crevettes',
        description:
          'Avocat fondant, mangue de Casamance, crevettes grillées et vinaigrette au citron vert.',
        price: 3500,
        photo_url: '',
        disponible: true,
        sort_order: 2,
      },
      {
        id: 'item-accras',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-entrees',
        name: 'Accras de niébé croustillants',
        description:
          'Beignets dorés de haricots niébé parfumés à l’ail et au piment doux, accompagnés d’un coulis vert.',
        price: 2000,
        photo_url: '',
        disponible: true,
        sort_order: 3,
      },
      {
        id: 'item-thieboudienne',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-plats',
        name: 'Thiéboudienne rouge royal',
        description:
          'Riz parfumé mijoté à la tomate, thiof frais doré, manioc, patate douce, carotte, chou et tamarin.',
        price: 6500,
        photo_url: '/src/assets/images/thieboudienne_rouge_1796201563554.jpg',
        disponible: true,
        sort_order: 1,
      },
      {
        id: 'item-yassa',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-plats',
        name: 'Poulet Yassa traditionnel',
        description:
          'Cuisse de poulet marinée au citron vert et braisée, oignons caramélisés à la moutarde de Dijon et riz blanc.',
        price: 5500,
        photo_url: '/src/assets/images/yassa_poulet_1796201564809.jpg',
        disponible: true,
        sort_order: 2,
      },
      {
        id: 'item-mafe',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-plats',
        name: 'Mafé de bœuf fondant',
        description:
          'Émincé de bœuf mijoté longuement dans une sauce onctueuse à la pâte d’arachide grillée, légumes racines.',
        price: 5500,
        photo_url: '/src/assets/images/mafe_boeuf_1796201564938.jpg',
        disponible: true,
        sort_order: 3,
      },
      {
        id: 'item-dibi',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-plats',
        name: 'Dibi d’agneau au feu de bois',
        description:
          'Côtelettes d’agneau grillées aux épices sénégalaises, oignons confits, poivre concassé et moutarde.',
        price: 7500,
        photo_url: '/src/assets/images/dibi_agneau_1796201565885.jpg',
        disponible: true,
        sort_order: 4,
      },
      {
        id: 'item-thiakry',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-desserts',
        name: 'Thiakry à la fleur d’oranger',
        description:
          'Semoule de mil roulée à la vapeur, servie fraîche avec crème lactée vanillée, muscade et raisins.',
        price: 2500,
        photo_url: '',
        disponible: true,
        sort_order: 1,
      },
      {
        id: 'item-fondant-mangue',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-desserts',
        name: 'Carpaccio d’ananas & sorbet mangue',
        description:
          'Fines tranches d’ananas rôti au miel de palétuvier, sorbet mangue artisanale et menthe fraîche.',
        price: 3000,
        photo_url: '',
        disponible: true,
        sort_order: 2,
      },
      {
        id: 'item-bissap',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-boissons',
        name: 'Jus de bissap glacé à la menthe',
        description:
          'Infusion de fleurs d’hibiscus rouge pressées à froid, sucre de canne et feuilles de menthe fraîche.',
        price: 1500,
        photo_url: '/src/assets/images/bissap_gingembre_1796201566019.jpg',
        disponible: true,
        sort_order: 1,
      },
      {
        id: 'item-gingembre',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-boissons',
        name: 'Jus de gingembre frais & citron vert',
        description:
          'Racines de gingembre pressées chaque matin, pointe d’ananas et jus de citron vert.',
        price: 1500,
        photo_url: '/src/assets/images/bissap_gingembre_1796201566019.jpg',
        disponible: true,
        sort_order: 2,
      },
      {
        id: 'item-cafe-touba',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        category_id: 'cat-boissons',
        name: 'Café Touba traditionnel',
        description:
          'Café arabica torréfié au poivre de Selim (diar) et clou de girofle, servi chaud.',
        price: 1000,
        photo_url: '',
        disponible: true,
        sort_order: 3,
      },
    ],
    orders: [
      {
        id: 'ord-demo-1',
        order_code: 'CMD-104',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        table_number: 3,
        status: 'recue',
        payment_mode: 'payer_a_table',
        payment_status: 'en_attente',
        customer_note: 'Sans piment dans les pastels, merci.',
        created_at: iso(3),
        updated_at: iso(3),
        items: [
          {
            id: 'oi-1',
            order_id: 'ord-demo-1',
            item_id: 'item-pastels',
            item_name: 'Pastels au thon & sauce tomate',
            unit_price: 2500,
            quantity: 1,
            precision: 'Sauce à part',
          },
          {
            id: 'oi-2',
            order_id: 'ord-demo-1',
            item_id: 'item-thieboudienne',
            item_name: 'Thiéboudienne rouge royal',
            unit_price: 6500,
            quantity: 2,
            precision: '',
          },
          {
            id: 'oi-3',
            order_id: 'ord-demo-1',
            item_id: 'item-bissap',
            item_name: 'Jus de bissap glacé à la menthe',
            unit_price: 1500,
            quantity: 2,
            precision: '',
          },
        ],
      },
      {
        id: 'ord-demo-2',
        order_code: 'CMD-103',
        restaurant_id: DEFAULT_RESTAURANT_ID,
        table_number: 5,
        status: 'en_preparation',
        payment_mode: 'payer_a_table',
        payment_status: 'en_attente',
        customer_note: 'Agneau bien cuit.',
        created_at: iso(9),
        updated_at: iso(6),
        items: [
          {
            id: 'oi-4',
            order_id: 'ord-demo-2',
            item_id: 'item-dibi',
            item_name: 'Dibi d’agneau au feu de bois',
            unit_price: 7500,
            quantity: 1,
            precision: 'Bien cuit',
          },
          {
            id: 'oi-5',
            order_id: 'ord-demo-2',
            item_id: 'item-gingembre',
            item_name: 'Jus de gingembre frais & citron vert',
            unit_price: 1500,
            quantity: 1,
            precision: '',
          },
        ],
      },
    ],
  };
}
