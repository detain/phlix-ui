import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as s, nextTick as c, onBeforeUnmount as ee, onMounted as l, openBlock as u, ref as d, renderList as f, renderSlot as p, toDisplayString as m, unref as h, vShow as g, watch as _, withCtx as te, withDirectives as v } from "vue";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as ne } from "./MediaCard-BiGAUY58.js";
import { t as b } from "./EmptyState-C0b6xKuh.js";
import { t as x } from "./Skeleton-BYvmo4Wh.js";
import { n as re } from "./useMessages-DQ3mfOpP.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MediaRow.vue?vue&type=script&setup=true&lang.ts
var C = ["aria-label"], w = { class: "media-row__head" }, T = { class: "media-row__title" }, E = {
	key: 0,
	class: "media-row__count numeric"
}, D = { class: "media-row__action" }, O = {
	key: 0,
	class: "media-row__error",
	role: "alert"
}, k = ["aria-label"], A = { class: "media-row__skel-poster" }, j = {
	key: 3,
	class: "media-row__viewport"
}, ie = ["aria-label"], ae = ["aria-label"], M = ["aria-label"], N = /*#__PURE__*/ S(/* @__PURE__ */ s({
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
	setup(s, { emit: S }) {
		let { t: N } = re(), P = s, F = S, I = t(() => !P.loading && !P.error && P.items.length === 0), L = t(() => P.hideWhenEmpty && I.value), R = d(null), z = d(!1), B = d(!0), V = d(!1), H = d(!1), U = d(!1), W = t(() => z.value && !H.value && !U.value), G = t(() => W.value && !B.value), K = t(() => W.value && !V.value);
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
		}, [a("div", w, [
			a("h2", T, m(s.title), 1),
			s.count == null ? r("", !0) : (u(), i("span", E, m(s.count.toLocaleString()), 1)),
			a("div", D, [p(t.$slots, "action", {}, void 0, !0)])
		]), s.error ? (u(), i("div", O, [a("span", null, m(s.error), 1), a("button", {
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
		}, [a("div", A, [o(x, {
			variant: "rect",
			radius: "var(--radius-lg)",
			height: "100%"
		})]), o(x, {
			variant: "text",
			width: "80%"
		})]))), 128))], 8, k)) : I.value ? (u(), n(b, {
			key: 2,
			title: s.title,
			description: s.emptyText ?? "Nothing here yet."
		}, {
			default: te(() => [p(t.$slots, "empty", {}, void 0, !0)]),
			_: 3
		}, 8, ["title", "description"])) : (u(), i("div", j, [
			v(a("button", {
				type: "button",
				class: "media-row__arrow media-row__arrow--prev",
				"aria-label": h(N)("common.scrollLeft"),
				onClick: c[1] ||= (e) => J(-1)
			}, [o(y, {
				name: "chevron-left",
				size: 24
			})], 8, ie), [[g, G.value]]),
			a("ul", {
				ref_key: "railEl",
				ref: R,
				class: "media-row__rail",
				"aria-label": s.title,
				onScroll: q
			}, [(u(!0), i(e, null, f(s.items, (e) => (u(), i("li", {
				key: e.id,
				class: "media-row__cell"
			}, [o(ne, {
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
			])]))), 128))], 40, ae),
			v(a("button", {
				type: "button",
				class: "media-row__arrow media-row__arrow--next",
				"aria-label": h(N)("common.scrollRight"),
				onClick: c[12] ||= (e) => J(1)
			}, [o(y, {
				name: "chevron-right",
				size: 24
			})], 8, M), [[g, K.value]])
		]))], 8, C));
	}
}), [["__scopeId", "data-v-702f7d9e"]]);
export { N as t };

//# sourceMappingURL=MediaRow-D-EXK1Hg.js.map