import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import type { Product } from "@/data/products";
import { lineTotalFor, savingsFor } from "@/lib/pricing";
import { useAccount } from "./AccountContext";

export interface CartItem {
  product: Product;
  qty: number;
}

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "ADD"; product: Product; qty?: number }
  | { type: "SET_QTY"; sku: string; qty: number }
  | { type: "REMOVE"; sku: string }
  | { type: "CLEAR" }
  | { type: "LOAD"; items: CartItem[] };

const STORAGE_KEY = "bayline_cart_items";

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD": {
      const addQty = Math.max(action.product.moq || 1, action.qty ?? 1);
      const existingIndex = state.items.findIndex(
        (i) => i.product.sku === action.product.sku
      );

      if (existingIndex > -1) {
        const nextItems = [...state.items];
        const current = nextItems[existingIndex];
        nextItems[existingIndex] = {
          ...current,
          qty: current.qty + addQty,
        };
        return { ...state, items: nextItems };
      }

      return {
        ...state,
        items: [...state.items, { product: action.product, qty: addQty }],
      };
    }

    case "SET_QTY": {
      if (action.qty <= 0) {
        return {
          ...state,
          items: state.items.filter((i) => i.product.sku !== action.sku),
        };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.product.sku === action.sku ? { ...i, qty: action.qty } : i
        ),
      };
    }

    case "REMOVE": {
      return {
        ...state,
        items: state.items.filter((i) => i.product.sku !== action.sku),
      };
    }

    case "CLEAR": {
      return { ...state, items: [] };
    }

    case "LOAD": {
      return { ...state, items: action.items };
    }

    default:
      return state;
  }
}

function loadInitialCart(): CartItem[] {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const stored = window.sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    }
  } catch {
    // safe fallback
  }
  return [];
}

interface CartContextType {
  items: CartItem[];
  count: number;
  subtotalCents: number;
  coreDepositCents: number;
  totalSavingsCents: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  add: (product: Product, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] }, () => ({
    items: loadInitialCart(),
  }));
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { account } = useAccount();

  // Clear local React cart automatically when returning from native WooCommerce order confirmation
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("wc_cleared") === "1") {
        dispatch({ type: "CLEAR" });
        params.delete("wc_cleared");
        const nextQuery = params.toString();
        const nextUrl =
          window.location.pathname + (nextQuery ? `?${nextQuery}` : "") + window.location.hash;
        window.history.replaceState({}, "", nextUrl);
      }
    }
  }, []);

  // Save to sessionStorage
  useEffect(() => {
    try {
      if (typeof window !== "undefined" && window.sessionStorage) {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
      }
    } catch {
      // safe fallback
    }
  }, [state.items]);

  const count = useMemo(() => {
    return state.items.reduce((sum, item) => sum + item.qty, 0);
  }, [state.items]);

  const subtotalCents = useMemo(() => {
    return state.items.reduce((sum, item) => {
      // Products with quote_only have 0 listPriceCents
      if (item.product.stock.status === "quote_only" || item.product.listPriceCents <= 0) {
        return sum;
      }
      return sum + lineTotalFor(item.product.listPriceCents, account, item.qty);
    }, 0);
  }, [state.items, account]);

  const coreDepositCents = useMemo(() => {
    return state.items.reduce((sum, item) => {
      return sum + (item.product.coreChargeCents || 0) * item.qty;
    }, 0);
  }, [state.items]);

  const totalSavingsCents = useMemo(() => {
    return state.items.reduce((sum, item) => {
      if (item.product.stock.status === "quote_only" || item.product.listPriceCents <= 0) {
        return sum;
      }
      return sum + savingsFor(item.product.listPriceCents, account, item.qty).totalSavingsCents;
    }, 0);
  }, [state.items, account]);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  const add = (product: Product, qty = 1) => {
    dispatch({ type: "ADD", product, qty });
  };

  const setQty = (sku: string, qty: number) => {
    dispatch({ type: "SET_QTY", sku, qty });
  };

  const remove = (sku: string) => {
    dispatch({ type: "REMOVE", sku });
  };

  const clear = () => {
    dispatch({ type: "CLEAR" });
  };

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        count,
        subtotalCents,
        coreDepositCents,
        totalSavingsCents,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        add,
        setQty,
        remove,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
