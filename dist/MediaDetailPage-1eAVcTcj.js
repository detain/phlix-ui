import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, isRef as u, normalizeStyle as d, onBeforeUnmount as f, onMounted as ee, openBlock as p, ref as m, renderList as h, toDisplayString as g, unref as _, watch as te, withCtx as v, withDirectives as ne } from "vue";
import { r as re } from "./wireErrors-5kOR09Rr.js";
import { useRoute as ie, useRouter as ae } from "vue-router";
import { t as y } from "./client-8Rvw_Gil.js";
import { n as oe } from "./useApiBase-BXD5Hbq6.js";
import { n as se } from "./useMessages-DQ3mfOpP.js";
import { n as ce } from "./media-query-BSZV7EI8.js";
import { o as le } from "./usePlayerStore-C6VYyGem.js";
import { t as ue } from "./useToastStore-C-q9iRWV.js";
import { r as de } from "./useAuthStore-DePrAjea.js";
import { a as et, o as tt, r as b, t as nt } from "./useUserItemDataStore-ClS2Xnsg.js";
import { t as x } from "./MediaDetail-DY8QusAf.js";
import { s as rt } from "./episode-order-DnHnQpR4.js";
import { t as S } from "./MediaCard-BiGAUY58.js";
import { a as C } from "./usePreferencesStore-D5Y4DAKX.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as it } from "./MetadataMatchModal-Cki4dB6O.js";
import { t as at } from "./PosterPicker-j-K06pye.js";
import { t as ot } from "./ConfirmDialog-DqzM_oMm.js";
import { n as st, t as ct } from "./useItemInspector-D7kQnQFD.js";
import { t as lt } from "./focusable-ZipMrs2x.js";
import { i as ut, n as dt, t as en } from "./useResolvePlayable-ICjLcyyf.js";
import { t as tn } from "./EmptyState-C0b6xKuh.js";
import { t as nn } from "./Button-CvISsL1K.js";
import { t as T } from "./Skeleton-BYvmo4Wh.js";
import { i as rn } from "./usePageTitle-B0s_b3Ed.js";
// src/components/SeriesDetail.vue?vue&type=script&setup=true&lang.ts
var E = { class: "series-detail" }, D = ["aria-label"], O = { class: "series-detail__seasons-title" }, k = ["aria-label"], A = {
	key: 2,
	class: "series-detail__empty"
}, an = /*#__PURE__*/ w(/* @__PURE__ */ c({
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
		let { t: o } = se(), c = n, l = r;
		function u(e) {
			return e.seasonPoster ?? c.item.poster_url ?? null;
		}
		function f(e) {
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
		let ee = t(() => c.seasons.length > 0), m = C(), te = t(() => m.cardSize ?? 200);
		return (t, r) => (p(), i("div", E, [s(x, {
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
			"aria-label": _(o)("series.seasons")
		}, [a("h2", O, g(_(o)("series.seasons")), 1), n.loading ? (p(), i("div", {
			key: 0,
			class: "series-detail__seasons-loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": _(o)("series.loadingSeasons")
		}, null, 8, k)) : ee.value ? (p(), i("ul", {
			key: 1,
			class: "series-detail__grid",
			style: d({ gridTemplateColumns: `repeat(auto-fill, minmax(${te.value}px, 1fr))` })
		}, [(p(!0), i(e, null, h(n.seasons, (e) => (p(), i("li", {
			key: e.key,
			class: "series-detail__cell"
		}, [s(S, {
			item: f(e),
			to: function(e) {
				return `${c.routerBase}/media/${c.item.id}/season/${rt(e)}`;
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
		])]))), 128))], 4)) : (p(), i("p", A, g(_(o)("series.noSeasons")), 1))], 8, D)]));
	}
}), [["__scopeId", "data-v-03b41ff3"]]), on = { class: "media-detail-page" }, sn = {
	key: 0,
	class: "media-detail-page__loading",
	role: "status",
	"aria-busy": "true",
	"aria-label": "Loading title"
}, cn = { class: "media-detail-page__loading-hero" }, ln = { class: "media-detail-page__loading-info" }, j = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "MediaDetailPage",
	setup(c) {
		let d = oe(), h = l("phlixConfig", void 0), g = t(() => h?.routerBase || "/app"), rt = ie(), S = ae(), C = le(), w = ue(), { t: E } = se(), D = de(), O = nt(), k = m(null), A = m([]), j = m([]), M = m(!0), N = m(!1), P = m(!1), F = m(null), I = t(() => String(rt.params.id ?? "")), un = t(() => C.resumePositionFor(I.value)), dn = t(() => k.value?.type === "series");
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
				let a = ce(d.value, {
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
				let i = await ut(e, d.value, t.id, n?.signal);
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
			if (M.value = !0, F.value = null, A.value = [], j.value = [], q.value = !1, J.value = !1, K.value = null, !e) {
				F.value = E("common.missingMediaId"), M.value = !1;
				return;
			}
			let n = et(e), r = Date.now(), i = tt(n, r);
			if (n && i) {
				if (R || t !== L) return;
				k.value = n.item, K.value = n.item, M.value = !1, O.hydrate(n.item), n.item.type === "series" ? V(new y({ baseUrl: d.value }), n.item) : B(new y({ baseUrl: d.value }), n.item);
			} else try {
				let t = new y({ baseUrl: d.value }), n = await t.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, L?.signal);
				if (R) return;
				let i = n.item;
				k.value = i, K.value = i, b(e, i, r), M.value = !1, O.hydrate(i), i.type === "series" ? V(t, i) : B(t, i);
			} catch (e) {
				if (R || z(e)) return;
				if (n) {
					k.value = n.item, K.value = n.item, M.value = !1, O.hydrate(n.item), n.item.type === "series" ? V(new y({ baseUrl: d.value }), n.item) : B(new y({ baseUrl: d.value }), n.item);
					return;
				}
				F.value = re(e, "Couldn’t load title", h?.locale), M.value = !1;
			}
		}
		ee(H), te(I, H), f(() => {
			R = !0, L?.abort(), L = null, Z?.abort(), Z = null;
		});
		function U(e, t) {
			S?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function W(e) {
			if (e.type === "series") {
				let e = en(j.value, C.resumeMap);
				e ? U("player", e.id) : w.info(E("library.nothingToPlay"));
			} else U("player", e.id);
		}
		function er(e) {
			let t = dt(e, C.resumeMap);
			t ? U("player", t.id) : w.info(E("library.nothingToPlay"));
		}
		function tr(e) {
			O.isFavorite(e.id) ? w.success(E("itemActions.addedToList", { name: e.name })) : w.info(E("itemActions.removedFromList", { name: e.name }));
		}
		function nr(e) {
			U("media", e.id);
		}
		function rr() {
			S && (S.options.history.state?.back ? S.back() : S.hasRoute("browse") ? S.replace({ name: "browse" }) : S.replace("/"));
		}
		function G() {
			rr();
		}
		function ir(e) {
			let t = k.value?.library_id;
			t && S?.hasRoute("library") && S.push({
				name: "library",
				params: { id: t },
				query: { actors: e }
			});
		}
		let ar = t(() => k.value?.library_id != null && S?.hasRoute("library") === !0);
		function or(e) {
			let t = k.value?.library_id;
			t && S?.hasRoute("library") && S.push({
				name: "library",
				params: { id: t },
				query: { genres: e }
			});
		}
		function sr(e) {
			let t = k.value?.library_id;
			t && S?.hasRoute("library") && S.push({
				name: "library",
				params: { id: t },
				query: { companies: e }
			});
		}
		let K = m(null), q = m(!1), J = m(!1), { inspectorItem: cr, inspectorOpen: Y, openInspector: lr } = ct();
		function X(e) {
			let t = e ?? k.value;
			t && (K.value = t, q.value = !0);
		}
		function ur(e) {
			k.value = e, K.value = e, b(e.id, e), w.success(E("library.metadataUpdated", { name: e.name })), e.type === "series" && V(new y({ baseUrl: d.value }), e);
		}
		function dr(e) {
			O.isWatched(e.id) ? w.success(E("library.markedWatched", { name: e.name })) : w.info(E("library.markedUnwatched", { name: e.name }));
		}
		function ei(e) {
			K.value = e, J.value = !0;
		}
		function ti(e) {
			k.value = e, K.value = e, b(e.id, e), w.success(E("library.posterUpdated", { name: e.name }));
		}
		let Z = null, Q = m(null);
		function $(e) {
			Q.value = e;
		}
		async function ni() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			Z?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Z = t;
			let n = () => R || t !== Z;
			try {
				if (await new y({ baseUrl: d.value }).deleteMediaItem(e.id), n()) return;
				k.value = null, w.success(E("library.itemRemoved", { name: e.name })), rr();
			} catch (t) {
				if (n() || z(t)) return;
				w.error(E("library.itemRemoveFailed", { name: e.name }), { message: re(t, "Unknown error", h?.locale) });
			}
		}
		return (t, c) => (p(), i("div", on, [
			M.value ? (p(), i("div", sn, [a("div", cn, [s(T, {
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
			])])])) : F.value ? (p(), n(tn, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load this title",
				description: F.value,
				role: "alert"
			}, {
				actions: v(() => [ne((p(), n(nn, {
					variant: "solid",
					onClick: H
				}, {
					default: v(() => [...c[4] ||= [o("Retry", -1)]]),
					_: 1
				})), [[_(lt), {
					group: "actions",
					order: 0
				}]]), ne((p(), n(nn, {
					variant: "ghost",
					onClick: G
				}, {
					default: v(() => [...c[5] ||= [o("Back", -1)]]),
					_: 1
				})), [[_(lt), {
					group: "actions",
					order: 1
				}]])]),
				_: 1
			}, 8, ["description"])) : k.value ? (p(), i(e, { key: 2 }, [dn.value ? (p(), n(an, {
				key: 0,
				item: k.value,
				seasons: j.value,
				loading: P.value,
				"resume-seconds": un.value,
				"router-base": g.value,
				"can-match": _(D).isAdmin,
				onPlay: W,
				onResume: W,
				onPlaySeason: er,
				onWatchlist: tr,
				onInfo: nr,
				onMatch: X,
				onMarkWatched: dr,
				onRefresh: X,
				onEditMetadata: X,
				onExploreData: _(lr),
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
			])) : (p(), n(x, {
				key: 1,
				item: k.value,
				"chips-clickable": ar.value,
				"resume-seconds": un.value,
				similar: A.value,
				"similar-loading": N.value,
				"can-match": _(D).isAdmin,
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
				onExploreData: _(lr),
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
			_(D).isAdmin ? (p(), n(it, {
				key: 3,
				modelValue: q.value,
				"onUpdate:modelValue": c[0] ||= (e) => q.value = e,
				item: K.value,
				onApplied: ur
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			_(D).isAdmin ? (p(), n(at, {
				key: 4,
				modelValue: J.value,
				"onUpdate:modelValue": c[1] ||= (e) => J.value = e,
				item: K.value,
				onApplied: ti
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(ot, {
				open: Q.value !== null,
				message: Q.value ? `Remove “${Q.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": c[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: ni
			}, null, 8, ["open", "message"]),
			_(D).isAdmin ? (p(), n(st, {
				key: 5,
				modelValue: _(Y),
				"onUpdate:modelValue": c[3] ||= (e) => u(Y) ? Y.value = e : null,
				item: _(cr)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-db535e72"]]);
export { j as default };

//# sourceMappingURL=MediaDetailPage-1eAVcTcj.js.map