import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./useMessages-ToYaSjFX.js";
import { t as n } from "./client-BWfrGOLT.js";
import { t as r } from "./MediaGrid-BI_iZPdH.js";
import { t as i } from "./MetadataMatchModal-CvUisNX4.js";
import { n as ee, t as te } from "./useItemInspector-Djb0MBmF.js";
import { t as a } from "./EmptyState-Cz57Fqfn.js";
import { t as o } from "./Spinner-Ddx9twB8.js";
import { t as s } from "./Button-Cw7aBDq5.js";
import { t as c } from "./useToastStore-C4gUSEOn.js";
import { t as l } from "./useAuthStore-BxKdfBaV.js";
import { n as u } from "./ThumbRating-DvS2-ZxU.js";
import { r as d } from "./useResolvePlayable-C1Fgbq2a.js";
import { r as f } from "./wireErrors-DvtBiFAE.js";
import { t as ne } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as p } from "./usePlayerStore-D92xJDuV.js";
import { t as m } from "./recommendations-BcfmbNnF.js";
import { f as re } from "./messages-Ca6dwCDv.js";
import { createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, inject as S, isRef as C, onMounted as ie, openBlock as w, ref as T, unref as E, withCtx as D } from "vue";
import { useRouter as O } from "vue-router";
// src/pages/RecommendationsPage.vue?vue&type=script&setup=true&lang.ts
var k = { class: "recommendations-page" }, A = /*#__PURE__*/ re(/* @__PURE__ */ x({
	__name: "RecommendationsPage",
	setup(re) {
		let x = O(), A = e(), j = c(), { t: M } = t(), N = S("phlixConfig", null), P = l(), F = u(), I = p(), L = ne(), R = T([]), z = T(!1), B = T(!1), V = T(!1), H = T(null), U = T(null);
		async function W() {
			z.value = !0, U.value = null;
			try {
				let e = new n({ baseUrl: A.value });
				R.value = await m(e, { limit: 20 }), H.value = R.value.length, V.value = !1;
			} catch (e) {
				U.value = e instanceof Error ? e.message : "Failed to load recommendations";
			} finally {
				z.value = !1;
			}
		}
		function G(e, t) {
			x?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function K(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function q(e) {
			let t = L.begin();
			try {
				let r = new n({ baseUrl: A.value }), i = await d(r, A.value, e, I.resumeMap, t.signal);
				if (t.stale()) return;
				if (!i) {
					j.info(M("library.nothingToPlay"));
					return;
				}
				G("player", i.id);
			} catch (e) {
				if (t.stale() || K(e)) return;
				j.error(f(e, M("library.unknownError"), N?.locale));
			}
		}
		function J(e) {
			x?.hasRoute("media") ? G("media", e.id) : j.info(M("common.detailsUnavailable", { name: e.name }));
		}
		function Y(e) {
			F.isFavorite(e.id) ? j.success(M("itemActions.addedToList", { name: e.name })) : j.info(M("itemActions.removedFromList", { name: e.name }));
		}
		function ae(e) {
			F.isWatched(e.id) ? j.success(`Marked “${e.name}” as watched.`) : j.info(`Marked “${e.name}” as unwatched.`);
		}
		let X = T(null), Z = T(!1), { inspectorItem: oe, inspectorOpen: Q, openInspector: se } = te();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function ce(e) {
			R.value = R.value.map((t) => t.id === e.id ? e : t), j.success(`Updated metadata for “${e.name}”.`);
		}
		function le() {
			W();
		}
		return ie(() => {
			W();
		}), (e, t) => (w(), _("div", k, [
			t[3] ||= v("div", { class: "recommendations-header" }, [v("h1", { class: "recommendations-title" }, "For you"), v("p", { class: "recommendations-subtitle" }, "Because you watched…")], -1),
			z.value && R.value.length === 0 ? (w(), h(o, {
				key: 0,
				label: "Loading recommendations"
			})) : U.value ? (w(), h(a, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load recommendations",
				description: U.value
			}, {
				actions: D(() => [b(s, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: le
				}, {
					default: D(() => [...t[2] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !z.value && R.value.length === 0 ? (w(), h(a, {
				key: 2,
				icon: "star",
				title: "No recommendations yet",
				description: "Watch a few titles and we’ll suggest others you’ll love."
			})) : (w(), h(r, {
				key: 3,
				items: R.value,
				total: H.value,
				loading: z.value,
				"loading-more": B.value,
				"has-more": V.value,
				"can-match": E(P).isAdmin,
				onPlay: q,
				onWatchlist: Y,
				onInfo: J,
				onMarkWatched: ae,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: E(se)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])),
			E(P).isAdmin ? (w(), h(i, {
				key: 4,
				modelValue: Z.value,
				"onUpdate:modelValue": t[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: ce
			}, null, 8, ["modelValue", "item"])) : g("", !0),
			E(P).isAdmin ? (w(), h(ee, {
				key: 5,
				modelValue: E(Q),
				"onUpdate:modelValue": t[1] ||= (e) => C(Q) ? Q.value = e : null,
				item: E(oe)
			}, null, 8, ["modelValue", "item"])) : g("", !0)
		]));
	}
}), [["__scopeId", "data-v-b78502d8"]]);
export { A as default };

//# sourceMappingURL=RecommendationsPage-CKbG301t.js.map