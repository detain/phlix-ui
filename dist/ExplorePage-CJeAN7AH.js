import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./useMessages-ToYaSjFX.js";
import { t as n } from "./client-BnjOmKxh.js";
import { t as r } from "./MediaGrid-CueZ1KZX.js";
import { t as i } from "./MetadataMatchModal-DkO1D6JX.js";
import { n as ee, t as te } from "./useItemInspector-Djb0MBmF.js";
import { t as a } from "./EmptyState-Cz57Fqfn.js";
import { t as o } from "./Spinner-Ddx9twB8.js";
import { t as ne } from "./Button-Cw7aBDq5.js";
import { t as s } from "./useToastStore-C4gUSEOn.js";
import { t as c } from "./useAuthStore-WupmHLI2.js";
import { n as re } from "./ThumbRating-D-IBAWD_.js";
import { r as ie } from "./useResolvePlayable-C1Fgbq2a.js";
import { t as l } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as ae } from "./usePlayerStore-CoU7akih.js";
import { r as u } from "./wireErrors-BRIGcQGr.js";
import { f as d } from "./messages-Ca6dwCDv.js";
import { computed as f, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createTextVNode as _, createVNode as v, defineComponent as y, inject as b, isRef as x, onMounted as oe, openBlock as S, ref as C, toDisplayString as se, unref as w, watch as ce, withCtx as T } from "vue";
import { useRoute as E, useRouter as D } from "vue-router";
// src/pages/ExplorePage.vue?vue&type=script&setup=true&lang.ts
var O = { class: "explore-page" }, k = { class: "explore-header" }, A = { class: "explore-title" }, j = /*#__PURE__*/ d(/* @__PURE__ */ y({
	__name: "ExplorePage",
	setup(d) {
		let y = E(), j = D(), M = e(), N = s(), { t: P } = t(), F = c(), I = re(), L = b("phlixConfig", null), R = ae(), z = l(), B = f(() => typeof y.query.item == "string" ? y.query.item : null), V = C([]), H = C(!1), U = C(!1), W = C(!1), G = C(null), K = C(null);
		function le(e) {
			return {
				id: e.id,
				name: e.title,
				type: "movie",
				poster_url: e.posterUrl ?? null,
				genres: [],
				year: e.year ?? null,
				rating: null,
				runtime: null,
				overview: null,
				actors: [],
				director: null,
				created_at: null,
				updated_at: null,
				sort_title: e.title,
				poster_srcset: null
			};
		}
		async function q() {
			let e = B.value;
			if (e) {
				H.value = !0, K.value = null;
				try {
					let t = await new n({ baseUrl: M.value }).get(`/api/v1/media/${encodeURIComponent(e)}/similar`, { limit: "20" });
					V.value = (t.items ?? []).map(le), G.value = V.value.length, W.value = !1;
				} catch (e) {
					K.value = u(e, "Failed to load similar items", L?.locale);
				} finally {
					H.value = !1;
				}
			}
		}
		function J(e, t) {
			j?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function ue(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function de(e) {
			let t = z.begin();
			try {
				let r = new n({ baseUrl: M.value }), i = await ie(r, M.value, e, R.resumeMap, t.signal);
				if (t.stale()) return;
				if (!i) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				J("player", i.id);
			} catch (e) {
				if (t.stale() || ue(e)) return;
				N.info(P("library.nothingToPlay"));
			}
		}
		function fe(e) {
			j?.hasRoute("media") ? J("media", e.id) : N.info(P("common.detailsUnavailable", { name: e.name }));
		}
		function Y(e) {
			I.isFavorite(e.id) ? N.success(P("itemActions.addedToList", { name: e.name })) : N.info(P("itemActions.removedFromList", { name: e.name }));
		}
		function pe(e) {
			I.isWatched(e.id) ? N.success(`Marked “${e.name}” as watched.`) : N.info(`Marked “${e.name}” as unwatched.`);
		}
		let X = C(null), Z = C(!1), { inspectorItem: me, inspectorOpen: Q, openInspector: he } = te();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function ge(e) {
			V.value = V.value.map((t) => t.id === e.id ? e : t), N.success(`Updated metadata for “${e.name}”.`);
		}
		function _e() {
			q();
		}
		return oe(() => {
			B.value && q();
		}), ce(B, (e) => {
			e && q();
		}), (e, t) => (S(), h("div", O, [
			g("div", k, [g("h1", A, se(w(P)("explore.title")), 1)]),
			H.value && V.value.length === 0 ? (S(), p(o, {
				key: 0,
				label: "Loading similar items"
			})) : K.value ? (S(), p(a, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load similar items",
				description: K.value
			}, {
				actions: T(() => [v(ne, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: _e
				}, {
					default: T(() => [...t[2] ||= [_("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !H.value && V.value.length === 0 && B.value ? (S(), p(a, {
				key: 2,
				icon: "film",
				title: "No similar items found",
				description: "We couldn’t find any similar items for this title."
			})) : B.value ? (S(), p(r, {
				key: 4,
				items: V.value,
				total: G.value,
				loading: H.value,
				"loading-more": U.value,
				"has-more": W.value,
				"can-match": w(F).isAdmin,
				onPlay: de,
				onWatchlist: Y,
				onInfo: fe,
				onMarkWatched: pe,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: w(he)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])) : (S(), p(a, {
				key: 3,
				icon: "search",
				title: "Select an item to explore",
				description: "Choose a title from your library to see similar recommendations."
			})),
			w(F).isAdmin ? (S(), p(i, {
				key: 5,
				modelValue: Z.value,
				"onUpdate:modelValue": t[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: ge
			}, null, 8, ["modelValue", "item"])) : m("", !0),
			w(F).isAdmin ? (S(), p(ee, {
				key: 6,
				modelValue: w(Q),
				"onUpdate:modelValue": t[1] ||= (e) => x(Q) ? Q.value = e : null,
				item: w(me)
			}, null, 8, ["modelValue", "item"])) : m("", !0)
		]));
	}
}), [["__scopeId", "data-v-e114cfd0"]]);
export { j as default };

//# sourceMappingURL=ExplorePage-CJeAN7AH.js.map