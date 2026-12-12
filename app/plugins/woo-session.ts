import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client/core";

declare module "#app" {
  interface NuxtApp {
    $apollo: ApolloClient;
  }
}

const SESSION_HEADER = "woocommerce-session";

export default defineNuxtPlugin({
  name: "woo-session",
  setup() {
    const session = useCookie<string | null>(SESSION_HEADER, {
      maxAge: 60 * 60 * 24 * 14,
      sameSite: "lax",
      secure: useRequestURL().protocol === "https:",
    });

    // Each SSR request gets its own client. Only the browser uses the same-origin proxy.
    const link = new HttpLink({
      uri: import.meta.server ? useRuntimeConfig().public.graphqlURL : "/api/graphql",
      async fetch(uri, options) {
        const headers = new Headers(options?.headers);
        if (session.value) headers.set(SESSION_HEADER, `Session ${session.value}`);
        const response = await fetch(uri, { ...options, headers });
        const token = response.headers.get(SESSION_HEADER);
        if (import.meta.client && token && token !== session.value) session.value = token;
        return response;
      },
    });

    return {
      provide: {
        apollo: new ApolloClient({ link, cache: new InMemoryCache(), ssrMode: import.meta.server }),
      },
    };
  },
});
