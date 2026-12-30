import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as l, onBeforeUnmount as u, onMounted as d, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, watch as _, withCtx as v, withModifiers as y } from "vue";
import { r as b } from "./wireErrors-rXOJl_vj.js";
import { useRoute as x, useRouter as S } from "vue-router";
import { t as C } from "./client-FzZfKW8a.js";
import { n as w } from "./useApiBase-BXD5Hbq6.js";
import { t as T } from "./useImageSrc-CaP_4WBe.js";
import { i as te, n as E } from "./useResolvePlayable-ICjLcyyf.js";
import { i as D } from "./episode-order-DnHnQpR4.js";
import { n as O } from "./useMessages-Czz1alkl.js";
import { n as k, t as A } from "./Icon-CkPyiVbe.js";
import { t as j } from "./ThumbRating-D0hUPtFv.js";
import { t as M } from "./EmptyState-CWbF6ybR.js";
import { t as N } from "./Button-CuF_qgrT.js";
import { t as ne } from "./Skeleton-C0xAhLqP.js";
import { i as re } from "./usePageTitle-B0s_b3Ed.js";
import { a as ie } from "./usePlayerStore-86lwh__m.js";
import { t as ae } from "./useToastStore-C-q9iRWV.js";
import { t as oe } from "./useUserItemDataStore-DDkBY0BW.js";
import { l as se } from "./messages-BNyPDcPg.js";
// src/components/SeriesSeasons.vue?vue&type=script&setup=true&lang.ts
var P = ["aria-label"], F = ["open"], I = { class: "series-seasons__summary" }, L = { class: "series-seasons__season-label" }, R = { class: "series-seasons__season-count numeric" }, z = { class: "series-seasons__episodes" }, B = ["aria-label", "onClick"], V = ["aria-label", "onClick"], H = { class: "series-seasons__episode-title" }, U = {
	key: 0,
	class: "series-seasons__episode-meta numeric"
}, W = {
	key: 1,
	class: "series-seasons__episode-description"
}, G = [
	"aria-label",
	"title",
	"onClick"
], ce = {
	key: 1,
	class: "series-seasons__files-detail"
}, K = {
	key: 0,
	class: "series-seasons__files-loading"
}, q = { class: "series-seasons__file-path" }, le = { class: "series-seasons__file-meta numeric" }, J = {
	key: 2,
	class: "series-seasons__files-error"
}, Y = {
	key: 3,
	class: "series-seasons__files-empty"
}, ue = /*#__PURE__*/ k(/* @__PURE__ */ c({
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
	setup(n, { emit: c }) {
		let { t: l } = O(), u = n, d = c, _ = ee("auth", { isAdmin: !1 }), v = w(), b = p({}), x = p(/* @__PURE__ */ new Set());
		function S(e) {
			let t = b.value[e];
			if (t !== void 0) return t ?? [];
		}
		function T(e) {
			return x.value.has(e);
		}
		async function te(e) {
			if (b.value[e] == null) try {
				let t = await new C({ baseUrl: u.apiBase || v.value }).get(`/api/v1/media/${encodeURIComponent(e)}`);
				b.value[e] = t.files ?? [];
			} catch {
				b.value[e] = null;
			}
		}
		function E(e) {
			let t = e.episode_title || e.name;
			return typeof e.episode_number == "number" ? `${e.episode_number}. ${t}` : t;
		}
		function D(e) {
			return e.runtime ? l("media.runtimeMinutes", { minutes: e.runtime }) : null;
		}
		function k(e) {
			let t = e.air_date;
			if (!t) return null;
			let n = Date.parse(t);
			return Number.isNaN(n) ? t : new Date(n).toLocaleDateString(void 0, {
				year: "numeric",
				month: "short",
				day: "numeric"
			});
		}
		function j(e) {
			let t = e.overview?.trim();
			return t ? t.split(/\n\s*\n/)[0]?.trim() || t : null;
		}
		function M(e) {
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
		let N = t(() => _.isAdmin && !!u.apiBase);
		return (t, c) => (f(), i("section", {
			class: "series-seasons",
			"aria-label": g(l)("series.treeAria")
		}, [(f(!0), i(e, null, m(n.seasons, (t, n) => (f(), i("details", {
			key: t.key,
			class: "series-seasons__season",
			open: function(e) {
				return !u.openFirstOnly || e === 0;
			}(n)
		}, [a("summary", I, [
			s(A, {
				name: "chevron-right",
				class: "series-seasons__chevron",
				"aria-hidden": "true"
			}),
			a("span", L, h(t.label), 1),
			a("span", R, h(g(l)("series.episodeCount", { count: t.episodes.length })), 1)
		]), a("ul", z, [(f(!0), i(e, null, m(t.episodes, (t) => (f(), i("li", {
			key: t.id,
			class: "series-seasons__episode"
		}, [
			a("button", {
				type: "button",
				class: "series-seasons__play",
				"aria-label": g(l)("series.playEpisode", { title: E(t) }),
				onClick: (e) => d("play", t)
			}, [s(A, { name: "play" })], 8, B),
			a("button", {
				type: "button",
				class: "series-seasons__episode-main",
				"aria-label": g(l)("series.viewEpisode", { title: E(t) }),
				onClick: (e) => d("open", t)
			}, [
				a("span", H, h(E(t)), 1),
				k(t) || D(t) ? (f(), i("span", U, [
					k(t) ? (f(), i(e, { key: 0 }, [o(h(k(t)), 1)], 64)) : r("", !0),
					k(t) && D(t) ? (f(), i(e, { key: 1 }, [o(" · ")], 64)) : r("", !0),
					D(t) ? (f(), i(e, { key: 2 }, [o(h(D(t)), 1)], 64)) : r("", !0)
				])) : r("", !0),
				j(t) ? (f(), i("span", W, h(j(t)), 1)) : r("", !0)
			], 8, V),
			N.value ? (f(), i("button", {
				key: 0,
				type: "button",
				class: "series-seasons__files-btn",
				"aria-label": T(t.id) ? g(l)("series.filesInfoExpanded", { title: E(t) }) : g(l)("series.filesInfo", { title: E(t) }),
				title: T(t.id) ? g(l)("series.collapseFiles") : g(l)("series.expandFiles"),
				onClick: y((e) => function(e) {
					T(e) ? x.value.delete(e) : (x.value.add(e), te(e));
				}(t.id), ["stop"])
			}, [s(A, {
				name: T(t.id) ? "x" : "info",
				"aria-hidden": "true"
			}, null, 8, ["name"])], 8, G)) : r("", !0),
			N.value && T(t.id) ? (f(), i("div", ce, [S(t.id) === void 0 ? (f(), i("span", K, h(g(l)("series.filesLoading")), 1)) : S(t.id)?.length ? (f(!0), i(e, { key: 1 }, m(S(t.id), (t, n) => (f(), i("span", {
				key: n,
				class: "series-seasons__file-row"
			}, [a("span", q, h(t.path), 1), a("span", le, [
				o(h(M(t.size_bytes)) + " ", 1),
				t.container ? (f(), i(e, { key: 0 }, [o(" · " + h(t.container), 1)], 64)) : r("", !0),
				t.resolution ? (f(), i(e, { key: 1 }, [o(" · " + h(t.resolution), 1)], 64)) : r("", !0)
			])]))), 128)) : function(e) {
				return b.value[e] === null;
			}(t.id) ? (f(), i("span", J, h(g(l)("series.filesLoadFailed")), 1)) : (f(), i("span", Y, h(g(l)("series.noFiles")), 1))])) : r("", !0)
		]))), 128))])], 8, F))), 128))], 8, P));
	}
}), [["__scopeId", "data-v-5eed6bcb"]]), de = { class: "season-page" }, et = ["aria-label"], tt = { class: "season-page__header" }, nt = { class: "season-page__hero" }, rt = { class: "season-page__poster" }, it = ["src", "alt"], at = {
	key: 1,
	class: "season-page__fallback",
	"aria-hidden": "true"
}, ot = { class: "season-page__info" }, st = { class: "season-page__series-name" }, ct = { class: "season-page__title" }, lt = { class: "season-page__count numeric" }, ut = { class: "season-page__actions" }, dt = {
	key: 0,
	class: "season-page__overview"
}, en = ["aria-label"], tn = /*#__PURE__*/ k(/* @__PURE__ */ c({
	__name: "SeasonPage",
	setup(c) {
		let m = ee("phlixConfig", null), y = w(), { imgSrc: k } = T(), P = x(), F = S(), { t: I } = O(), L = ie(), R = ae(), z = oe(), B = p(null), V = p(null), H = p(!0), U = p(null), W = t(() => String(P.params.id ?? "")), G = t(() => String(P.params.season ?? ""));
		re(() => {
			if (B.value) return V.value ? `${B.value.name} · ${V.value.label}` : B.value.name;
		});
		let ce = t(() => V.value ? [V.value] : []), K = null, q = !1;
		function le(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function J() {
			let e = W.value;
			K?.abort(), K = typeof AbortController < "u" ? new AbortController() : null;
			let t = K, n = () => q || t !== K;
			if (H.value = !0, U.value = null, B.value = null, V.value = null, !e) U.value = I("common.missingSeasonId"), H.value = !1;
			else try {
				let r = new C({ baseUrl: y.value }), i = await r.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, t?.signal);
				if (n()) return;
				B.value = i.item;
				let a = await te(r, y.value, e, t?.signal);
				if (n()) return;
				V.value = D(a, G.value), V.value?.seasonItem && z.hydrate(V.value.seasonItem), H.value = !1;
			} catch (e) {
				if (n() || le(e)) return;
				U.value = b(e, "Couldn’t load season", m?.locale), H.value = !1;
			}
		}
		d(J), _([W, G], J), u(() => {
			q = !0, K?.abort(), K = null;
		});
		function Y(e, t) {
			F?.push({
				name: e,
				params: t
			}).catch(() => {});
		}
		function tn(e) {
			Y("player", { id: e.id });
		}
		function nn(e) {
			Y("media", { id: e.id });
		}
		function X() {
			W.value ? Y("media", { id: W.value }) : F?.back();
		}
		let rn = t(() => V.value?.seasonPoster ?? B.value?.poster_url ?? null), an = t(() => V.value?.seasonItem?.overview ?? null);
		function on() {
			if (!V.value) return;
			let e = E(V.value, L.resumeMap);
			e ? Y("player", { id: e.id }) : R.info(I("season.noEpisodes"));
		}
		let Z = t(() => V.value?.seasonItem?.id ?? null), Q = t(() => Z.value ? z.isFavorite(Z.value) : !1), $ = t(() => Z.value ? z.isWatched(Z.value) : !1), sn = t(() => Z.value ? z.likeLevel(Z.value) : 0);
		function cn() {
			Z.value && z.toggleFavorite(Z.value, y.value);
		}
		function ln() {
			Z.value && z.toggleWatched(Z.value, y.value);
		}
		function un(e) {
			Z.value && z.setLike(Z.value, e, y.value);
		}
		return (t, c) => (f(), i("div", de, [H.value ? (f(), i("div", {
			key: 0,
			class: "season-page__loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": g(I)("season.loadingAria")
		}, [s(ne, {
			variant: "text",
			width: "40%",
			height: "1.6rem"
		}), s(ne, {
			variant: "text",
			lines: 3
		})], 8, et)) : U.value ? (f(), n(M, {
			key: 1,
			icon: "alert",
			title: g(I)("season.loadErrorTitle"),
			description: U.value,
			role: "alert"
		}, {
			actions: v(() => [s(N, {
				variant: "solid",
				onClick: J
			}, {
				default: v(() => [o(h(g(I)("common.retry")), 1)]),
				_: 1
			}), s(N, {
				variant: "ghost",
				onClick: X
			}, {
				default: v(() => [o(h(g(I)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : B.value && V.value ? (f(), i(e, { key: 2 }, [a("header", tt, [a("button", {
			type: "button",
			class: "season-page__back",
			onClick: X
		}, [s(A, { name: "arrow-left" }), a("span", null, h(B.value.name), 1)]), a("div", nt, [a("div", rt, [rn.value ? (f(), i("img", {
			key: 0,
			class: "season-page__img",
			src: g(k)(rn.value),
			alt: `${B.value.name} ${V.value.label}`,
			decoding: "async"
		}, null, 8, it)) : (f(), i("div", at, [s(A, { name: "tv" })]))]), a("div", ot, [
			a("p", st, h(B.value.name), 1),
			a("h1", ct, h(V.value.label), 1),
			a("p", lt, h(V.value.episodes.length) + " " + h(g(se)(V.value.episodes.length, "episode", "episodes")), 1),
			a("div", ut, [s(N, {
				variant: "solid",
				"left-icon": "play",
				onClick: on
			}, {
				default: v(() => [o(h(g(I)("season.play")), 1)]),
				_: 1
			}), Z.value ? (f(), i(e, { key: 0 }, [
				s(N, {
					variant: "ghost",
					class: l(["season-page__favorite", { "is-active": Q.value }]),
					"left-icon": Q.value ? "bookmark" : "bookmark-plus",
					"aria-label": Q.value ? g(I)("season.removeFavorite") : g(I)("season.addFavorite"),
					"aria-pressed": Q.value ? "true" : "false",
					onClick: cn
				}, {
					default: v(() => [o(h(Q.value ? g(I)("season.inFavorites") : g(I)("season.watchlist")), 1)]),
					_: 1
				}, 8, [
					"class",
					"left-icon",
					"aria-label",
					"aria-pressed"
				]),
				s(N, {
					variant: "ghost",
					class: l(["season-page__watched", { "is-active": $.value }]),
					"left-icon": $.value ? "eye" : "eye-off",
					"aria-label": $.value ? g(I)("season.markUnwatchedAria") : g(I)("season.markWatchedAria"),
					"aria-pressed": $.value ? "true" : "false",
					onClick: ln
				}, {
					default: v(() => [o(h($.value ? g(I)("season.watched") : g(I)("season.markWatched")), 1)]),
					_: 1
				}, 8, [
					"class",
					"left-icon",
					"aria-label",
					"aria-pressed"
				]),
				s(j, {
					level: sn.value,
					onCycle: un
				}, null, 8, ["level"])
			], 64)) : r("", !0)]),
			an.value ? (f(), i("p", dt, h(an.value), 1)) : r("", !0)
		])])]), a("section", {
			class: "season-page__episodes",
			"aria-label": g(I)("season.episodes")
		}, [V.value.episodes.length ? (f(), n(ue, {
			key: 0,
			seasons: ce.value,
			"open-first-only": !1,
			"api-base": g(y),
			onPlay: tn,
			onOpen: nn
		}, null, 8, ["seasons", "api-base"])) : (f(), n(M, {
			key: 1,
			icon: "tv",
			title: "No episodes yet",
			description: "This season has no episodes available to watch."
		}))], 8, en)], 64)) : B.value ? (f(), n(M, {
			key: 3,
			icon: "tv",
			title: g(I)("season.notFound"),
			description: g(I)("season.notFoundDescription", { series: B.value.name })
		}, {
			actions: v(() => [s(N, {
				variant: "solid",
				onClick: X
			}, {
				default: v(() => [o(h(g(I)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : r("", !0)]));
	}
}), [["__scopeId", "data-v-d4956025"]]);
export { tn as default };

//# sourceMappingURL=SeasonPage-DnYjPQ6n.js.map