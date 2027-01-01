import { createBlock as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineComponent as o, inject as s, isRef as c, onMounted as l, openBlock as u, ref as d, unref as f, withCtx as p } from "vue";
import { useRouter as m } from "vue-router";
import { n as h } from "./useApiBase-BXD5Hbq6.js";
import { n as g } from "./useMessages-DQ3mfOpP.js";
import { t as _ } from "./client-8Rvw_Gil.js";
import { t as ee } from "./MediaGrid-CpCyMhrR.js";
import { t as v } from "./MetadataMatchModal-Cki4dB6O.js";
import { n as y, t as b } from "./useItemInspector-D7kQnQFD.js";
import { t as x } from "./EmptyState-C0b6xKuh.js";
import { t as S } from "./Spinner-CoXmt1Qo.js";
import { t as C } from "./Button-CvISsL1K.js";
import { t as w } from "./useToastStore-C-q9iRWV.js";
import { r as T } from "./useAuthStore-DePrAjea.js";
import { t as te } from "./useUserItemDataStore-ClS2Xnsg.js";
import { r as E } from "./useResolvePlayable-ICjLcyyf.js";
import { r as D } from "./wireErrors-5kOR09Rr.js";
import { t as ne } from "./usePlaySupersedator-CNi4hqDf.js";
import { o as re } from "./usePlayerStore-C6VYyGem.js";
import { t as ie } from "./recommendations-D2RXXa4e.js";
import { t as O } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/RecommendationsPage.vue?vue&type=script&setup=true&lang.ts
var k = { class: "recommendations-page" }, A = "Couldn’t load recommendations", j = /*#__PURE__*/ O(/* @__PURE__ */ o({
	__name: "RecommendationsPage",
	setup(o) {
		let O = m(), j = h(), M = w(), { t: N } = g(), P = s("phlixConfig", null), F = T(), I = te(), L = re(), R = ne(), z = d([]), B = d(!1), V = d(!1), H = d(!1), U = d(null), W = d(null);
		async function G() {
			B.value = !0, W.value = null;
			try {
				let e = new _({ baseUrl: j.value });
				z.value = await ie(e, { limit: 20 }), U.value = z.value.length, H.value = !1;
			} catch (e) {
				W.value = D(e, A, P?.locale);
			} finally {
				B.value = !1;
			}
		}
		function K(e, t) {
			O?.push({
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
				let n = new _({ baseUrl: j.value }), r = await E(n, j.value, e, L.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					M.info(N("library.nothingToPlay"));
					return;
				}
				K("player", r.id);
			} catch (e) {
				if (t.stale() || q(e)) return;
				M.error(D(e, N("library.unknownError"), P?.locale));
			}
		}
		function Y(e) {
			O?.hasRoute("media") ? K("media", e.id) : M.info(N("common.detailsUnavailable", { name: e.name }));
		}
		function ae(e) {
			I.isFavorite(e.id) ? M.success(N("itemActions.addedToList", { name: e.name })) : M.info(N("itemActions.removedFromList", { name: e.name }));
		}
		function oe(e) {
			I.isWatched(e.id) ? M.success(N("library.markedWatched", { name: e.name })) : M.info(N("library.markedUnwatched", { name: e.name }));
		}
		let X = d(null), Z = d(!1), { inspectorItem: se, inspectorOpen: Q, openInspector: ce } = b();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function le(e) {
			z.value = z.value.map((t) => t.id === e.id ? e : t), M.success(N("library.metadataUpdated", { name: e.name }));
		}
		function ue() {
			G();
		}
		return l(() => {
			G();
		}), (o, s) => (u(), n("div", k, [
			s[3] ||= r("div", { class: "recommendations-header" }, [r("h1", { class: "recommendations-title" }, "For you"), r("p", { class: "recommendations-subtitle" }, "Because you watched…")], -1),
			B.value && z.value.length === 0 ? (u(), e(S, {
				key: 0,
				label: "Loading recommendations"
			})) : W.value ? (u(), e(x, {
				key: 1,
				icon: "alert",
				title: A,
				description: W.value && W.value !== A ? W.value : void 0,
				role: "alert"
			}, {
				actions: p(() => [a(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: ue
				}, {
					default: p(() => [...s[2] ||= [i("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !B.value && z.value.length === 0 ? (u(), e(x, {
				key: 2,
				icon: "star",
				title: "No recommendations yet",
				description: "Watch a few titles and we’ll suggest others you’ll love."
			})) : (u(), e(ee, {
				key: 3,
				items: z.value,
				total: U.value,
				loading: B.value,
				"loading-more": V.value,
				"has-more": H.value,
				"can-match": f(F).isAdmin,
				onPlay: J,
				onWatchlist: ae,
				onInfo: Y,
				onMarkWatched: oe,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: f(ce)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])),
			f(F).isAdmin ? (u(), e(v, {
				key: 4,
				modelValue: Z.value,
				"onUpdate:modelValue": s[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: le
			}, null, 8, ["modelValue", "item"])) : t("", !0),
			f(F).isAdmin ? (u(), e(y, {
				key: 5,
				modelValue: f(Q),
				"onUpdate:modelValue": s[1] ||= (e) => c(Q) ? Q.value = e : null,
				item: f(se)
			}, null, 8, ["modelValue", "item"])) : t("", !0)
		]));
	}
}), [["__scopeId", "data-v-dc6a382e"]]);
export { j as default };

//# sourceMappingURL=RecommendationsPage-BX9VmTt2.js.map