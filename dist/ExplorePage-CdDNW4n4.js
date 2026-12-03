import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./useMessages-BB_tWzWy.js";
import { t as n } from "./client-CeOWigCl.js";
import { t as r } from "./MediaGrid-DnNEHx6u.js";
import { t as i } from "./MetadataMatchModal-BuFmFz-u.js";
import { n as a, t as o } from "./useItemInspector-BENISMEc.js";
import { t as s } from "./EmptyState-Bb6NljWZ.js";
import { t as c } from "./Spinner-Z5mLjZNW.js";
import { t as l } from "./Button-BL2R8l_1.js";
import { t as u } from "./useToastStore-C4gUSEOn.js";
import { t as ee } from "./useAuthStore-B6Orh9D_.js";
import { n as te } from "./ThumbRating-CGZIzwo6.js";
import { r as ne } from "./useResolvePlayable-C1Fgbq2a.js";
import { t as re } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as d } from "./usePlayerStore-D92xJDuV.js";
import { r as f } from "./wireErrors-D3U4fL0a.js";
import { f as p } from "./messages-DJWXoUr6.js";
import { computed as m, createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as ie, defineComponent as b, inject as ae, isRef as oe, onBeforeUnmount as se, onMounted as ce, openBlock as x, ref as S, toDisplayString as le, unref as C, watch as ue, withCtx as w } from "vue";
import { useRoute as T, useRouter as E } from "vue-router";
// src/pages/ExplorePage.vue?vue&type=script&setup=true&lang.ts
var D = { class: "explore-page" }, O = { class: "explore-header" }, k = { class: "explore-title" }, A = /*#__PURE__*/ p(/* @__PURE__ */ b({
	__name: "ExplorePage",
	setup(p) {
		let b = T(), A = E(), j = e(), M = u(), { t: N } = t(), P = ee(), F = te(), I = ae("phlixConfig", null), L = d(), R = re(), z = m(() => typeof b.query.item == "string" ? b.query.item : null), B = S([]), V = S(!1), H = S(!1), U = S(!1), W = S(null), G = S(null);
		function de(e) {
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
		let K = 0;
		async function q() {
			let e = z.value;
			if (!e) return;
			let t = ++K;
			V.value = !0, G.value = null;
			try {
				let r = await new n({ baseUrl: j.value }).get(`/api/v1/media/${encodeURIComponent(e)}/similar`, { limit: "20" });
				if (t !== K) return;
				B.value = (r.items ?? []).map(de), W.value = B.value.length, U.value = !1;
			} catch (e) {
				if (t !== K) return;
				G.value = f(e, "Failed to load similar items", I?.locale);
			} finally {
				t === K && (V.value = !1);
			}
		}
		function J(e, t) {
			A?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function fe(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function pe(e) {
			let t = R.begin();
			try {
				let r = new n({ baseUrl: j.value }), i = await ne(r, j.value, e, L.resumeMap, t.signal);
				if (t.stale()) return;
				if (!i) {
					M.info(N("library.nothingToPlay"));
					return;
				}
				J("player", i.id);
			} catch (e) {
				if (t.stale() || fe(e)) return;
				M.error(f(e, N("library.unknownError"), I?.locale));
			}
		}
		function me(e) {
			A?.hasRoute("media") ? J("media", e.id) : M.info(N("common.detailsUnavailable", { name: e.name }));
		}
		function he(e) {
			F.isFavorite(e.id) ? M.success(N("itemActions.addedToList", { name: e.name })) : M.info(N("itemActions.removedFromList", { name: e.name }));
		}
		function ge(e) {
			F.isWatched(e.id) ? M.success(N("library.markedWatched", { name: e.name })) : M.info(N("library.markedUnwatched", { name: e.name }));
		}
		let Y = S(null), X = S(!1), { inspectorItem: _e, inspectorOpen: Z, openInspector: Q } = o();
		function $(e) {
			Y.value = e, X.value = !0;
		}
		function ve(e) {
			B.value = B.value.map((t) => t.id === e.id ? e : t), M.success(`Updated metadata for “${e.name}”.`);
		}
		function ye() {
			q();
		}
		return ce(() => {
			z.value && q();
		}), ue(z, (e) => {
			e && q();
		}), se(() => {
			K += 1;
		}), (e, t) => (x(), _("div", D, [
			v("div", O, [v("h1", k, le(C(N)("explore.title")), 1)]),
			V.value && B.value.length === 0 ? (x(), h(c, {
				key: 0,
				label: "Loading similar items"
			})) : G.value ? (x(), h(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load similar items",
				description: G.value
			}, {
				actions: w(() => [ie(l, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: ye
				}, {
					default: w(() => [...t[2] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !V.value && B.value.length === 0 && z.value ? (x(), h(s, {
				key: 2,
				icon: "film",
				title: "No similar items found",
				description: "We couldn’t find any similar items for this title."
			})) : z.value ? (x(), h(r, {
				key: 4,
				items: B.value,
				total: W.value,
				loading: V.value,
				"loading-more": H.value,
				"has-more": U.value,
				"can-match": C(P).isAdmin,
				onPlay: pe,
				onWatchlist: he,
				onInfo: me,
				onMarkWatched: ge,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: C(Q)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])) : (x(), h(s, {
				key: 3,
				icon: "search",
				title: "Select an item to explore",
				description: "Choose a title from your library to see similar recommendations."
			})),
			C(P).isAdmin ? (x(), h(i, {
				key: 5,
				modelValue: X.value,
				"onUpdate:modelValue": t[0] ||= (e) => X.value = e,
				item: Y.value,
				onApplied: ve
			}, null, 8, ["modelValue", "item"])) : g("", !0),
			C(P).isAdmin ? (x(), h(a, {
				key: 6,
				modelValue: C(Z),
				"onUpdate:modelValue": t[1] ||= (e) => oe(Z) ? Z.value = e : null,
				item: C(_e)
			}, null, 8, ["modelValue", "item"])) : g("", !0)
		]));
	}
}), [["__scopeId", "data-v-aa58bdb7"]]);
export { A as default };

//# sourceMappingURL=ExplorePage-CdDNW4n4.js.map