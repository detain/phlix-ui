import { n as e } from "./useApiBase-DXTBY90j.js";
import { n as t } from "./useMessages-YyT0f4xD.js";
import { t as n } from "./client-BgW9vvQv.js";
import { t as r } from "./MediaGrid-m4wjBTX9.js";
import { t as i } from "./MetadataMatchModal-BeFFbi39.js";
import { n as ee, t as a } from "./useItemInspector-C_TfIceH.js";
import { t as o } from "./EmptyState-BkTKUlNZ.js";
import { t as s } from "./Spinner-Dlurm9HU.js";
import { t as te } from "./Button-vXcAhJq4.js";
import { t as c } from "./useToastStore-C4gUSEOn.js";
import { t as l } from "./useAuthStore-BZ22xe6x.js";
import { n as u } from "./ThumbRating-c0yDIpiC.js";
import { r as d } from "./useResolvePlayable-C1Fgbq2a.js";
import { t as f } from "./usePlaySupersedator-BqN9vMJF.js";
import { a as p } from "./usePlayerStore-D92xJDuV.js";
import { r as m } from "./wireErrors-DOtiuZUq.js";
import { f as h } from "./messages-CJrHtZON.js";
import { computed as ne, createBlock as g, createCommentVNode as _, createElementBlock as re, createElementVNode as v, createTextVNode as ie, createVNode as ae, defineComponent as y, inject as b, isRef as x, onBeforeUnmount as oe, onMounted as S, openBlock as C, ref as w, toDisplayString as se, unref as T, watch as ce, withCtx as E } from "vue";
import { useRoute as le, useRouter as ue } from "vue-router";
// src/pages/ExplorePage.vue?vue&type=script&setup=true&lang.ts
var D = { class: "explore-page" }, O = { class: "explore-header" }, k = { class: "explore-title" }, A = "Couldn’t load similar items", j = /*#__PURE__*/ h(/* @__PURE__ */ y({
	__name: "ExplorePage",
	setup(h) {
		let y = le(), j = ue(), M = e(), N = c(), { t: P } = t(), F = l(), I = u(), L = b("phlixConfig", null), R = p(), z = f(), B = ne(() => typeof y.query.item == "string" ? y.query.item : null), V = w([]), H = w(!1), U = w(!1), W = w(!1), G = w(null), K = w(null);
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
				let r = await new n({ baseUrl: M.value }).get(`/api/v1/media/${encodeURIComponent(e)}/similar`, { limit: "20" });
				if (t !== q) return;
				V.value = (r.items ?? []).map(de), G.value = V.value.length, W.value = !1;
			} catch (e) {
				if (t !== q) return;
				K.value = m(e, A, L?.locale);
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
		function fe(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function pe(e) {
			let t = z.begin();
			try {
				let r = new n({ baseUrl: M.value }), i = await d(r, M.value, e, R.resumeMap, t.signal);
				if (t.stale()) return;
				if (!i) {
					N.info(P("library.nothingToPlay"));
					return;
				}
				Y("player", i.id);
			} catch (e) {
				if (t.stale() || fe(e)) return;
				N.error(m(e, P("library.unknownError"), L?.locale));
			}
		}
		function me(e) {
			j?.hasRoute("media") ? Y("media", e.id) : N.info(P("common.detailsUnavailable", { name: e.name }));
		}
		function he(e) {
			I.isFavorite(e.id) ? N.success(P("itemActions.addedToList", { name: e.name })) : N.info(P("itemActions.removedFromList", { name: e.name }));
		}
		function ge(e) {
			I.isWatched(e.id) ? N.success(P("library.markedWatched", { name: e.name })) : N.info(P("library.markedUnwatched", { name: e.name }));
		}
		let X = w(null), Z = w(!1), { inspectorItem: _e, inspectorOpen: Q, openInspector: ve } = a();
		function $(e) {
			X.value = e, Z.value = !0;
		}
		function ye(e) {
			V.value = V.value.map((t) => t.id === e.id ? e : t), N.success(`Updated metadata for “${e.name}”.`);
		}
		function be() {
			J();
		}
		return S(() => {
			B.value && J();
		}), ce(B, (e) => {
			e && J();
		}), oe(() => {
			q += 1;
		}), (e, t) => (C(), re("div", D, [
			v("div", O, [v("h1", k, se(T(P)("explore.title")), 1)]),
			H.value && V.value.length === 0 ? (C(), g(s, {
				key: 0,
				label: "Loading similar items"
			})) : K.value ? (C(), g(o, {
				key: 1,
				icon: "alert",
				title: A,
				description: K.value && K.value !== A ? K.value : void 0
			}, {
				actions: E(() => [ae(te, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: be
				}, {
					default: E(() => [...t[2] ||= [ie("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : !H.value && V.value.length === 0 && B.value ? (C(), g(o, {
				key: 2,
				icon: "film",
				title: "No similar items found",
				description: "We couldn’t find any similar items for this title."
			})) : B.value ? (C(), g(r, {
				key: 4,
				items: V.value,
				total: G.value,
				loading: H.value,
				"loading-more": U.value,
				"has-more": W.value,
				"can-match": T(F).isAdmin,
				onPlay: pe,
				onWatchlist: he,
				onInfo: me,
				onMarkWatched: ge,
				onEditMetadata: $,
				onRefresh: $,
				onExploreData: T(ve)
			}, null, 8, [
				"items",
				"total",
				"loading",
				"loading-more",
				"has-more",
				"can-match",
				"onExploreData"
			])) : (C(), g(o, {
				key: 3,
				icon: "search",
				title: "Select an item to explore",
				description: "Choose a title from your library to see similar recommendations."
			})),
			T(F).isAdmin ? (C(), g(i, {
				key: 5,
				modelValue: Z.value,
				"onUpdate:modelValue": t[0] ||= (e) => Z.value = e,
				item: X.value,
				onApplied: ye
			}, null, 8, ["modelValue", "item"])) : _("", !0),
			T(F).isAdmin ? (C(), g(ee, {
				key: 6,
				modelValue: T(Q),
				"onUpdate:modelValue": t[1] ||= (e) => x(Q) ? Q.value = e : null,
				item: T(_e)
			}, null, 8, ["modelValue", "item"])) : _("", !0)
		]));
	}
}), [["__scopeId", "data-v-62c57991"]]);
export { j as default };

//# sourceMappingURL=ExplorePage-C6K4IdMl.js.map