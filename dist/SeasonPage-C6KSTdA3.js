import { r as e } from "./wireErrors-D3U4fL0a.js";
import { t } from "./client-CeOWigCl.js";
import { n } from "./useApiBase-DXTBY90j.js";
import { t as r } from "./useImageSrc-CSM61b-l.js";
import { i, n as a } from "./useResolvePlayable-C1Fgbq2a.js";
import { i as o } from "./episode-order-DBEVgrOE.js";
import { n as s } from "./useMessages-BB_tWzWy.js";
import { d as c, f as l, l as ee } from "./messages-DJWXoUr6.js";
import { n as u, t as d } from "./ThumbRating-CGZIzwo6.js";
import { t as f } from "./EmptyState-Bb6NljWZ.js";
import { t as p } from "./Button-BL2R8l_1.js";
import { t as m } from "./Skeleton-DZ88oZf2.js";
import { i as te } from "./usePageTitle-j6j9gAmo.js";
import { a as h } from "./usePlayerStore-D92xJDuV.js";
import { t as g } from "./useToastStore-C4gUSEOn.js";
import { Fragment as _, computed as v, createBlock as y, createCommentVNode as b, createElementBlock as x, createElementVNode as S, createTextVNode as C, createVNode as w, defineComponent as T, inject as ne, normalizeClass as E, onBeforeUnmount as re, onMounted as D, openBlock as O, ref as k, renderList as A, toDisplayString as j, unref as M, watch as ie, withCtx as N, withModifiers as ae } from "vue";
import { useRoute as oe, useRouter as se } from "vue-router";
// src/components/SeriesSeasons.vue?vue&type=script&setup=true&lang.ts
var P = ["aria-label"], F = ["open"], I = { class: "series-seasons__summary" }, ce = { class: "series-seasons__season-label" }, le = { class: "series-seasons__season-count numeric" }, L = { class: "series-seasons__episodes" }, R = ["aria-label", "onClick"], z = ["aria-label", "onClick"], B = { class: "series-seasons__episode-title" }, V = {
	key: 0,
	class: "series-seasons__episode-meta numeric"
}, H = {
	key: 1,
	class: "series-seasons__episode-description"
}, U = [
	"aria-label",
	"title",
	"onClick"
], W = {
	key: 1,
	class: "series-seasons__files-detail"
}, G = {
	key: 0,
	class: "series-seasons__files-loading"
}, K = { class: "series-seasons__file-path" }, q = { class: "series-seasons__file-meta numeric" }, J = {
	key: 2,
	class: "series-seasons__files-empty"
}, ue = /*#__PURE__*/ l(/* @__PURE__ */ T({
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
	setup(e, { emit: r }) {
		let { t: i } = s(), a = e, o = r, l = ne("auth", { isAdmin: !1 }), ee = n(), u = k({}), d = k(/* @__PURE__ */ new Set());
		function f(e) {
			let t = u.value[e];
			if (t !== void 0) return t ?? [];
		}
		function p(e) {
			return d.value.has(e);
		}
		async function m(e) {
			if (u.value[e] == null) try {
				let n = await new t({ baseUrl: a.apiBase || ee.value }).get(`/api/v1/media/${encodeURIComponent(e)}`);
				u.value[e] = n.files ?? [];
			} catch {
				u.value[e] = null;
			}
		}
		function te(e) {
			p(e) ? d.value.delete(e) : (d.value.add(e), m(e));
		}
		function h(e) {
			let t = e.episode_title || e.name;
			return typeof e.episode_number == "number" ? `${e.episode_number}. ${t}` : t;
		}
		function g(e) {
			return e.runtime ? i("media.runtimeMinutes", { minutes: e.runtime }) : null;
		}
		function y(e) {
			let t = e.air_date;
			if (!t) return null;
			let n = Date.parse(t);
			return Number.isNaN(n) ? t : new Date(n).toLocaleDateString(void 0, {
				year: "numeric",
				month: "short",
				day: "numeric"
			});
		}
		function T(e) {
			let t = e.overview?.trim();
			return t ? t.split(/\n\s*\n/)[0]?.trim() || t : null;
		}
		function E(e) {
			return !a.openFirstOnly || e === 0;
		}
		function re(e) {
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
		let D = v(() => l.isAdmin && !!a.apiBase);
		return (t, n) => (O(), x("section", {
			class: "series-seasons",
			"aria-label": M(i)("series.treeAria")
		}, [(O(!0), x(_, null, A(e.seasons, (e, t) => (O(), x("details", {
			key: e.key,
			class: "series-seasons__season",
			open: E(t)
		}, [S("summary", I, [
			w(c, {
				name: "chevron-right",
				class: "series-seasons__chevron",
				"aria-hidden": "true"
			}),
			S("span", ce, j(e.label), 1),
			S("span", le, j(M(i)("series.episodeCount", { count: e.episodes.length })), 1)
		]), S("ul", L, [(O(!0), x(_, null, A(e.episodes, (e) => (O(), x("li", {
			key: e.id,
			class: "series-seasons__episode"
		}, [
			S("button", {
				type: "button",
				class: "series-seasons__play",
				"aria-label": M(i)("series.playEpisode", { title: h(e) }),
				onClick: (t) => o("play", e)
			}, [w(c, { name: "play" })], 8, R),
			S("button", {
				type: "button",
				class: "series-seasons__episode-main",
				"aria-label": M(i)("series.viewEpisode", { title: h(e) }),
				onClick: (t) => o("open", e)
			}, [
				S("span", B, j(h(e)), 1),
				y(e) || g(e) ? (O(), x("span", V, [
					y(e) ? (O(), x(_, { key: 0 }, [C(j(y(e)), 1)], 64)) : b("", !0),
					y(e) && g(e) ? (O(), x(_, { key: 1 }, [C(" · ")], 64)) : b("", !0),
					g(e) ? (O(), x(_, { key: 2 }, [C(j(g(e)), 1)], 64)) : b("", !0)
				])) : b("", !0),
				T(e) ? (O(), x("span", H, j(T(e)), 1)) : b("", !0)
			], 8, z),
			D.value ? (O(), x("button", {
				key: 0,
				type: "button",
				class: "series-seasons__files-btn",
				"aria-label": p(e.id) ? M(i)("series.filesInfoExpanded", { title: h(e) }) : M(i)("series.filesInfo", { title: h(e) }),
				title: p(e.id) ? M(i)("series.collapseFiles") : M(i)("series.expandFiles"),
				onClick: ae((t) => te(e.id), ["stop"])
			}, [w(c, {
				name: p(e.id) ? "x" : "info",
				"aria-hidden": "true"
			}, null, 8, ["name"])], 8, U)) : b("", !0),
			D.value && p(e.id) ? (O(), x("div", W, [f(e.id) === void 0 ? (O(), x("span", G, j(M(i)("series.filesLoading")), 1)) : f(e.id)?.length ? (O(!0), x(_, { key: 1 }, A(f(e.id), (e, t) => (O(), x("span", {
				key: t,
				class: "series-seasons__file-row"
			}, [S("span", K, j(e.path), 1), S("span", q, [
				C(j(re(e.size_bytes)) + " ", 1),
				e.container ? (O(), x(_, { key: 0 }, [C(" · " + j(e.container), 1)], 64)) : b("", !0),
				e.resolution ? (O(), x(_, { key: 1 }, [C(" · " + j(e.resolution), 1)], 64)) : b("", !0)
			])]))), 128)) : (O(), x("span", J, j(M(i)("series.noFiles")), 1))])) : b("", !0)
		]))), 128))])], 8, F))), 128))], 8, P));
	}
}), [["__scopeId", "data-v-03178d37"]]), de = { class: "season-page" }, fe = ["aria-label"], pe = { class: "season-page__header" }, me = { class: "season-page__hero" }, he = { class: "season-page__poster" }, ge = ["src", "alt"], _e = {
	key: 1,
	class: "season-page__fallback",
	"aria-hidden": "true"
}, ve = { class: "season-page__info" }, ye = { class: "season-page__series-name" }, be = { class: "season-page__title" }, xe = { class: "season-page__count numeric" }, Se = { class: "season-page__actions" }, Ce = {
	key: 0,
	class: "season-page__overview"
}, we = ["aria-label"], Y = /*#__PURE__*/ l(/* @__PURE__ */ T({
	__name: "SeasonPage",
	setup(l) {
		let T = ne("phlixConfig", null), A = n(), { imgSrc: ae } = r(), P = oe(), F = se(), { t: I } = s(), ce = h(), le = g(), L = u(), R = k(null), z = k(null), B = k(!0), V = k(null), H = v(() => String(P.params.id ?? "")), U = v(() => String(P.params.season ?? ""));
		te(() => {
			if (R.value) return z.value ? `${R.value.name} · ${z.value.label}` : R.value.name;
		});
		let W = v(() => z.value ? [z.value] : []), G = null, K = !1;
		function q(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function J() {
			let n = H.value;
			G?.abort(), G = typeof AbortController < "u" ? new AbortController() : null;
			let r = G, a = () => K || r !== G;
			if (B.value = !0, V.value = null, R.value = null, z.value = null, !n) V.value = I("common.missingSeasonId"), B.value = !1;
			else try {
				let e = new t({ baseUrl: A.value }), s = await e.get(`/api/v1/media/${encodeURIComponent(n)}`, void 0, r?.signal);
				if (a()) return;
				R.value = s.item;
				let c = await i(e, A.value, n, r?.signal);
				if (a()) return;
				z.value = o(c, U.value), z.value?.seasonItem && L.hydrate(z.value.seasonItem), B.value = !1;
			} catch (t) {
				if (a() || q(t)) return;
				V.value = e(t, "Failed to load season", T?.locale), B.value = !1;
			}
		}
		D(J), ie([H, U], J), re(() => {
			K = !0, G?.abort(), G = null;
		});
		function Y(e, t) {
			F?.push({
				name: e,
				params: t
			}).catch(() => {});
		}
		function Te(e) {
			Y("player", { id: e.id });
		}
		function Ee(e) {
			Y("media", { id: e.id });
		}
		function X() {
			H.value ? Y("media", { id: H.value }) : F?.back();
		}
		let De = v(() => z.value?.seasonPoster ?? R.value?.poster_url ?? null), Oe = v(() => z.value?.seasonItem?.overview ?? null);
		function ke() {
			if (!z.value) return;
			let e = a(z.value, ce.resumeMap);
			e ? Y("player", { id: e.id }) : le.info(I("season.noEpisodes"));
		}
		let Z = v(() => z.value?.seasonItem?.id ?? null), Q = v(() => Z.value ? L.isFavorite(Z.value) : !1), $ = v(() => Z.value ? L.isWatched(Z.value) : !1), Ae = v(() => Z.value ? L.likeLevel(Z.value) : 0);
		function je() {
			Z.value && L.toggleFavorite(Z.value, A.value);
		}
		function Me() {
			Z.value && L.toggleWatched(Z.value, A.value);
		}
		function Ne(e) {
			Z.value && L.setLike(Z.value, e, A.value);
		}
		return (e, t) => (O(), x("div", de, [B.value ? (O(), x("div", {
			key: 0,
			class: "season-page__loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": M(I)("season.loadingAria")
		}, [w(m, {
			variant: "text",
			width: "40%",
			height: "1.6rem"
		}), w(m, {
			variant: "text",
			lines: 3
		})], 8, fe)) : V.value ? (O(), y(f, {
			key: 1,
			icon: "alert",
			title: M(I)("season.loadErrorTitle"),
			description: V.value
		}, {
			actions: N(() => [w(p, {
				variant: "solid",
				onClick: J
			}, {
				default: N(() => [C(j(M(I)("common.retry")), 1)]),
				_: 1
			}), w(p, {
				variant: "ghost",
				onClick: X
			}, {
				default: N(() => [C(j(M(I)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : R.value && z.value ? (O(), x(_, { key: 2 }, [S("header", pe, [S("button", {
			type: "button",
			class: "season-page__back",
			onClick: X
		}, [w(c, { name: "arrow-left" }), S("span", null, j(R.value.name), 1)]), S("div", me, [S("div", he, [De.value ? (O(), x("img", {
			key: 0,
			class: "season-page__img",
			src: M(ae)(De.value),
			alt: `${R.value.name} ${z.value.label}`,
			decoding: "async"
		}, null, 8, ge)) : (O(), x("div", _e, [w(c, { name: "tv" })]))]), S("div", ve, [
			S("p", ye, j(R.value.name), 1),
			S("h1", be, j(z.value.label), 1),
			S("p", xe, j(z.value.episodes.length) + " " + j(M(ee)(z.value.episodes.length, "episode", "episodes")), 1),
			S("div", Se, [w(p, {
				variant: "solid",
				"left-icon": "play",
				onClick: ke
			}, {
				default: N(() => [C(j(M(I)("season.play")), 1)]),
				_: 1
			}), Z.value ? (O(), x(_, { key: 0 }, [
				w(p, {
					variant: "ghost",
					class: E(["season-page__favorite", { "is-active": Q.value }]),
					"left-icon": Q.value ? "bookmark" : "bookmark-plus",
					"aria-label": Q.value ? M(I)("season.removeFavorite") : M(I)("season.addFavorite"),
					"aria-pressed": Q.value ? "true" : "false",
					onClick: je
				}, {
					default: N(() => [C(j(Q.value ? M(I)("season.inFavorites") : M(I)("season.watchlist")), 1)]),
					_: 1
				}, 8, [
					"class",
					"left-icon",
					"aria-label",
					"aria-pressed"
				]),
				w(p, {
					variant: "ghost",
					class: E(["season-page__watched", { "is-active": $.value }]),
					"left-icon": $.value ? "eye" : "eye-off",
					"aria-label": $.value ? M(I)("season.markUnwatchedAria") : M(I)("season.markWatchedAria"),
					"aria-pressed": $.value ? "true" : "false",
					onClick: Me
				}, {
					default: N(() => [C(j($.value ? M(I)("season.watched") : M(I)("season.markWatched")), 1)]),
					_: 1
				}, 8, [
					"class",
					"left-icon",
					"aria-label",
					"aria-pressed"
				]),
				w(d, {
					level: Ae.value,
					onCycle: Ne
				}, null, 8, ["level"])
			], 64)) : b("", !0)]),
			Oe.value ? (O(), x("p", Ce, j(Oe.value), 1)) : b("", !0)
		])])]), S("section", {
			class: "season-page__episodes",
			"aria-label": M(I)("season.episodes")
		}, [z.value.episodes.length ? (O(), y(ue, {
			key: 0,
			seasons: W.value,
			"open-first-only": !1,
			"api-base": M(A),
			onPlay: Te,
			onOpen: Ee
		}, null, 8, ["seasons", "api-base"])) : (O(), y(f, {
			key: 1,
			icon: "tv",
			title: "No episodes yet",
			description: "This season has no episodes available to watch."
		}))], 8, we)], 64)) : R.value ? (O(), y(f, {
			key: 3,
			icon: "tv",
			title: M(I)("season.notFound"),
			description: M(I)("season.notFoundDescription", { series: R.value.name })
		}, {
			actions: N(() => [w(p, {
				variant: "solid",
				onClick: X
			}, {
				default: N(() => [C(j(M(I)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : b("", !0)]));
	}
}), [["__scopeId", "data-v-e05de535"]]);
export { Y as default };

//# sourceMappingURL=SeasonPage-C6KSTdA3.js.map