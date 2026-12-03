import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./useMessages-ToYaSjFX.js";
import { t as n } from "./client-BnjOmKxh.js";
import { t as r } from "./MediaGrid-CueZ1KZX.js";
import { t as i } from "./MetadataMatchModal-DkO1D6JX.js";
import { n as a, t as o } from "./useItemInspector-Djb0MBmF.js";
import { t as s } from "./EmptyState-Cz57Fqfn.js";
import { t as c } from "./Spinner-Ddx9twB8.js";
import { t as l } from "./Button-Cw7aBDq5.js";
import { t as u } from "./useToastStore-C4gUSEOn.js";
import { t as ee } from "./useAuthStore-WupmHLI2.js";
import { n as te } from "./ThumbRating-D-IBAWD_.js";
import { r as ne } from "./useResolvePlayable-C1Fgbq2a.js";
import { t as d } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as f } from "./usePlayerStore-CoU7akih.js";
import { t as p } from "./recommendations-BcfmbNnF.js";
import { f as m } from "./messages-Ca6dwCDv.js";
import { createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, isRef as S, onMounted as C, openBlock as w, ref as T, unref as E, withCtx as D } from "vue";
import { useRouter as O } from "vue-router";
// src/pages/RecommendationsPage.vue?vue&type=script&setup=true&lang.ts
var k = { class: "recommendations-page" }, A = /*#__PURE__*/ m(/* @__PURE__ */ x({
	__name: "RecommendationsPage",
	setup(m) {
		let x = O(), A = e(), j = u(), { t: M } = t(), N = ee(), P = te(), F = f(), I = d(), L = T([]), R = T(!1), z = T(!1), B = T(!1), V = T(null), H = T(null);
		async function U() {
			R.value = !0, H.value = null;
			try {
				let e = new n({ baseUrl: A.value });
				L.value = await p(e, { limit: 20 }), V.value = L.value.length, B.value = !1;
			} catch (e) {
				H.value = e instanceof Error ? e.message : "Failed to load recommendations";
			} finally {
				R.value = !1;
			}
		}
		function W(e, t) {
			x?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function G(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function K(e) {
			let t = I.begin();
			try {
				let r = new n({ baseUrl: A.value }), i = await ne(r, A.value, e, F.resumeMap, t.signal);
				if (t.stale()) return;
				if (!i) {
					j.info(M("library.nothingToPlay"));
					return;
				}
				W("player", i.id);
			} catch (e) {
				if (t.stale() || G(e)) return;
				j.info(M("library.nothingToPlay"));
			}
		}
		function q(e) {
			x?.hasRoute("media") ? W("media", e.id) : j.info(M("common.detailsUnavailable", { name: e.name }));
		}
		function J(e) {
			P.isFavorite(e.id) ? j.success(M("itemActions.addedToList", { name: e.name })) : j.info(M("itemActions.removedFromList", { name: e.name }));
		}
		function Y(e) {
			P.isWatched(e.id) ? j.success(`Marked “${e.name}” as watched.`) : j.info(`Marked “${e.name}” as unwatched.`);
		}
		let X = T(null), Z = T(!1), { inspectorItem: re, inspectorOpen: Q, openInspector: ie } = o();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function ae(e) {
			L.value = L.value.map((t) => t.id === e.id ? e : t), j.success(`Updated metadata for “${e.name}”.`);
		}
		function oe() {
			U();
		}
		return C(() => {
			U();
		}), (e, t) => (w(), _("div", k, [
			t[3] ||= v("div", { class: "recommendations-header" }, [v("h1", { class: "recommendations-title" }, "For you"), v("p", { class: "recommendations-subtitle" }, "Because you watched…")], -1),
			R.value && L.value.length === 0 ? (w(), h(c, {
				key: 0,
				label: "Loading recommendations"
			})) : H.value ? (w(), h(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load recommendations",
				description: H.value
			}, {
				actions: D(() => [b(l, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: oe
				}, {
					default: D(() => [...t[2] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !R.value && L.value.length === 0 ? (w(), h(s, {
				key: 2,
				icon: "star",
				title: "No recommendations yet",
				description: "Watch a few titles and we’ll suggest others you’ll love."
			})) : (w(), h(r, {
				key: 3,
				items: L.value,
				total: V.value,
				loading: R.value,
				"loading-more": z.value,
				"has-more": B.value,
				"can-match": E(N).isAdmin,
				onPlay: K,
				onWatchlist: J,
				onInfo: q,
				onMarkWatched: Y,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: E(ie)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])),
			E(N).isAdmin ? (w(), h(i, {
				key: 4,
				modelValue: Z.value,
				"onUpdate:modelValue": t[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: ae
			}, null, 8, ["modelValue", "item"])) : g("", !0),
			E(N).isAdmin ? (w(), h(a, {
				key: 5,
				modelValue: E(Q),
				"onUpdate:modelValue": t[1] ||= (e) => S(Q) ? Q.value = e : null,
				item: E(re)
			}, null, 8, ["modelValue", "item"])) : g("", !0)
		]));
	}
}), [["__scopeId", "data-v-284b2484"]]);
export { A as default };

//# sourceMappingURL=RecommendationsPage-SYRSt-8K.js.map