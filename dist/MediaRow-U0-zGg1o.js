import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as s, nextTick as c, onBeforeUnmount as ee, onMounted as l, openBlock as u, ref as d, renderList as f, renderSlot as p, toDisplayString as m, unref as h, vShow as g, watch as _, withCtx as te, withDirectives as v } from "vue";
import { d as y, f as b } from "./messages-DNOvS52D.js";
import { t as x } from "./MediaCard-Cwx_vbkJ.js";
import { t as S } from "./EmptyState-0x_3GxOz.js";
import { t as C } from "./Skeleton-DcwNpP2V.js";
import { n as w } from "./useMessages-CyjUQgsH.js";
// src/components/MediaRow.vue?vue&type=script&setup=true&lang.ts
var T = ["aria-label"], E = { class: "media-row__head" }, D = { class: "media-row__title" }, O = {
	key: 0,
	class: "media-row__count numeric"
}, k = { class: "media-row__action" }, A = {
	key: 0,
	class: "media-row__error",
	role: "alert"
}, j = ["aria-label"], M = { class: "media-row__skel-poster" }, ne = {
	key: 3,
	class: "media-row__viewport"
}, re = ["aria-label"], ie = ["aria-label"], ae = ["aria-label"], N = /*#__PURE__*/ b(/* @__PURE__ */ s({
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
	setup(s, { emit: b }) {
		let { t: N } = w(), P = s, F = b, I = t(() => !P.loading && !P.error && P.items.length === 0), L = t(() => P.hideWhenEmpty && I.value), R = d(null), z = d(!1), B = d(!0), V = d(!1), H = d(!1), U = d(!1), W = t(() => z.value && !H.value && !U.value), G = t(() => W.value && !B.value), K = t(() => W.value && !V.value);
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
		return l(() => {
			typeof window < "u" && typeof window.matchMedia == "function" && (Y = window.matchMedia("(prefers-reduced-motion: reduce)"), H.value = Y.matches, Y.addEventListener("change", Q), X = window.matchMedia("(pointer: coarse), (hover: none)"), U.value = X.matches, X.addEventListener("change", $)), typeof ResizeObserver < "u" && (Z = new ResizeObserver(() => q()), R.value && Z.observe(R.value)), typeof window < "u" && window.addEventListener("resize", q, { passive: !0 }), q();
		}), ee(() => {
			Y?.removeEventListener("change", Q), X?.removeEventListener("change", $), Z?.disconnect(), Z = null, typeof window < "u" && window.removeEventListener("resize", q);
		}), _(() => R.value, (e, t) => {
			Z && (t && Z.unobserve(t), e && Z.observe(e)), e && c(q);
		}), _(() => P.items.length, () => void c(q)), (t, c) => L.value ? r("", !0) : (u(), i("section", {
			key: 0,
			class: "media-row",
			"aria-label": s.title
		}, [a("div", E, [
			a("h2", D, m(s.title), 1),
			s.count == null ? r("", !0) : (u(), i("span", O, m(s.count.toLocaleString()), 1)),
			a("div", k, [p(t.$slots, "action", {}, void 0, !0)])
		]), s.error ? (u(), i("div", A, [a("span", null, m(s.error), 1), a("button", {
			type: "button",
			class: "media-row__retry",
			onClick: c[0] ||= (e) => F("retry")
		}, m(h(N)("common.retry")), 1)])) : s.loading && s.items.length === 0 ? (u(), i("div", {
			key: 1,
			class: "media-row__rail",
			role: "status",
			"aria-busy": "true",
			"aria-label": h(N)("common.loading")
		}, [(u(!0), i(e, null, f(s.skeletonCount, (e) => (u(), i("div", {
			key: e,
			class: "media-row__cell",
			"aria-hidden": "true"
		}, [a("div", M, [o(C, {
			variant: "rect",
			radius: "var(--radius-lg)",
			height: "100%"
		})]), o(C, {
			variant: "text",
			width: "80%"
		})]))), 128))], 8, j)) : I.value ? (u(), n(S, {
			key: 2,
			title: s.title,
			description: s.emptyText ?? "Nothing here yet."
		}, {
			default: te(() => [p(t.$slots, "empty", {}, void 0, !0)]),
			_: 3
		}, 8, ["title", "description"])) : (u(), i("div", ne, [
			v(a("button", {
				type: "button",
				class: "media-row__arrow media-row__arrow--prev",
				"aria-label": h(N)("common.scrollLeft"),
				onClick: c[1] ||= (e) => J(-1)
			}, [o(y, {
				name: "chevron-left",
				size: 24
			})], 8, re), [[g, G.value]]),
			a("ul", {
				ref_key: "railEl",
				ref: R,
				class: "media-row__rail",
				"aria-label": s.title,
				onScroll: q
			}, [(u(!0), i(e, null, f(s.items, (e) => (u(), i("li", {
				key: e.id,
				class: "media-row__cell"
			}, [o(x, {
				item: e,
				to: s.cardTo ? s.cardTo(e) : void 0,
				"can-match": s.canMatch,
				"fetch-priority": s.fetchPriority,
				onPlay: c[2] ||= (e) => F("play", e),
				onWatchlist: c[3] ||= (e) => F("watchlist", e),
				onInfo: c[4] ||= (e) => F("info", e),
				onMatch: c[5] ||= (e) => F("match", e),
				onMarkWatched: c[6] ||= (e) => F("mark-watched", e),
				onRefresh: c[7] ||= (e) => F("refresh", e),
				onChoosePoster: c[8] ||= (e) => F("choose-poster", e),
				onRemove: c[9] ||= (e) => F("remove", e),
				onEditMetadata: c[10] ||= (e) => F("edit-metadata", e),
				onExploreData: c[11] ||= (e) => F("explore-data", e)
			}, null, 8, [
				"item",
				"to",
				"can-match",
				"fetch-priority"
			])]))), 128))], 40, ie),
			v(a("button", {
				type: "button",
				class: "media-row__arrow media-row__arrow--next",
				"aria-label": h(N)("common.scrollRight"),
				onClick: c[12] ||= (e) => J(1)
			}, [o(y, {
				name: "chevron-right",
				size: 24
			})], 8, ae), [[g, K.value]])
		]))], 8, T));
	}
}), [["__scopeId", "data-v-702f7d9e"]]);
export { N as t };

//# sourceMappingURL=MediaRow-U0-zGg1o.js.map