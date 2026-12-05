const SESSION_HEADER = "woocommerce-session";

/**
 * Same-origin GraphQL proxy for the browser.
 *
 * Many WordPress hosts (including the demo store) do not send CORS headers
 * for /graphql, so the browser cannot call WooGraphQL directly. The Apollo
 * client posts here instead (`browserHttpEndpoint` in nuxt.config.ts); this
 * forwards the body and the WooCommerce session header upstream and relays
 * the refreshed session token back. SSR requests still go straight upstream.
 */
export default defineEventHandler(async (event) => {
  const upstream = useRuntimeConfig(event).public.graphqlURL;
  if (!upstream) {
    throw createError({ statusCode: 500, statusMessage: "PUBLIC_GRAPHQL_URL is not configured" });
  }

  const body = await readRawBody(event, "utf8");
  if (!body) throw createError({ statusCode: 400, statusMessage: "Missing GraphQL body" });

  const session = getRequestHeader(event, SESSION_HEADER);
  const response = await fetch(upstream, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      ...(session ? { [SESSION_HEADER]: session } : {}),
    },
    body,
    signal: AbortSignal.timeout(20_000),
  });

  const token = response.headers.get(SESSION_HEADER);
  if (token) setResponseHeader(event, SESSION_HEADER, token);
  setResponseHeader(event, "cache-control", "no-store");
  setResponseHeader(event, "content-type", response.headers.get("content-type") ?? "application/json");
  setResponseStatus(event, response.status);
  return response.text();
});
