import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, isRef as u, normalizeStyle as d, onBeforeUnmount as ee, onMounted as te, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, watch as ne, withCtx as _, withDirectives as re } from "vue";
import { r as ie } from "./wireErrors-Cm6rYI1z.js";
import { useRoute as ae, useRouter as oe } from "vue-router";
import { t as v } from "./client-CV4M6f86.js";
import { n as se } from "./useApiBase-BXD5Hbq6.js";
import { n as ce } from "./useMessages-CcIAZYvI.js";
import { n as le } from "./media-query-BSZV7EI8.js";
import { a as ue } from "./usePlayerStore-yEhNU857.js";
import { t as de } from "./useToastStore-C-q9iRWV.js";
import { t as et } from "./useAuthStore-L8MWtMsa.js";
import { a as tt, o as nt, r as y, t as rt } from "./useUserItemDataStore-DkkxQIzJ.js";
import { t as it } from "./MediaDetail-BmC2idUT.js";
import { s as b } from "./episode-order-DnHnQpR4.js";
import { t as x } from "./MediaCard-VGuYvZuy.js";
import { a as S } from "./usePreferencesStore-mpfVu2sR.js";
import { n as C } from "./Icon-CkPyiVbe.js";
import { t as at } from "./MetadataMatchModal-CDaObMoZ.js";
import { t as ot } from "./PosterPicker-B5fZBXO9.js";
import { t as st } from "./ConfirmDialog-Lc-fd7rX.js";
import { n as ct, t as lt } from "./useItemInspector-lm2gQ5Wf.js";
import { t as ut } from "./focusable-ZipMrs2x.js";
import { i as dt, n as en, t as tn } from "./useResolvePlayable-ICjLcyyf.js";
import { t as nn } from "./EmptyState-CWbF6ybR.js";
import { t as rn } from "./Button-D2q2A-Hr.js";
import { t as w } from "./Skeleton-C0xAhLqP.js";
import { i as an } from "./usePageTitle-B0s_b3Ed.js";
// src/components/SeriesDetail.vue?vue&type=script&setup=true&lang.ts
var T = { class: "series-detail" }, E = ["aria-label"], D = { class: "series-detail__seasons-title" }, O = ["aria-label"], k = {
	key: 2,
	class: "series-detail__empty"
}, on = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "SeriesDetail",
	props: {
		item: {},
		seasons: {},
		loading: {
			type: Boolean,
			default: !1
		},
		resumeSeconds: { default: null },
		routerBase: { default: "/app" },
		canMatch: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"play",
		"resume",
		"watchlist",
		"info",
		"match",
		"back",
		"play-season",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data"
	],
	setup(n, { emit: r }) {
		let { t: o } = ce(), c = n, l = r;
		function u(e) {
			return e.seasonPoster ?? c.item.poster_url ?? null;
		}
		function ee(e) {
			return e.seasonItem ? {
				...e.seasonItem,
				name: e.label,
				poster_url: u(e)
			} : {
				id: `${c.item.id}:${e.key}`,
				name: e.label,
				type: "season",
				poster_url: u(e),
				genres: [],
				year: null,
				rating: null,
				runtime: null,
				overview: null,
				actors: [],
				director: null,
				created_at: null,
				updated_at: null
			};
		}
		let te = t(() => c.seasons.length > 0), p = S(), ne = t(() => p.cardSize ?? 200);
		return (t, r) => (f(), i("div", T, [s(it, {
			item: n.item,
			"resume-seconds": n.resumeSeconds,
			similar: [],
			"similar-loading": !1,
			"can-match": n.canMatch,
			onPlay: r[0] ||= (e) => l("play", e),
			onResume: r[1] ||= (e) => l("resume", e),
			onWatchlist: r[2] ||= (e) => l("watchlist", e),
			onInfo: r[3] ||= (e) => l("info", e),
			onMatch: r[4] ||= (e) => l("match", e),
			onBack: r[5] ||= (e) => l("back"),
			onMarkWatched: r[6] ||= (e) => l("mark-watched", e),
			onRefresh: r[7] ||= (e) => l("refresh", e),
			onChoosePoster: r[8] ||= (e) => l("choose-poster", e),
			onRemove: r[9] ||= (e) => l("remove", e),
			onEditMetadata: r[10] ||= (e) => l("edit-metadata", e),
			onExploreData: r[11] ||= (e) => l("explore-data", e)
		}, null, 8, [
			"item",
			"resume-seconds",
			"can-match"
		]), a("section", {
			class: "series-detail__seasons",
			"aria-label": g(o)("series.seasons")
		}, [a("h2", D, h(g(o)("series.seasons")), 1), n.loading ? (f(), i("div", {
			key: 0,
			class: "series-detail__seasons-loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": g(o)("series.loadingSeasons")
		}, null, 8, O)) : te.value ? (f(), i("ul", {
			key: 1,
			class: "series-detail__grid",
			style: d({ gridTemplateColumns: `repeat(auto-fill, minmax(${ne.value}px, 1fr))` })
		}, [(f(!0), i(e, null, m(n.seasons, (e) => (f(), i("li", {
			key: e.key,
			class: "series-detail__cell"
		}, [s(x, {
			item: ee(e),
			to: function(e) {
				return `${c.routerBase}/media/${c.item.id}/season/${b(e)}`;
			}(e),
			subtitle: function(e) {
				return o("series.episodeCount", { count: e.episodes.length });
			}(e),
			"play-only": "",
			onPlay: (t) => l("play-season", e)
		}, null, 8, [
			"item",
			"to",
			"subtitle",
			"onPlay"
		])]))), 128))], 4)) : (f(), i("p", k, h(g(o)("series.noSeasons")), 1))], 8, E)]));
	}
}), [["__scopeId", "data-v-03b41ff3"]]), sn = { class: "media-detail-page" }, cn = {
	key: 0,
	class: "media-detail-page__loading",
	role: "status",
	"aria-busy": "true",
	"aria-label": "Loading title"
}, ln = { class: "media-detail-page__loading-hero" }, un = { class: "media-detail-page__loading-info" }, A = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "MediaDetailPage",
	setup(c) {
		let d = se(), m = l("phlixConfig", void 0), h = t(() => m?.routerBase || "/app"), b = ae(), x = oe(), S = ue(), C = de(), { t: T } = ce(), E = et(), D = rt(), O = p(null), k = p([]), A = p([]), j = p(!0), M = p(!1), N = p(!1), P = p(null), F = t(() => String(b.params.id ?? "")), dn = t(() => S.resumePositionFor(F.value)), er = t(() => O.value?.type === "series");
		an(() => O.value?.name);
		let I = null, L = !1;
		function R(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function z(e, t) {
			let n = t.genres?.[0];
			if (!n) {
				k.value = [];
				return;
			}
			let r = I, i = () => L || r !== I;
			M.value = !0;
			try {
				let a = le(d.value, {
					genres: [n],
					limit: 13,
					sort: "rating",
					order: "desc"
				}), o = await e.get(a, void 0, r?.signal);
				if (i()) return;
				k.value = (o.items ?? []).filter((e) => e.id !== t.id).slice(0, 12);
			} catch (e) {
				if (i() || R(e)) return;
				k.value = [];
			} finally {
				i() || (M.value = !1);
			}
		}
		async function B(e, t) {
			let n = I, r = () => L || n !== I;
			N.value = !0, A.value = [];
			try {
				let i = await dt(e, d.value, t.id, n?.signal);
				if (r()) return;
				A.value = i;
			} catch (e) {
				if (r() || R(e)) return;
				A.value = [];
			} finally {
				r() || (N.value = !1);
			}
		}
		async function V() {
			let e = F.value;
			I?.abort(), I = typeof AbortController < "u" ? new AbortController() : null;
			let t = I;
			if (j.value = !0, P.value = null, k.value = [], A.value = [], K.value = !1, q.value = !1, G.value = null, !e) {
				P.value = T("common.missingMediaId"), j.value = !1;
				return;
			}
			let n = tt(e), r = Date.now(), i = nt(n, r);
			if (n && i) {
				if (L || t !== I) return;
				O.value = n.item, G.value = n.item, j.value = !1, D.hydrate(n.item), n.item.type === "series" ? B(new v({ baseUrl: d.value }), n.item) : z(new v({ baseUrl: d.value }), n.item);
			} else try {
				let t = new v({ baseUrl: d.value }), n = await t.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, I?.signal);
				if (L) return;
				let i = n.item;
				O.value = i, G.value = i, y(e, i, r), j.value = !1, D.hydrate(i), i.type === "series" ? B(t, i) : z(t, i);
			} catch (e) {
				if (L || R(e)) return;
				if (n) {
					O.value = n.item, G.value = n.item, j.value = !1, D.hydrate(n.item), n.item.type === "series" ? B(new v({ baseUrl: d.value }), n.item) : z(new v({ baseUrl: d.value }), n.item);
					return;
				}
				P.value = ie(e, "Couldn’t load title", m?.locale), j.value = !1;
			}
		}
		te(V), ne(F, V), ee(() => {
			L = !0, I?.abort(), I = null;
		});
		function H(e, t) {
			x?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function U(e) {
			if (e.type === "series") {
				let e = tn(A.value, S.resumeMap);
				e ? H("player", e.id) : C.info(T("library.nothingToPlay"));
			} else H("player", e.id);
		}
		function tr(e) {
			let t = en(e, S.resumeMap);
			t ? H("player", t.id) : C.info(T("library.nothingToPlay"));
		}
		function nr(e) {
			D.isFavorite(e.id) ? C.success(T("itemActions.addedToList", { name: e.name })) : C.info(T("itemActions.removedFromList", { name: e.name }));
		}
		function rr(e) {
			H("media", e.id);
		}
		function ir() {
			x && (x.options.history.state?.back ? x.back() : x.hasRoute("browse") ? x.replace({ name: "browse" }) : x.replace("/"));
		}
		function W() {
			ir();
		}
		function ar(e) {
			let t = O.value?.library_id;
			t && x?.hasRoute("library") && x.push({
				name: "library",
				params: { id: t },
				query: { actors: e }
			});
		}
		let or = t(() => O.value?.library_id != null && x?.hasRoute("library") === !0);
		function sr(e) {
			let t = O.value?.library_id;
			t && x?.hasRoute("library") && x.push({
				name: "library",
				params: { id: t },
				query: { genres: e }
			});
		}
		function cr(e) {
			let t = O.value?.library_id;
			t && x?.hasRoute("library") && x.push({
				name: "library",
				params: { id: t },
				query: { companies: e }
			});
		}
		let G = p(null), K = p(!1), q = p(!1), { inspectorItem: lr, inspectorOpen: J, openInspector: Y } = lt();
		function X(e) {
			let t = e ?? O.value;
			t && (G.value = t, K.value = !0);
		}
		function ur(e) {
			O.value = e, G.value = e, y(e.id, e), C.success(T("library.metadataUpdated", { name: e.name })), e.type === "series" && B(new v({ baseUrl: d.value }), e);
		}
		function dr(e) {
			D.isWatched(e.id) ? C.success(T("library.markedWatched", { name: e.name })) : C.info(T("library.markedUnwatched", { name: e.name }));
		}
		function ei(e) {
			G.value = e, q.value = !0;
		}
		function ti(e) {
			O.value = e, G.value = e, y(e.id, e), C.success(T("library.posterUpdated", { name: e.name }));
		}
		let Z = null, Q = p(null);
		function $(e) {
			Q.value = e;
		}
		async function ni() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			Z?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Z = t;
			let n = () => t !== Z;
			try {
				if (await new v({ baseUrl: d.value }).deleteMediaItem(e.id), n()) return;
				O.value = null, C.success(T("library.itemRemoved", { name: e.name })), ir();
			} catch (t) {
				if (n() || R(t)) return;
				C.error(T("library.itemRemoveFailed", { name: e.name }), { message: ie(t, "Unknown error", m?.locale) });
			}
		}
		return (t, c) => (f(), i("div", sn, [
			j.value ? (f(), i("div", cn, [a("div", ln, [s(w, {
				variant: "rect",
				radius: "var(--radius-lg)",
				height: "420px"
			}), a("div", un, [
				s(w, {
					variant: "text",
					width: "60%",
					height: "2rem"
				}),
				s(w, {
					variant: "text",
					lines: 4
				}),
				s(w, {
					variant: "rect",
					width: "9rem",
					height: "2.5rem",
					radius: "var(--radius-md)"
				})
			])])])) : P.value ? (f(), n(nn, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load this title",
				description: P.value,
				role: "alert"
			}, {
				actions: _(() => [re((f(), n(rn, {
					variant: "solid",
					onClick: V
				}, {
					default: _(() => [...c[4] ||= [o("Retry", -1)]]),
					_: 1
				})), [[g(ut), {
					group: "actions",
					order: 0
				}]]), re((f(), n(rn, {
					variant: "ghost",
					onClick: W
				}, {
					default: _(() => [...c[5] ||= [o("Back", -1)]]),
					_: 1
				})), [[g(ut), {
					group: "actions",
					order: 1
				}]])]),
				_: 1
			}, 8, ["description"])) : O.value ? (f(), i(e, { key: 2 }, [er.value ? (f(), n(on, {
				key: 0,
				item: O.value,
				seasons: A.value,
				loading: N.value,
				"resume-seconds": dn.value,
				"router-base": h.value,
				"can-match": g(E).isAdmin,
				onPlay: U,
				onResume: U,
				onPlaySeason: tr,
				onWatchlist: nr,
				onInfo: rr,
				onMatch: X,
				onMarkWatched: dr,
				onRefresh: X,
				onEditMetadata: X,
				onExploreData: g(Y),
				onChoosePoster: ei,
				onRemove: $,
				onBack: W
			}, null, 8, [
				"item",
				"seasons",
				"loading",
				"resume-seconds",
				"router-base",
				"can-match",
				"onExploreData"
			])) : (f(), n(it, {
				key: 1,
				item: O.value,
				"chips-clickable": or.value,
				"resume-seconds": dn.value,
				similar: k.value,
				"similar-loading": M.value,
				"can-match": g(E).isAdmin,
				onPlay: U,
				onResume: U,
				onWatchlist: nr,
				onInfo: rr,
				onMatch: X,
				onActor: ar,
				onGenre: sr,
				onCompany: cr,
				onMarkWatched: dr,
				onRefresh: X,
				onEditMetadata: X,
				onExploreData: g(Y),
				onChoosePoster: ei,
				onRemove: $,
				onBack: W
			}, null, 8, [
				"item",
				"chips-clickable",
				"resume-seconds",
				"similar",
				"similar-loading",
				"can-match",
				"onExploreData"
			]))], 64)) : r("", !0),
			g(E).isAdmin ? (f(), n(at, {
				key: 3,
				modelValue: K.value,
				"onUpdate:modelValue": c[0] ||= (e) => K.value = e,
				item: G.value,
				onApplied: ur
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			g(E).isAdmin ? (f(), n(ot, {
				key: 4,
				modelValue: q.value,
				"onUpdate:modelValue": c[1] ||= (e) => q.value = e,
				item: G.value,
				onApplied: ti
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(st, {
				open: Q.value !== null,
				message: Q.value ? `Remove “${Q.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": c[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: ni
			}, null, 8, ["open", "message"]),
			g(E).isAdmin ? (f(), n(ct, {
				key: 5,
				modelValue: g(J),
				"onUpdate:modelValue": c[3] ||= (e) => u(J) ? J.value = e : null,
				item: g(lr)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-f05e3f73"]]);
export { A as default };

//# sourceMappingURL=MediaDetailPage-D0zpO6MR.js.map