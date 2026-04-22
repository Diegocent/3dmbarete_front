import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  productId: string;
  name: string;
  slug: string;
  image: string;
  priceCents: number | null;
  qty: number;
};

type CartState = {
  lines: CartLine[];
  addLine: (line: Omit<CartLine, "qty"> & { qty?: number }) => void;
  setQty: (productId: string, qty: number) => void;
  removeLine: (productId: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      addLine: (line) => {
        const qty = line.qty ?? 1;
        const existing = get().lines.find((l) => l.productId === line.productId);
        if (existing) {
          set({
            lines: get().lines.map((l) =>
              l.productId === line.productId ? { ...l, qty: l.qty + qty } : l,
            ),
          });
          return;
        }
        set({ lines: [...get().lines, { ...line, qty }] });
      },
      setQty: (productId, qty) => {
        if (qty < 1) {
          set({ lines: get().lines.filter((l) => l.productId !== productId) });
          return;
        }
        set({
          lines: get().lines.map((l) => (l.productId === productId ? { ...l, qty } : l)),
        });
      },
      removeLine: (productId) => {
        set({ lines: get().lines.filter((l) => l.productId !== productId) });
      },
      clear: () => set({ lines: [] }),
    }),
    { name: "mbarete-cart" },
  ),
);
