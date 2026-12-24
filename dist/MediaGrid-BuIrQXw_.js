import { Fragment as e, Transition as t, computed as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as ee, createVNode as o, defineComponent as s, nextTick as c, normalizeClass as te, normalizeStyle as l, onBeforeUnmount as ne, onMounted as re, openBlock as u, ref as d, renderList as f, renderSlot as p, toDisplayString as m, unref as h, watch as g, withCtx as ie } from "vue";
import { t as ae } from "./MediaCard-BqVr0jY_.js";
import { d as _, f as v } from "./messages-DNOvS52D.js";
import { a as oe } from "./usePreferencesStore-DCF7U7J6.js";
import { n as se } from "./useMessages-CyjUQgsH.js";
import { c as ce, d as le, f as ue, i as de, l as et, o as tt, p as nt, r as rt, u as it } from "./virtual-grid-CmYMePGo.js";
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
}, rn = ["aria-label"], an = 16, y = /*#__PURE__*/ v(/* @__PURE__ */ s({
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
	setup(s, { expose: v, emit: y }) {
		let b = s, x = y, on = oe(), { t: S } = se(), C = n(() => b.cardSize ?? on.cardSize ?? 200), w = d(null), T = d(null), E = d(0), D = d(0), O = d(0), k = d(16), A = 0, j = 0;
		function M() {
			let e = w.value, t = typeof window < "u" ? window.innerHeight : 0;
			if (t > 0 && (D.value = t), e && typeof e.getBoundingClientRect == "function") {
				let t = e.getBoundingClientRect();
				t.width > 0 && (E.value = t.width), A = typeof window < "u" ? window.scrollY + t.top : 0;
			}
			if (typeof window < "u" && typeof document < "u" && typeof window.getComputedStyle == "function") {
				let e = Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize);
				Number.isFinite(e) && e > 0 && (k.value = e);
			}
		}
		function N() {
			let e = performance.now();
			if (e - j >= an) {
				j = e;
				let t = typeof window < "u" ? Math.max(0, window.scrollY - A) : 0;
				t !== O.value && (O.value = t, W.noteScroll());
			}
		}
		let P = 0;
		function F() {
			P ||= (typeof requestAnimationFrame == "function" ? requestAnimationFrame : (e) => setTimeout(() => e(0), 16))(() => {
				P = 0, M();
			});
		}
		let I = null, L = n(() => {
			let e = b.columns;
			return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.trunc(e) : null;
		}), R = n(() => {
			let e = b.rowHeight;
			return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : null;
		}), z = n(() => R.value !== null), B = n(() => L.value ?? de(E.value, C.value, 20)), V = n(() => R.value ?? tt(rt(E.value, B.value, 20), ue(k.value))), H = n(() => E.value > 0 && V.value > 0), sn = n(() => it(b.items.length, b.total)), U = n(() => ce({
			scrollTop: O.value,
			viewportHeight: D.value,
			rowHeight: V.value,
			columns: B.value,
			itemCount: sn.value,
			overscan: b.overscan
		})), cn = n(() => {
			if (!H.value) return b.items.map((e, t) => ({
				item: e,
				index: t
			}));
			let e = b.items, { startIndex: t, endIndex: n } = U.value;
			if (I && I.startIndex === t && I.endIndex === n && I.source === e) return I.items;
			let r = [];
			for (let i = t; i < n; i++) r.push({
				item: e[i] ?? null,
				index: i
			});
			return I = {
				startIndex: t,
				endIndex: n,
				source: e,
				items: r
			}, r;
		}), W = et();
		g(() => [
			b.loadingMore,
			b.items.length,
			b.hasMore
		], ([e, t, n]) => W.noteAppend({
			loadingMore: e,
			loadedCount: t,
			hasMore: n
		}), { immediate: !0 }), g(() => [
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
		let G;
		g(() => [
			H.value,
			U.value.startIndex,
			U.value.endIndex
		], ([e, t, n]) => {
			!e || n <= t || (clearTimeout(G), G = setTimeout(() => x("need-range", t, n), 120));
		}, { immediate: !0 });
		let K = n(() => z.value ? le(R.value ?? 0) : null), q = n(() => K.value === null ? {} : { gridAutoRows: `${K.value}px` }), ln = n(() => ({
			gridTemplateColumns: H.value || L.value !== null ? `repeat(${B.value}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(${C.value}px, 1fr))`,
			...q.value
		})), un = n(() => H.value ? { height: `${U.value.totalHeight}px` } : {}), dn = n(() => H.value ? {
			position: "absolute",
			top: "0",
			left: "0",
			right: "0",
			transform: `translateY(${U.value.padTop}px)`
		} : {}), er = n(() => ({
			gridTemplateColumns: L.value === null ? `repeat(auto-fill, minmax(${C.value}px, 1fr))` : `repeat(${B.value}, minmax(0, 1fr))`,
			...q.value
		})), J = n(() => K.value === null ? {} : { height: `${K.value}px` }), Y = n(() => b.gridRole ? "presentation" : void 0), tr = n(() => H.value && O.value > D.value * 1.5);
		function nr() {
			if (typeof window > "u") return;
			let e = typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			window.scrollTo?.({
				top: 0,
				behavior: e ? "auto" : "smooth"
			});
		}
		v({ scrollToIndex: function(e) {
			if (typeof window > "u") return;
			let t = Math.max(1, B.value), n = Math.floor(Math.max(0, e) / t) * V.value;
			window.scrollTo?.({
				top: Math.max(0, A + n),
				behavior: "auto"
			});
		} });
		let X = null;
		function Z() {
			X || typeof IntersectionObserver > "u" || (X = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && b.hasMore && !b.loading && !b.loadingMore && W.allowsEmission(b.paused) && x("load-more");
			}, { rootMargin: "400px 0px" }), T.value && X.observe(T.value));
		}
		function rr() {
			X?.disconnect(), X = null;
		}
		g(() => T.value, (e) => {
			rr(), e && (Z(), F());
		});
		let Q = null;
		function ir() {
			!Q && typeof ResizeObserver < "u" && w.value && (Q = new ResizeObserver(F), Q.observe(w.value));
		}
		function $() {
			Q?.disconnect(), Q = null;
		}
		return g(() => w.value, (e) => {
			$(), e && (ir(), F());
		}), re(() => {
			M(), typeof window < "u" && (window.addEventListener("scroll", N, { passive: !0 }), window.addEventListener("resize", F, { passive: !0 })), ir(), Z();
		}), ne(() => {
			typeof window < "u" && (window.removeEventListener("scroll", N), window.removeEventListener("resize", F)), P &&= (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(P) : clearTimeout(P), 0), clearTimeout(G), $(), rr();
		}), g(() => b.items.length, () => c(F)), g(() => b.gridRole, () => c(F)), (n, c) => (u(), i("div", {
			class: "media-grid-root",
			role: Y.value
		}, [s.loading && s.items.length === 0 ? (u(), i("div", {
			key: 0,
			class: te(["media-grid media-grid--skeleton", { paused: s.paused }]),
			style: l(er.value),
			role: "status",
			"aria-busy": "true",
			"aria-label": h(S)("media.loadingMedia")
		}, [(u(!0), i(e, null, f(s.skeletonCount, (t) => (u(), i("div", {
			key: t,
			class: "skel-card",
			style: l(J.value),
			"aria-hidden": "true"
		}, [z.value ? (u(), i("div", st)) : (u(), i(e, { key: 1 }, [
			c[0] ||= a("div", { class: "skel-poster" }, null, -1),
			c[1] ||= a("div", { class: "skel-title" }, null, -1),
			c[2] ||= a("div", { class: "skel-sub" }, null, -1)
		], 64))], 4))), 128))], 14, ot)) : s.items.length === 0 ? (u(), i("div", ct, [p(n.$slots, "empty", {}, () => [
			o(_, {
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
				style: l(un.value),
				role: Y.value
			}, [a("div", {
				class: "media-grid",
				style: l([ln.value, dn.value]),
				role: s.gridRole
			}, [(u(!0), i(e, null, f(cn.value, (t) => (u(), i(e, { key: t.item?.id ?? `skel-${t.index}` }, [t.item ? p(n.$slots, "card", {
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
				style: l(J.value),
				"aria-hidden": "true"
			}, [z.value ? (u(), i("div", tn)) : (u(), i(e, { key: 1 }, [
				c[3] ||= a("div", { class: "skel-poster" }, null, -1),
				c[4] ||= a("div", { class: "skel-title" }, null, -1),
				c[5] ||= a("div", { class: "skel-sub" }, null, -1)
			], 64))], 4))], 64))), 128))], 12, en)], 12, dt),
			s.loadingMore ? (u(), i("div", nn, [c[6] ||= a("span", {
				class: "media-grid-more__spinner",
				"aria-hidden": "true"
			}, null, -1), ee(" " + m(h(S)("media.loadingMore")), 1)])) : r("", !0),
			s.hasMore && !s.loadingMore ? (u(), i("div", {
				key: 1,
				ref_key: "sentinelEl",
				ref: T,
				class: "media-grid-sentinel",
				"aria-hidden": "true"
			}, null, 512)) : r("", !0)
		], 64)), o(t, { name: "media-grid-fade" }, {
			default: ie(() => [tr.value ? (u(), i("button", {
				key: 0,
				type: "button",
				class: "media-grid-top",
				"aria-label": h(S)("media.backToTop"),
				onClick: nr
			}, [o(_, { name: "arrow-up" })], 8, rn)) : r("", !0)]),
			_: 1
		})], 8, at));
	}
}), [["__scopeId", "data-v-8074162f"]]);
export { y as t };

//# sourceMappingURL=MediaGrid-BuIrQXw_.js.map