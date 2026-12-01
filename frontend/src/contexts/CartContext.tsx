
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { Service } from "../services/serviceService";

export interface CartItem extends Service {
  quantity: number;
}

interface CartContextData {
  items: CartItem[];
  totalItems: number;
  totalCents: number;
  addItem: (service: Service) => void;
  removeItem: (serviceId: string) => void;
  updateQuantity: (serviceId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextData>(
  {} as CartContextData
);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem("cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  function addItem(service: Service) {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === service.id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === service.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { ...service, quantity: 1 }];
    });
  }

  function removeItem(serviceId: string) {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== serviceId)
    );
  }

  function updateQuantity(serviceId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1) return;

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === serviceId ? { ...item, quantity } : item
      )
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalCents = items.reduce(
    (total, item) => total + item.priceCents * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalCents,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
