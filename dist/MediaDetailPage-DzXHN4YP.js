import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineAsyncComponent as c, defineComponent as l, inject as u, isRef as ee, normalizeStyle as te, onBeforeUnmount as ne, onMounted as re, openBlock as d, ref as f, renderList as ie, toDisplayString as p, unref as m, watch as ae, withCtx as h, withDirectives as oe } from "vue";
import { r as se } from "./wireErrors-DwE17KLg.js";
import { useRoute as ce, useRouter as le } from "vue-router";
import { t as g } from "./client-BX-_lJa2.js";
import { n as ue } from "./useApiBase-BXD5Hbq6.js";
import { n as de } from "./useMessages-jvpG1uPT.js";
import { n as et } from "./media-query-BSZV7EI8.js";
import { o as tt } from "./usePlayerStore-D5U_JYqE.js";
import { t as nt } from "./useToastStore-C-q9iRWV.js";
import { r as rt } from "./useAuthStore-Bu-ZXDK2.js";
import { a as it, o as at, r as _, t as ot } from "./useUserItemDataStore-PDZe38Bx.js";
import { t as st } from "./MediaDetail-TviZ2D8O.js";
import { s as v } from "./episode-order-DnHnQpR4.js";
import { t as y } from "./MediaCard-RQRvL1Tt.js";
import { a as ct } from "./usePreferencesStore-C7JiIWty.js";
import { t as b } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as lt } from "./ConfirmDialog-CdysGDPO.js";
import { t as ut } from "./useItemInspector-Ve0zNJHf.js";
import { t as x } from "./focusable-ZipMrs2x.js";
import { i as dt, n as en, t as tn } from "./useResolvePlayable-ICjLcyyf.js";
import { t as nn } from "./EmptyState-C0b6xKuh.js";
import { t as rn } from "./Button-CvISsL1K.js";
import { t as S } from "./Skeleton-BYvmo4Wh.js";
import { i as an } from "./usePageTitle-B0s_b3Ed.js";
// src/components/SeriesDetail.vue?vue&type=script&setup=true&lang.ts
var C = { class: "series-detail" }, w = ["aria-label"], T = { class: "series-detail__seasons-title" }, E = ["aria-label"], D = {
	key: 2,
	class: "series-detail__empty"
}, on = /*#__PURE__*/ b(/* @__PURE__ */ l({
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
		let { t: o } = de(), c = n, l = r;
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
		let ne = t(() => c.seasons.length > 0), re = ct(), f = t(() => re.cardSize ?? 200);
		return (t, r) => (d(), i("div", C, [s(st, {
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
			"aria-label": m(o)("series.seasons")
		}, [a("h2", T, p(m(o)("series.seasons")), 1), n.loading ? (d(), i("div", {
			key: 0,
			class: "series-detail__seasons-loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": m(o)("series.loadingSeasons")
		}, null, 8, E)) : ne.value ? (d(), i("ul", {
			key: 1,
			class: "series-detail__grid",
			style: te({ gridTemplateColumns: `repeat(auto-fill, minmax(${f.value}px, 1fr))` })
		}, [(d(!0), i(e, null, ie(n.seasons, (e) => (d(), i("li", {
			key: e.key,
			class: "series-detail__cell"
		}, [s(y, {
			item: ee(e),
			to: function(e) {
				return `${c.routerBase}/media/${c.item.id}/season/${v(e)}`;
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
		])]))), 128))], 4)) : (d(), i("p", D, p(m(o)("series.noSeasons")), 1))], 8, w)]));
	}
}), [["__scopeId", "data-v-03b41ff3"]]), sn = { class: "media-detail-page" }, cn = {
	key: 0,
	class: "media-detail-page__loading",
	role: "status",
	"aria-busy": "true",
	"aria-label": "Loading title"
}, ln = { class: "media-detail-page__loading-hero" }, un = { class: "media-detail-page__loading-info" }, O = /*#__PURE__*/ b(/* @__PURE__ */ l({
	__name: "MediaDetailPage",
	setup(l) {
		let te = c(() => import("./MetadataMatchModal-uVn2tmvA.js")), ie = c(() => import("./PosterPicker-CK6JA_dX.js")), p = c(() => import("./ItemDataInspector-CLiRWFWA.js")), v = ue(), y = u("phlixConfig", void 0), ct = t(() => y?.routerBase || "/app"), b = ce(), C = le(), w = tt(), T = nt(), { t: E } = de(), D = rt(), O = ot(), k = f(null), A = f([]), j = f([]), M = f(!0), N = f(!1), P = f(!1), F = f(null), I = t(() => String(b.params.id ?? "")), dn = t(() => w.resumePositionFor(I.value)), er = t(() => k.value?.type === "series");
		an(() => k.value?.name);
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
				let a = et(v.value, {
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
				let i = await dt(e, v.value, t.id, n?.signal);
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
			let n = it(e), r = Date.now(), i = at(n, r);
			if (n && i) {
				if (R || t !== L) return;
				k.value = n.item, K.value = n.item, M.value = !1, O.hydrate(n.item), n.item.type === "series" ? V(new g({ baseUrl: v.value }), n.item) : B(new g({ baseUrl: v.value }), n.item);
			} else try {
				let t = new g({ baseUrl: v.value }), n = await t.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, L?.signal);
				if (R) return;
				let i = n.item;
				k.value = i, K.value = i, _(e, i, r), M.value = !1, O.hydrate(i), i.type === "series" ? V(t, i) : B(t, i);
			} catch (e) {
				if (R || z(e)) return;
				if (n) {
					k.value = n.item, K.value = n.item, M.value = !1, O.hydrate(n.item), n.item.type === "series" ? V(new g({ baseUrl: v.value }), n.item) : B(new g({ baseUrl: v.value }), n.item);
					return;
				}
				F.value = se(e, "Couldn’t load title", y?.locale), M.value = !1;
			}
		}
		re(H), ae(I, H), ne(() => {
			R = !0, L?.abort(), L = null, Z?.abort(), Z = null;
		});
		function U(e, t) {
			C?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function W(e) {
			if (e.type === "series") {
				let e = tn(j.value, w.resumeMap);
				e ? U("player", e.id) : T.info(E("library.nothingToPlay"));
			} else U("player", e.id);
		}
		function tr(e) {
			let t = en(e, w.resumeMap);
			t ? U("player", t.id) : T.info(E("library.nothingToPlay"));
		}
		function nr(e) {
			O.isFavorite(e.id) ? T.success(E("itemActions.addedToList", { name: e.name })) : T.info(E("itemActions.removedFromList", { name: e.name }));
		}
		function rr(e) {
			U("media", e.id);
		}
		function ir() {
			C && (C.options.history.state?.back ? C.back() : C.hasRoute("browse") ? C.replace({ name: "browse" }) : C.replace("/"));
		}
		function G() {
			ir();
		}
		function ar(e) {
			let t = k.value?.library_id;
			t && C?.hasRoute("library") && C.push({
				name: "library",
				params: { id: t },
				query: { actors: e }
			});
		}
		let or = t(() => k.value?.library_id != null && C?.hasRoute("library") === !0);
		function sr(e) {
			let t = k.value?.library_id;
			t && C?.hasRoute("library") && C.push({
				name: "library",
				params: { id: t },
				query: { genres: e }
			});
		}
		function cr(e) {
			let t = k.value?.library_id;
			t && C?.hasRoute("library") && C.push({
				name: "library",
				params: { id: t },
				query: { companies: e }
			});
		}
		let K = f(null), q = f(!1), J = f(!1), { inspectorItem: lr, inspectorOpen: Y, openInspector: ur } = ut();
		function X(e) {
			let t = e ?? k.value;
			t && (K.value = t, q.value = !0);
		}
		function dr(e) {
			k.value = e, K.value = e, _(e.id, e), T.success(E("library.metadataUpdated", { name: e.name })), e.type === "series" && V(new g({ baseUrl: v.value }), e);
		}
		function ei(e) {
			O.isWatched(e.id) ? T.success(E("library.markedWatched", { name: e.name })) : T.info(E("library.markedUnwatched", { name: e.name }));
		}
		function ti(e) {
			K.value = e, J.value = !0;
		}
		function ni(e) {
			k.value = e, K.value = e, _(e.id, e), T.success(E("library.posterUpdated", { name: e.name }));
		}
		let Z = null, Q = f(null);
		function $(e) {
			Q.value = e;
		}
		async function ri() {
			let e = Q.value;
			if (Q.value = null, !e) return;
			Z?.abort();
			let t = typeof AbortController < "u" ? new AbortController() : null;
			Z = t;
			let n = () => R || t !== Z;
			try {
				if (await new g({ baseUrl: v.value }).deleteMediaItem(e.id), n()) return;
				k.value = null, T.success(E("library.itemRemoved", { name: e.name })), ir();
			} catch (t) {
				if (n() || z(t)) return;
				T.error(E("library.itemRemoveFailed", { name: e.name }), { message: se(t, "Unknown error", y?.locale) });
			}
		}
		return (t, c) => (d(), i("div", sn, [
			M.value ? (d(), i("div", cn, [a("div", ln, [s(S, {
				variant: "rect",
				radius: "var(--radius-lg)",
				height: "420px"
			}), a("div", un, [
				s(S, {
					variant: "text",
					width: "60%",
					height: "2rem"
				}),
				s(S, {
					variant: "text",
					lines: 4
				}),
				s(S, {
					variant: "rect",
					width: "9rem",
					height: "2.5rem",
					radius: "var(--radius-md)"
				})
			])])])) : F.value ? (d(), n(nn, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load this title",
				description: F.value,
				role: "alert"
			}, {
				actions: h(() => [oe((d(), n(rn, {
					variant: "solid",
					onClick: H
				}, {
					default: h(() => [...c[4] ||= [o("Retry", -1)]]),
					_: 1
				})), [[m(x), {
					group: "actions",
					order: 0
				}]]), oe((d(), n(rn, {
					variant: "ghost",
					onClick: G
				}, {
					default: h(() => [...c[5] ||= [o("Back", -1)]]),
					_: 1
				})), [[m(x), {
					group: "actions",
					order: 1
				}]])]),
				_: 1
			}, 8, ["description"])) : k.value ? (d(), i(e, { key: 2 }, [er.value ? (d(), n(on, {
				key: 0,
				item: k.value,
				seasons: j.value,
				loading: P.value,
				"resume-seconds": dn.value,
				"router-base": ct.value,
				"can-match": m(D).isAdmin,
				onPlay: W,
				onResume: W,
				onPlaySeason: tr,
				onWatchlist: nr,
				onInfo: rr,
				onMatch: X,
				onMarkWatched: ei,
				onRefresh: X,
				onEditMetadata: X,
				onExploreData: m(ur),
				onChoosePoster: ti,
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
			])) : (d(), n(st, {
				key: 1,
				item: k.value,
				"chips-clickable": or.value,
				"resume-seconds": dn.value,
				similar: A.value,
				"similar-loading": N.value,
				"can-match": m(D).isAdmin,
				onPlay: W,
				onResume: W,
				onWatchlist: nr,
				onInfo: rr,
				onMatch: X,
				onActor: ar,
				onGenre: sr,
				onCompany: cr,
				onMarkWatched: ei,
				onRefresh: X,
				onEditMetadata: X,
				onExploreData: m(ur),
				onChoosePoster: ti,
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
			m(D).isAdmin ? (d(), n(m(te), {
				key: 3,
				modelValue: q.value,
				"onUpdate:modelValue": c[0] ||= (e) => q.value = e,
				item: K.value,
				onApplied: dr
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			m(D).isAdmin ? (d(), n(m(ie), {
				key: 4,
				modelValue: J.value,
				"onUpdate:modelValue": c[1] ||= (e) => J.value = e,
				item: K.value,
				onApplied: ni
			}, null, 8, ["modelValue", "item"])) : r("", !0),
			s(lt, {
				open: Q.value !== null,
				message: Q.value ? `Remove “${Q.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": c[2] ||= (e) => {
					e || (Q.value = null);
				},
				onConfirm: ri
			}, null, 8, ["open", "message"]),
			m(D).isAdmin ? (d(), n(m(p), {
				key: 5,
				modelValue: m(Y),
				"onUpdate:modelValue": c[3] ||= (e) => ee(Y) ? Y.value = e : null,
				item: m(lr)
			}, null, 8, ["modelValue", "item"])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-fea4f91c"]]);
export { O as default };

//# sourceMappingURL=MediaDetailPage-DzXHN4YP.js.map