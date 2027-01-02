/**
 * v-focusable — marks spatial-navigation targets for the TV D-pad engine; inert on desktop.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import type { Directive, App } from 'vue';

/**
 * `v-focusable` — marks spatial-navigation targets for the TV D-pad engine
 * (`useSpatialNav`). Opt-in and inert unless the host enabled the spatial
 * registry (see {@link setSpatialStampsEnabled}): when enabled it tags the
 * element (`tabindex="0"` — tab-walk participation, S-ui-shell-21) + tracks it in
 * a module-level registry; nothing reacts to the registry unless an enabled
 * `useSpatialNav` is mounted.
 */
export interface FocusableOptions {
  /** When true the element is tagged but excluded from the live registry. */
  disabled?: boolean;
  /** Optional logical group name (stashed as a data-attr; reserved for grouping). */
  group?: string;
  /** Optional explicit order within DOM/group (used by `focusFirst`). */
  order?: number;
}

/**
 * The live set of mounted, non-disabled focusable elements. The spatial-nav
 * engine reads this each `move()` and derives geometry via `getBoundingClientRect`.
 * Module-level by design — one registry shared across the app (matches the
 * single-document focus model).
 */
export const focusableRegistry: Set<HTMLElement> = new Set();

/**
 * S-ui-pages-24 (phlix-ui-pages-011) — the opt-in seam. Stamping (the
 * `tabindex`/`data-focusable`/`data-focus-*` attributes + registry membership)
 * happens ONLY while this flag is on. `createPhlixApp` turns it on exactly when
 * the host supplies the optional `spatialNav` config field; with no field — every
 * web-hosted server/hub SPA — the directive is FULLY INERT: it touches no
 * attribute and the registry stays empty, so web DOM/behavior is byte-identical
 * to the pre-spatial era. Config-time like `messages`/`locale`: the flag is a
 * boot decision, not a runtime switch (no locale-style machinery, CP-014 law).
 * Exported so non-factory hosts (and tests) can drive it explicitly. NOTE the
 * companion duty (r1 INFO-4): flipping OFF stops future stamping but does not
 * retroactively un-stamp — a holder that wants a truthful registry after
 * flipping off should also `focusableRegistry.clear()` (every suite in this
 * commit follows that pattern in its afterEach).
 */
let stampsEnabled = false;
/**
 * phlix-ui__shell::S-shell-045 (finding ui-shell-056) — every mounted
 * `v-focusable` element and the binding value it last saw, tracked REGARDLESS of
 * the flag so the opt-in can be applied RETROACTIVELY. Without this the seam
 * was boot-only: an element that mounted while the flag was OFF stayed unstamped
 * until it re-mounted, so a runtime `prefs.tv` flip armed the registry only for
 * FUTURE mounts and left the already-painted shell chrome invisible to the
 * engine (the finding's first-run browser-on-TV case — Settings reachable by
 * mouse, but no D-pad path). `setSpatialStampsEnabled(true)` now re-plays the
 * stamp over the live set; the DOM stays byte-identical while OFF because
 * `apply` still returns early there.
 */
const tracked = new Map<HTMLElement, FocusableOptions | undefined>();
export function setSpatialStampsEnabled(on: boolean): void {
  stampsEnabled = on;
  if (on) {
    for (const [el, opts] of tracked) apply(el, opts);
  }
}
export function spatialStampsEnabled(): boolean {
  return stampsEnabled;
}

function apply(el: HTMLElement, opts: FocusableOptions | undefined): void {
  if (!stampsEnabled) return;
  // S-ui-shell-21 (phlix-ui-shell-007): stamp `0`, not `-1`. The old `-1` made
  // every v-focusable element a keyboard-trap orphan: reachable by the D-pad
  // walker but skipped by the browser's sequential Tab walk, so the two focus
  // models disagreed about what "focusable" means. With `0` the directive-marked
  // set IS the tabbable set on TV hosts (a host that wants its own scheme keeps
  // setting tabindex explicitly — an existing attribute is never clobbered).
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
  el.setAttribute('data-focusable', '');
  if (opts?.group != null) el.setAttribute('data-focus-group', String(opts.group));
  else el.removeAttribute('data-focus-group');
  if (opts?.order != null) el.setAttribute('data-focus-order', String(opts.order));
  else el.removeAttribute('data-focus-order');

  if (opts?.disabled) focusableRegistry.delete(el);
  else focusableRegistry.add(el);
}

export const focusable: Directive<HTMLElement, FocusableOptions | undefined> = {
  mounted(el, binding) {
    // Track the element + its binding REGARDLESS of the flag so a later
    // `setSpatialStampsEnabled(true)` can stamp it retroactively (S-shell-045).
    tracked.set(el, binding.value);
    apply(el, binding.value);
  },
  updated(el, binding) {
    tracked.set(el, binding.value);
    apply(el, binding.value);
  },
  unmounted(el) {
    // Stamping-neutral: membership deletion is safe (and truthful) regardless of
    // the flag — an element that was registered while stamps were ON must not
    // leak here if the host flips OFF before unmount (S-ui-pages-24 r1,
    // MINOR-2). The web default never adds entries, so this is a no-op there.
    tracked.delete(el);
    focusableRegistry.delete(el);
  },
};

/** Register the directive as `v-focusable` (createPhlixApp calls this). */
export function installFocusable(app: App): void {
  app.directive('focusable', focusable);
}

/**
 * phlix-ui__pages::S-pages-009 (finding ui-pages-025) — the per-card binding
 * hoist. A `v-for` card that writes `v-focusable="{ group, order: i }"` builds a
 * FRESH object literal for every card on every re-render; on a 10 000-photo
 * album that is 10 000 allocations per paint and a new identity in the
 * directive's `tracked` Map each time. This factory hands out ONE stable object
 * per `(group, order, disabled)` triple — the render allocates nothing, and the
 * identity only changes when the binding MEANING changes (i.e. when `disabled`
 * flips as a scroll window moves), which is exactly the transition the
 * directive's `updated` hook must see to re-run `apply` and add/drop the element
 * from the live registry. Cache it per component instance so it is GC'd with the
 * page and never outlives the list it windows.
 */
export function createFocusBindingCache(): (
  group: string,
  order: number,
  disabled?: boolean,
) => FocusableOptions {
  const cache = new Map<string, FocusableOptions>();
  return (group, order, disabled) => {
    const key = `${group}|${order}|${disabled ? 1 : 0}`;
    let binding = cache.get(key);
    if (!binding) {
      binding = disabled ? { group, order, disabled: true } : { group, order };
      cache.set(key, binding);
    }
    return binding;
  };
}

/**
 * phlix-ui-shell-036 (S-ui-shell-39): the umbrella reset seam for this module's
 * two pieces of library-global state. The `unmounted` hook above already deletes
 * a directive-tracked element from {@link focusableRegistry} on every app
 * teardown (the landed S-ui-pages-24 law), but that law only reaches elements
 * that unmount: a detached-but-registered survivor (added while stamps were on
 * by an `updated` path that then lost its component without a clean unmount, or
 * any entry a host pushed directly) is NEVER drained — the registry is the
 * finding's named leak. This seam drains it outright and returns
 * {@link stampsEnabled} to the inert boot default, so a second sequential app
 * scope (or test file) starts exactly as a fresh import would: empty registry,
 * stamps off until the host's boot explicitly turns them on. Production code
 * NEVER calls this; the boot path stays `setSpatialStampsEnabled`. Deep-import
 * per-module like every other `__resetForTesting` seam — `index.ts` is outside
 * it.
 */
export function __resetForTesting(): void {
  focusableRegistry.clear();
  tracked.clear();
  stampsEnabled = false;
}
