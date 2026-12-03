import { t as e } from "./client-BnjOmKxh.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { i as r, n as i } from "./useResolvePlayable-C1Fgbq2a.js";
import { i as a } from "./episode-order-DBEVgrOE.js";
import { n as o } from "./useMessages-ToYaSjFX.js";
import { d as s, f as c, l } from "./messages-Ca6dwCDv.js";
import { n as ee, t as u } from "./ThumbRating-D-IBAWD_.js";
import { t as d } from "./EmptyState-Cz57Fqfn.js";
import { t as f } from "./Button-Cw7aBDq5.js";
import { t as p } from "./Skeleton-D_aTkTGr.js";
import { i as te } from "./usePageTitle-j6j9gAmo.js";
import { a as ne } from "./usePlayerStore-CoU7akih.js";
import { t as m } from "./useToastStore-C4gUSEOn.js";
import { Fragment as h, computed as g, createBlock as _, createCommentVNode as v, createElementBlock as y, createElementVNode as b, createTextVNode as x, createVNode as S, defineComponent as C, inject as re, normalizeClass as w, onBeforeUnmount as ie, onMounted as ae, openBlock as T, ref as E, renderList as D, toDisplayString as O, unref as k, watch as A, withCtx as j, withModifiers as M } from "vue";
import { useRoute as oe, useRouter as se } from "vue-router";
// src/components/SeriesSeasons.vue?vue&type=script&setup=true&lang.ts
var N = ["aria-label"], P = ["open"], F = { class: "series-seasons__summary" }, I = { class: "series-seasons__season-label" }, L = { class: "series-seasons__season-count numeric" }, R = { class: "series-seasons__episodes" }, z = ["aria-label", "onClick"], B = ["aria-label", "onClick"], V = { class: "series-seasons__episode-title" }, H = {
	key: 0,
	class: "series-seasons__episode-meta numeric"
}, U = {
	key: 1,
	class: "series-seasons__episode-description"
}, W = [
	"aria-label",
	"title",
	"onClick"
], G = {
	key: 1,
	class: "series-seasons__files-detail"
}, K = {
	key: 0,
	class: "series-seasons__files-loading"
}, q = { class: "series-seasons__file-path" }, J = { class: "series-seasons__file-meta numeric" }, ce = {
	key: 2,
	class: "series-seasons__files-empty"
}, le = /*#__PURE__*/ c(/* @__PURE__ */ C({
	__name: "SeriesSeasons",
	props: {
		seasons: {},
		openFirstOnly: {
			type: Boolean,
			default: !0
		},
		apiBase: { default: "" }
	},
	emits: ["play", "open"],
	setup(n, { emit: r }) {
		let { t: i } = o(), a = n, c = r, l = re("auth", { isAdmin: !1 }), ee = t(), u = E({}), d = E(/* @__PURE__ */ new Set());
		function f(e) {
			let t = u.value[e];
			if (t !== void 0) return t ?? [];
		}
		function p(e) {
			return d.value.has(e);
		}
		async function te(t) {
			if (u.value[t] == null) try {
				let n = await new e({ baseUrl: a.apiBase || ee.value }).get(`/api/v1/media/${encodeURIComponent(t)}`);
				u.value[t] = n.files ?? [];
			} catch {
				u.value[t] = null;
			}
		}
		function ne(e) {
			p(e) ? d.value.delete(e) : (d.value.add(e), te(e));
		}
		function m(e) {
			let t = e.episode_title || e.name;
			return typeof e.episode_number == "number" ? `${e.episode_number}. ${t}` : t;
		}
		function _(e) {
			return e.runtime ? i("media.runtimeMinutes", { minutes: e.runtime }) : null;
		}
		function C(e) {
			let t = e.air_date;
			if (!t) return null;
			let n = Date.parse(t);
			return Number.isNaN(n) ? t : new Date(n).toLocaleDateString(void 0, {
				year: "numeric",
				month: "short",
				day: "numeric"
			});
		}
		function w(e) {
			let t = e.overview?.trim();
			return t ? t.split(/\n\s*\n/)[0]?.trim() || t : null;
		}
		function ie(e) {
			return !a.openFirstOnly || e === 0;
		}
		function ae(e) {
			if (e <= 0) return "0 B";
			let t = [
				"B",
				"KB",
				"MB",
				"GB",
				"TB"
			], n = 0, r = e;
			for (; r >= 1024 && n < t.length - 1;) r /= 1024, n++;
			n === 0 && e >= 960 && (n = 1, r = e / 1024);
			let i = r >= 100 ? 0 : r >= 10 ? 1 : 2;
			return `${r.toFixed(i)} ${t[n]}`;
		}
		let A = g(() => l.isAdmin && !!a.apiBase);
		return (e, t) => (T(), y("section", {
			class: "series-seasons",
			"aria-label": k(i)("series.treeAria")
		}, [(T(!0), y(h, null, D(n.seasons, (e, t) => (T(), y("details", {
			key: e.key,
			class: "series-seasons__season",
			open: ie(t)
		}, [b("summary", F, [
			S(s, {
				name: "chevron-right",
				class: "series-seasons__chevron",
				"aria-hidden": "true"
			}),
			b("span", I, O(e.label), 1),
			b("span", L, O(k(i)("series.episodeCount", { count: e.episodes.length })), 1)
		]), b("ul", R, [(T(!0), y(h, null, D(e.episodes, (e) => (T(), y("li", {
			key: e.id,
			class: "series-seasons__episode"
		}, [
			b("button", {
				type: "button",
				class: "series-seasons__play",
				"aria-label": k(i)("series.playEpisode", { title: m(e) }),
				onClick: (t) => c("play", e)
			}, [S(s, { name: "play" })], 8, z),
			b("button", {
				type: "button",
				class: "series-seasons__episode-main",
				"aria-label": k(i)("series.viewEpisode", { title: m(e) }),
				onClick: (t) => c("open", e)
			}, [
				b("span", V, O(m(e)), 1),
				C(e) || _(e) ? (T(), y("span", H, [
					C(e) ? (T(), y(h, { key: 0 }, [x(O(C(e)), 1)], 64)) : v("", !0),
					C(e) && _(e) ? (T(), y(h, { key: 1 }, [x(" · ")], 64)) : v("", !0),
					_(e) ? (T(), y(h, { key: 2 }, [x(O(_(e)), 1)], 64)) : v("", !0)
				])) : v("", !0),
				w(e) ? (T(), y("span", U, O(w(e)), 1)) : v("", !0)
			], 8, B),
			A.value ? (T(), y("button", {
				key: 0,
				type: "button",
				class: "series-seasons__files-btn",
				"aria-label": p(e.id) ? k(i)("series.filesInfoExpanded", { title: m(e) }) : k(i)("series.filesInfo", { title: m(e) }),
				title: p(e.id) ? k(i)("series.collapseFiles") : k(i)("series.expandFiles"),
				onClick: M((t) => ne(e.id), ["stop"])
			}, [S(s, {
				name: p(e.id) ? "x" : "info",
				"aria-hidden": "true"
			}, null, 8, ["name"])], 8, W)) : v("", !0),
			A.value && p(e.id) ? (T(), y("div", G, [f(e.id) === void 0 ? (T(), y("span", K, O(k(i)("series.filesLoading")), 1)) : f(e.id)?.length ? (T(!0), y(h, { key: 1 }, D(f(e.id), (e, t) => (T(), y("span", {
				key: t,
				class: "series-seasons__file-row"
			}, [b("span", q, O(e.path), 1), b("span", J, [
				x(O(ae(e.size_bytes)) + " ", 1),
				e.container ? (T(), y(h, { key: 0 }, [x(" · " + O(e.container), 1)], 64)) : v("", !0),
				e.resolution ? (T(), y(h, { key: 1 }, [x(" · " + O(e.resolution), 1)], 64)) : v("", !0)
			])]))), 128)) : (T(), y("span", ce, O(k(i)("series.noFiles")), 1))])) : v("", !0)
		]))), 128))])], 8, P))), 128))], 8, N));
	}
}), [["__scopeId", "data-v-03178d37"]]), ue = { class: "season-page" }, de = ["aria-label"], fe = { class: "season-page__header" }, pe = { class: "season-page__hero" }, me = { class: "season-page__poster" }, he = ["src", "alt"], ge = {
	key: 1,
	class: "season-page__fallback",
	"aria-hidden": "true"
}, _e = { class: "season-page__info" }, ve = { class: "season-page__series-name" }, ye = { class: "season-page__title" }, be = { class: "season-page__count numeric" }, xe = { class: "season-page__actions" }, Se = {
	key: 0,
	class: "season-page__overview"
}, Ce = ["aria-label"], we = /*#__PURE__*/ c(/* @__PURE__ */ C({
	__name: "SeasonPage",
	setup(c) {
		let C = t(), { imgSrc: re } = n(), D = oe(), M = se(), { t: N } = o(), P = ne(), F = m(), I = ee(), L = E(null), R = E(null), z = E(!0), B = E(null), V = g(() => String(D.params.id ?? "")), H = g(() => String(D.params.season ?? ""));
		te(() => {
			if (L.value) return R.value ? `${L.value.name} · ${R.value.label}` : L.value.name;
		});
		let U = g(() => R.value ? [R.value] : []), W = null, G = !1;
		function K(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function q() {
			let t = V.value;
			W?.abort(), W = typeof AbortController < "u" ? new AbortController() : null;
			let n = W, i = () => G || n !== W;
			if (z.value = !0, B.value = null, L.value = null, R.value = null, !t) B.value = N("common.missingSeasonId"), z.value = !1;
			else try {
				let o = new e({ baseUrl: C.value }), s = await o.get(`/api/v1/media/${encodeURIComponent(t)}`, void 0, n?.signal);
				if (i()) return;
				L.value = s.item;
				let c = await r(o, C.value, t, n?.signal);
				if (i()) return;
				R.value = a(c, H.value), R.value?.seasonItem && I.hydrate(R.value.seasonItem), z.value = !1;
			} catch (e) {
				if (i() || K(e)) return;
				B.value = e instanceof Error ? e.message : "Failed to load season", z.value = !1;
			}
		}
		ae(q), A([V, H], q), ie(() => {
			G = !0, W?.abort(), W = null;
		});
		function J(e, t) {
			M?.push({
				name: e,
				params: t
			}).catch(() => {});
		}
		function ce(e) {
			J("player", { id: e.id });
		}
		function we(e) {
			J("media", { id: e.id });
		}
		function Y() {
			V.value ? J("media", { id: V.value }) : M?.back();
		}
		let Te = g(() => R.value?.seasonPoster ?? L.value?.poster_url ?? null), X = g(() => R.value?.seasonItem?.overview ?? null);
		function Ee() {
			if (!R.value) return;
			let e = i(R.value, P.resumeMap);
			e ? J("player", { id: e.id }) : F.info(N("season.noEpisodes"));
		}
		let Z = g(() => R.value?.seasonItem?.id ?? null), Q = g(() => Z.value ? I.isFavorite(Z.value) : !1), $ = g(() => Z.value ? I.isWatched(Z.value) : !1), De = g(() => Z.value ? I.likeLevel(Z.value) : 0);
		function Oe() {
			Z.value && I.toggleFavorite(Z.value, C.value);
		}
		function ke() {
			Z.value && I.toggleWatched(Z.value, C.value);
		}
		function Ae(e) {
			Z.value && I.setLike(Z.value, e, C.value);
		}
		return (e, t) => (T(), y("div", ue, [z.value ? (T(), y("div", {
			key: 0,
			class: "season-page__loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": k(N)("season.loadingAria")
		}, [S(p, {
			variant: "text",
			width: "40%",
			height: "1.6rem"
		}), S(p, {
			variant: "text",
			lines: 3
		})], 8, de)) : B.value ? (T(), _(d, {
			key: 1,
			icon: "alert",
			title: k(N)("season.loadErrorTitle"),
			description: B.value
		}, {
			actions: j(() => [S(f, {
				variant: "solid",
				onClick: q
			}, {
				default: j(() => [x(O(k(N)("common.retry")), 1)]),
				_: 1
			}), S(f, {
				variant: "ghost",
				onClick: Y
			}, {
				default: j(() => [x(O(k(N)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : L.value && R.value ? (T(), y(h, { key: 2 }, [b("header", fe, [b("button", {
			type: "button",
			class: "season-page__back",
			onClick: Y
		}, [S(s, { name: "arrow-left" }), b("span", null, O(L.value.name), 1)]), b("div", pe, [b("div", me, [Te.value ? (T(), y("img", {
			key: 0,
			class: "season-page__img",
			src: k(re)(Te.value),
			alt: `${L.value.name} ${R.value.label}`,
			decoding: "async"
		}, null, 8, he)) : (T(), y("div", ge, [S(s, { name: "tv" })]))]), b("div", _e, [
			b("p", ve, O(L.value.name), 1),
			b("h1", ye, O(R.value.label), 1),
			b("p", be, O(R.value.episodes.length) + " " + O(k(l)(R.value.episodes.length, "episode", "episodes")), 1),
			b("div", xe, [S(f, {
				variant: "solid",
				"left-icon": "play",
				onClick: Ee
			}, {
				default: j(() => [x(O(k(N)("season.play")), 1)]),
				_: 1
			}), Z.value ? (T(), y(h, { key: 0 }, [
				S(f, {
					variant: "ghost",
					class: w(["season-page__favorite", { "is-active": Q.value }]),
					"left-icon": Q.value ? "bookmark" : "bookmark-plus",
					"aria-label": Q.value ? k(N)("season.removeFavorite") : k(N)("season.addFavorite"),
					"aria-pressed": Q.value ? "true" : "false",
					onClick: Oe
				}, {
					default: j(() => [x(O(Q.value ? k(N)("season.inFavorites") : k(N)("season.watchlist")), 1)]),
					_: 1
				}, 8, [
					"class",
					"left-icon",
					"aria-label",
					"aria-pressed"
				]),
				S(f, {
					variant: "ghost",
					class: w(["season-page__watched", { "is-active": $.value }]),
					"left-icon": $.value ? "eye" : "eye-off",
					"aria-label": $.value ? k(N)("season.markUnwatchedAria") : k(N)("season.markWatchedAria"),
					"aria-pressed": $.value ? "true" : "false",
					onClick: ke
				}, {
					default: j(() => [x(O($.value ? k(N)("season.watched") : k(N)("season.markWatched")), 1)]),
					_: 1
				}, 8, [
					"class",
					"left-icon",
					"aria-label",
					"aria-pressed"
				]),
				S(u, {
					level: De.value,
					onCycle: Ae
				}, null, 8, ["level"])
			], 64)) : v("", !0)]),
			X.value ? (T(), y("p", Se, O(X.value), 1)) : v("", !0)
		])])]), b("section", {
			class: "season-page__episodes",
			"aria-label": k(N)("season.episodes")
		}, [R.value.episodes.length ? (T(), _(le, {
			key: 0,
			seasons: U.value,
			"open-first-only": !1,
			"api-base": k(C),
			onPlay: ce,
			onOpen: we
		}, null, 8, ["seasons", "api-base"])) : (T(), _(d, {
			key: 1,
			icon: "tv",
			title: "No episodes yet",
			description: "This season has no episodes available to watch."
		}))], 8, Ce)], 64)) : L.value ? (T(), _(d, {
			key: 3,
			icon: "tv",
			title: k(N)("season.notFound"),
			description: k(N)("season.notFoundDescription", { series: L.value.name })
		}, {
			actions: j(() => [S(f, {
				variant: "solid",
				onClick: Y
			}, {
				default: j(() => [x(O(k(N)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : v("", !0)]));
	}
}), [["__scopeId", "data-v-da457776"]]);
export { we as default };

//# sourceMappingURL=SeasonPage-C-J7O_PG.js.map