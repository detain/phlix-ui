import { Fragment as e, Transition as t, computed as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as ee, createVNode as o, defineComponent as s, nextTick as c, normalizeClass as te, normalizeStyle as l, onBeforeUnmount as ne, onMounted as re, openBlock as u, ref as d, renderList as f, renderSlot as p, toDisplayString as m, unref as h, watch as g, withCtx as ie } from "vue";
import { t as ae } from "./MediaCard-D0ehvaLL.js";
import { n as _, t as v } from "./Icon-CkPyiVbe.js";
import { a as oe } from "./usePreferencesStore-mpfVu2sR.js";
import { n as se } from "./useMessages-CcIAZYvI.js";
import { c as ce, d as le, f as ue, i as de, l as et, o as tt, p as nt, r as rt, u as it } from "./virtual-grid-W74s8m_F.js";
// src/components/MediaGrid.vue?vue&type=script&setup=true&lang.ts
var at = ["role"], ot = ["aria-label"], st = {
	key: 0,
	class: "skel-block"
}, ct = {
	key: 1,
	class: "media-grid-empty",
	role: "status"
}, lt = { class: "media-grid-empty__title" }, ut = { class: "media-grid-empty__hint" }, dt = ["role"], en = ["role"], tn = {
	key: 0,
	class: "skel-block"
}, nn = {
	key: 0,
	class: "media-grid-more",
	role: "status",
	"aria-live": "polite"
}, rn = {
	key: 1,
	class: "media-grid-more media-grid-more--failed",
	role: "alert"
}, an = ["aria-label"], on = 16, y = /*#__PURE__*/ _(/* @__PURE__ */ s({
	__name: "MediaGrid",
	props: {
		items: {},
		total: {},
		loading: {
			type: Boolean,
			default: !1
		},
		loadingMore: {
			type: Boolean,
			default: !1
		},
		hasMore: {
			type: Boolean,
			default: !1
		},
		paused: {
			type: Boolean,
			default: !1
		},
		cardSize: {},
		columns: {},
		rowHeight: {},
		gridRole: {},
		skeletonCount: { default: 18 },
		overscan: { default: 2 },
		canMatch: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"load-more",
		"need-range",
		"play",
		"watchlist",
		"info",
		"match",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data"
	],
	setup(s, { expose: _, emit: y }) {
		let b = s, x = y, sn = oe(), { t: S } = se(), C = n(() => b.cardSize ?? sn.cardSize ?? 200), w = d(null), T = d(null), E = d(0), D = d(0), O = d(0), k = d(16), A = d(1), j = 0, M = 0;
		function cn() {
			let e = w.value, t = typeof window < "u" ? window.innerHeight : 0;
			if (t > 0 && (D.value = t), e && typeof e.getBoundingClientRect == "function") {
				let t = e.getBoundingClientRect();
				t.width > 0 && (E.value = t.width), j = typeof window < "u" ? window.scrollY + t.top : 0;
			}
			if (typeof window < "u" && typeof document < "u" && typeof window.getComputedStyle == "function") {
				let e = window.getComputedStyle(document.documentElement), t = Number.parseFloat(e.fontSize);
				Number.isFinite(t) && t > 0 && (k.value = t);
				let n = Number.parseFloat(e.getPropertyValue("--tv-type-scale"));
				A.value = Number.isFinite(n) && n > 0 ? n : 1;
			}
		}
		function N() {
			let e = performance.now();
			if (e - M >= on) {
				M = e;
				let t = typeof window < "u" ? Math.max(0, window.scrollY - j) : 0;
				t !== O.value && (O.value = t, W.noteScroll());
			}
		}
		let P = 0;
		function F() {
			P ||= (typeof requestAnimationFrame == "function" ? requestAnimationFrame : (e) => setTimeout(() => e(0), 16))(() => {
				P = 0, cn();
			});
		}
		let I = null, L = n(() => {
			let e = b.columns;
			return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.trunc(e) : null;
		}), R = n(() => {
			let e = b.rowHeight;
			return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : null;
		}), z = n(() => R.value !== null), B = n(() => L.value ?? de(E.value, C.value, 20)), V = n(() => R.value ?? tt(rt(E.value, B.value, 20), ue(k.value, A.value))), H = n(() => E.value > 0 && V.value > 0), ln = n(() => it(b.items.length, b.total)), U = n(() => ce({
			scrollTop: O.value,
			viewportHeight: D.value,
			rowHeight: V.value,
			columns: B.value,
			itemCount: ln.value,
			overscan: b.overscan
		})), un = n(() => {
			if (!H.value) return b.items.map((e, t) => ({
				item: e ?? null,
				index: t
			}));
			let e = b.items, { startIndex: t, endIndex: n } = U.value;
			if (I && I.startIndex === t && I.endIndex === n && I.source === e && dn(I.band, e, t, n)) return I.items;
			let r = [], i = [];
			for (let a = t; a < n; a++) {
				let t = e[a];
				i.push(t), r.push({
					item: t ?? null,
					index: a
				});
			}
			return I = {
				startIndex: t,
				endIndex: n,
				source: e,
				band: i,
				items: r
			}, r;
		});
		function dn(e, t, n, r) {
			for (let i = n; i < r; i++) if (e[i - n] !== t[i]) return !1;
			return !0;
		}
		let W = et(), G = d(!1);
		g(() => [
			b.loadingMore,
			b.items.length,
			b.hasMore
		], ([e, t, n]) => {
			W.noteAppend({
				loadingMore: e,
				loadedCount: t,
				hasMore: n
			}), G.value = W.appendFailed();
		}, { immediate: !0 });
		function er() {
			W.noteScroll(), x("load-more");
		}
		g(() => [
			U.value.endIndex,
			b.items.length,
			b.hasMore,
			b.loading,
			b.loadingMore,
			b.paused
		], ([e, t, n, r, i, a]) => {
			H.value && W.allowsEmission(a) && nt(e, t, {
				hasMore: n,
				loading: r,
				loadingMore: i
			}) && x("load-more");
		});
		let K;
		g(() => [
			H.value,
			U.value.startIndex,
			U.value.endIndex
		], ([e, t, n]) => {
			!e || n <= t || (clearTimeout(K), K = setTimeout(() => x("need-range", t, n), 120));
		}, { immediate: !0 });
		let q = n(() => z.value ? le(R.value ?? 0) : null), J = n(() => q.value === null ? {} : { gridAutoRows: `${q.value}px` }), tr = n(() => ({
			gridTemplateColumns: H.value || L.value !== null ? `repeat(${B.value}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(${C.value}px, 1fr))`,
			...J.value
		})), nr = n(() => H.value ? { height: `${U.value.totalHeight}px` } : {}), rr = n(() => H.value ? {
			position: "absolute",
			top: "0",
			left: "0",
			right: "0",
			transform: `translateY(${U.value.padTop}px)`
		} : {}), ir = n(() => ({
			gridTemplateColumns: L.value === null ? `repeat(auto-fill, minmax(${C.value}px, 1fr))` : `repeat(${B.value}, minmax(0, 1fr))`,
			...J.value
		})), Y = n(() => q.value === null ? {} : { height: `${q.value}px` }), X = n(() => b.gridRole ? "presentation" : void 0), ar = n(() => H.value && O.value > D.value * 1.5);
		function or() {
			if (typeof window > "u") return;
			let e = typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			window.scrollTo?.({
				top: 0,
				behavior: e ? "auto" : "smooth"
			});
		}
		_({ scrollToIndex: function(e) {
			if (typeof window > "u") return;
			let t = Math.max(1, B.value), n = Math.floor(Math.max(0, e) / t) * V.value;
			window.scrollTo?.({
				top: Math.max(0, j + n),
				behavior: "auto"
			});
		} });
		let Z = null;
		function Q() {
			Z || typeof IntersectionObserver > "u" || (Z = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && b.hasMore && !b.loading && !b.loadingMore && W.allowsEmission(b.paused) && x("load-more");
			}, { rootMargin: "400px 0px" }), T.value && Z.observe(T.value));
		}
		function sr() {
			Z?.disconnect(), Z = null;
		}
		g(() => T.value, (e) => {
			sr(), e && (Q(), F());
		});
		let $ = null;
		function cr() {
			!$ && typeof ResizeObserver < "u" && w.value && ($ = new ResizeObserver(F), $.observe(w.value));
		}
		function lr() {
			$?.disconnect(), $ = null;
		}
		return g(() => w.value, (e) => {
			lr(), e && (cr(), F());
		}), re(() => {
			cn(), typeof window < "u" && (window.addEventListener("scroll", N, { passive: !0 }), window.addEventListener("resize", F, { passive: !0 })), cr(), Q();
		}), ne(() => {
			typeof window < "u" && (window.removeEventListener("scroll", N), window.removeEventListener("resize", F)), P &&= (typeof P == "number" ? cancelAnimationFrame(P) : clearTimeout(P), 0), clearTimeout(K), lr(), sr();
		}), g(() => b.items.length, () => c(F)), g(() => b.gridRole, () => c(F)), (n, c) => (u(), i("div", {
			class: "media-grid-root",
			role: X.value
		}, [s.loading && s.items.length === 0 ? (u(), i("div", {
			key: 0,
			class: te(["media-grid media-grid--skeleton", { paused: s.paused }]),
			style: l(ir.value),
			role: "status",
			"aria-busy": "true",
			"aria-label": h(S)("media.loadingMedia")
		}, [(u(!0), i(e, null, f(s.skeletonCount, (t) => (u(), i("div", {
			key: t,
			class: "skel-card",
			style: l(Y.value),
			"aria-hidden": "true"
		}, [z.value ? (u(), i("div", st)) : (u(), i(e, { key: 1 }, [
			c[0] ||= a("div", { class: "skel-poster" }, null, -1),
			c[1] ||= a("div", { class: "skel-title" }, null, -1),
			c[2] ||= a("div", { class: "skel-sub" }, null, -1)
		], 64))], 4))), 128))], 14, ot)) : s.items.length === 0 ? (u(), i("div", ct, [p(n.$slots, "empty", {}, () => [
			o(v, {
				name: "film",
				class: "media-grid-empty__icon"
			}),
			a("p", lt, m(h(S)("library.noMediaTitle")), 1),
			a("p", ut, m(h(S)("library.noMediaHint")), 1)
		], !0)])) : (u(), i(e, { key: 2 }, [
			a("div", {
				ref_key: "sizerEl",
				ref: w,
				class: "media-grid-sizer",
				style: l(nr.value),
				role: X.value
			}, [a("div", {
				class: "media-grid",
				style: l([tr.value, rr.value]),
				role: s.gridRole
			}, [(u(!0), i(e, null, f(un.value, (t) => (u(), i(e, { key: t.item?.id ?? `skel-${t.index}` }, [t.item ? p(n.$slots, "card", {
				item: t.item,
				index: t.index
			}, () => [o(ae, {
				item: t.item,
				"can-match": s.canMatch,
				onPlay: (e) => x("play", t.item),
				onWatchlist: (e) => x("watchlist", t.item),
				onInfo: (e) => x("info", t.item),
				onMatch: (e) => x("match", t.item),
				onMarkWatched: (e) => x("mark-watched", t.item),
				onRefresh: (e) => x("refresh", t.item),
				onChoosePoster: (e) => x("choose-poster", t.item),
				onRemove: (e) => x("remove", t.item),
				onEditMetadata: (e) => x("edit-metadata", t.item),
				onExploreData: (e) => x("explore-data", t.item)
			}, null, 8, [
				"item",
				"can-match",
				"onPlay",
				"onWatchlist",
				"onInfo",
				"onMatch",
				"onMarkWatched",
				"onRefresh",
				"onChoosePoster",
				"onRemove",
				"onEditMetadata",
				"onExploreData"
			])], !0, 0) : (u(), i("div", {
				key: 1,
				class: "skel-card",
				style: l(Y.value),
				"aria-hidden": "true"
			}, [z.value ? (u(), i("div", tn)) : (u(), i(e, { key: 1 }, [
				c[3] ||= a("div", { class: "skel-poster" }, null, -1),
				c[4] ||= a("div", { class: "skel-title" }, null, -1),
				c[5] ||= a("div", { class: "skel-sub" }, null, -1)
			], 64))], 4))], 64))), 128))], 12, en)], 12, dt),
			s.loadingMore ? (u(), i("div", nn, [c[6] ||= a("span", {
				class: "media-grid-more__spinner",
				"aria-hidden": "true"
			}, null, -1), ee(" " + m(h(S)("media.loadingMore")), 1)])) : G.value ? (u(), i("div", rn, [
				o(v, {
					name: "alert-circle",
					class: "media-grid-more__failed-icon",
					"aria-hidden": "true"
				}),
				a("span", null, m(h(S)("media.loadMoreFailed")), 1),
				a("button", {
					type: "button",
					class: "media-grid-retry",
					onClick: er
				}, m(h(S)("common.retry")), 1)
			])) : r("", !0),
			s.hasMore && !s.loadingMore ? (u(), i("div", {
				key: 2,
				ref_key: "sentinelEl",
				ref: T,
				class: "media-grid-sentinel",
				"aria-hidden": "true"
			}, null, 512)) : r("", !0)
		], 64)), o(t, { name: "media-grid-fade" }, {
			default: ie(() => [ar.value ? (u(), i("button", {
				key: 0,
				type: "button",
				class: "media-grid-top",
				"aria-label": h(S)("media.backToTop"),
				onClick: or
			}, [o(v, { name: "arrow-up" })], 8, an)) : r("", !0)]),
			_: 1
		})], 8, at));
	}
}), [["__scopeId", "data-v-bdc5ce04"]]);
export { y as t };

//# sourceMappingURL=MediaGrid-BH-ZaW3Q.js.map