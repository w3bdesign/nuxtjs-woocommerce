import type { ApolloClient, NormalizedCacheObject } from "@apollo/client/core";
import { CHECKOUT_MUTATION } from "~/graphql/mutations";

export interface BillingDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2?: string;
  postcode: string;
  city: string;
  country: string;
}

interface CheckoutResult {
  checkout: { result: string; redirect: string | null; order: { orderNumber: string } | null } | null;
}

/** Places a Cash-on-Delivery order for the current WooCommerce session. */
export function useCheckout() {
  const nuxtApp = useNuxtApp();
  const cart = useCartStore();
  const submitting = ref(false);
  const error = ref<string | null>(null);

  async function placeOrder(billing: BillingDetails) {
    submitting.value = true;
    error.value = null;
    try {
      const client = nuxtApp.$apollo.defaultClient as ApolloClient<NormalizedCacheObject>;
      const { data } = await client.mutate<CheckoutResult>({
        mutation: CHECKOUT_MUTATION,
        variables: {
          input: {
            clientMutationId: crypto.randomUUID(),
            billing,
            shipping: billing,
            shipToDifferentAddress: false,
            paymentMethod: "cod",
            isPaid: false,
          },
        },
        fetchPolicy: "no-cache",
      });
      if (data?.checkout?.result !== "success") {
        throw new Error("The store did not accept the order.");
      }
      cart.reset();
      await navigateTo({ path: "/success", query: { order: data.checkout.order?.orderNumber } });
    } catch (e) {
      error.value =
        e instanceof Error && e.message
          ? `We couldn't place your order: ${e.message.replace(/^GraphQL error:\s*/i, "")}`
          : "We couldn't place your order. Please try again.";
    } finally {
      submitting.value = false;
    }
  }

  return { placeOrder, submitting, error };
}
