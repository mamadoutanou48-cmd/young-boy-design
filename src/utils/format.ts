import type { OrderStatus } from '../types/database';

export function formatFCFA(amount: number): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} FCFA`;
}

export function formatElapsedSince(isoDate: string, nowMs: number = Date.now()): string {
  const createdMs = new Date(isoDate).getTime();
  const diffSec = Math.max(0, Math.floor((nowMs - createdMs) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  if (mins >= 60) {
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hours} h ${remMins.toString().padStart(2, '0')} min`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatRelativeMinutes(isoDate: string, nowMs: number = Date.now()): string {
  const createdMs = new Date(isoDate).getTime();
  const mins = Math.max(0, Math.floor((nowMs - createdMs) / 60000));
  if (mins === 0) return "À l'instant";
  if (mins === 1) return 'Il y a 1 min';
  return `Il y a ${mins} min`;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    stepIndex: number;
    clientTitle: string;
    clientMessage: string;
  }
> = {
  recue: {
    label: 'Reçue',
    stepIndex: 0,
    clientTitle: 'Commande reçue',
    clientMessage: 'Votre commande a bien été transmise à la cuisine.',
  },
  en_preparation: {
    label: 'En préparation',
    stepIndex: 1,
    clientTitle: 'En préparation',
    clientMessage: 'Nos cuisiniers préparent actuellement vos plats avec soin.',
  },
  prete: {
    label: 'Prête',
    stepIndex: 2,
    clientTitle: 'Commande prête',
    clientMessage: 'Vos plats sont prêts et arrivent à votre table.',
  },
  servie: {
    label: 'Servie',
    stepIndex: 3,
    clientTitle: 'Commande servie',
    clientMessage: 'Bon appétit. Le règlement s’effectue directement à table.',
  },
};

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
