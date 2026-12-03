import { r as e } from "./wireErrors-D3U4fL0a.js";
import { t } from "./client-CeOWigCl.js";
import { n } from "./useApiBase-DXTBY90j.js";
import { n as r } from "./useMessages-BB_tWzWy.js";
import { n as i } from "./media-query-D7hrCu8r.js";
import { a } from "./usePlayerStore-D92xJDuV.js";
import { t as o } from "./useToastStore-C4gUSEOn.js";
import { t as s } from "./useAuthStore-B6Orh9D_.js";
import { i as c, n as ee, o as te, s as ne } from "./ThumbRating-CGZIzwo6.js";
import { t as re } from "./MediaDetail-DVDJxSK0.js";
import { s as ie } from "./episode-order-DBEVgrOE.js";
import { t as l } from "./MediaCard-CeIpMlvw.js";
import { a as u } from "./usePreferencesStore-DsvUnnJJ.js";
import { f as d } from "./messages-DJWXoUr6.js";
import { t as ae } from "./MetadataMatchModal-BuFmFz-u.js";
import { t as oe } from "./PosterPicker-XpV4bfkS.js";
import { t as se } from "./ConfirmDialog-iuaHVvi_.js";
import { n as ce, t as le } from "./useItemInspector-BENISMEc.js";
import { i as ue, n as de, t as fe } from "./useResolvePlayable-C1Fgbq2a.js";
import { t as pe } from "./EmptyState-Bb6NljWZ.js";
import { t as me } from "./Button-BL2R8l_1.js";
import { t as f } from "./Skeleton-DZ88oZf2.js";
import { i as he } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as ge, computed as p, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as _e, createVNode as v, defineComponent as y, inject as ve, isRef as ye, normalizeStyle as b, onBeforeUnmount as be, onMounted as xe, openBlock as x, ref as S, renderList as C, toDisplayString as w, unref as T, watch as Se, withCtx as E } from "vue";
import { useRoute as Ce, useRouter as we } from "vue-router";
// src/components/SeriesDetail.vue?vue&type=script&setup=true&lang.ts
var D = { class: "series-detail" }, O = ["aria-label"], k = { class: "series-detail__seasons-title" }, A = ["aria-label"], j = {
	key: 2,
	class: "series-detail__empty"
}, Te = /*#__PURE__*/ d(/* @__PURE__ */ y({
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
	setup(e, { emit: t }) {
		let { t: n } = r(), i = e, a = t;
		function o(e) {
			return `${i.routerBase}/media/${i.item.id}/season/${ie(e)}`;
		}
		function s(e) {
			return e.seasonPoster ?? i.item.poster_url ?? null;
		}
		function c(e) {
			return n("series.episodeCount", { count: e.episodes.length });
		}
		function ee(e) {
			return e.seasonItem ? {
				...e.seasonItem,
				name: e.label,
				poster_url: s(e)
			} : {
				id: `${i.item.id}:${e.key}`,
				name: e.label,
				type: "season",
				poster_url: s(e),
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
		let te = p(() => i.seasons.length > 0), ne = u(), d = p(() => ne.cardSize ?? 200);
		return (t, r) => (x(), g("div", D, [v(re, {
			item: e.item,
			"resume-seconds": e.resumeSeconds,
			similar: [],
			"similar-loading": !1,
			"can-match": e.canMatch,
			onPlay: r[0] ||= (e) => a("play", e),
			onResume: r[1] ||= (e) => a("resume", e),
			onWatchlist: r[2] ||= (e) => a("watchlist", e),
			onInfo: r[3] ||= (e) => a("info", e),
			onMatch: r[4] ||= (e) => a("match", e),
			onBack: r[5] ||= (e) => a("back"),
			onMarkWatched: r[6] ||= (e) => a("mark-watched", e),
			onRefresh: r[7] ||= (e) => a("refresh", e),
			onChoosePoster: r[8] ||= (e) => a("choose-poster", e),
			onRemove: r[9] ||= (e) => a("remove", e),
			onEditMetadata: r[10] ||= (e) => a("edit-metadata", e),
			onExploreData: r[11] ||= (e) => a("explore-data", e)
		}, null, 8, [
			"item",
			"resume-seconds",
			"can-match"
		]), _("section", {
			class: "series-detail__seasons",
			"aria-label": T(n)("series.seasons")
		}, [_("h2", k, w(T(n)("series.seasons")), 1), e.loading ? (x(), g("div", {
			key: 0,
			class: "series-detail__seasons-loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": T(n)("series.loadingSeasons")
		}, null, 8, A)) : te.value ? (x(), g("ul", {
			key: 1,
			class: "series-detail__grid",
			style: b({ gridTemplateColumns: `repeat(auto-fill, minmax(${d.value}px, 1fr))` })
		}, [(x(!0), g(ge, null, C(e.seasons, (e) => (x(), g("li", {
			key: e.key,
			class: "series-detail__cell"
		}, [v(l, {
			item: ee(e),
			to: o(e),
			subtitle: c(e),
			"play-only": "",
			onPlay: (t) => a("play-season", e)
		}, null, 8, [
			"item",
			"to",
			"subtitle",
			"onPlay"
		])]))), 128))], 4)) : (x(), g("p", j, w(T(n)("series.noSeasons")), 1))], 8, O)]));
	}
}), [["__scopeId", "data-v-03b41ff3"]]), Ee = { class: "media-detail-page" }, De = {
	key: 0,
	class: "media-detail-page__loading",
	role: "status",
	"aria-busy": "true",
	"aria-label": "Loading title"
}, Oe = { class: "media-detail-page__loading-hero" }, ke = { class: "media-detail-page__loading-info" }, M = /*#__PURE__*/ d(/* @__PURE__ */ y({
	__name: "MediaDetailPage",
	setup(ie) {
		let l = n(), u = ve("phlixConfig", void 0), d = p(() => u?.routerBase || "/app"), y = Ce(), b = we(), C = a(), w = o(), { t: D } = r(), O = s(), k = ee(), A = S(null), j = S([]), M = S([]), N = S(!0), P = S(!1), F = S(!1), I = S(null), L = p(() => String(y.params.id ?? "")), Ae = p(() => C.resumePositionFor(L.value)), je = p(() => A.value?.type === "series");
		he(() => A.value?.name);
		let R = null, z = !1;
		function B(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function V(e, t) {
			let n = t.genres?.[0];
			if (!n) {
				j.value = [];
				return;
			}
			let r = R, a = () => z || r !== R;
			P.value = !0;
			try {
				let o = i(l.value, {
					genres: [n],
					limit: 13,
					sort: "rating",
					order: "desc"
				}), s = await e.get(o, void 0, r?.signal);
				if (a()) return;
				j.value = (s.items ?? []).filter((e) => e.id !== t.id).slice(0, 12);
			} catch (e) {
				if (a() || B(e)) return;
				j.value = [];
			} finally {
				a() || (P.value = !1);
			}
		}
		async function H(e, t) {
			let n = R, r = () => z || n !== R;
			F.value = !0, M.value = [];
			try {
				let i = await ue(e, l.value, t.id, n?.signal);
				if (r()) return;
				M.value = i;
			} catch (e) {
				if (r() || B(e)) return;
				M.value = [];
			} finally {
				r() || (F.value = !1);
			}
		}
		async function U() {
			let n = L.value;
			R?.abort(), R = typeof AbortController < "u" ? new AbortController() : null;
			let r = R;
			if (N.value = !0, I.value = null, j.value = [], M.value = [], !n) {
				I.value = D("common.missingMediaId"), N.value = !1;
				return;
			}
			let i = te(n), a = Date.now(), o = ne(i, a);
			if (i && o) {
				if (z || r !== R) return;
				A.value = i.item, q.value = i.item, N.value = !1, k.hydrate(i.item), i.item.type === "series" ? H(new t({ baseUrl: l.value }), i.item) : V(new t({ baseUrl: l.value }), i.item);
			} else try {
				let e = new t({ baseUrl: l.value }), r = await e.get(`/api/v1/media/${encodeURIComponent(n)}`, void 0, R?.signal);
				if (z) return;
				let i = r.item;
				A.value = i, q.value = i, c(n, i, a), N.value = !1, k.hydrate(i), i.type === "series" ? H(e, i) : V(e, i);
			} catch (n) {
				if (z || B(n)) return;
				if (i) {
					A.value = i.item, q.value = i.item, N.value = !1, k.hydrate(i.item), i.item.type === "series" ? H(new t({ baseUrl: l.value }), i.item) : V(new t({ baseUrl: l.value }), i.item);
					return;
				}
				I.value = e(n, "Failed to load title", u?.locale), N.value = !1;
			}
		}
		xe(U), Se(L, U), be(() => {
			z = !0, R?.abort(), R = null;
		});
		function W(e, t) {
			b?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function G(e) {
			if (e.type === "series") {
				let e = fe(M.value, C.resumeMap);
				e ? W("player", e.id) : w.info(D("library.nothingToPlay"));
			} else W("player", e.id);
		}
		function Me(e) {
			let t = de(e, C.resumeMap);
			t ? W("player", t.id) : w.info(D("library.nothingToPlay"));
		}
		function Ne(e) {
			k.isFavorite(e.id) ? w.success(D("itemActions.addedToList", { name: e.name })) : w.info(D("itemActions.removedFromList", { name: e.name }));
		}
		function Pe(e) {
			W("media", e.id);
		}
		function Fe() {
			b && (b.options.history.state?.back ? b.back() : b.hasRoute("browse") ? b.replace({ name: "browse" }) : b.replace("/"));
		}
		function K() {
			Fe();
		}
		function Ie(e) {
			let t = A.value?.library_id;
			t && b?.hasRoute("library") && b.push({
				name: "library",
				params: { id: t },
				query: { actors: e }
			});
		}
		let Le = p(() => A.value?.library_id != null && b?.hasRoute("library") === !0);
		function Re(e) {
			let t = A.value?.library_id;
			t && b?.hasRoute("library") && b.push({
				name: "library",
				params: { id: t },
				query: { genres: e }
			});
		}
		function ze(e) {
			let t = A.value?.library_id;
			t && b?.hasRoute("library") && b.push({
				name: "library",
				params: { id: t },
				query: { companies: e }
			});
		}
		let q = S(null), J = S(!1), Y = S(!1), { inspectorItem: Be, inspectorOpen: X, openInspector: Ve } = le();
		function Z(e) {
			let t = e ?? A.value;
			t && (q.value = t, J.value = !0);
		}
		function He(e) {
			A.value = e, q.value = e, c(L.value, e), w.success(D("library.metadataUpdated", { name: e.name })), e.type === "series" && H(new t({ baseUrl: l.value }), e);
		}
		function Ue(e) {
			k.isWatched(e.id) ? w.success(D("library.markedWatched", { name: e.name })) : w.info(D("library.markedUnwatched", { name: e.name }));
		}
		function We(e) {
			q.value = e, Y.value = !0;
		}
		function Ge(e) {
			A.value = e, q.value = e, c(L.value, e), w.success(`Updated poster for “${e.name}”.`);
		}
		let Q = null, $ = S(null);
		function Ke(e) {
			$.value = e;
		}
		async function qe() {
			let n = $.value;
			if ($.value = null, !n) return;
			Q?.abort();
			let r = typeof AbortController < "u" ? new AbortController() : null;
			Q = r;
			let i = () => r !== Q;
			try {
				if (await new t({ baseUrl: l.value }).deleteMediaItem(n.id), i()) return;
				A.value = null, w.success(`Removed “${n.name}”.`), Fe();
			} catch (t) {
				if (i() || B(t)) return;
				w.error(`Failed to remove “${n.name}”.`, { message: e(t, "Unknown error", u?.locale) });
			}
		}
		return (e, t) => (x(), g("div", Ee, [
			N.value ? (x(), g("div", De, [_("div", Oe, [v(f, {
				variant: "rect",
				radius: "var(--radius-lg)",
				height: "420px"
			}), _("div", ke, [
				v(f, {
					variant: "text",
					width: "60%",
					height: "2rem"
				}),
				v(f, {
					variant: "text",
					lines: 4
				}),
				v(f, {
					variant: "rect",
					width: "9rem",
					height: "2.5rem",
					radius: "var(--radius-md)"
				})
			])])])) : I.value ? (x(), m(pe, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load this title",
				description: I.value
			}, {
				actions: E(() => [v(me, {
					variant: "solid",
					onClick: U
				}, {
					default: E(() => [...t[4] ||= [_e("Retry", -1)]]),
					_: 1
				}), v(me, {
					variant: "ghost",
					onClick: K
				}, {
					default: E(() => [...t[5] ||= [_e("Back", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : A.value ? (x(), g(ge, { key: 2 }, [je.value ? (x(), m(Te, {
				key: 0,
				item: A.value,
				seasons: M.value,
				loading: F.value,
				"resume-seconds": Ae.value,
				"router-base": d.value,
				"can-match": T(O).isAdmin,
				onPlay: G,
				onResume: G,
				onPlaySeason: Me,
				onWatchlist: Ne,
				onInfo: Pe,
				onMatch: Z,
				onMarkWatched: Ue,
				onRefresh: Z,
				onEditMetadata: Z,
				onExploreData: T(Ve),
				onChoosePoster: We,
				onRemove: Ke,
				onBack: K
			}, null, 8, [
				"item",
				"seasons",
				"loading",
				"resume-seconds",
				"router-base",
				"can-match",
				"onExploreData"
			])) : (x(), m(re, {
				key: 1,
				item: A.value,
				"chips-clickable": Le.value,
				"resume-seconds": Ae.value,
				similar: j.value,
				"similar-loading": P.value,
				"can-match": T(O).isAdmin,
				onPlay: G,
				onResume: G,
				onWatchlist: Ne,
				onInfo: Pe,
				onMatch: Z,
				onActor: Ie,
				onGenre: Re,
				onCompany: ze,
				onMarkWatched: Ue,
				onRefresh: Z,
				onEditMetadata: Z,
				onExploreData: T(Ve),
				onChoosePoster: We,
				onRemove: Ke,
				onBack: K
			}, null, 8, [
				"item",
				"chips-clickable",
				"resume-seconds",
				"similar",
				"similar-loading",
				"can-match",
				"onExploreData"
			]))], 64)) : h("", !0),
			T(O).isAdmin ? (x(), m(ae, {
				key: 3,
				modelValue: J.value,
				"onUpdate:modelValue": t[0] ||= (e) => J.value = e,
				item: q.value,
				onApplied: He
			}, null, 8, ["modelValue", "item"])) : h("", !0),
			T(O).isAdmin ? (x(), m(oe, {
				key: 4,
				modelValue: Y.value,
				"onUpdate:modelValue": t[1] ||= (e) => Y.value = e,
				item: q.value,
				onApplied: Ge
			}, null, 8, ["modelValue", "item"])) : h("", !0),
			v(se, {
				open: $.value !== null,
				message: $.value ? `Remove “${$.value.name}” from the library? This cannot be undone.` : "",
				"confirm-label": "Remove",
				danger: "",
				"onUpdate:open": t[2] ||= (e) => {
					e || ($.value = null);
				},
				onConfirm: qe
			}, null, 8, ["open", "message"]),
			T(O).isAdmin ? (x(), m(ce, {
				key: 5,
				modelValue: T(X),
				"onUpdate:modelValue": t[3] ||= (e) => ye(X) ? X.value = e : null,
				item: T(Be)
			}, null, 8, ["modelValue", "item"])) : h("", !0)
		]));
	}
}), [["__scopeId", "data-v-7a4ea0d9"]]);
export { M as default };

//# sourceMappingURL=MediaDetailPage-Cus4NzDT.js.map