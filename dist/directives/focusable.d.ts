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
export declare const focusableRegistry: Set<HTMLElement>;
export declare function setSpatialStampsEnabled(on: boolean): void;
export declare function spatialStampsEnabled(): boolean;
export declare const focusable: Directive<HTMLElement, FocusableOptions | undefined>;
/** Register the directive as `v-focusable` (createPhlixApp calls this). */
export declare function installFocusable(app: App): void;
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
export declare function createFocusBindingCache(): (group: string, order: number, disabled?: boolean) => FocusableOptions;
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
export declare function __resetForTesting(): void;
