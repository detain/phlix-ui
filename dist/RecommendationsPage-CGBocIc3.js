import { createBlock as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineAsyncComponent as o, defineComponent as s, inject as c, isRef as l, onMounted as u, openBlock as d, ref as f, unref as p, withCtx as m } from "vue";
import { useRouter as h } from "vue-router";
import { n as ee } from "./useApiBase-BXD5Hbq6.js";
import { n as te } from "./useMessages-jvpG1uPT.js";
import { t as g } from "./client-BX-_lJa2.js";
import { t as _ } from "./MediaGrid-BEhqOLru.js";
import { t as v } from "./useItemInspector-Ve0zNJHf.js";
import { t as y } from "./EmptyState-C0b6xKuh.js";
import { t as b } from "./Spinner-D13j5S0J.js";
import { t as ne } from "./Button-CvISsL1K.js";
import { t as x } from "./useToastStore-C-q9iRWV.js";
import { r as S } from "./useAuthStore-Bu-ZXDK2.js";
import { t as C } from "./useUserItemDataStore-PDZe38Bx.js";
import { r as w } from "./useResolvePlayable-ICjLcyyf.js";
import { r as T } from "./wireErrors-DwE17KLg.js";
import { t as E } from "./usePlaySupersedator-CNi4hqDf.js";
import { o as D } from "./usePlayerStore-D5U_JYqE.js";
import { t as O } from "./recommendations-D2RXXa4e.js";
import { t as k } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/RecommendationsPage.vue?vue&type=script&setup=true&lang.ts
var re = { class: "recommendations-page" }, A = "Couldn’t load recommendations", j = /*#__PURE__*/ k(/* @__PURE__ */ s({
	__name: "RecommendationsPage",
	setup(s) {
		let k = o(() => import("./MetadataMatchModal-uVn2tmvA.js")), j = o(() => import("./ItemDataInspector-CLiRWFWA.js")), M = h(), N = ee(), P = x(), { t: F } = te(), I = c("phlixConfig", null), L = S(), R = C(), z = D(), B = E(), V = f([]), H = f(!1), U = f(!1), W = f(!1), G = f(null), K = f(null);
		async function q() {
			H.value = !0, K.value = null;
			try {
				let e = new g({ baseUrl: N.value });
				V.value = await O(e, { limit: 20 }), G.value = V.value.length, W.value = !1;
			} catch (e) {
				K.value = T(e, A, I?.locale);
			} finally {
				H.value = !1;
			}
		}
		function J(e, t) {
			M?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function Y(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function ie(e) {
			let t = B.begin();
			try {
				let n = new g({ baseUrl: N.value }), r = await w(n, N.value, e, z.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					P.info(F("library.nothingToPlay"));
					return;
				}
				J("player", r.id);
			} catch (e) {
				if (t.stale() || Y(e)) return;
				P.error(T(e, F("library.unknownError"), I?.locale));
			}
		}
		function ae(e) {
			M?.hasRoute("media") ? J("media", e.id) : P.info(F("common.detailsUnavailable", { name: e.name }));
		}
		function oe(e) {
			R.isFavorite(e.id) ? P.success(F("itemActions.addedToList", { name: e.name })) : P.info(F("itemActions.removedFromList", { name: e.name }));
		}
		function se(e) {
			R.isWatched(e.id) ? P.success(F("library.markedWatched", { name: e.name })) : P.info(F("library.markedUnwatched", { name: e.name }));
		}
		let X = f(null), Z = f(!1), { inspectorItem: ce, inspectorOpen: Q, openInspector: le } = v();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function ue(e) {
			V.value = V.value.map((t) => t.id === e.id ? e : t), P.success(F("library.metadataUpdated", { name: e.name }));
		}
		function de() {
			q();
		}
		return u(() => {
			q();
		}), (o, s) => (d(), n("div", re, [
			s[3] ||= r("div", { class: "recommendations-header" }, [r("h1", { class: "recommendations-title" }, "For you"), r("p", { class: "recommendations-subtitle" }, "Because you watched…")], -1),
			H.value && V.value.length === 0 ? (d(), e(b, {
				key: 0,
				label: "Loading recommendations"
			})) : K.value ? (d(), e(y, {
				key: 1,
				icon: "alert",
				title: A,
				description: K.value && K.value !== A ? K.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [a(ne, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: de
				}, {
					default: m(() => [...s[2] ||= [i("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !H.value && V.value.length === 0 ? (d(), e(y, {
				key: 2,
				icon: "star",
				title: "No recommendations yet",
				description: "Watch a few titles and we’ll suggest others you’ll love."
			})) : (d(), e(_, {
				key: 3,
				items: V.value,
				total: G.value,
				loading: H.value,
				"loading-more": U.value,
				"has-more": W.value,
				"can-match": p(L).isAdmin,
				onPlay: ie,
				onWatchlist: oe,
				onInfo: ae,
				onMarkWatched: se,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: p(le)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])),
			p(L).isAdmin ? (d(), e(p(k), {
				key: 4,
				modelValue: Z.value,
				"onUpdate:modelValue": s[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: ue
			}, null, 8, ["modelValue", "item"])) : t("", !0),
			p(L).isAdmin ? (d(), e(p(j), {
				key: 5,
				modelValue: p(Q),
				"onUpdate:modelValue": s[1] ||= (e) => l(Q) ? Q.value = e : null,
				item: p(ce)
			}, null, 8, ["modelValue", "item"])) : t("", !0)
		]));
	}
}), [["__scopeId", "data-v-60ef0b04"]]);
export { j as default };

//# sourceMappingURL=RecommendationsPage-CGBocIc3.js.map