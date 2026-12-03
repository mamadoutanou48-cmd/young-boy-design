import { useEffect, useRef, useState } from 'react';
import { restaurantRepository } from '../services/repository';
import type { DatabaseState } from '../types/database';

interface UseRestaurantDataOptions {
  onNewOrder?: (orderId: string) => void;
}

export function useRestaurantData(options?: UseRestaurantDataOptions) {
  const [state, setState] = useState<DatabaseState>(() => restaurantRepository.getState());
  const onNewOrderRef = useRef(options?.onNewOrder);
  onNewOrderRef.current = options?.onNewOrder;

  const knownOrderIdsRef = useRef<Set<string>>(
    new Set(state.orders.map((o) => o.id))
  );

  useEffect(() => {
    const unsubscribe = restaurantRepository.subscribe((nextState, meta) => {
      // Détecter l'arrivée d'une nouvelle commande (locale ou inter-onglets)
      const incomingOrders = nextState.orders.filter(
        (o) => !knownOrderIdsRef.current.has(o.id) && o.status === 'recue'
      );

      knownOrderIdsRef.current = new Set(nextState.orders.map((o) => o.id));
      setState(nextState);

      if (meta?.event === 'order_created' && meta.orderId) {
        onNewOrderRef.current?.(meta.orderId);
      } else if (incomingOrders.length > 0 && meta?.event !== 'reset') {
        onNewOrderRef.current?.(incomingOrders[0].id);
      }
    });

    return unsubscribe;
  }, []);

  return {
    state,
    repository: restaurantRepository,
  };
}
