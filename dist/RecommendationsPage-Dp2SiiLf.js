import { computed as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineAsyncComponent as s, defineComponent as c, inject as l, isRef as u, onMounted as d, openBlock as f, ref as p, unref as m, watch as ee, withCtx as h } from "vue";
import { useRouter as g } from "vue-router";
import { n as te } from "./useApiBase-BXD5Hbq6.js";
import { r as ne } from "./useProfileStore-BftxzT9w.js";
import { n as re } from "./useMessages-DSwvWYMl.js";
import { t as _ } from "./client-atArSQuh.js";
import { t as ie } from "./MediaGrid-B_RV3dw6.js";
import { t as v } from "./useItemInspector-Ve0zNJHf.js";
import { t as y } from "./EmptyState-C6OX1yXY.js";
import { t as b } from "./Spinner-Bfhgdlnf.js";
import { t as ae } from "./Button-CvISsL1K.js";
import { t as x } from "./useToastStore-C-q9iRWV.js";
import { r as S } from "./useAuthStore-CZXucUh2.js";
import { t as C } from "./useUserItemDataStore-CldFPUtH.js";
import { r as w } from "./useResolvePlayable-ICjLcyyf.js";
import { r as T } from "./wireErrors-C8rdHvcP.js";
import { t as E } from "./usePlaySupersedator-CNi4hqDf.js";
import { o as oe } from "./usePlayerStore-BK5Rhqez.js";
import { t as se } from "./recommendations-D2RXXa4e.js";
import { t as D } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/RecommendationsPage.vue?vue&type=script&setup=true&lang.ts
var O = { class: "recommendations-page" }, k = /*#__PURE__*/ D(/* @__PURE__ */ c({
	__name: "RecommendationsPage",
	setup(c) {
		let D = s(() => import("./MetadataMatchModal-Cl1YfpWN.js")), k = s(() => import("./ItemDataInspector-B9c04n8N.js")), A = g(), j = te(), M = x(), { t: N } = re(), P = l("phlixConfig", null), F = S(), I = C(), L = oe(), R = E(), z = ne(), B = p([]), V = p(!1), H = p(!1), U = p(!1), W = p(null), G = e(() => N("recommendations.loadErrorTitle")), K = p(null), q = 0;
		async function J() {
			let e = ++q;
			V.value = !0, K.value = null;
			try {
				let t = new _({ baseUrl: j.value }), n = await se(t, { limit: 20 });
				if (e !== q) return;
				B.value = n, W.value = n.length, U.value = !1;
			} catch (t) {
				if (e !== q) return;
				K.value = T(t, G.value, P?.locale);
			} finally {
				e === q && (V.value = !1);
			}
		}
		function Y(e, t) {
			A?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function ce(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function le(e) {
			let t = R.begin();
			try {
				let n = new _({ baseUrl: j.value }), r = await w(n, j.value, e, L.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					M.info(N("library.nothingToPlay"));
					return;
				}
				Y("player", r.id);
			} catch (e) {
				if (t.stale() || ce(e)) return;
				M.error(T(e, N("library.unknownError"), P?.locale));
			}
		}
		function ue(e) {
			A?.hasRoute("media") ? Y("media", e.id) : M.info(N("common.detailsUnavailable", { name: e.name }));
		}
		function de(e) {
			I.isFavorite(e.id) ? M.success(N("itemActions.addedToList", { name: e.name })) : M.info(N("itemActions.removedFromList", { name: e.name }));
		}
		function et(e) {
			I.isWatched(e.id) ? M.success(N("library.markedWatched", { name: e.name })) : M.info(N("library.markedUnwatched", { name: e.name }));
		}
		let X = p(null), Z = p(!1), { inspectorItem: tt, inspectorOpen: Q, openInspector: nt } = v();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function rt(e) {
			B.value = B.value.map((t) => t.id === e.id ? e : t), M.success(N("library.metadataUpdated", { name: e.name }));
		}
		function it() {
			J();
		}
		return d(() => {
			J();
		}), ee(() => z.epoch, () => {
			B.value = [], W.value = null, J();
		}), (e, s) => (f(), r("div", O, [
			s[3] ||= i("div", { class: "recommendations-header" }, [i("h1", { class: "recommendations-title" }, "For you"), i("p", { class: "recommendations-subtitle" }, "Because you watched…")], -1),
			V.value && B.value.length === 0 ? (f(), t(b, {
				key: 0,
				label: "Loading recommendations"
			})) : K.value ? (f(), t(y, {
				key: 1,
				icon: "alert",
				title: G.value,
				description: K.value && K.value !== G.value ? K.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [o(ae, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: it
				}, {
					default: h(() => [...s[2] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : !V.value && B.value.length === 0 ? (f(), t(y, {
				key: 2,
				icon: "star",
				title: "No recommendations yet",
				description: "Watch a few titles and we’ll suggest others you’ll love."
			})) : (f(), t(ie, {
				key: 3,
				items: B.value,
				total: W.value,
				loading: V.value,
				"loading-more": H.value,
				"has-more": U.value,
				"can-match": m(F).isAdmin,
				onPlay: le,
				onWatchlist: de,
				onInfo: ue,
				onMarkWatched: et,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: m(nt)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])),
			m(F).isAdmin ? (f(), t(m(D), {
				key: 4,
				modelValue: Z.value,
				"onUpdate:modelValue": s[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: rt
			}, null, 8, ["modelValue", "item"])) : n("", !0),
			m(F).isAdmin ? (f(), t(m(k), {
				key: 5,
				modelValue: m(Q),
				"onUpdate:modelValue": s[1] ||= (e) => u(Q) ? Q.value = e : null,
				item: m(tt)
			}, null, 8, ["modelValue", "item"])) : n("", !0)
		]));
	}
}), [["__scopeId", "data-v-6a52352d"]]);
export { k as default };

//# sourceMappingURL=RecommendationsPage-Dp2SiiLf.js.map