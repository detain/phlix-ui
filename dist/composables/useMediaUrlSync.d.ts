/**
 * bindMediaStoreToRouter (R1.2) — two-way sync between media-store filters and the URL query.
 *
 * @copyright 2026 Joe Huss <detain@interserver.net>
 * @license MIT
 */
import { type MaybeRefOrGetter } from 'vue';
import type { Router } from 'vue-router';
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
export declare function bindMediaStoreToRouter(router: Router, apiBase: MaybeRefOrGetter<string>): () => void;
