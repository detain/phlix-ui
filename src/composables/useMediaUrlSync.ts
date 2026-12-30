/**
 * bindMediaStoreToRouter (R1.2) — two-way sync between media-store filters and the URL query.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */

import { toValue, watch, type MaybeRefOrGetter } from 'vue';
import type { Router } from 'vue-router';
import { useMediaStore } from '../stores/useMediaStore';

/**
 * bindMediaStoreToRouter (R1.2) — two-way sync between useMediaStore filters and
 * the URL query, so filtered views are shareable/bookmarkable and back/forward
 * restores them. Call once from the browse page setup.
 *
 *   bindMediaStoreToRouter(useRouter(), apiBase);
 *
 * `apiBase` accepts a plain string, a `Ref<string>` or a getter
 * (MaybeRefOrGetter, phlix-ui__shell::S-shell-038) and is read with `toValue`
 * AT EVERY FETCH, never captured at bind time — a host whose base URL moves
 * (server switch, hub re-pair) gets the current value on the next request
 * without rebinding. The string form keeps its old meaning, so the widening is
 * purely additive for existing callers.
 *
 * Filter changes → router.replace (debounced refetch); route changes (back/
 * forward, deep link) → applyQuery + fetch — but ONLY while the router is
 * still on the route this binding was created on (finding ui-shell-048): the
 * destination's query belongs to the destination, and applying it here wiped
 * the browse filters and refetched a page the user had just left. A guard flag
 * prevents feedback loops. The returned teardown stops both watchers and
 * aborts the active in-flight fetch (store.abortInflight), so a departed page
 * leaves no request on the wire.
 */
export function bindMediaStoreToRouter(router: Router, apiBase: MaybeRefOrGetter<string>): () => void {
    const store = useMediaStore();
    let syncing = false;

    // The route this binding OWNS, captured at bind time (finding ui-shell-048).
    // The consumer is the browse page, so a query change on THIS route is a
    // back/forward/deep-link event to apply; a query change on any other route
    // is a departure and none of this binding's business. Compared by route
    // NAME when the bound route has one (paths can carry params), falling back
    // to the full path for anonymous routes. Nothing here hardcodes a path or
    // name: the guard follows whichever route called us.
    const boundName = router.currentRoute.value.name;
    const boundPath = router.currentRoute.value.path;
    const onBoundRoute = (): boolean => {
        const r = router.currentRoute.value;
        return boundName === undefined ? r.path === boundPath : r.name === boundName;
    };

    // A URL-synced flat grid is never library-scoped — clear any lingering scope
    // from a prior LibraryPage so this consumer of the shared singleton starts
    // unscoped (defense-in-depth; LibraryPage also clears on unmount).
    store.setLibraryId(undefined);

    // initial: hydrate from the URL, then load
    store.applyQuery(router.currentRoute.value.query as Record<string, string | string[]>);
    store.fetchMedia(toValue(apiBase));

    const stopFilters = watch(
        () => JSON.stringify(store.toQuery()),
        () => {
            if (syncing) return;
            syncing = true;
            router.replace({ query: store.toQuery() }).finally(() => {
                syncing = false;
            });
            store.scheduleFetch(toValue(apiBase));
        },
    );

    const stopRoute = watch(
        () => router.currentRoute.value.query,
        (q) => {
            if (syncing) return;
            // Departure is not a deep link (ui-shell-048): once the router has
            // left the bound route this watcher fires with the DESTINATION's
            // query — skip it entirely, no applyQuery, no fetch.
            if (!onBoundRoute()) return;
            const next = JSON.stringify(q);
            if (next === JSON.stringify(store.toQuery())) return;
            syncing = true;
            store.applyQuery(q as Record<string, string | string[]>);
            syncing = false;
            store.fetchMedia(toValue(apiBase));
        },
    );

    return () => {
        stopFilters();
        stopRoute();
        // Both halves are needed. cancelScheduled() kills a debounce that had
        // not fired yet; abortInflight() kills the request already on the wire,
        // which cancelScheduled never touched (ui-shell-048).
        store.cancelScheduled();
        store.abortInflight();
    };
}
