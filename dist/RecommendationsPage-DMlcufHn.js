import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./useMessages-BB_tWzWy.js";
import { t as n } from "./client-WlRfSKmL.js";
import { t as r } from "./MediaGrid-CAqjJB5x.js";
import { t as i } from "./MetadataMatchModal-BpaLmuj4.js";
import { n as ee, t as te } from "./useItemInspector-BENISMEc.js";
import { t as a } from "./EmptyState-Bb6NljWZ.js";
import { t as o } from "./Spinner-Z5mLjZNW.js";
import { t as s } from "./Button-BL2R8l_1.js";
import { t as c } from "./useToastStore-C4gUSEOn.js";
import { t as l } from "./useAuthStore-CjJyGxR_.js";
import { n as u } from "./ThumbRating-CxyikE7U.js";
import { r as d } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as f } from "./wireErrors-IWJvig7q.js";
import { t as ne } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as re } from "./usePlayerStore-D92xJDuV.js";
import { t as p } from "./recommendations-BcfmbNnF.js";
import { f as m } from "./messages-DJWXoUr6.js";
import { createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, inject as S, isRef as C, onMounted as w, openBlock as T, ref as E, unref as D, withCtx as O } from "vue";
import { useRouter as k } from "vue-router";
// src/pages/RecommendationsPage.vue?vue&type=script&setup=true&lang.ts
var A = { class: "recommendations-page" }, j = /*#__PURE__*/ m(/* @__PURE__ */ x({
	__name: "RecommendationsPage",
	setup(m) {
		let x = k(), j = e(), M = c(), { t: N } = t(), P = S("phlixConfig", null), F = l(), I = u(), L = re(), R = ne(), z = E([]), B = E(!1), V = E(!1), H = E(!1), U = E(null), W = E(null);
		async function G() {
			B.value = !0, W.value = null;
			try {
				let e = new n({ baseUrl: j.value });
				z.value = await p(e, { limit: 20 }), U.value = z.value.length, H.value = !1;
			} catch (e) {
				W.value = f(e, "Failed to load recommendations", P?.locale);
			} finally {
				B.value = !1;
			}
		}
		function K(e, t) {
			x?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function q(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function J(e) {
			let t = R.begin();
			try {
				let r = new n({ baseUrl: j.value }), i = await d(r, j.value, e, L.resumeMap, t.signal);
				if (t.stale()) return;
				if (!i) {
					M.info(N("library.nothingToPlay"));
					return;
				}
				K("player", i.id);
			} catch (e) {
				if (t.stale() || q(e)) return;
				M.error(f(e, N("library.unknownError"), P?.locale));
			}
		}
		function Y(e) {
			x?.hasRoute("media") ? K("media", e.id) : M.info(N("common.detailsUnavailable", { name: e.name }));
		}
		function ie(e) {
			I.isFavorite(e.id) ? M.success(N("itemActions.addedToList", { name: e.name })) : M.info(N("itemActions.removedFromList", { name: e.name }));
		}
		function ae(e) {
			I.isWatched(e.id) ? M.success(`Marked “${e.name}” as watched.`) : M.info(`Marked “${e.name}” as unwatched.`);
		}
		let X = E(null), Z = E(!1), { inspectorItem: oe, inspectorOpen: Q, openInspector: se } = te();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function ce(e) {
			z.value = z.value.map((t) => t.id === e.id ? e : t), M.success(`Updated metadata for “${e.name}”.`);
		}
		function le() {
			G();
		}
		return w(() => {
			G();
		}), (e, t) => (T(), _("div", A, [
			t[3] ||= v("div", { class: "recommendations-header" }, [v("h1", { class: "recommendations-title" }, "For you"), v("p", { class: "recommendations-subtitle" }, "Because you watched…")], -1),
			B.value && z.value.length === 0 ? (T(), h(o, {
				key: 0,
				label: "Loading recommendations"
			})) : W.value ? (T(), h(a, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load recommendations",
				description: W.value
			}, {
				actions: O(() => [b(s, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: le
				}, {
					default: O(() => [...t[2] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !B.value && z.value.length === 0 ? (T(), h(a, {
				key: 2,
				icon: "star",
				title: "No recommendations yet",
				description: "Watch a few titles and we’ll suggest others you’ll love."
			})) : (T(), h(r, {
				key: 3,
				items: z.value,
				total: U.value,
				loading: B.value,
				"loading-more": V.value,
				"has-more": H.value,
				"can-match": D(F).isAdmin,
				onPlay: J,
				onWatchlist: ie,
				onInfo: Y,
				onMarkWatched: ae,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: D(se)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])),
			D(F).isAdmin ? (T(), h(i, {
				key: 4,
				modelValue: Z.value,
				"onUpdate:modelValue": t[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: ce
			}, null, 8, ["modelValue", "item"])) : g("", !0),
			D(F).isAdmin ? (T(), h(ee, {
				key: 5,
				modelValue: D(Q),
				"onUpdate:modelValue": t[1] ||= (e) => C(Q) ? Q.value = e : null,
				item: D(oe)
			}, null, 8, ["modelValue", "item"])) : g("", !0)
		]));
	}
}), [["__scopeId", "data-v-d0e1d8f5"]]);
export { j as default };

//# sourceMappingURL=RecommendationsPage-DMlcufHn.js.map