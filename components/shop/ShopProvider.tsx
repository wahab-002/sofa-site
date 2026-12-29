"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  MAX_QUANTITY,
  MAX_RECENT,
  STORAGE_KEYS,
  cartKey,
  readStorage,
  writeStorage,
  type CartItem,
  type FavouriteItem,
  type RecentItem,
} from "@/lib/shopStorage";

type AddToCartInput = Omit<CartItem, "key" | "quantity"> & { quantity?: number };

type ShopContextValue = {
  /** True once localStorage has been read (after mount), so badges never cause hydration mismatches. */
  ready: boolean;
  favourites: FavouriteItem[];
  isFavourite: (slug: string) => boolean;
  toggleFavourite: (item: Omit<FavouriteItem, "addedAt">) => boolean;
  removeFavourite: (slug: string) => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: AddToCartInput) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  recent: RecentItem[];
  addRecent: (item: Omit<RecentItem, "viewedAt">) => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [favourites, setFavourites] = useState<FavouriteItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [recent, setRecent] = useState<RecentItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const loaded = useRef(false);

  // Load after mount, and keep tabs in sync through the storage event.
  useEffect(() => {
    const load = () => {
      setFavourites(readStorage<FavouriteItem[]>(STORAGE_KEYS.favourites, []));
      setCart(readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
      setRecent(readStorage<RecentItem[]>(STORAGE_KEYS.recent, []));
    };
    load();
    loaded.current = true;
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || (Object.values(STORAGE_KEYS) as string[]).includes(e.key)) load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const saveFavourites = useCallback((next: FavouriteItem[]) => {
    setFavourites(next);
    writeStorage(STORAGE_KEYS.favourites, next);
  }, []);
  const saveCart = useCallback((next: CartItem[]) => {
    setCart(next);
    writeStorage(STORAGE_KEYS.cart, next);
  }, []);

  const isFavourite = useCallback((slug: string) => favourites.some((f) => f.slug === slug), [favourites]);

  const toggleFavourite = useCallback(
    (item: Omit<FavouriteItem, "addedAt">) => {
      const exists = favourites.some((f) => f.slug === item.slug);
      saveFavourites(
        exists ? favourites.filter((f) => f.slug !== item.slug) : [{ ...item, addedAt: Date.now() }, ...favourites],
      );
      return !exists;
    },
    [favourites, saveFavourites],
  );

  const removeFavourite = useCallback(
    (slug: string) => saveFavourites(favourites.filter((f) => f.slug !== slug)),
    [favourites, saveFavourites],
  );

  const addToCart = useCallback(
    (input: AddToCartInput) => {
      const key = cartKey(input);
      const qty = Math.max(1, input.quantity ?? 1);
      const existing = cart.find((c) => c.key === key);
      const next = existing
        ? cart.map((c) => (c.key === key ? { ...c, ...input, key, quantity: Math.min(MAX_QUANTITY, c.quantity + qty) } : c))
        : [...cart, { ...input, key, quantity: Math.min(MAX_QUANTITY, qty) }];
      saveCart(next);
      setCartOpen(true);
    },
    [cart, saveCart],
  );

  const setQuantity = useCallback(
    (key: string, quantity: number) => {
      if (quantity <= 0) {
        saveCart(cart.filter((c) => c.key !== key));
        return;
      }
      saveCart(cart.map((c) => (c.key === key ? { ...c, quantity: Math.min(MAX_QUANTITY, quantity) } : c)));
    },
    [cart, saveCart],
  );

  const removeFromCart = useCallback((key: string) => saveCart(cart.filter((c) => c.key !== key)), [cart, saveCart]);
  const clearCart = useCallback(() => saveCart([]), [saveCart]);

  const addRecent = useCallback((item: Omit<RecentItem, "viewedAt">) => {
    setRecent((prev) => {
      const next = [{ ...item, viewedAt: Date.now() }, ...prev.filter((r) => r.slug !== item.slug)].slice(0, MAX_RECENT);
      writeStorage(STORAGE_KEYS.recent, next);
      return next;
    });
  }, []);

  const value = useMemo<ShopContextValue>(
    () => ({
      ready,
      favourites,
      isFavourite,
      toggleFavourite,
      removeFavourite,
      cart,
      cartCount: cart.reduce((n, c) => n + c.quantity, 0),
      cartSubtotal: cart.reduce((n, c) => n + c.quantity * c.unitPrice, 0),
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
      cartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      recent,
      addRecent,
    }),
    [ready, favourites, isFavourite, toggleFavourite, removeFavourite, cart, addToCart, setQuantity, removeFromCart, clearCart, cartOpen, recent, addRecent],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
