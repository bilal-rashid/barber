import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { Shop } from "../types/shop";
import { shops as initialShops } from "../data/shops";

interface ShopsContextValue {
  shops: Shop[];
}

const ShopsContext = createContext<ShopsContextValue>({ shops: initialShops });

export function useShops() {
  return useContext(ShopsContext);
}

export function ShopsProvider({ children }: { children: React.ReactNode }) {
  const [shops, setShops] = useState<Shop[]>(initialShops);

  const tick = useCallback(() => {
    setShops((prev) =>
      prev.map((shop) => {
        // ~40% chance a shop's customer count changes each tick
        if (Math.random() > 0.4) return shop;

        // Random delta: -1 or +1, occasionally -2 or +2
        const big = Math.random() < 0.15;
        const delta = (Math.random() < 0.5 ? -1 : 1) * (big ? 2 : 1);
        const customers = Math.max(0, shop.customers + delta);

        return { ...shop, customers };
      }),
    );
  }, []);

  useEffect(() => {
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, [tick]);

  return (
    <ShopsContext.Provider value={{ shops }}>
      {children}
    </ShopsContext.Provider>
  );
}
