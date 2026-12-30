import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onBeforeUnmount as d, onMounted as f, openBlock as p, ref as m, renderList as h, toDisplayString as g, unref as _, watch as ee, withCtx as v, withModifiers as y } from "vue";
import { r as b } from "./wireErrors-DDd5aW8l.js";
import { useRoute as x, useRouter as S } from "vue-router";
import { t as C } from "./client-C4QuD_p4.js";
import { n as w } from "./useApiBase-BXD5Hbq6.js";
import { t as T } from "./useImageSrc-CaP_4WBe.js";
import { i as te, n as E } from "./useResolvePlayable-ICjLcyyf.js";
import { i as D } from "./episode-order-DnHnQpR4.js";
import { n as O } from "./useMessages-BAEtzaex.js";
import { n as k, t as A } from "./Icon-CkPyiVbe.js";
import { t as j } from "./ThumbRating-5QPUnuLo.js";
import { t as M } from "./EmptyState-CWbF6ybR.js";
import { t as N } from "./Button-CuF_qgrT.js";
import { t as ne } from "./Skeleton-C0xAhLqP.js";
import { i as re } from "./usePageTitle-B0s_b3Ed.js";
import { a as ie } from "./usePlayerStore-86lwh__m.js";
import { t as ae } from "./useToastStore-C-q9iRWV.js";
import { t as oe } from "./useUserItemDataStore-vjIzkcoN.js";
import { l as se } from "./messages-rwAML7s7.js";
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
		let { t: u } = O(), d = n, f = c, ee = l("auth", { isAdmin: !1 }), v = w(), b = m({}), x = m(/* @__PURE__ */ new Set());
		function S(e) {
			let t = b.value[e];
			if (t !== void 0) return t ?? [];
		}
		function T(e) {
			return x.value.has(e);
		}
		async function te(e) {
			if (b.value[e] == null) try {
				let t = await new C({ baseUrl: d.apiBase || v.value }).get(`/api/v1/media/${encodeURIComponent(e)}`);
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
		let N = t(() => ee.isAdmin && !!d.apiBase);
		return (t, c) => (p(), i("section", {
			class: "series-seasons",
			"aria-label": _(u)("series.treeAria")
		}, [(p(!0), i(e, null, h(n.seasons, (t, n) => (p(), i("details", {
			key: t.key,
			class: "series-seasons__season",
			open: function(e) {
				return !d.openFirstOnly || e === 0;
			}(n)
		}, [a("summary", I, [
			s(A, {
				name: "chevron-right",
				class: "series-seasons__chevron",
				"aria-hidden": "true"
			}),
			a("span", L, g(t.label), 1),
			a("span", R, g(_(u)("series.episodeCount", { count: t.episodes.length })), 1)
		]), a("ul", z, [(p(!0), i(e, null, h(t.episodes, (t) => (p(), i("li", {
			key: t.id,
			class: "series-seasons__episode"
		}, [
			a("button", {
				type: "button",
				class: "series-seasons__play",
				"aria-label": _(u)("series.playEpisode", { title: E(t) }),
				onClick: (e) => f("play", t)
			}, [s(A, { name: "play" })], 8, B),
			a("button", {
				type: "button",
				class: "series-seasons__episode-main",
				"aria-label": _(u)("series.viewEpisode", { title: E(t) }),
				onClick: (e) => f("open", t)
			}, [
				a("span", H, g(E(t)), 1),
				k(t) || D(t) ? (p(), i("span", U, [
					k(t) ? (p(), i(e, { key: 0 }, [o(g(k(t)), 1)], 64)) : r("", !0),
					k(t) && D(t) ? (p(), i(e, { key: 1 }, [o(" · ")], 64)) : r("", !0),
					D(t) ? (p(), i(e, { key: 2 }, [o(g(D(t)), 1)], 64)) : r("", !0)
				])) : r("", !0),
				j(t) ? (p(), i("span", W, g(j(t)), 1)) : r("", !0)
			], 8, V),
			N.value ? (p(), i("button", {
				key: 0,
				type: "button",
				class: "series-seasons__files-btn",
				"aria-label": T(t.id) ? _(u)("series.filesInfoExpanded", { title: E(t) }) : _(u)("series.filesInfo", { title: E(t) }),
				title: T(t.id) ? _(u)("series.collapseFiles") : _(u)("series.expandFiles"),
				onClick: y((e) => function(e) {
					T(e) ? x.value.delete(e) : (x.value.add(e), te(e));
				}(t.id), ["stop"])
			}, [s(A, {
				name: T(t.id) ? "x" : "info",
				"aria-hidden": "true"
			}, null, 8, ["name"])], 8, G)) : r("", !0),
			N.value && T(t.id) ? (p(), i("div", ce, [S(t.id) === void 0 ? (p(), i("span", K, g(_(u)("series.filesLoading")), 1)) : S(t.id)?.length ? (p(!0), i(e, { key: 1 }, h(S(t.id), (t, n) => (p(), i("span", {
				key: n,
				class: "series-seasons__file-row"
			}, [a("span", q, g(t.path), 1), a("span", le, [
				o(g(M(t.size_bytes)) + " ", 1),
				t.container ? (p(), i(e, { key: 0 }, [o(" · " + g(t.container), 1)], 64)) : r("", !0),
				t.resolution ? (p(), i(e, { key: 1 }, [o(" · " + g(t.resolution), 1)], 64)) : r("", !0)
			])]))), 128)) : (p(), i("span", J, g(_(u)("series.noFiles")), 1))])) : r("", !0)
		]))), 128))])], 8, F))), 128))], 8, P));
	}
}), [["__scopeId", "data-v-03178d37"]]), de = { class: "season-page" }, et = ["aria-label"], tt = { class: "season-page__header" }, nt = { class: "season-page__hero" }, rt = { class: "season-page__poster" }, it = ["src", "alt"], at = {
	key: 1,
	class: "season-page__fallback",
	"aria-hidden": "true"
}, ot = { class: "season-page__info" }, st = { class: "season-page__series-name" }, ct = { class: "season-page__title" }, lt = { class: "season-page__count numeric" }, ut = { class: "season-page__actions" }, dt = {
	key: 0,
	class: "season-page__overview"
}, en = ["aria-label"], Y = /*#__PURE__*/ k(/* @__PURE__ */ c({
	__name: "SeasonPage",
	setup(c) {
		let h = l("phlixConfig", null), y = w(), { imgSrc: k } = T(), P = x(), F = S(), { t: I } = O(), L = ie(), R = ae(), z = oe(), B = m(null), V = m(null), H = m(!0), U = m(null), W = t(() => String(P.params.id ?? "")), G = t(() => String(P.params.season ?? ""));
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
				U.value = b(e, "Couldn’t load season", h?.locale), H.value = !1;
			}
		}
		f(J), ee([W, G], J), d(() => {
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
		return (t, c) => (p(), i("div", de, [H.value ? (p(), i("div", {
			key: 0,
			class: "season-page__loading",
			role: "status",
			"aria-busy": "true",
			"aria-label": _(I)("season.loadingAria")
		}, [s(ne, {
			variant: "text",
			width: "40%",
			height: "1.6rem"
		}), s(ne, {
			variant: "text",
			lines: 3
		})], 8, et)) : U.value ? (p(), n(M, {
			key: 1,
			icon: "alert",
			title: _(I)("season.loadErrorTitle"),
			description: U.value,
			role: "alert"
		}, {
			actions: v(() => [s(N, {
				variant: "solid",
				onClick: J
			}, {
				default: v(() => [o(g(_(I)("common.retry")), 1)]),
				_: 1
			}), s(N, {
				variant: "ghost",
				onClick: X
			}, {
				default: v(() => [o(g(_(I)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : B.value && V.value ? (p(), i(e, { key: 2 }, [a("header", tt, [a("button", {
			type: "button",
			class: "season-page__back",
			onClick: X
		}, [s(A, { name: "arrow-left" }), a("span", null, g(B.value.name), 1)]), a("div", nt, [a("div", rt, [rn.value ? (p(), i("img", {
			key: 0,
			class: "season-page__img",
			src: _(k)(rn.value),
			alt: `${B.value.name} ${V.value.label}`,
			decoding: "async"
		}, null, 8, it)) : (p(), i("div", at, [s(A, { name: "tv" })]))]), a("div", ot, [
			a("p", st, g(B.value.name), 1),
			a("h1", ct, g(V.value.label), 1),
			a("p", lt, g(V.value.episodes.length) + " " + g(_(se)(V.value.episodes.length, "episode", "episodes")), 1),
			a("div", ut, [s(N, {
				variant: "solid",
				"left-icon": "play",
				onClick: on
			}, {
				default: v(() => [o(g(_(I)("season.play")), 1)]),
				_: 1
			}), Z.value ? (p(), i(e, { key: 0 }, [
				s(N, {
					variant: "ghost",
					class: u(["season-page__favorite", { "is-active": Q.value }]),
					"left-icon": Q.value ? "bookmark" : "bookmark-plus",
					"aria-label": Q.value ? _(I)("season.removeFavorite") : _(I)("season.addFavorite"),
					"aria-pressed": Q.value ? "true" : "false",
					onClick: cn
				}, {
					default: v(() => [o(g(Q.value ? _(I)("season.inFavorites") : _(I)("season.watchlist")), 1)]),
					_: 1
				}, 8, [
					"class",
					"left-icon",
					"aria-label",
					"aria-pressed"
				]),
				s(N, {
					variant: "ghost",
					class: u(["season-page__watched", { "is-active": $.value }]),
					"left-icon": $.value ? "eye" : "eye-off",
					"aria-label": $.value ? _(I)("season.markUnwatchedAria") : _(I)("season.markWatchedAria"),
					"aria-pressed": $.value ? "true" : "false",
					onClick: ln
				}, {
					default: v(() => [o(g($.value ? _(I)("season.watched") : _(I)("season.markWatched")), 1)]),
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
			an.value ? (p(), i("p", dt, g(an.value), 1)) : r("", !0)
		])])]), a("section", {
			class: "season-page__episodes",
			"aria-label": _(I)("season.episodes")
		}, [V.value.episodes.length ? (p(), n(ue, {
			key: 0,
			seasons: ce.value,
			"open-first-only": !1,
			"api-base": _(y),
			onPlay: tn,
			onOpen: nn
		}, null, 8, ["seasons", "api-base"])) : (p(), n(M, {
			key: 1,
			icon: "tv",
			title: "No episodes yet",
			description: "This season has no episodes available to watch."
		}))], 8, en)], 64)) : B.value ? (p(), n(M, {
			key: 3,
			icon: "tv",
			title: _(I)("season.notFound"),
			description: _(I)("season.notFoundDescription", { series: B.value.name })
		}, {
			actions: v(() => [s(N, {
				variant: "solid",
				onClick: X
			}, {
				default: v(() => [o(g(_(I)("season.backToSeries")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : r("", !0)]));
	}
}), [["__scopeId", "data-v-d4956025"]]);
export { Y as default };

//# sourceMappingURL=SeasonPage-B3_KCH2j.js.map