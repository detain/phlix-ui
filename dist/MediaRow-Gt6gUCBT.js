import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as s, nextTick as c, onBeforeUnmount as l, onMounted as u, openBlock as d, ref as f, renderList as p, renderSlot as m, toDisplayString as h, unref as g, vShow as _, watch as v, withCtx as y, withDirectives as b } from "vue";
import { t as x } from "./Icon-CW9FfPUX.js";
import { t as S } from "./MediaCard-DNgSEvFr.js";
import { t as ee } from "./EmptyState-C6OX1yXY.js";
import { t as C } from "./Skeleton-BYvmo4Wh.js";
import { n as te } from "./useMessages-jvpG1uPT.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MediaRow.vue?vue&type=script&setup=true&lang.ts
var T = ["aria-label"], E = { class: "media-row__head" }, D = { class: "media-row__title" }, O = {
	key: 0,
	class: "media-row__count numeric"
}, k = { class: "media-row__action" }, A = {
	key: 0,
	class: "media-row__error",
	role: "alert"
}, j = ["aria-label"], ne = { class: "media-row__skel-poster" }, re = {
	key: 3,
	class: "media-row__viewport"
}, ie = ["aria-label"], ae = ["aria-label"], oe = ["aria-label"], M = /*#__PURE__*/ w(/* @__PURE__ */ s({
	__name: "MediaRow",
	props: {
		title: {},
		items: {},
		loading: {
			type: Boolean,
			default: !1
		},
		error: { default: null },
		count: { default: null },
		skeletonCount: { default: 6 },
		emptyText: {},
		hideWhenEmpty: {
			type: Boolean,
			default: !1
		},
		cardTo: {},
		canMatch: {
			type: Boolean,
			default: !1
		},
		appliedItem: { default: null },
		fetchPriority: {}
	},
	emits: [
		"play",
		"watchlist",
		"info",
		"match",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data",
		"retry"
	],
	setup(s, { emit: w }) {
		let { t: M } = te(), N = s, P = w, F = t(() => !N.loading && !N.error && N.items.length === 0), I = t(() => N.hideWhenEmpty && F.value), L = t(() => {
			let e = N.appliedItem;
			return !e || !N.items.some((t) => t.id === e.id) ? N.items : N.items.map((t) => t.id === e.id ? e : t);
		}), R = f(null), z = f(!1), B = f(!0), V = f(!1), H = f(!1), U = f(!1), W = t(() => z.value && !H.value && !U.value), G = t(() => W.value && !B.value), K = t(() => W.value && !V.value);
		function q() {
			let e = R.value;
			if (!e) {
				z.value = !1;
				return;
			}
			let { scrollLeft: t, scrollWidth: n, clientWidth: r } = e;
			z.value = n - r > 1, B.value = t <= 1, V.value = t >= n - r - 1;
		}
		function J(e) {
			let t = R.value;
			t && t.scrollBy({
				left: e * t.clientWidth * .9,
				behavior: H.value ? "auto" : "smooth"
			});
		}
		let Y = null, X = null, Z = null;
		function Q(e) {
			H.value = e.matches;
		}
		function $(e) {
			U.value = e.matches;
		}
		return u(() => {
			typeof window < "u" && typeof window.matchMedia == "function" && (Y = window.matchMedia("(prefers-reduced-motion: reduce)"), H.value = Y.matches, Y.addEventListener("change", Q), X = window.matchMedia("(pointer: coarse), (hover: none)"), U.value = X.matches, X.addEventListener("change", $)), typeof ResizeObserver < "u" && (Z = new ResizeObserver(() => q()), R.value && Z.observe(R.value)), typeof window < "u" && window.addEventListener("resize", q, { passive: !0 }), q();
		}), l(() => {
			Y?.removeEventListener("change", Q), X?.removeEventListener("change", $), Z?.disconnect(), Z = null, typeof window < "u" && window.removeEventListener("resize", q);
		}), v(() => R.value, (e, t) => {
			Z && (t && Z.unobserve(t), e && Z.observe(e)), e && c(q);
		}), v(() => N.items.length, () => void c(q)), (t, c) => I.value ? r("", !0) : (d(), i("section", {
			key: 0,
			class: "media-row",
			"aria-label": s.title
		}, [a("div", E, [
			a("h2", D, h(s.title), 1),
			s.count == null ? r("", !0) : (d(), i("span", O, h(s.count.toLocaleString()), 1)),
			a("div", k, [m(t.$slots, "action", {}, void 0, !0)])
		]), s.error ? (d(), i("div", A, [a("span", null, h(s.error), 1), a("button", {
			type: "button",
			class: "media-row__retry",
			onClick: c[0] ||= (e) => P("retry")
		}, h(g(M)("common.retry")), 1)])) : s.loading && s.items.length === 0 ? (d(), i("div", {
			key: 1,
			class: "media-row__rail",
			role: "status",
			"aria-busy": "true",
			"aria-label": g(M)("common.loading")
		}, [(d(!0), i(e, null, p(s.skeletonCount, (e) => (d(), i("div", {
			key: e,
			class: "media-row__cell",
			"aria-hidden": "true"
		}, [a("div", ne, [o(C, {
			variant: "rect",
			radius: "var(--radius-lg)",
			height: "100%"
		})]), o(C, {
			variant: "text",
			width: "80%"
		})]))), 128))], 8, j)) : F.value ? (d(), n(ee, {
			key: 2,
			title: s.title,
			description: s.emptyText ?? "Nothing here yet."
		}, {
			default: y(() => [m(t.$slots, "empty", {}, void 0, !0)]),
			_: 3
		}, 8, ["title", "description"])) : (d(), i("div", re, [
			b(a("button", {
				type: "button",
				class: "media-row__arrow media-row__arrow--prev",
				"aria-label": g(M)("common.scrollLeft"),
				onClick: c[1] ||= (e) => J(-1)
			}, [o(x, {
				name: "chevron-left",
				size: 24
			})], 8, ie), [[_, G.value]]),
			a("ul", {
				ref_key: "railEl",
				ref: R,
				class: "media-row__rail",
				"aria-label": s.title,
				onScroll: q
			}, [(d(!0), i(e, null, p(L.value, (e) => (d(), i("li", {
				key: e.id,
				class: "media-row__cell"
			}, [o(S, {
				item: e,
				to: s.cardTo ? s.cardTo(e) : void 0,
				"can-match": s.canMatch,
				"fetch-priority": s.fetchPriority,
				onPlay: c[2] ||= (e) => P("play", e),
				onWatchlist: c[3] ||= (e) => P("watchlist", e),
				onInfo: c[4] ||= (e) => P("info", e),
				onMatch: c[5] ||= (e) => P("match", e),
				onMarkWatched: c[6] ||= (e) => P("mark-watched", e),
				onRefresh: c[7] ||= (e) => P("refresh", e),
				onChoosePoster: c[8] ||= (e) => P("choose-poster", e),
				onRemove: c[9] ||= (e) => P("remove", e),
				onEditMetadata: c[10] ||= (e) => P("edit-metadata", e),
				onExploreData: c[11] ||= (e) => P("explore-data", e)
			}, null, 8, [
				"item",
				"to",
				"can-match",
				"fetch-priority"
			])]))), 128))], 40, ae),
			b(a("button", {
				type: "button",
				class: "media-row__arrow media-row__arrow--next",
				"aria-label": g(M)("common.scrollRight"),
				onClick: c[12] ||= (e) => J(1)
			}, [o(x, {
				name: "chevron-right",
				size: 24
			})], 8, oe), [[_, K.value]])
		]))], 8, T));
	}
}), [["__scopeId", "data-v-612c5dd5"]]);
export { M as t };

//# sourceMappingURL=MediaRow-Gt6gUCBT.js.map