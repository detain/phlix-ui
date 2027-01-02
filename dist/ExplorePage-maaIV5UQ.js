import { computed as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineAsyncComponent as s, defineComponent as ee, inject as c, isRef as l, onBeforeUnmount as u, onMounted as d, openBlock as f, ref as p, toDisplayString as m, unref as h, watch as te, withCtx as g } from "vue";
import { useRoute as ne, useRouter as re } from "vue-router";
import { n as ie } from "./useApiBase-BXD5Hbq6.js";
import { n as ae } from "./useMessages-DsjD9pAf.js";
import { t as _ } from "./client-56H697Xo.js";
import { t as v } from "./MediaGrid-CGdkpoZu.js";
import { t as oe } from "./useItemInspector-Ve0zNJHf.js";
import { t as y } from "./EmptyState-C6OX1yXY.js";
import { t as b } from "./Spinner-BX5AdmOo.js";
import { t as x } from "./Button-CvISsL1K.js";
import { t as S } from "./useToastStore-C-q9iRWV.js";
import { r as C } from "./useAuthStore-Cw0KUdBF.js";
import { t as w } from "./useUserItemDataStore-BtWFbmR0.js";
import { r as se } from "./useResolvePlayable-ICjLcyyf.js";
import { t as ce } from "./usePlaySupersedator-CNi4hqDf.js";
import { o as le } from "./usePlayerStore-CGFSv6UV.js";
import { r as T } from "./wireErrors-spflSUqr.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/ExplorePage.vue?vue&type=script&setup=true&lang.ts
var ue = { class: "explore-page" }, D = { class: "explore-header" }, O = { class: "explore-title" }, k = /*#__PURE__*/ E(/* @__PURE__ */ ee({
	__name: "ExplorePage",
	setup(ee) {
		let E = s(() => import("./MetadataMatchModal-BemYYkPn.js")), k = s(() => import("./ItemDataInspector-FwCV27ov.js")), A = ne(), j = re(), M = ie(), N = S(), { t: P } = ae(), F = C(), I = w(), L = c("phlixConfig", null), R = le(), z = ce(), B = e(() => typeof A.query.item == "string" ? A.query.item : null), V = p([]), H = p(!1), de = p(!1), U = p(!1), W = p(null), G = e(() => P("explore.loadErrorTitle")), K = p(null);
		function et(e) {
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
				let n = await new _({ baseUrl: M.value }).get(`/api/v1/media/${encodeURIComponent(e)}/similar`, { limit: "20" });
				if (t !== q) return;
				V.value = (n.items ?? []).map(et), W.value = V.value.length, U.value = !1;
			} catch (e) {
				if (t !== q) return;
				K.value = T(e, G.value, L?.locale);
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
		function tt(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function nt(e) {
			let t = z.begin();
			try {
				let n = new _({ baseUrl: M.value }), r = await se(n, M.value, e, R.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				Y("player", r.id);
			} catch (e) {
				if (t.stale() || tt(e)) return;
				N.error(T(e, P("library.unknownError"), L?.locale));
			}
		}
		function rt(e) {
			j?.hasRoute("media") ? Y("media", e.id) : N.info(P("common.detailsUnavailable", { name: e.name }));
		}
		function it(e) {
			I.isFavorite(e.id) ? N.success(P("itemActions.addedToList", { name: e.name })) : N.info(P("itemActions.removedFromList", { name: e.name }));
		}
		function at(e) {
			I.isWatched(e.id) ? N.success(P("library.markedWatched", { name: e.name })) : N.info(P("library.markedUnwatched", { name: e.name }));
		}
		let X = p(null), Z = p(!1), { inspectorItem: ot, inspectorOpen: Q, openInspector: st } = oe();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function ct(e) {
			V.value = V.value.map((t) => t.id === e.id ? e : t), N.success(P("library.metadataUpdated", { name: e.name }));
		}
		function lt() {
			J();
		}
		return d(() => {
			B.value && J();
		}), te(B, (e) => {
			e && J();
		}), u(() => {
			q += 1;
		}), (e, s) => (f(), r("div", ue, [
			i("div", D, [i("h1", O, m(h(P)("explore.title")), 1)]),
			H.value && V.value.length === 0 ? (f(), t(b, {
				key: 0,
				label: "Loading similar items"
			})) : K.value ? (f(), t(y, {
				key: 1,
				icon: "alert",
				title: G.value,
				description: K.value && K.value !== G.value ? K.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [o(x, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: lt
				}, {
					default: g(() => [...s[2] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : !H.value && V.value.length === 0 && B.value ? (f(), t(y, {
				key: 2,
				icon: "film",
				title: "No similar items found",
				description: "We couldn’t find any similar items for this title."
			})) : B.value ? (f(), t(v, {
				key: 4,
				items: V.value,
				total: W.value,
				loading: H.value,
				"loading-more": de.value,
				"has-more": U.value,
				"can-match": h(F).isAdmin,
				onPlay: nt,
				onWatchlist: it,
				onInfo: rt,
				onMarkWatched: at,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: h(st)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])) : (f(), t(y, {
				key: 3,
				icon: "search",
				title: "Select an item to explore",
				description: "Choose a title from your library to see similar recommendations."
			})),
			h(F).isAdmin ? (f(), t(h(E), {
				key: 5,
				modelValue: Z.value,
				"onUpdate:modelValue": s[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: ct
			}, null, 8, ["modelValue", "item"])) : n("", !0),
			h(F).isAdmin ? (f(), t(h(k), {
				key: 6,
				modelValue: h(Q),
				"onUpdate:modelValue": s[1] ||= (e) => l(Q) ? Q.value = e : null,
				item: h(ot)
			}, null, 8, ["modelValue", "item"])) : n("", !0)
		]));
	}
}), [["__scopeId", "data-v-5ddccd0a"]]);
export { k as default };

//# sourceMappingURL=ExplorePage-maaIV5UQ.js.map