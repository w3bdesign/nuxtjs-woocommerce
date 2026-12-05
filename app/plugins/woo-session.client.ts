import { ApolloLink } from "@apollo/client/core";

const SESSION_HEADER = "woocommerce-session";

/**
 * WooGraphQL identifies the shopper's cart through a JWT returned in the
 * `woocommerce-session` response header. @nuxtjs/apollo already sends the
 * cookie of the same name back as `woocommerce-session: Session <token>`
 * (see `apollo` in nuxt.config.ts); this afterware closes the loop by storing
 * the token the server hands out (relayed by server/api/graphql.post.ts), so
 * SSR and client requests share one session.
 */
export default defineNuxtPlugin({
  name: "woo-session",
  enforce: "post",
  setup(nuxtApp) {
    const client = nuxtApp.$apollo?.defaultClient;
    if (!client) return;

    const session = useCookie<string | null>(SESSION_HEADER, {
      maxAge: 60 * 60 * 24 * 14,
      sameSite: "lax",
      secure: location.protocol === "https:",
    });

    const afterware = new ApolloLink((operation, forward) =>
      forward(operation).map((result) => {
        const headers: Headers | undefined = operation.getContext().response?.headers;
        const token = headers?.get(SESSION_HEADER);
        if (token && token !== session.value) session.value = token;
        return result;
      }),
    );

    client.setLink(afterware.concat(client.link));
  },
});
