/** En route i laborationen: samma `path` som i en riktig route-konfiguration. */
export interface LabRoute {
  readonly path: string;
  /** Komponenten som visas, som namn. */
  readonly component: string;
}

/** Utfallet när en route prövas mot en URL. */
export interface MatchStep {
  readonly route: LabRoute;
  readonly matched: boolean;
}

export interface MatchResult {
  /** Routerna som prövades, i ordning. Sista steget är träffen om det finns en. */
  readonly steps: readonly MatchStep[];
  readonly route: LabRoute | null;
  readonly params: Readonly<Record<string, string>>;
}

function segments(url: string): string[] {
  return url.split('/').filter((s) => s !== '');
}

/**
 * Förenklad version av routerns matchning för en platt lista utan `children`: första route vars
 * segment passar hela URL:en vinner. `:namn` matchar ett segment och `**` matchar allt.
 */
export function matchUrl(routes: readonly LabRoute[], url: string): MatchResult {
  const urlSegments = segments(url);
  const steps: MatchStep[] = [];

  for (const route of routes) {
    const params = matchRoute(route, urlSegments);
    steps.push({ route, matched: params !== null });
    if (params) return { steps, route, params };
  }
  return { steps, route: null, params: {} };
}

function matchRoute(route: LabRoute, urlSegments: string[]): Record<string, string> | null {
  if (route.path === '**') return {};
  const pathSegments = segments(route.path);
  if (pathSegments.length !== urlSegments.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < pathSegments.length; i++) {
    const part = pathSegments[i];
    if (part.startsWith(':')) params[part.slice(1)] = urlSegments[i];
    else if (part !== urlSegments[i]) return null;
  }
  return params;
}
