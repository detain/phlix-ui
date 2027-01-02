import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onBeforeUnmount as d, onMounted as f, openBlock as p, ref as m, renderList as h, toDisplayString as g, unref as _, watch as ee, withCtx as v, withModifiers as y } from "vue";
import { r as b } from "./wireErrors-C8rdHvcP.js";
import { useRoute as x, useRouter as S } from "vue-router";
import { t as te } from "./client-atArSQuh.js";
import { n as ne } from "./useApiBase-BXD5Hbq6.js";
import { t as C } from "./useImageSrc-CaP_4WBe.js";
import { i as re, n as w } from "./useResolvePlayable-ICjLcyyf.js";
import { i as T } from "./episode-order-DnHnQpR4.js";
import { n as E, t as D } from "./useAuthStore-CZXucUh2.js";
import { n as ie } from "./useMessages-DSwvWYMl.js";
import { t as O } from "./Icon-CW9FfPUX.js";
import { t as k } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as A } from "./ThumbRating-DNu-F5JS.js";
import { t as j } from "./EmptyState-C6OX1yXY.js";
import { t as M } from "./Button-CvISsL1K.js";
import { t as N } from "./Skeleton-BYvmo4Wh.js";
import { i as P } from "./usePageTitle-B0s_b3Ed.js";
import { o as ae } from "./usePlayerStore-BK5Rhqez.js";
import { t as oe } from "./useToastStore-C-q9iRWV.js";
import { t as se } from "./useUserItemDataStore-CldFPUtH.js";
import { l as ce } from "./messages-VHSQCpzA.js";
// src/components/SeriesSeasons.vue?vue&type=script&setup=true&lang.ts
var F = ["aria-label"], I = ["open"], le = ["onClick"], L = { class: "series-seasons__season-label" }, R = { class: "series-seasons__season-count numeric" }, z = {
	key: 0,
	class: "series-seasons__episodes"
}, B = ["aria-label", "onClick"], V = ["aria-label", "onClick"], H = { class: "series-seasons__episode-title" }, U = {
	key: 0,
	class: "series-seasons__episode-meta numeric"
}, W = {
	key: 1,
	class: "series-seasons__episode-description"
}, G = [
	"aria-label",
	"title",
	"onClick"
], K = {
	key: 1,
	class: "series-seasons__files-detail"
}, ue = {
	key: 0,
	class: "series-seasons__files-loading"
}, q = { class: "series-seasons__file-path" }, J = { class: "series-seasons__file-meta numeric" }, de = {
	key: 2,
	class: "series-seasons__files-error"
}, et = {
	key: 3,
	class: "series-seasons__files-empty"
}, tt = /*#__PURE__*/ k(/* @__PURE__ */ c({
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
		let { t: u } = ie(), d = n, f = c, ee = l(E) ?? l("auth", D), v = ne(), b = m({}), x = m(/* @__PURE__ */ new Set());
		function S(e) {
			let t = b.value[e];
			if (t !== void 0) return t ?? [];
		}
		function C(e) {
			return x.value.has(e);
		}
		async function re(e) {
			if (b.value[e] == null) try {
				let t = await new te({ baseUrl: d.apiBase || v.value }).get(`/api/v1/media/${encodeURIComponent(e)}`);
				b.value[e] = t.files ?? [];
			} catch {
				b.value[e] = null;
			}
		}
		function w(e) {
			let t = e.episode_title || e.name;
			return typeof e.episode_number == "number" ? `${e.episode_number}. ${t}` : t;
		}
		function T(e) {
			return e.runtime ? u("media.runtimeMinutes", { minutes: e.runtime }) : null;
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
		function A(e) {
			let t = e.overview?.trim();
			return t ? t.split(/\n\s*\n/)[0]?.trim() || t : null;
		}
		let j = m(/* @__PURE__ */ new Map());
		function M(e, t) {
			let n = j.value.get(e.key);
			return n === void 0 ? function(e) {
				return !d.openFirstOnly || e === 0;
			}(t) : n;
		}
		function N(e) {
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
		let P = t(() => ee.isAdmin && !!d.apiBase);
		return (t, c) => (p(), i("section", {
			class: "series-seasons",
			"aria-label": _(u)("series.treeAria")
		}, [(p(!0), i(e, null, h(n.seasons, (t, n) => (p(), i("details", {
			key: t.key,
			class: "series-seasons__season",
			open: M(t, n)
		}, [a("summary", {
			class: "series-seasons__summary",
			onClick: y((e) => function(e, t) {
				j.value.set(e.key, !M(e, t));
			}(t, n), ["prevent"])
		}, [
			s(O, {
				name: "chevron-right",
				class: "series-seasons__chevron",
				"aria-hidden": "true"
			}),
			a("span", L, g(t.label), 1),
			a("span", R, g(_(u)("series.episodeCount", { count: t.episodes.length })), 1)
		], 8, le), M(t, n) ? (p(), i("ul", z, [(p(!0), i(e, null, h(t.episodes, (t) => (p(), i("li", {
			key: t.id,
			class: "series-seasons__episode"
		}, [
			a("button", {
				type: "button",
				class: "series-seasons__play",
				"aria-label": _(u)("series.playEpisode", { title: w(t) }),
				onClick: (e) => f("play", t)
			}, [s(O, { name: "play" })], 8, B),
			a("button", {
				type: "button",
				class: "series-seasons__episode-main",
				"aria-label": _(u)("series.viewEpisode", { title: w(t) }),
				onClick: (e) => f("open", t)
			}, [
				a("span", H, g(w(t)), 1),
				k(t) || T(t) ? (p(), i("span", U, [
					k(t) ? (p(), i(e, { key: 0 }, [o(g(k(t)), 1)], 64)) : r("", !0),
					k(t) && T(t) ? (p(), i(e, { key: 1 }, [o(" · ")], 64)) : r("", !0),
					T(t) ? (p(), i(e, { key: 2 }, [o(g(T(t)), 1)], 64)) : r("", !0)
				])) : r("", !0),
				A(t) ? (p(), i("span", W, g(A(t)), 1)) : r("", !0)
			], 8, V),
			P.value ? (p(), i("button", {
				key: 0,
				type: "button",
				class: "series-seasons__files-btn",
				"aria-label": C(t.id) ? _(u)("series.filesInfoExpanded", { title: w(t) }) : _(u)("series.filesInfo", { title: w(t) }),
				title: C(t.id) ? _(u)("series.collapseFiles") : _(u)("series.expandFiles"),
				onClick: y((e) => function(e) {
					C(e) ? x.value.delete(e) : (x.value.add(e), re(e));
				}(t.id), ["stop"])
			}, [s(O, {
				name: C(t.id) ? "x" : "info",
				"aria-hidden": "true"
			}, null, 8, ["name"])], 8, G)) : r("", !0),
			P.value && C(t.id) ? (p(), i("div", K, [S(t.id) === void 0 ? (p(), i("span", ue, g(_(u)("series.filesLoading")), 1)) : S(t.id)?.length ? (p(!0), i(e, { key: 1 }, h(S(t.id), (t, n) => (p(), i("span", {
				key: n,
				class: "series-seasons__file-row"
			}, [a("span", q, g(t.path), 1), a("span", J, [
				o(g(N(t.size_bytes)) + " ", 1),
				t.container ? (p(), i(e, { key: 0 }, [o(" · " + g(t.container), 1)], 64)) : r("", !0),
				t.resolution ? (p(), i(e, { key: 1 }, [o(" · " + g(t.resolution), 1)], 64)) : r("", !0)
			])]))), 128)) : function(e) {
				return b.value[e] === null;
			}(t.id) ? (p(), i("span", de, g(_(u)("series.filesLoadFailed")), 1)) : (p(), i("span", et, g(_(u)("series.noFiles")), 1))])) : r("", !0)
		]))), 128))])) : r("", !0)], 8, I))), 128))], 8, F));
	}
}), [["__scopeId", "data-v-4b6f252e"]]), nt = { class: "season-page" }, rt = ["aria-label"], it = { class: "season-page__header" }, at = { class: "season-page__hero" }, ot = { class: "season-page__poster" }, st = ["src", "alt"], ct = {
	key: 1,
	class: "season-page__fallback",
	"aria-hidden": "true"
}, lt = { class: "season-page__info" }, ut = { class: "season-page__series-name" }, dt = { class: "season-page__title" }, en = { class: "season-page__count numeric" }, tn = { class: "season-page__actions" }, nn = {
	key: 0,
	class: "season-page__overview"
}, rn = ["aria-label"], Y = /*#__PURE__*/ k(/* @__PURE__ */ c({
	__name: "SeasonPage",
	setup(c) {
		let h = l("phlixConfig", null), y = ne(), { imgSrc: E } = C(), D = x(), k = S(), { t: F } = ie(), I = ae(), le = oe(), L = se(), R = m(null), z = m(null), B = m(!0), V = m(null), H = t(() => String(D.params.id ?? "")), U = t(() => String(D.params.season ?? ""));
		P(() => {
			if (R.value) return z.value ? `${R.value.name} · ${z.value.label}` : R.value.name;
		});
		let W = t(() => z.value ? [z.value] : []), G = null, K = !1;
		function ue(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function q() {
			let e = H.value;
			G?.abort(), G = typeof AbortController < "u" ? new AbortController() : null;
			let t = G, n = () => K || t !== G;
			if (B.value = !0, V.value = null, R.value = null, z.value = null, !e) V.value = F("common.missingSeasonId"), B.value = !1;
			else try {
				let r = new te({ baseUrl: y.value }), i = await r.get(`/api/v1/media/${encodeURIComponent(e)}`, void 0, t?.signal);
				if (n()) return;
				R.value = i.item;
				let a = await re(r, y.value, e, t?.signal);
				if (n()) return;
				z.value = T(a, U.value), z.value?.seasonItem && L.hydrate(z.value.seasonItem), B.value = !1;
			} catch (e) {
				if (n() || ue(e)) return;
				V.value = b(e, "Couldn’t load season", h?.locale), B.value = !1;
			}
		}
		f(q), ee([H, U], q), d(() => {
			K = !0, G?.abort(), G = null;
		});
		function J(e, t) {
			k?.push({
				name: e,
				params: t
			}).catch(() => {});
		}
		function de(e) {
			J("player", { id: e.id });
		}
		function et(e) {
			J("media", { id: e.id });
		}
		function Y() {
			H.value ? J("media", { id: H.value }) : k?.back();
		}
		let X = t(() => z.value?.seasonPoster ?? R.value?.poster_url ?? null), an = t(() => z.value?.seasonItem?.overview ?? null);
		function on() {
			if (!z.value) return;
			let e = w(z.value, I.resumeMap);
			e ? J("player", { id: e.id }) : le.info(F("season.noEpisodes"));
		}
		let Z = t(() => z.value?.seasonItem?.id ?? null), Q = t(() => Z.value ? L.isFavorite(Z.value) : !1), $ = t(() => Z.value ? L.isWatched(Z.value) : !1), sn = t(() => Z.value ? L.likeLevel(Z.value) : 0);
		function cn() {
			Z.value && L.toggleFavorite(Z.value, y.value);
		}
		function ln() {
			Z.value && L.toggleWatched(Z.value, y.value);
		}
		function un(e) {
			Z.value && L.setLike(Z.value, e, y.value);
		}
		return (t, c) => (p(), i("div", nt, [B.value ? (p(), i("div", {
			key: 0,
			class: "season-page__loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": _(F)("season.loadingAria")
		}, [s(N, {
			variant: "text",
			width: "40%",
			height: "1.6rem"
		}), s(N, {
			variant: "text",
			lines: 3
		})], 8, rt)) : V.value ? (p(), n(j, {
			key: 1,
			icon: "alert",
			title: _(F)("season.loadErrorTitle"),
			description: V.value,
			role: "alert"
		}, {
			actions: v(() => [s(M, {
				variant: "solid",
				onClick: q
			}, {
				default: v(() => [o(g(_(F)("common.retry")), 1)]),
				_: 1
			}), s(M, {
				variant: "ghost",
				onClick: Y
			}, {
				default: v(() => [o(g(_(F)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : R.value && z.value ? (p(), i(e, { key: 2 }, [a("header", it, [a("button", {
			type: "button",
			class: "season-page__back",
			onClick: Y
		}, [s(O, { name: "arrow-left" }), a("span", null, g(R.value.name), 1)]), a("div", at, [a("div", ot, [X.value ? (p(), i("img", {
			key: 0,
			class: "season-page__img",
			src: _(E)(X.value),
			alt: `${R.value.name} ${z.value.label}`,
			decoding: "async"
		}, null, 8, st)) : (p(), i("div", ct, [s(O, { name: "tv" })]))]), a("div", lt, [
			a("p", ut, g(R.value.name), 1),
			a("h1", dt, g(z.value.label), 1),
			a("p", en, g(z.value.episodes.length) + " " + g(_(ce)(z.value.episodes.length, "episode", "episodes")), 1),
			a("div", tn, [s(M, {
				variant: "solid",
				"left-icon": "play",
				onClick: on
			}, {
				default: v(() => [o(g(_(F)("season.play")), 1)]),
				_: 1
			}), Z.value ? (p(), i(e, { key: 0 }, [
				s(M, {
					variant: "ghost",
					class: u(["season-page__favorite", { "is-active": Q.value }]),
					"left-icon": Q.value ? "bookmark" : "bookmark-plus",
					"aria-label": Q.value ? _(F)("season.removeFavorite") : _(F)("season.addFavorite"),
					"aria-pressed": Q.value ? "true" : "false",
					onClick: cn
				}, {
					default: v(() => [o(g(Q.value ? _(F)("season.inFavorites") : _(F)("season.watchlist")), 1)]),
					_: 1
				}, 8, [
					"class",
					"left-icon",
					"aria-label",
					"aria-pressed"
				]),
				s(M, {
					variant: "ghost",
					class: u(["season-page__watched", { "is-active": $.value }]),
					"left-icon": $.value ? "eye" : "eye-off",
					"aria-label": $.value ? _(F)("season.markUnwatchedAria") : _(F)("season.markWatchedAria"),
					"aria-pressed": $.value ? "true" : "false",
					onClick: ln
				}, {
					default: v(() => [o(g($.value ? _(F)("season.watched") : _(F)("season.markWatched")), 1)]),
					_: 1
				}, 8, [
					"class",
					"left-icon",
					"aria-label",
					"aria-pressed"
				]),
				s(A, {
					level: sn.value,
					onCycle: un
				}, null, 8, ["level"])
			], 64)) : r("", !0)]),
			an.value ? (p(), i("p", nn, g(an.value), 1)) : r("", !0)
		])])]), a("section", {
			class: "season-page__episodes",
			"aria-label": _(F)("season.episodes")
		}, [z.value.episodes.length ? (p(), n(tt, {
			key: 0,
			seasons: W.value,
			"open-first-only": !1,
			"api-base": _(y),
			onPlay: de,
			onOpen: et
		}, null, 8, ["seasons", "api-base"])) : (p(), n(j, {
			key: 1,
			icon: "tv",
			title: "No episodes yet",
			description: "This season has no episodes available to watch."
		}))], 8, rn)], 64)) : R.value ? (p(), n(j, {
			key: 3,
			icon: "tv",
			title: _(F)("season.notFound"),
			description: _(F)("season.notFoundDescription", { series: R.value.name })
		}, {
			actions: v(() => [s(M, {
				variant: "solid",
				onClick: Y
			}, {
				default: v(() => [o(g(_(F)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : r("", !0)]));
	}
}), [["__scopeId", "data-v-d4956025"]]);
export { Y as default };

//# sourceMappingURL=SeasonPage-1qRzYwcZ.js.map