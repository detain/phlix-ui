/**
 * Single resolved source for shell navigation paths (S-ui-shell-32,
 * phlix-ui-shell-006).
 *
 * The route table is registered under `config.routerBase` by `buildRoutes`
 * (createPhlixApp.ts): every app route lives at `${routerBase}/...`, and the
 * fallback base mirrors ROUTER_BASE_DEFAULT ('/app'). `config.home` is a
 * different coordinate — the brand-link / login-landing destination (the hub
 * sets it to '/app/servers', which is an extraRoute surface, NOT the base the
 * shell sections hang off). Deriving nav strings from `home` therefore minted
 * paths no route answers (e.g. '/app/servers/recommendations' falls through to
 * the catchall). PhlixApp.vue used `home ?? routerBase` while UserMenu.vue used
 * `routerBase`; both now resolve through these helpers so the two surfaces can
 * never diverge again.
 */
import type { PhlixAppConfig } from './types';

/** The route-table base every shell section path hangs off. */
export function shellBase(config: PhlixAppConfig | null | undefined): string {
  return config?.routerBase ?? '/app';
}

/** The brand/home destination: `config.home` when the host sets one,
 *  otherwise the route-table base (identical to the server-app default). */
export function shellHome(config: PhlixAppConfig | null | undefined): string {
  return config?.home ?? shellBase(config);
}
