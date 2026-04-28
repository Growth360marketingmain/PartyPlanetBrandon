/**
 * WooGraphQL endpoint configuration.
 *
 * Set `VITE_WOO_GRAPHQL_ENDPOINT` in your environment to point at your
 * WordPress site's GraphQL endpoint, e.g.
 *   https://shop.example.com/graphql
 *
 * When unset, every Woo hook returns an explicit "not configured" state
 * instead of throwing — that way the app keeps rendering during dev.
 */
export const WOO_GRAPHQL_ENDPOINT: string | undefined =
  import.meta.env.VITE_WOO_GRAPHQL_ENDPOINT;

export const isWooConfigured = (): boolean =>
  typeof WOO_GRAPHQL_ENDPOINT === "string" && WOO_GRAPHQL_ENDPOINT.length > 0;

/** LocalStorage key for the woocommerce-session token. */
export const WOO_SESSION_STORAGE_KEY = "woo-session-token";

/** Header name WooGraphQL uses to identify the guest cart session. */
export const WOO_SESSION_HEADER = "woocommerce-session";