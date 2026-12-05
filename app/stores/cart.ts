import type { ApolloClient, DocumentNode, NormalizedCacheObject } from "@apollo/client/core";
import type { CartItem, CartTotals, WooCart } from "~/types/woo";
import { CART_QUERY } from "~/graphql/queries";
import {
  ADD_TO_CART_MUTATION,
  EMPTY_CART_MUTATION,
  UPDATE_ITEM_QUANTITIES_MUTATION,
} from "~/graphql/mutations";

const EMPTY_TOTALS: CartTotals = {
  subtotal: null,
  total: null,
  totalTax: null,
  shippingTotal: null,
  discountTotal: null,
};

type Status = "idle" | "loading" | "ready" | "error";

export const useCartStore = defineStore(
  "cart",
  () => {
    const items = ref<CartItem[]>([]);
    const totals = ref<CartTotals>({ ...EMPTY_TOTALS });
    const status = ref<Status>("idle");
    const error = ref<string | null>(null);
    /** Keys of line items with a mutation in flight, for per-row pending UI. */
    const pending = ref(new Set<string>());
    const adding = ref(false);
    /** Key of the most recently added line, so the drawer can highlight it. */
    const lastAddedKey = ref<string | null>(null);

    const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0));
    const isEmpty = computed(() => items.value.length === 0);

    const nuxtApp = useNuxtApp();
    const client = () => nuxtApp.$apollo.defaultClient as ApolloClient<NormalizedCacheObject>;

    function apply(cart: WooCart | null | undefined) {
      if (!cart) {
        items.value = [];
        totals.value = { ...EMPTY_TOTALS };
        return;
      }
      items.value = cart.contents.nodes.map((node) => ({
        key: node.key,
        quantity: node.quantity,
        total: node.total,
        subtotal: node.subtotal,
        product: node.product.node,
        variation: node.variation?.node ?? null,
      }));
      totals.value = {
        subtotal: cart.subtotal,
        total: cart.total,
        totalTax: cart.totalTax,
        shippingTotal: cart.shippingTotal,
        discountTotal: cart.discountTotal,
      };
    }

    async function run<T>(mutation: DocumentNode, variables: Record<string, unknown>, pick: (data: T) => WooCart | null | undefined) {
      error.value = null;
      try {
        const { data } = await client().mutate<T>({ mutation, variables, fetchPolicy: "no-cache" });
        if (data) apply(pick(data));
        return data;
      } catch (e) {
        error.value = e instanceof Error ? e.message : "Something went wrong updating your cart.";
        throw e;
      }
    }

    async function fetchCart() {
      status.value = status.value === "ready" ? "ready" : "loading";
      try {
        const { data } = await client().query<{ cart: WooCart | null }>({
          query: CART_QUERY,
          fetchPolicy: "no-cache",
        });
        apply(data.cart);
        status.value = "ready";
      } catch (e) {
        status.value = "error";
        error.value = e instanceof Error ? e.message : "Could not load your cart.";
      }
    }

    async function addToCart(productId: number, quantity = 1, variationId?: number) {
      adding.value = true;
      try {
        const data = await run<{ addToCart: { cartItem: { key: string } | null; cart: WooCart } }>(
          ADD_TO_CART_MUTATION,
          { input: { productId, quantity, ...(variationId ? { variationId } : {}) } },
          (d) => d.addToCart.cart,
        );
        lastAddedKey.value = data?.addToCart.cartItem?.key ?? null;
      } finally {
        adding.value = false;
      }
    }

    async function updateQuantity(key: string, quantity: number) {
      pending.value.add(key);
      try {
        await run<{ updateItemQuantities: { cart: WooCart } }>(
          UPDATE_ITEM_QUANTITIES_MUTATION,
          { input: { items: [{ key, quantity: Math.max(0, quantity) }] } },
          (d) => d.updateItemQuantities.cart,
        );
      } finally {
        pending.value.delete(key);
      }
    }

    const removeItem = (key: string) => updateQuantity(key, 0);

    async function clear() {
      if (isEmpty.value) return;
      await run<{ removeItemsFromCart: { cart: WooCart } }>(
        EMPTY_CART_MUTATION,
        {},
        (d) => d.removeItemsFromCart.cart,
      ).catch(() => apply(null));
    }

    /** Reset local state without a network call (e.g. after a successful checkout). */
    const reset = () => apply(null);

    return {
      items,
      totals,
      status,
      error,
      pending,
      adding,
      lastAddedKey,
      count,
      isEmpty,
      fetchCart,
      addToCart,
      updateQuantity,
      removeItem,
      clear,
      reset,
    };
  },
  {
    persist: {
      storage: piniaPluginPersistedstate.localStorage(),
      pick: ["items", "totals"],
    },
  },
);
