export interface Toast {
  id: number;
  message: string;
  tone: "neutral" | "error";
}

let nextId = 0;

/** Minimal app-wide toast queue rendered by <BaseToastHost />. */
export function useToast() {
  const toasts = useState<Toast[]>("toasts", () => []);

  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  function show(message: string, tone: Toast["tone"] = "neutral") {
    const id = ++nextId;
    toasts.value = [...toasts.value, { id, message, tone }];
    return id;
  }

  return { toasts, show, dismiss };
}

/** Shared open state for the cart drawer and mobile menu. */
export const useCartDrawer = () => useState("cart-drawer-open", () => false);
export const useMenu = () => useState("menu-open", () => false);
