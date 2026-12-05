/** Sync the persisted cart with the server once the app is interactive. */
export default defineNuxtPlugin({
  name: "cart-sync",
  dependsOn: ["woo-session"],
  setup(nuxtApp) {
    nuxtApp.hook("app:mounted", () => {
      void useCartStore().fetchCart();
    });
  },
});
