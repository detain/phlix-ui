import { Fragment as e, Transition as t, computed as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as ee, createVNode as o, defineComponent as s, nextTick as c, normalizeClass as te, normalizeStyle as l, onBeforeUnmount as ne, onMounted as re, openBlock as u, ref as d, renderList as ie, renderSlot as ae, toDisplayString as f, unref as p, watch as m, withCtx as oe } from "vue";
import { t as se } from "./MediaCard-Bz2w2yYp.js";
import { t as h } from "./Icon-CW9FfPUX.js";
import { a as ce } from "./usePreferencesStore-D5Y4DAKX.js";
import { n as le } from "./useMessages-Br-x7cJ8.js";
import { c as ue, d as de, f as et, h as tt, i as nt, l as rt, m as it, o as at, p as ot, r as st, u as ct } from "./virtual-grid-C-3fQQ5Q.js";
import { t as g } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MediaGrid.vue?vue&type=script&setup=true&lang.ts
var lt = ["role"], ut = ["aria-label"], dt = {
	key: 0,
	class: "skel-block"
}, en = {
	key: 1,
	class: "media-grid-empty",
	role: "status"
}, tn = { class: "media-grid-empty__title" }, nn = { class: "media-grid-empty__hint" }, rn = ["role"], an = ["role"], on = ["data-grid-index"], sn = {
	key: 0,
	class: "skel-block"
}, cn = {
	key: 0,
	class: "media-grid-more",
	role: "status",
	"aria-live": "polite"
}, ln = {
	key: 1,
	class: "media-grid-more media-grid-more--failed",
	role: "alert"
}, un = ["aria-label"], dn = 16, _ = "a[href], button, [tabindex]:not([tabindex=\"-1\"])", v = /*#__PURE__*/ g(/* @__PURE__ */ s({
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
	setup(s, { expose: g, emit: v }) {
		let y = s, b = v, er = ce(), { t: x } = le(), S = n(() => y.cardSize ?? er.cardSize ?? 200), C = d(null), w = d(null), T = d(0), E = d(0), D = d(0), O = d(16), k = d(1), A = 0, j = 0;
		function M() {
			let e = C.value, t = typeof window < "u" ? window.innerHeight : 0;
			if (t > 0 && (E.value = t), e && typeof e.getBoundingClientRect == "function") {
				let t = e.getBoundingClientRect();
				t.width > 0 && (T.value = t.width), A = typeof window < "u" ? window.scrollY + t.top : 0;
			}
			if (typeof window < "u" && typeof document < "u" && typeof window.getComputedStyle == "function") {
				let e = window.getComputedStyle(document.documentElement), t = Number.parseFloat(e.fontSize);
				Number.isFinite(t) && t > 0 && (O.value = t);
				let n = Number.parseFloat(e.getPropertyValue("--tv-type-scale"));
				k.value = Number.isFinite(n) && n > 0 ? n : 1;
			}
		}
		function N() {
			let e = performance.now();
			if (e - j >= dn) {
				j = e;
				let t = typeof window < "u" ? Math.max(0, window.scrollY - A) : 0;
				t !== D.value && (D.value = t, Y.noteScroll());
			}
		}
		let P = 0;
		function F() {
			P ||= (typeof requestAnimationFrame == "function" ? requestAnimationFrame : (e) => setTimeout(() => e(0), 16))(() => {
				P = 0, M();
			});
		}
		let I = null, L = n(() => {
			let e = y.columns;
			return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.trunc(e) : null;
		}), R = n(() => {
			let e = y.rowHeight;
			return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : null;
		}), z = n(() => R.value !== null), B = n(() => L.value ?? nt(T.value, S.value, 20)), V = n(() => R.value ?? at(st(T.value, B.value, 20), et(O.value, k.value))), H = n(() => T.value > 0 && V.value > 0), tr = n(() => ct(y.items.length, y.total)), nr = n(() => ({
			scrollTop: D.value,
			viewportHeight: E.value,
			rowHeight: V.value,
			columns: B.value,
			itemCount: tr.value,
			overscan: y.overscan
		})), U = n(() => ue(nr.value)), W = n(() => {
			if (!H.value) return y.items.map((e, t) => ({
				item: e ?? null,
				index: t
			}));
			let e = y.items, { startIndex: t, endIndex: n } = U.value;
			if (I && I.startIndex === t && I.endIndex === n && I.source === e && rr(I.band, e, t, n)) return I.items;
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
		function rr(e, t, n, r) {
			for (let i = n; i < r; i++) if (e[i - n] !== t[i]) return !1;
			return !0;
		}
		let G = d(null), K = d(null), q = d(null), J = null;
		function ir(e) {
			let t = e instanceof Element ? e : null;
			if (!t) return null;
			let n = t.closest("[data-grid-index]");
			if (n) {
				let e = Number.parseInt(n.getAttribute("data-grid-index") ?? "", 10);
				if (Number.isFinite(e)) return e;
			}
			let r = K.value;
			if (!r || !r.contains(t)) return null;
			let i = t;
			for (; i && i.parentElement !== r;) i = i.parentElement;
			if (!i) return null;
			let a = Array.from(r.children).indexOf(i);
			return a >= 0 ? W.value[a]?.index ?? null : null;
		}
		function ar(e) {
			let t = ir(e.target);
			t !== null && (q.value = t, J = null);
		}
		function or(e) {
			let t = e.relatedTarget;
			t && G.value?.contains(t) || (q.value = null, t && (J = null));
		}
		function sr(e) {
			let t = G.value;
			if (!t) return;
			let n = e.target instanceof Node ? e.target : null;
			n && t.contains(n) || (J = null, q.value = null);
		}
		function cr(e) {
			let t = K.value, n = t?.querySelector(`[data-grid-index="${e}"]`);
			if (n) return n;
			if (!t) return null;
			let r = W.value.findIndex((t) => t.index === e);
			return r >= 0 ? Array.from(t.children)[r] ?? null : null;
		}
		function lr(e) {
			let t = cr(e);
			if (!t) return !1;
			let n = t.querySelector(_) ?? (t.matches(_) ? t : null);
			return n ? (n.focus({ preventScroll: !0 }), !0) : !1;
		}
		function ur() {
			c(() => {
				J !== null && lr(J) && (J = null);
			});
		}
		m(() => [U.value.startIndex, U.value.endIndex], ([e, t]) => {
			let n = ot({
				focusIndex: q.value,
				startIndex: e,
				endIndex: t,
				visibleEndIndex: tt(nr.value)
			});
			n !== null && n !== q.value && (J = n, ur());
		}), m(() => W.value, () => {
			J !== null && ur();
		});
		let Y = rt(), dr = d(!1);
		m(() => [
			y.loadingMore,
			y.items.length,
			y.hasMore
		], ([e, t, n]) => {
			Y.noteAppend({
				loadingMore: e,
				loadedCount: t,
				hasMore: n
			}), dr.value = Y.appendFailed();
		}, { immediate: !0 });
		function ei() {
			Y.noteScroll(), b("load-more");
		}
		m(() => [
			U.value.endIndex,
			y.items.length,
			y.hasMore,
			y.loading,
			y.loadingMore,
			y.paused
		], ([e, t, n, r, i, a]) => {
			H.value && Y.allowsEmission(a) && it(e, t, {
				hasMore: n,
				loading: r,
				loadingMore: i
			}) && b("load-more");
		});
		let X;
		m(() => [
			H.value,
			U.value.startIndex,
			U.value.endIndex
		], ([e, t, n]) => {
			!e || n <= t || (clearTimeout(X), X = setTimeout(() => b("need-range", t, n), 120));
		}, { immediate: !0 });
		let Z = n(() => z.value ? de(R.value ?? 0) : null), ti = n(() => Z.value === null ? {} : { gridAutoRows: `${Z.value}px` }), ni = n(() => ({
			gridTemplateColumns: H.value || L.value !== null ? `repeat(${B.value}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(${S.value}px, 1fr))`,
			...ti.value
		})), ri = n(() => H.value ? { height: `${U.value.totalHeight}px` } : {}), ii = n(() => H.value ? {
			position: "absolute",
			top: "0",
			left: "0",
			right: "0",
			transform: `translateY(${U.value.padTop}px)`
		} : {}), ai = n(() => ({
			gridTemplateColumns: L.value === null ? `repeat(auto-fill, minmax(${S.value}px, 1fr))` : `repeat(${B.value}, minmax(0, 1fr))`,
			...ti.value
		})), oi = n(() => Z.value === null ? {} : { height: `${Z.value}px` }), si = n(() => y.gridRole ? "presentation" : void 0), ci = n(() => H.value && D.value > E.value * 1.5);
		function li() {
			if (typeof window > "u") return;
			let e = typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			window.scrollTo?.({
				top: 0,
				behavior: e ? "auto" : "smooth"
			});
		}
		g({
			scrollToIndex: function(e) {
				if (typeof window > "u") return;
				let t = Math.max(1, B.value), n = Math.floor(Math.max(0, e) / t) * V.value;
				window.scrollTo?.({
					top: Math.max(0, A + n),
					behavior: "auto"
				});
			},
			focusIndex: q
		});
		let Q = null;
		function ui() {
			Q || typeof IntersectionObserver > "u" || (Q = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && y.hasMore && !y.loading && !y.loadingMore && Y.allowsEmission(y.paused) && b("load-more");
			}, { rootMargin: "400px 0px" }), w.value && Q.observe(w.value));
		}
		function di() {
			Q?.disconnect(), Q = null;
		}
		m(() => w.value, (e) => {
			di(), e && (ui(), F());
		});
		let $ = null;
		function ea() {
			!$ && typeof ResizeObserver < "u" && C.value && ($ = new ResizeObserver(F), $.observe(C.value));
		}
		function ta() {
			$?.disconnect(), $ = null;
		}
		return m(() => C.value, (e) => {
			ta(), e && (ea(), F());
		}), re(() => {
			M(), typeof window < "u" && (window.addEventListener("scroll", N, { passive: !0 }), window.addEventListener("resize", F, { passive: !0 }), document.addEventListener("focusin", sr)), ea(), ui();
		}), ne(() => {
			typeof window < "u" && (window.removeEventListener("scroll", N), window.removeEventListener("resize", F)), typeof document < "u" && document.removeEventListener("focusin", sr), P &&= (typeof P == "number" ? cancelAnimationFrame(P) : clearTimeout(P), 0), clearTimeout(X), ta(), di();
		}), m(() => y.items.length, () => c(F)), m(() => y.gridRole, () => c(F)), (n, c) => (u(), i("div", {
			ref_key: "rootEl",
			ref: G,
			class: "media-grid-root",
			role: si.value,
			onFocusin: ar,
			onFocusout: or
		}, [s.loading && s.items.length === 0 ? (u(), i("div", {
			key: 0,
			class: te(["media-grid media-grid--skeleton", { paused: s.paused }]),
			style: l(ai.value),
			role: "status",
			"aria-busy": "true",
			"aria-label": p(x)("media.loadingMedia")
		}, [(u(!0), i(e, null, ie(s.skeletonCount, (t) => (u(), i("div", {
			key: t,
			class: "skel-card",
			style: l(oi.value),
			"aria-hidden": "true"
		}, [z.value ? (u(), i("div", dt)) : (u(), i(e, { key: 1 }, [
			c[0] ||= a("div", { class: "skel-poster" }, null, -1),
			c[1] ||= a("div", { class: "skel-title" }, null, -1),
			c[2] ||= a("div", { class: "skel-sub" }, null, -1)
		], 64))], 4))), 128))], 14, ut)) : s.items.length === 0 ? (u(), i("div", en, [ae(n.$slots, "empty", {}, () => [
			o(h, {
				name: "film",
				class: "media-grid-empty__icon"
			}),
			a("p", tn, f(p(x)("library.noMediaTitle")), 1),
			a("p", nn, f(p(x)("library.noMediaHint")), 1)
		], !0)])) : (u(), i(e, { key: 2 }, [
			a("div", {
				ref_key: "sizerEl",
				ref: C,
				class: "media-grid-sizer",
				style: l(ri.value),
				role: si.value
			}, [a("div", {
				ref_key: "gridEl",
				ref: K,
				class: "media-grid",
				style: l([ni.value, ii.value]),
				role: s.gridRole
			}, [(u(!0), i(e, null, ie(W.value, (t) => (u(), i(e, { key: t.item?.id ?? `skel-${t.index}` }, [t.item ? ae(n.$slots, "card", {
				item: t.item,
				index: t.index
			}, () => [o(se, {
				item: t.item,
				"data-grid-index": t.index,
				"can-match": s.canMatch,
				onPlay: (e) => b("play", t.item),
				onWatchlist: (e) => b("watchlist", t.item),
				onInfo: (e) => b("info", t.item),
				onMatch: (e) => b("match", t.item),
				onMarkWatched: (e) => b("mark-watched", t.item),
				onRefresh: (e) => b("refresh", t.item),
				onChoosePoster: (e) => b("choose-poster", t.item),
				onRemove: (e) => b("remove", t.item),
				onEditMetadata: (e) => b("edit-metadata", t.item),
				onExploreData: (e) => b("explore-data", t.item)
			}, null, 8, [
				"item",
				"data-grid-index",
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
				"data-grid-index": t.index,
				style: l(oi.value),
				"aria-hidden": "true"
			}, [z.value ? (u(), i("div", sn)) : (u(), i(e, { key: 1 }, [
				c[3] ||= a("div", { class: "skel-poster" }, null, -1),
				c[4] ||= a("div", { class: "skel-title" }, null, -1),
				c[5] ||= a("div", { class: "skel-sub" }, null, -1)
			], 64))], 12, on))], 64))), 128))], 12, an)], 12, rn),
			s.loadingMore ? (u(), i("div", cn, [c[6] ||= a("span", {
				class: "media-grid-more__spinner",
				"aria-hidden": "true"
			}, null, -1), ee(" " + f(p(x)("media.loadingMore")), 1)])) : dr.value ? (u(), i("div", ln, [
				o(h, {
					name: "alert-circle",
					class: "media-grid-more__failed-icon",
					"aria-hidden": "true"
				}),
				a("span", null, f(p(x)("media.loadMoreFailed")), 1),
				a("button", {
					type: "button",
					class: "media-grid-retry",
					onClick: ei
				}, f(p(x)("common.retry")), 1)
			])) : r("", !0),
			s.hasMore && !s.loadingMore ? (u(), i("div", {
				key: 2,
				ref_key: "sentinelEl",
				ref: w,
				class: "media-grid-sentinel",
				"aria-hidden": "true"
			}, null, 512)) : r("", !0)
		], 64)), o(t, { name: "media-grid-fade" }, {
			default: oe(() => [ci.value ? (u(), i("button", {
				key: 0,
				type: "button",
				class: "media-grid-top",
				"aria-label": p(x)("media.backToTop"),
				onClick: li
			}, [o(h, { name: "arrow-up" })], 8, un)) : r("", !0)]),
			_: 1
		})], 40, lt));
	}
}), [["__scopeId", "data-v-050f7981"]]);
export { v as t };

//# sourceMappingURL=MediaGrid-C54j7mef.js.map