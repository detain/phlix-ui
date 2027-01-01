import { Fragment as e, Transition as t, computed as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as ee, createVNode as o, defineComponent as s, nextTick as c, normalizeClass as te, normalizeStyle as l, onBeforeUnmount as ne, onMounted as re, openBlock as u, ref as d, renderList as f, renderSlot as p, toDisplayString as m, unref as h, watch as g, withCtx as ie } from "vue";
import { t as ae } from "./MediaCard-D0ehvaLL.js";
import { n as oe, t as _ } from "./Icon-CkPyiVbe.js";
import { a as se } from "./usePreferencesStore-mpfVu2sR.js";
import { n as ce } from "./useMessages-CcIAZYvI.js";
import { c as le, d as ue, f as de, i as et, l as tt, m as nt, o as rt, p as it, r as at, u as ot } from "./virtual-grid-CuuwzqeS.js";
// src/components/MediaGrid.vue?vue&type=script&setup=true&lang.ts
var st = ["role"], ct = ["aria-label"], lt = {
	key: 0,
	class: "skel-block"
}, ut = {
	key: 1,
	class: "media-grid-empty",
	role: "status"
}, dt = { class: "media-grid-empty__title" }, en = { class: "media-grid-empty__hint" }, tn = ["role"], nn = ["role"], rn = ["data-grid-index"], an = {
	key: 0,
	class: "skel-block"
}, on = {
	key: 0,
	class: "media-grid-more",
	role: "status",
	"aria-live": "polite"
}, sn = {
	key: 1,
	class: "media-grid-more media-grid-more--failed",
	role: "alert"
}, cn = ["aria-label"], ln = 16, v = "a[href], button, [tabindex]:not([tabindex=\"-1\"])", y = /*#__PURE__*/ oe(/* @__PURE__ */ s({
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
	setup(s, { expose: oe, emit: y }) {
		let b = s, x = y, un = se(), { t: S } = ce(), C = n(() => b.cardSize ?? un.cardSize ?? 200), w = d(null), T = d(null), E = d(0), D = d(0), O = d(0), k = d(16), A = d(1), j = 0, M = 0;
		function N() {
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
		function P() {
			let e = performance.now();
			if (e - M >= ln) {
				M = e;
				let t = typeof window < "u" ? Math.max(0, window.scrollY - j) : 0;
				t !== O.value && (O.value = t, J.noteScroll());
			}
		}
		let F = 0;
		function I() {
			F ||= (typeof requestAnimationFrame == "function" ? requestAnimationFrame : (e) => setTimeout(() => e(0), 16))(() => {
				F = 0, N();
			});
		}
		let L = null, R = n(() => {
			let e = b.columns;
			return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.trunc(e) : null;
		}), z = n(() => {
			let e = b.rowHeight;
			return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : null;
		}), B = n(() => z.value !== null), V = n(() => R.value ?? et(E.value, C.value, 20)), H = n(() => z.value ?? rt(at(E.value, V.value, 20), de(k.value, A.value))), U = n(() => E.value > 0 && H.value > 0), dn = n(() => ot(b.items.length, b.total)), W = n(() => le({
			scrollTop: O.value,
			viewportHeight: D.value,
			rowHeight: H.value,
			columns: V.value,
			itemCount: dn.value,
			overscan: b.overscan
		})), er = n(() => {
			if (!U.value) return b.items.map((e, t) => ({
				item: e ?? null,
				index: t
			}));
			let e = b.items, { startIndex: t, endIndex: n } = W.value;
			if (L && L.startIndex === t && L.endIndex === n && L.source === e && tr(L.band, e, t, n)) return L.items;
			let r = [], i = [];
			for (let a = t; a < n; a++) {
				let t = e[a];
				i.push(t), r.push({
					item: t ?? null,
					index: a
				});
			}
			return L = {
				startIndex: t,
				endIndex: n,
				source: e,
				band: i,
				items: r
			}, r;
		});
		function tr(e, t, n, r) {
			for (let i = n; i < r; i++) if (e[i - n] !== t[i]) return !1;
			return !0;
		}
		let G = d(null), K = d(null), q = null;
		function nr(e) {
			let t = (e instanceof Element ? e : null)?.closest("[data-grid-index]");
			if (!t) return null;
			let n = Number.parseInt(t.getAttribute("data-grid-index") ?? "", 10);
			return Number.isFinite(n) ? n : null;
		}
		function rr(e) {
			let t = nr(e.target);
			t !== null && (K.value = t, q = null);
		}
		function ir(e) {
			let t = e.relatedTarget;
			t && G.value?.contains(t) || (K.value = null);
		}
		function ar(e) {
			let t = G.value?.querySelector(`[data-grid-index="${e}"]`);
			if (!t) return !1;
			let n = t.querySelector(v) ?? (t.matches(v) ? t : null);
			return n ? (n.focus(), !0) : !1;
		}
		function or() {
			c(() => {
				q !== null && ar(q) && (q = null);
			});
		}
		g(() => [W.value.startIndex, W.value.endIndex], ([e, t]) => {
			let n = it({
				focusIndex: K.value,
				startIndex: e,
				endIndex: t
			});
			n !== null && n !== K.value && (q = n, or());
		}), g(() => er.value, () => {
			q !== null && or();
		});
		let J = tt(), sr = d(!1);
		g(() => [
			b.loadingMore,
			b.items.length,
			b.hasMore
		], ([e, t, n]) => {
			J.noteAppend({
				loadingMore: e,
				loadedCount: t,
				hasMore: n
			}), sr.value = J.appendFailed();
		}, { immediate: !0 });
		function cr() {
			J.noteScroll(), x("load-more");
		}
		g(() => [
			W.value.endIndex,
			b.items.length,
			b.hasMore,
			b.loading,
			b.loadingMore,
			b.paused
		], ([e, t, n, r, i, a]) => {
			U.value && J.allowsEmission(a) && nt(e, t, {
				hasMore: n,
				loading: r,
				loadingMore: i
			}) && x("load-more");
		});
		let Y;
		g(() => [
			U.value,
			W.value.startIndex,
			W.value.endIndex
		], ([e, t, n]) => {
			!e || n <= t || (clearTimeout(Y), Y = setTimeout(() => x("need-range", t, n), 120));
		}, { immediate: !0 });
		let X = n(() => B.value ? ue(z.value ?? 0) : null), lr = n(() => X.value === null ? {} : { gridAutoRows: `${X.value}px` }), ur = n(() => ({
			gridTemplateColumns: U.value || R.value !== null ? `repeat(${V.value}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(${C.value}px, 1fr))`,
			...lr.value
		})), dr = n(() => U.value ? { height: `${W.value.totalHeight}px` } : {}), ei = n(() => U.value ? {
			position: "absolute",
			top: "0",
			left: "0",
			right: "0",
			transform: `translateY(${W.value.padTop}px)`
		} : {}), ti = n(() => ({
			gridTemplateColumns: R.value === null ? `repeat(auto-fill, minmax(${C.value}px, 1fr))` : `repeat(${V.value}, minmax(0, 1fr))`,
			...lr.value
		})), ni = n(() => X.value === null ? {} : { height: `${X.value}px` }), ri = n(() => b.gridRole ? "presentation" : void 0), ii = n(() => U.value && O.value > D.value * 1.5);
		function ai() {
			if (typeof window > "u") return;
			let e = typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			window.scrollTo?.({
				top: 0,
				behavior: e ? "auto" : "smooth"
			});
		}
		oe({
			scrollToIndex: function(e) {
				if (typeof window > "u") return;
				let t = Math.max(1, V.value), n = Math.floor(Math.max(0, e) / t) * H.value;
				window.scrollTo?.({
					top: Math.max(0, j + n),
					behavior: "auto"
				});
			},
			focusIndex: K
		});
		let Z = null;
		function oi() {
			Z || typeof IntersectionObserver > "u" || (Z = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && b.hasMore && !b.loading && !b.loadingMore && J.allowsEmission(b.paused) && x("load-more");
			}, { rootMargin: "400px 0px" }), T.value && Z.observe(T.value));
		}
		function si() {
			Z?.disconnect(), Z = null;
		}
		g(() => T.value, (e) => {
			si(), e && (oi(), I());
		});
		let Q = null;
		function ci() {
			!Q && typeof ResizeObserver < "u" && w.value && (Q = new ResizeObserver(I), Q.observe(w.value));
		}
		function $() {
			Q?.disconnect(), Q = null;
		}
		return g(() => w.value, (e) => {
			$(), e && (ci(), I());
		}), re(() => {
			N(), typeof window < "u" && (window.addEventListener("scroll", P, { passive: !0 }), window.addEventListener("resize", I, { passive: !0 })), ci(), oi();
		}), ne(() => {
			typeof window < "u" && (window.removeEventListener("scroll", P), window.removeEventListener("resize", I)), F &&= (typeof F == "number" ? cancelAnimationFrame(F) : clearTimeout(F), 0), clearTimeout(Y), $(), si();
		}), g(() => b.items.length, () => c(I)), g(() => b.gridRole, () => c(I)), (n, c) => (u(), i("div", {
			ref_key: "rootEl",
			ref: G,
			class: "media-grid-root",
			role: ri.value,
			onFocusin: rr,
			onFocusout: ir
		}, [s.loading && s.items.length === 0 ? (u(), i("div", {
			key: 0,
			class: te(["media-grid media-grid--skeleton", { paused: s.paused }]),
			style: l(ti.value),
			role: "status",
			"aria-busy": "true",
			"aria-label": h(S)("media.loadingMedia")
		}, [(u(!0), i(e, null, f(s.skeletonCount, (t) => (u(), i("div", {
			key: t,
			class: "skel-card",
			style: l(ni.value),
			"aria-hidden": "true"
		}, [B.value ? (u(), i("div", lt)) : (u(), i(e, { key: 1 }, [
			c[0] ||= a("div", { class: "skel-poster" }, null, -1),
			c[1] ||= a("div", { class: "skel-title" }, null, -1),
			c[2] ||= a("div", { class: "skel-sub" }, null, -1)
		], 64))], 4))), 128))], 14, ct)) : s.items.length === 0 ? (u(), i("div", ut, [p(n.$slots, "empty", {}, () => [
			o(_, {
				name: "film",
				class: "media-grid-empty__icon"
			}),
			a("p", dt, m(h(S)("library.noMediaTitle")), 1),
			a("p", en, m(h(S)("library.noMediaHint")), 1)
		], !0)])) : (u(), i(e, { key: 2 }, [
			a("div", {
				ref_key: "sizerEl",
				ref: w,
				class: "media-grid-sizer",
				style: l(dr.value),
				role: ri.value
			}, [a("div", {
				class: "media-grid",
				style: l([ur.value, ei.value]),
				role: s.gridRole
			}, [(u(!0), i(e, null, f(er.value, (t) => (u(), i(e, { key: t.item?.id ?? `skel-${t.index}` }, [t.item ? p(n.$slots, "card", {
				item: t.item,
				index: t.index
			}, () => [o(ae, {
				item: t.item,
				"data-grid-index": t.index,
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
				style: l(ni.value),
				"aria-hidden": "true"
			}, [B.value ? (u(), i("div", an)) : (u(), i(e, { key: 1 }, [
				c[3] ||= a("div", { class: "skel-poster" }, null, -1),
				c[4] ||= a("div", { class: "skel-title" }, null, -1),
				c[5] ||= a("div", { class: "skel-sub" }, null, -1)
			], 64))], 12, rn))], 64))), 128))], 12, nn)], 12, tn),
			s.loadingMore ? (u(), i("div", on, [c[6] ||= a("span", {
				class: "media-grid-more__spinner",
				"aria-hidden": "true"
			}, null, -1), ee(" " + m(h(S)("media.loadingMore")), 1)])) : sr.value ? (u(), i("div", sn, [
				o(_, {
					name: "alert-circle",
					class: "media-grid-more__failed-icon",
					"aria-hidden": "true"
				}),
				a("span", null, m(h(S)("media.loadMoreFailed")), 1),
				a("button", {
					type: "button",
					class: "media-grid-retry",
					onClick: cr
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
			default: ie(() => [ii.value ? (u(), i("button", {
				key: 0,
				type: "button",
				class: "media-grid-top",
				"aria-label": h(S)("media.backToTop"),
				onClick: ai
			}, [o(_, { name: "arrow-up" })], 8, cn)) : r("", !0)]),
			_: 1
		})], 40, st));
	}
}), [["__scopeId", "data-v-e0e0eca2"]]);
export { y as t };

//# sourceMappingURL=MediaGrid-O2Sn39Ze.js.map