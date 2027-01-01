import { computed as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as ee, isRef as c, onBeforeUnmount as l, onMounted as u, openBlock as d, ref as f, toDisplayString as p, unref as m, watch as h, withCtx as g } from "vue";
import { useRoute as _, useRouter as te } from "vue-router";
import { n as ne } from "./useApiBase-BXD5Hbq6.js";
import { n as re } from "./useMessages-DQ3mfOpP.js";
import { t as v } from "./client-8Rvw_Gil.js";
import { t as ie } from "./MediaGrid-CpCyMhrR.js";
import { t as ae } from "./MetadataMatchModal-Cki4dB6O.js";
import { n as y, t as b } from "./useItemInspector-D7kQnQFD.js";
import { t as x } from "./EmptyState-C0b6xKuh.js";
import { t as S } from "./Spinner-CoXmt1Qo.js";
import { t as C } from "./Button-CvISsL1K.js";
import { t as w } from "./useToastStore-C-q9iRWV.js";
import { r as oe } from "./useAuthStore-DePrAjea.js";
import { t as se } from "./useUserItemDataStore-ClS2Xnsg.js";
import { r as ce } from "./useResolvePlayable-ICjLcyyf.js";
import { t as le } from "./usePlaySupersedator-CNi4hqDf.js";
import { o as ue } from "./usePlayerStore-C6VYyGem.js";
import { r as T } from "./wireErrors-5kOR09Rr.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/ExplorePage.vue?vue&type=script&setup=true&lang.ts
var D = { class: "explore-page" }, O = { class: "explore-header" }, k = { class: "explore-title" }, A = "Couldn’t load similar items", j = /*#__PURE__*/ E(/* @__PURE__ */ s({
	__name: "ExplorePage",
	setup(s) {
		let E = _(), j = te(), M = ne(), N = w(), { t: P } = re(), F = oe(), I = se(), L = ee("phlixConfig", null), R = ue(), z = le(), B = e(() => typeof E.query.item == "string" ? E.query.item : null), V = f([]), H = f(!1), U = f(!1), W = f(!1), G = f(null), K = f(null);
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
		let q = 0;
		async function J() {
			let e = B.value;
			if (!e) return;
			let t = ++q;
			H.value = !0, K.value = null;
			try {
				let n = await new v({ baseUrl: M.value }).get(`/api/v1/media/${encodeURIComponent(e)}/similar`, { limit: "20" });
				if (t !== q) return;
				V.value = (n.items ?? []).map(de), G.value = V.value.length, W.value = !1;
			} catch (e) {
				if (t !== q) return;
				K.value = T(e, A, L?.locale);
			} finally {
				t === q && (H.value = !1);
			}
		}
		function Y(e, t) {
			j?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function et(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function tt(e) {
			let t = z.begin();
			try {
				let n = new v({ baseUrl: M.value }), r = await ce(n, M.value, e, R.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				Y("player", r.id);
			} catch (e) {
				if (t.stale() || et(e)) return;
				N.error(T(e, P("library.unknownError"), L?.locale));
			}
		}
		function nt(e) {
			j?.hasRoute("media") ? Y("media", e.id) : N.info(P("common.detailsUnavailable", { name: e.name }));
		}
		function rt(e) {
			I.isFavorite(e.id) ? N.success(P("itemActions.addedToList", { name: e.name })) : N.info(P("itemActions.removedFromList", { name: e.name }));
		}
		function it(e) {
			I.isWatched(e.id) ? N.success(P("library.markedWatched", { name: e.name })) : N.info(P("library.markedUnwatched", { name: e.name }));
		}
		let X = f(null), Z = f(!1), { inspectorItem: at, inspectorOpen: Q, openInspector: ot } = b();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function st(e) {
			V.value = V.value.map((t) => t.id === e.id ? e : t), N.success(P("library.metadataUpdated", { name: e.name }));
		}
		function ct() {
			J();
		}
		return u(() => {
			B.value && J();
		}), h(B, (e) => {
			e && J();
		}), l(() => {
			q += 1;
		}), (e, s) => (d(), r("div", D, [
			i("div", O, [i("h1", k, p(m(P)("explore.title")), 1)]),
			H.value && V.value.length === 0 ? (d(), t(S, {
				key: 0,
				label: "Loading similar items"
			})) : K.value ? (d(), t(x, {
				key: 1,
				icon: "alert",
				title: A,
				description: K.value && K.value !== A ? K.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [o(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: ct
				}, {
					default: g(() => [...s[2] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !H.value && V.value.length === 0 && B.value ? (d(), t(x, {
				key: 2,
				icon: "film",
				title: "No similar items found",
				description: "We couldn’t find any similar items for this title."
			})) : B.value ? (d(), t(ie, {
				key: 4,
				items: V.value,
				total: G.value,
				loading: H.value,
				"loading-more": U.value,
				"has-more": W.value,
				"can-match": m(F).isAdmin,
				onPlay: tt,
				onWatchlist: rt,
				onInfo: nt,
				onMarkWatched: it,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: m(ot)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])) : (d(), t(x, {
				key: 3,
				icon: "search",
				title: "Select an item to explore",
				description: "Choose a title from your library to see similar recommendations."
			})),
			m(F).isAdmin ? (d(), t(ae, {
				key: 5,
				modelValue: Z.value,
				"onUpdate:modelValue": s[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: st
			}, null, 8, ["modelValue", "item"])) : n("", !0),
			m(F).isAdmin ? (d(), t(y, {
				key: 6,
				modelValue: m(Q),
				"onUpdate:modelValue": s[1] ||= (e) => c(Q) ? Q.value = e : null,
				item: m(at)
			}, null, 8, ["modelValue", "item"])) : n("", !0)
		]));
	}
}), [["__scopeId", "data-v-ab7b3abb"]]);
export { j as default };

//# sourceMappingURL=ExplorePage-CzGInC7K.js.map