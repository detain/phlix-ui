import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./useMessages-YyT0f4xD.js";
import { t as n } from "./client-CK5-Gw7N.js";
import { t as r } from "./MediaGrid-BuQsl9tD.js";
import { t as i } from "./MetadataMatchModal-BiDKbQsm.js";
import { n as a, t as o } from "./useItemInspector-BVNhp4wo.js";
import { t as s } from "./EmptyState-BkTKUlNZ.js";
import { t as ee } from "./Spinner-Dlurm9HU.js";
import { t as c } from "./Button-vXcAhJq4.js";
import { t as l } from "./useToastStore-C4gUSEOn.js";
import { t as u } from "./useAuthStore-B8zIwpSe.js";
import { n as d } from "./ThumbRating-D_g2-YF_.js";
import { r as f } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as p } from "./wireErrors-DheLYjp4.js";
import { t as m } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as h } from "./usePlayerStore-D92xJDuV.js";
import { t as g } from "./recommendations-BcfmbNnF.js";
import { f as te } from "./messages-CJrHtZON.js";
import { createBlock as _, createCommentVNode as v, createElementBlock as y, createElementVNode as b, createTextVNode as x, createVNode as ne, defineComponent as S, inject as C, isRef as w, onMounted as T, openBlock as E, ref as D, unref as O, withCtx as k } from "vue";
import { useRouter as re } from "vue-router";
// src/pages/RecommendationsPage.vue?vue&type=script&setup=true&lang.ts
var A = { class: "recommendations-page" }, j = "Couldn’t load recommendations", M = /*#__PURE__*/ te(/* @__PURE__ */ S({
	__name: "RecommendationsPage",
	setup(te) {
		let S = re(), M = e(), N = l(), { t: P } = t(), F = C("phlixConfig", null), I = u(), L = d(), R = h(), z = m(), B = D([]), V = D(!1), H = D(!1), U = D(!1), W = D(null), G = D(null);
		async function K() {
			V.value = !0, G.value = null;
			try {
				let e = new n({ baseUrl: M.value });
				B.value = await g(e, { limit: 20 }), W.value = B.value.length, U.value = !1;
			} catch (e) {
				G.value = p(e, j, F?.locale);
			} finally {
				V.value = !1;
			}
		}
		function q(e, t) {
			S?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function J(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function Y(e) {
			let t = z.begin();
			try {
				let r = new n({ baseUrl: M.value }), i = await f(r, M.value, e, R.resumeMap, t.signal);
				if (t.stale()) return;
				if (!i) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				q("player", i.id);
			} catch (e) {
				if (t.stale() || J(e)) return;
				N.error(p(e, P("library.unknownError"), F?.locale));
			}
		}
		function ie(e) {
			S?.hasRoute("media") ? q("media", e.id) : N.info(P("common.detailsUnavailable", { name: e.name }));
		}
		function ae(e) {
			L.isFavorite(e.id) ? N.success(P("itemActions.addedToList", { name: e.name })) : N.info(P("itemActions.removedFromList", { name: e.name }));
		}
		function oe(e) {
			L.isWatched(e.id) ? N.success(`Marked “${e.name}” as watched.`) : N.info(`Marked “${e.name}” as unwatched.`);
		}
		let X = D(null), Z = D(!1), { inspectorItem: se, inspectorOpen: Q, openInspector: ce } = o();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function le(e) {
			B.value = B.value.map((t) => t.id === e.id ? e : t), N.success(`Updated metadata for “${e.name}”.`);
		}
		function ue() {
			K();
		}
		return T(() => {
			K();
		}), (e, t) => (E(), y("div", A, [
			t[3] ||= b("div", { class: "recommendations-header" }, [b("h1", { class: "recommendations-title" }, "For you"), b("p", { class: "recommendations-subtitle" }, "Because you watched…")], -1),
			V.value && B.value.length === 0 ? (E(), _(ee, {
				key: 0,
				label: "Loading recommendations"
			})) : G.value ? (E(), _(s, {
				key: 1,
				icon: "alert",
				title: j,
				description: G.value && G.value !== j ? G.value : void 0
			}, {
				actions: k(() => [ne(c, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: ue
				}, {
					default: k(() => [...t[2] ||= [x("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !V.value && B.value.length === 0 ? (E(), _(s, {
				key: 2,
				icon: "star",
				title: "No recommendations yet",
				description: "Watch a few titles and we’ll suggest others you’ll love."
			})) : (E(), _(r, {
				key: 3,
				items: B.value,
				total: W.value,
				loading: V.value,
				"loading-more": H.value,
				"has-more": U.value,
				"can-match": O(I).isAdmin,
				onPlay: Y,
				onWatchlist: ae,
				onInfo: ie,
				onMarkWatched: oe,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: O(ce)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])),
			O(I).isAdmin ? (E(), _(i, {
				key: 4,
				modelValue: Z.value,
				"onUpdate:modelValue": t[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: le
			}, null, 8, ["modelValue", "item"])) : v("", !0),
			O(I).isAdmin ? (E(), _(a, {
				key: 5,
				modelValue: O(Q),
				"onUpdate:modelValue": t[1] ||= (e) => w(Q) ? Q.value = e : null,
				item: O(se)
			}, null, 8, ["modelValue", "item"])) : v("", !0)
		]));
	}
}), [["__scopeId", "data-v-45d07be9"]]);
export { M as default };

//# sourceMappingURL=RecommendationsPage-yw8ai3ti.js.map