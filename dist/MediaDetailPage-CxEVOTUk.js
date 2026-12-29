import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, isRef as u, normalizeStyle as d, onBeforeUnmount as ee, onMounted as te, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, watch as ne, withCtx as _, withDirectives as re } from "vue";
import { r as ie } from "./wireErrors-Bbm1OYuH.js";
import { useRoute as ae, useRouter as oe } from "vue-router";
import { t as v } from "./client-BLN7bmAX.js";
import { n as se } from "./useApiBase-BXD5Hbq6.js";
import { n as ce } from "./useMessages-Io0kI8ve.js";
import { n as le } from "./media-query-BSZV7EI8.js";
import { a as ue } from "./usePlayerStore-COIkrReu.js";
import { t as de } from "./useToastStore-C-q9iRWV.js";
import { t as et } from "./useAuthStore-CKY9PbKp.js";
import { i as y, n as tt, o as nt, s as rt } from "./ThumbRating-BfcFXwWl.js";
import { t as it } from "./MediaDetail-BLBFKPux.js";
import { s as at } from "./episode-order-DnHnQpR4.js";
import { t as b } from "./MediaCard-CjCYqN-U.js";
import { a as x } from "./usePreferencesStore-2FthqVWQ.js";
import { f as S } from "./messages-DK5SZmXa.js";
import { t as ot } from "./MetadataMatchModal-C9Gz3Boj.js";
import { t as st } from "./PosterPicker-CgE63KSN.js";
import { t as ct } from "./ConfirmDialog-CFghXOVV.js";
import { n as lt, t as ut } from "./useItemInspector-DxVv2_0l.js";
import { t as C } from "./focusable-ZipMrs2x.js";
import { i as dt, n as en, t as tn } from "./useResolvePlayable-ICjLcyyf.js";
import { t as nn } from "./EmptyState-BBZbW_A-.js";
import { t as w } from "./Button-uX4b3q7Y.js";
import { t as T } from "./Skeleton-DCfE7n-J.js";
import { i as rn } from "./usePageTitle-B0s_b3Ed.js";
// src/components/SeriesDetail.vue?vue&type=script&setup=true&lang.ts
var E = { class: "series-detail" }, D = ["aria-label"], O = { class: "series-detail__seasons-title" }, k = ["aria-label"], A = {
	key: 2,
	class: "series-detail__empty"
}, an = /*#__PURE__*/ S(/* @__PURE__ */ c({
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
		let te = t(() => c.seasons.length > 0), p = x(), ne = t(() => p.cardSize ?? 200);
		return (t, r) => (f(), i("div", E, [s(it, {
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
		}, [a("h2", O, h(g(o)("series.seasons")), 1), n.loading ? (f(), i("div", {
			key: 0,
			class: "series-detail__seasons-loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": g(o)("series.loadingSeasons")
		}, null, 8, k)) : te.value ? (f(), i("ul", {
			key: 1,
			class: "series-detail__grid",
			style: d({ gridTemplateColumns: `repeat(auto-fill, minmax(${ne.value}px, 1fr))` })
		}, [(f(!0), i(e, null, m(n.seasons, (e) => (f(), i("li", {
			key: e.key,
			class: "series-detail__cell"
		}, [s(b, {
			item: ee(e),
			to: function(e) {
				return `${c.routerBase}/media/${c.item.id}/season/${at(e)}`;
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
		])]))), 128))], 4)) : (f(), i("p", A, h(g(o)("series.noSeasons")), 1))], 8, D)]));
	}
}), [["__scopeId", "data-v-03b41ff3"]]), on = { class: "media-detail-page" }, sn = {
	key: 0,
	class: "media-detail-page__loading",
	role: "status",
	"aria-busy": "true",
	"aria-label": "Loading title"
}, cn = { class: "media-detail-page__loading-hero" }, ln = { class: "media-detail-page__loading-info" }, j = /*#__PURE__*/ S(/* @__PURE__ */ c({
	__name: "MediaDetailPage",
	setup(c) {
		let d = se(), m = l("phlixConfig", void 0), h = t(() => m?.routerBase || "/app"), at = ae(), b = oe(), x = ue(), S = de(), { t: E } = ce(), D = et(), O = tt(), k = p(null), A = p([]), j = p([]), M = p(!0), N = p(!1), P = p(!1), F = p(null), I = t(() => String(at.params.id ?? "")), un = t(() => x.resumePositionFor(I.value)), dn = t(() => k.value?.type === "series");
		rn(() => k.value?.name);
		let L = null, R = !1;
		function z(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function B(e, t) {
			let n = t.genres?.[0];
			if (!n) {
				A.value = [];
				return;
			}
			let r = L, i = () => R || r !== L;
			N.value = !0;
			try {
				let a = le(d.value, {
					genres: [n],
					limit: 13,
					sort: "rating",
					order: "desc"
				}), o = await e.get(a, void 0, r?.signal);
				if (i()) return;
				A.value = (o.items ?? []).filter((e) => e.id !== t.id).slice(0, 12);
			} catch (e) {
				if (i() || z(e)) return;
				A.value = [];
			} finally {
				i() || (N.value = !1);
			}
		}
		async function V(e, t) {
			let n = L, r = () => R || n !== L;
			P.value = !0, j.value = [];
			try {
				let i = await dt(e, d.value, t.id, n?.signal);
				if (r()) return;
				j.value = i;
			} catch (e) {
				if (r() || z(e)) return;
				j.value = [];
			} finally {
				r() || (P.value = !1);
			}
		}
		async function H() {
			let e = I.value;
			L?.abort(), L = typeof AbortController < "u" ? new AbortController() : null;
			let t = L;
			if (M.value = !0, F.value = null, A.value = [], j.value = [], !e) {
				F.value = E("common.missingMediaId"), M.value = !1;
				return;
			}
			let n = nt(e), r = Date.now(), i = rt(n, r);
			if (n && i) {
				if (R || t !== L) return;
				k.value = n.item, K.value = n.item, M.value = !1, O.hydrate(n.item), n.item.type === "series" ? V(new v({ baseUrl: d.value }), n.item) : B(new v({ baseUrl: d.value }), n.item);
			} else try {
				let t = new v({ baseUrl: d.value }), n = await t.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, L?.signal);
				if (R) return;
				let i = n.item;
				k.value = i, K.value = i, y(e, i, r), M.value = !1, O.hydrate(i), i.type === "series" ? V(t, i) : B(t, i);
			} catch (e) {
				if (R || z(e)) return;
				if (n) {
					k.value = n.item, K.value = n.item, M.value = !1, O.hydrate(n.item), n.item.type === "series" ? V(new v({ baseUrl: d.value }), n.item) : B(new v({ baseUrl: d.value }), n.item);
					return;
				}
				F.value = ie(e, "Couldn’t load title", m?.locale), M.value = !1;
			}
		}
		te(H), ne(I, H), ee(() => {
			R = !0, L?.abort(), L = null;
		});
		function U(e, t) {
			b?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function W(e) {
			if (e.type === "series") {
				let e = tn(j.value, x.resumeMap);
				e ? U("player", e.id) : S.info(E("library.nothingToPlay"));
			} else U("player", e.id);
		}
		function er(e) {
			let t = en(e, x.resumeMap);
			t ? U("player", t.id) : S.info(E("library.nothingToPlay"));
		}
		function tr(e) {
			O.isFavorite(e.id) ? S.success(E("itemActions.addedToList", { name: e.name })) : S.info(E("itemActions.removedFromList", { name: e.name }));
		}
		function nr(e) {
			U("media", e.id);
		}
		function rr() {
			b && (b.options.history.state?.back ? b.back() : b.hasRoute("browse") ? b.replace({ name: "browse" }) : b.replace("/"));
		}
		function G() {
			rr();
		}
		function ir(e) {
			let t = k.value?.library_id;
			t && b?.hasRoute("library") && b.push({
				name: "library",
				params: { id: t },
				query: { actors: e }
			});
		}
		let ar = t(() => k.value?.library_id != null && b?.hasRoute("library") === !0);
		function or(e) {
			let t = k.value?.library_id;
			t && b?.hasRoute("library") && b.push({
				name: "library",
				params: { id: t },
				query: { genres: e }
			});
		}
		function sr(e) {
			let t = k.value?.library_id;
			t && b?.hasRoute("library") && b.push({
				name: "library",
				params: { id: t },
				query: { companies: e }
			});
		}
		let K = p(null), q = p(!1), J = p(!1), { inspectorItem: cr, inspectorOpen: Y, openInspector: lr } = ut();
		function X(e) {
			let t = e ?? k.value;
			t && (K.value = t, q.value = !0);
		}
		function ur(e) {
			k.value = e, K.value = e, y(I.value, e), S.success(E("library.metadataUpdated", { name: e.name })), e.type === "series" && V(new v({ baseUrl: d.value }), e);
		}
		function dr(e) {
			O.isWatched(e.id) ? S.success(E("library.markedWatched", { name: e.name })) : S.info(E("library.markedUnwatched", { name: e.name }));
		}
		function ei(e) {
			K.value = e, J.value = !0;
		}
		function ti(e) {
			k.value = e, K.value = e, y(I.value, e), S.success(E("library.posterUpdated", { name: e.name }));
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
				k.value = null, S.success(E("library.itemRemoved", { name: e.name })), rr();
			} catch (t) {
				if (n() || z(t)) return;
				S.error(E("library.itemRemoveFailed", { name: e.name }), { message: ie(t, "Unknown error", m?.locale) });
			}
		}
		return (t, c) => (f(), i("div", on, [
			M.value ? (f(), i("div", sn, [a("div", cn, [s(T, {
				variant: "rect",
				radius: "var(--radius-lg)",
				height: "420px"
			}), a("div", ln, [
				s(T, {
					variant: "text",
					width: "60%",
					height: "2rem"
				}),
				s(T, {
					variant: "text",
					lines: 4
				}),
				s(T, {
					variant: "rect",
					width: "9rem",
					height: "2.5rem",
					radius: "var(--radius-md)"
				})
			])])])) : F.value ? (f(), n(nn, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load this title",
				description: F.value,
				role: "alert"
			}, {
				actions: _(() => [re((f(), n(w, {
					variant: "solid",
					onClick: H
				}, {
					default: _(() => [...c[4] ||= [o("Retry", -1)]]),
					_: 1
				})), [[g(C), {
					group: "actions",
					order: 0
				}]]), re((f(), n(w, {
					variant: "ghost",
					onClick: G
				}, {
					default: _(() => [...c[5] ||= [o("Back", -1)]]),
					_: 1
				})), [[g(C), {
					group: "actions",
					order: 1
				}]])]),
				_: 1
			}, 8, ["description"])) : k.value ? (f(), i(e, { key: 2 }, [dn.value ? (f(), n(an, {
				key: 0,
				item: k.value,
				seasons: j.value,
				loading: P.value,
				"resume-seconds": un.value,
				"router-base": h.value,
				"can-match": g(D).isAdmin,
				onPlay: W,
				onResume: W,
				onPlaySeason: er,
				onWatchlist: tr,
				onInfo: nr,
				onMatch: X,
				onMarkWatched: dr,
				onRefresh: X,
				onEditMetadata: X,
				onExploreData: g(lr),
				onChoosePoster: ei,
				onRemove: $,
				onBack: G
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
				item: k.value,
				"chips-clickable": ar.value,
				"resume-seconds": un.value,
				similar: A.value,
				"similar-loading": N.value,
				"can-match": g(D).isAdmin,
				onPlay: W,
				onResume: W,
				onWatchlist: tr,
				onInfo: nr,
				onMatch: X,
				onActor: ir,
				onGenre: or,
				onCompany: sr,
				onMarkWatched: dr,
				onRefresh: X,
				onEditMetadata: X,
				onExploreData: g(lr),
				onChoosePoster: ei,
				onRemove: $,
				onBack: G
			}, null, 8, [
				"item",
				"chips-clickable",
				"resume-seconds",
				"similar",
				"similar-loading",
				"can-match",
				"onExploreData"
			]))], 64)) : r("", !0),
			g(D).isAdmin ? (f(), n(ot, {
				key: 3,
				modelValue: q.value,
				"onUpdate:modelValue": c[0] ||= (e) => q.value = e,
				item: K.value,
				onApplied: ur
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			g(D).isAdmin ? (f(), n(st, {
				key: 4,
				modelValue: J.value,
				"onUpdate:modelValue": c[1] ||= (e) => J.value = e,
				item: K.value,
				onApplied: ti
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(ct, {
				open: Q.value !== null,
				message: Q.value ? `Remove “${Q.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": c[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: ni
			}, null, 8, ["open", "message"]),
			g(D).isAdmin ? (f(), n(lt, {
				key: 5,
				modelValue: g(Y),
				"onUpdate:modelValue": c[3] ||= (e) => u(Y) ? Y.value = e : null,
				item: g(cr)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-32e04ddb"]]);
export { j as default };

//# sourceMappingURL=MediaDetailPage-CxEVOTUk.js.map