export const ROUTE_IDS = ['hub', 'dictation', 'speech', 'training', 'vision', 'agent'] as const;

export type RouteId = (typeof ROUTE_IDS)[number];

/** Old non-English hash routes kept as redirects for existing bookmarks and links. */
export const LEGACY_ROUTE_ALIASES: Readonly<Record<string, RouteId>> = {
  diktat: 'dictation',
  sprache: 'speech',
};

export interface ResolvedRoute {
  route: RouteId;
  /** Canonical hash to replace the current URL with, or null when already canonical. */
  canonicalHash: string | null;
}

export function isRouteId(value: string): value is RouteId {
  return (ROUTE_IDS as readonly string[]).includes(value);
}

export function resolveRoute(hash: string): ResolvedRoute {
  const raw = hash.replace(/^#\/?/, '');
  const queryIndex = raw.indexOf('?');
  const path = queryIndex >= 0 ? raw.slice(0, queryIndex) : raw;
  const query = queryIndex >= 0 ? raw.slice(queryIndex) : '';
  const aliased = LEGACY_ROUTE_ALIASES[path];
  if (aliased) return { route: aliased, canonicalHash: `#/${aliased}${query}` };
  if (isRouteId(path)) return { route: path, canonicalHash: null };
  return { route: 'hub', canonicalHash: null };
}
