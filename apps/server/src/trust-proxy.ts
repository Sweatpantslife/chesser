/**
 * Fastify `trustProxy` value for a parsed TRUST_PROXY (see config.ts).
 *
 * Fastify >= 5.12.1 no longer honours a bare hop count: a number now fails
 * closed and X-Forwarded-* is ignored (GHSA-3m5p-2c4r-xxw2: a hop count cannot
 * validate the immediate peer, so a client that reaches the server directly
 * could spoof its address). Chesser's documented deployment (one reverse
 * proxy in front, container port not published) relies on TRUST_PROXY=1, so a
 * number is expressed as the equivalent trust function: believe the first N
 * hops counted from the socket peer. That is exactly what Fastify did with a
 * number before 5.12.1, and the same right-to-left policy clientIpFromUpgrade
 * applies to /ws upgrades. Address specs (IP/CIDR lists) pass through as-is.
 */
export type FastifyTrustProxy = false | string | ((address: string, hop: number) => boolean);

export function toFastifyTrustProxy(trustProxy: false | number | string): FastifyTrustProxy {
  if (typeof trustProxy !== 'number') return trustProxy;
  if (!Number.isInteger(trustProxy) || trustProxy <= 0) return false;
  const hops = trustProxy;
  return (_address, hop) => hop < hops;
}
