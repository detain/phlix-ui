import { computed as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineAsyncComponent as s, defineComponent as c, inject as l, isRef as u, onMounted as d, openBlock as f, ref as p, unref as m, withCtx as h } from "vue";
import { useRouter as g } from "vue-router";
import { n as _ } from "./useApiBase-BXD5Hbq6.js";
import { n as ee } from "./useMessages-DSwvWYMl.js";
import { t as v } from "./client-atArSQuh.js";
import { t as te } from "./MediaGrid-B_RV3dw6.js";
import { t as y } from "./useItemInspector-Ve0zNJHf.js";
import { t as b } from "./EmptyState-C6OX1yXY.js";
import { t as x } from "./Spinner-Bfhgdlnf.js";
import { t as ne } from "./Button-CvISsL1K.js";
import { t as re } from "./useToastStore-C-q9iRWV.js";
import { r as S } from "./useAuthStore-CZXucUh2.js";
import { t as C } from "./useUserItemDataStore-CldFPUtH.js";
import { r as w } from "./useResolvePlayable-ICjLcyyf.js";
import { r as T } from "./wireErrors-C8rdHvcP.js";
import { t as E } from "./usePlaySupersedator-CNi4hqDf.js";
import { o as D } from "./usePlayerStore-BK5Rhqez.js";
import { t as O } from "./recommendations-D2RXXa4e.js";
import { t as k } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/RecommendationsPage.vue?vue&type=script&setup=true&lang.ts
var ie = { class: "recommendations-page" }, A = /*#__PURE__*/ k(/* @__PURE__ */ c({
	__name: "RecommendationsPage",
	setup(c) {
		let k = s(() => import("./MetadataMatchModal-Cl1YfpWN.js")), A = s(() => import("./ItemDataInspector-B9c04n8N.js")), j = g(), M = _(), N = re(), { t: P } = ee(), F = l("phlixConfig", null), I = S(), L = C(), R = D(), z = E(), B = p([]), V = p(!1), H = p(!1), U = p(!1), W = p(null), G = e(() => P("recommendations.loadErrorTitle")), K = p(null);
		async function q() {
			V.value = !0, K.value = null;
			try {
				let e = new v({ baseUrl: M.value });
				B.value = await O(e, { limit: 20 }), W.value = B.value.length, U.value = !1;
			} catch (e) {
				K.value = T(e, G.value, F?.locale);
			} finally {
				V.value = !1;
			}
		}
		function J(e, t) {
			j?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function ae(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Y(e) {
			let t = z.begin();
			try {
				let n = new v({ baseUrl: M.value }), r = await w(n, M.value, e, R.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				J("player", r.id);
			} catch (e) {
				if (t.stale() || ae(e)) return;
				N.error(T(e, P("library.unknownError"), F?.locale));
			}
		}
		function oe(e) {
			j?.hasRoute("media") ? J("media", e.id) : N.info(P("common.detailsUnavailable", { name: e.name }));
		}
		function se(e) {
			L.isFavorite(e.id) ? N.success(P("itemActions.addedToList", { name: e.name })) : N.info(P("itemActions.removedFromList", { name: e.name }));
		}
		function ce(e) {
			L.isWatched(e.id) ? N.success(P("library.markedWatched", { name: e.name })) : N.info(P("library.markedUnwatched", { name: e.name }));
		}
		let X = p(null), Z = p(!1), { inspectorItem: le, inspectorOpen: Q, openInspector: ue } = y();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function de(e) {
			B.value = B.value.map((t) => t.id === e.id ? e : t), N.success(P("library.metadataUpdated", { name: e.name }));
		}
		function et() {
			q();
		}
		return d(() => {
			q();
		}), (e, s) => (f(), r("div", ie, [
			s[3] ||= i("div", { class: "recommendations-header" }, [i("h1", { class: "recommendations-title" }, "For you"), i("p", { class: "recommendations-subtitle" }, "Because you watched…")], -1),
			V.value && B.value.length === 0 ? (f(), t(x, {
				key: 0,
				label: "Loading recommendations"
			})) : K.value ? (f(), t(b, {
				key: 1,
				icon: "alert",
				title: G.value,
				description: K.value && K.value !== G.value ? K.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [o(ne, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: et
				}, {
					default: h(() => [...s[2] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : !V.value && B.value.length === 0 ? (f(), t(b, {
				key: 2,
				icon: "star",
				title: "No recommendations yet",
				description: "Watch a few titles and we’ll suggest others you’ll love."
			})) : (f(), t(te, {
				key: 3,
				items: B.value,
				total: W.value,
				loading: V.value,
				"loading-more": H.value,
				"has-more": U.value,
				"can-match": m(I).isAdmin,
				onPlay: Y,
				onWatchlist: se,
				onInfo: oe,
				onMarkWatched: ce,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: m(ue)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])),
			m(I).isAdmin ? (f(), t(m(k), {
				key: 4,
				modelValue: Z.value,
				"onUpdate:modelValue": s[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: de
			}, null, 8, ["modelValue", "item"])) : n("", !0),
			m(I).isAdmin ? (f(), t(m(A), {
				key: 5,
				modelValue: m(Q),
				"onUpdate:modelValue": s[1] ||= (e) => u(Q) ? Q.value = e : null,
				item: m(le)
			}, null, 8, ["modelValue", "item"])) : n("", !0)
		]));
	}
}), [["__scopeId", "data-v-e32f0be5"]]);
export { A as default };

//# sourceMappingURL=RecommendationsPage-DCxrP6yp.js.map