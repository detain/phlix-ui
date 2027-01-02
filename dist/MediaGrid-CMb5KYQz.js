import { Fragment as e, Transition as t, computed as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as ee, createVNode as o, defineComponent as s, nextTick as c, normalizeClass as te, normalizeStyle as l, onBeforeUnmount as ne, onMounted as re, openBlock as u, ref as d, renderList as ie, renderSlot as f, toDisplayString as p, unref as m, watch as h, withCtx as ae } from "vue";
import { t as oe } from "./MediaCard-1Ow7569Y.js";
import { t as g } from "./Icon-CW9FfPUX.js";
import { a as se } from "./usePreferencesStore-C7JiIWty.js";
import { n as ce } from "./useMessages-CHdJ-LPD.js";
import { _ as le, a as ue, f as de, g as et, h as tt, m as nt, o as rt, p as it, u as at, v as ot, y as st } from "./virtual-grid-Bw0S3cZm.js";
import { t as _ } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MediaGrid.vue?vue&type=script&setup=true&lang.ts
var ct = ["role"], lt = ["aria-label"], ut = {
	key: 0,
	class: "skel-block"
}, dt = {
	key: 1,
	class: "media-grid-empty",
	role: "status"
}, en = { class: "media-grid-empty__title" }, tn = { class: "media-grid-empty__hint" }, nn = ["role"], rn = ["role"], an = ["data-grid-index"], on = {
	key: 0,
	class: "skel-block"
}, sn = {
	key: 1,
	class: "media-grid-more media-grid-more--failed",
	role: "alert"
}, cn = ["aria-label"], ln = 16, un = "a[href], button, [tabindex]:not([tabindex=\"-1\"])", dn = /*#__PURE__*/ _(/* @__PURE__ */ s({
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
	setup(s, { expose: _, emit: dn }) {
		let v = s, y = dn, er = se(), { t: b } = ce(), x = n(() => v.cardSize ?? er.cardSize ?? 200), S = d(null), C = d(null), w = d(0), T = d(0), E = d(0), D = d(16), O = d(1), k = 0, tr = 0;
		function nr() {
			let e = S.value, t = typeof window < "u" ? window.innerHeight : 0;
			if (t > 0 && (T.value = t), e && typeof e.getBoundingClientRect == "function") {
				let t = e.getBoundingClientRect();
				t.width > 0 && (w.value = t.width), k = typeof window < "u" ? window.scrollY + t.top : 0;
			}
			if (typeof window < "u" && typeof document < "u" && typeof window.getComputedStyle == "function") {
				let e = window.getComputedStyle(document.documentElement), t = Number.parseFloat(e.fontSize);
				Number.isFinite(t) && t > 0 && (D.value = t);
				let n = Number.parseFloat(e.getPropertyValue("--tv-type-scale"));
				O.value = Number.isFinite(n) && n > 0 ? n : 1;
			}
		}
		function rr() {
			let e = performance.now();
			if (e - tr >= ln) {
				tr = e;
				let t = typeof window < "u" ? Math.max(0, window.scrollY - k) : 0;
				t !== E.value && (E.value = t, G.noteScroll());
			}
		}
		let A = 0;
		function j() {
			A ||= (typeof requestAnimationFrame == "function" ? requestAnimationFrame : (e) => setTimeout(() => e(0), 16))(() => {
				A = 0, nr();
			});
		}
		let M = null, N = n(() => {
			let e = v.columns;
			return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.trunc(e) : null;
		}), P = n(() => {
			let e = v.rowHeight;
			return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : null;
		}), F = n(() => P.value !== null), I = n(() => N.value ?? rt(w.value, x.value, 20)), L = n(() => P.value ?? at(ue(w.value, I.value, 20), et(D.value, O.value))), R = n(() => w.value > 0 && L.value > 0), ir = n(() => nt(v.items.length, v.total)), ar = n(() => ({
			scrollTop: E.value,
			viewportHeight: T.value,
			rowHeight: L.value,
			columns: I.value,
			itemCount: ir.value,
			overscan: v.overscan
		})), z = n(() => de(ar.value)), B = n(() => {
			if (!R.value) return v.items.map((e, t) => ({
				item: e ?? null,
				index: t
			}));
			let e = v.items, { startIndex: t, endIndex: n } = z.value;
			if (M && M.startIndex === t && M.endIndex === n && M.source === e && or(M.band, e, t, n)) return M.items;
			let r = [], i = [];
			for (let a = t; a < n; a++) {
				let t = e[a];
				i.push(t), r.push({
					item: t ?? null,
					index: a
				});
			}
			return M = {
				startIndex: t,
				endIndex: n,
				source: e,
				band: i,
				items: r
			}, r;
		});
		function or(e, t, n, r) {
			for (let i = n; i < r; i++) if (e[i - n] !== t[i]) return !1;
			return !0;
		}
		let V = d(null), H = d(null), U = d(null), W = null;
		function sr(e) {
			let t = e instanceof Element ? e : null;
			if (!t) return null;
			let n = t.closest("[data-grid-index]");
			if (n) {
				let e = Number.parseInt(n.getAttribute("data-grid-index") ?? "", 10);
				if (Number.isFinite(e)) return e;
			}
			let r = H.value;
			if (!r || !r.contains(t)) return null;
			let i = t;
			for (; i && i.parentElement !== r;) i = i.parentElement;
			if (!i) return null;
			let a = Array.from(r.children).indexOf(i);
			return a >= 0 ? B.value[a]?.index ?? null : null;
		}
		function cr(e) {
			let t = sr(e.target);
			t !== null && (U.value = t, W = null);
		}
		function lr(e) {
			let t = e.relatedTarget;
			t && V.value?.contains(t) || (U.value = null, t && (W = null));
		}
		function ur(e) {
			let t = V.value;
			if (!t) return;
			let n = e.target instanceof Node ? e.target : null;
			n && t.contains(n) || (W = null, U.value = null);
		}
		function dr(e) {
			let t = H.value, n = t?.querySelector(`[data-grid-index="${e}"]`);
			if (n) return n;
			if (!t) return null;
			let r = B.value.findIndex((t) => t.index === e);
			return r >= 0 ? Array.from(t.children)[r] ?? null : null;
		}
		function ei(e) {
			let t = dr(e);
			if (!t) return !1;
			let n = t.querySelector(un) ?? (t.matches(un) ? t : null);
			return n ? (n.focus({ preventScroll: !0 }), !0) : !1;
		}
		function ti() {
			c(() => {
				W !== null && ei(W) && (W = null);
			});
		}
		h(() => [z.value.startIndex, z.value.endIndex], ([e, t]) => {
			let n = le({
				focusIndex: U.value,
				startIndex: e,
				endIndex: t,
				visibleEndIndex: st(ar.value)
			});
			n !== null && n !== U.value && (W = n, ti());
		}), h(() => B.value, () => {
			W !== null && ti();
		});
		let G = it(), ni = d(!1);
		h(() => [
			v.loadingMore,
			v.items.length,
			v.hasMore
		], ([e, t, n]) => {
			G.noteAppend({
				loadingMore: e,
				loadedCount: t,
				hasMore: n
			}), ni.value = G.appendFailed();
		}, { immediate: !0 });
		function ri() {
			G.noteScroll(), y("load-more");
		}
		h(() => [
			z.value.endIndex,
			v.items.length,
			v.hasMore,
			v.loading,
			v.loadingMore,
			v.paused
		], ([e, t, n, r, i, a]) => {
			R.value && G.allowsEmission(a) && ot(e, t, {
				hasMore: n,
				loading: r,
				loadingMore: i
			}) && y("load-more");
		});
		let K;
		h(() => [
			R.value,
			z.value.startIndex,
			z.value.endIndex
		], ([e, t, n]) => {
			!e || n <= t || (clearTimeout(K), K = setTimeout(() => y("need-range", t, n), 120));
		}, { immediate: !0 });
		let q = n(() => F.value ? tt(P.value ?? 0) : null), ii = n(() => q.value === null ? {} : { gridAutoRows: `${q.value}px` }), ai = n(() => ({
			gridTemplateColumns: R.value || N.value !== null ? `repeat(${I.value}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(${x.value}px, 1fr))`,
			...ii.value
		})), oi = n(() => R.value ? { height: `${z.value.totalHeight}px` } : {}), si = n(() => R.value ? {
			position: "absolute",
			top: "0",
			left: "0",
			right: "0",
			transform: `translateY(${z.value.padTop}px)`
		} : {}), ci = n(() => ({
			gridTemplateColumns: N.value === null ? `repeat(auto-fill, minmax(${x.value}px, 1fr))` : `repeat(${I.value}, minmax(0, 1fr))`,
			...ii.value
		})), li = n(() => q.value === null ? {} : { height: `${q.value}px` }), ui = n(() => v.gridRole ? "presentation" : void 0), di = n(() => R.value && E.value > T.value * 1.5);
		function ea() {
			if (typeof window > "u") return;
			let e = typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			window.scrollTo?.({
				top: 0,
				behavior: e ? "auto" : "smooth"
			});
		}
		_({
			scrollToIndex: function(e) {
				if (typeof window > "u") return;
				let t = Math.max(1, I.value), n = Math.floor(Math.max(0, e) / t) * L.value;
				window.scrollTo?.({
					top: Math.max(0, k + n),
					behavior: "auto"
				});
			},
			focusIndex: U
		});
		let J = null;
		function ta() {
			J || typeof IntersectionObserver > "u" || (J = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && v.hasMore && !v.loading && !v.loadingMore && G.allowsEmission(v.paused) && y("load-more");
			}, { rootMargin: "400px 0px" }), C.value && J.observe(C.value));
		}
		function Y() {
			J?.disconnect(), J = null;
		}
		h(() => C.value, (e) => {
			Y(), e && (ta(), j());
		});
		let X = d(null), Z = d(!1), Q = null;
		function na() {
			!Q && typeof IntersectionObserver < "u" && X.value && (Q = new IntersectionObserver((e) => {
				Z.value = !e.some((e) => e.isIntersecting);
			}, { rootMargin: "0px" }), Q.observe(X.value));
		}
		function ra() {
			Q?.disconnect(), Q = null;
		}
		h(() => X.value, (e) => {
			ra(), Z.value = !1, e && na();
		});
		let $ = null;
		function ia() {
			!$ && typeof ResizeObserver < "u" && S.value && ($ = new ResizeObserver(j), $.observe(S.value));
		}
		function aa() {
			$?.disconnect(), $ = null;
		}
		return h(() => S.value, (e) => {
			aa(), e && (ia(), j());
		}), re(() => {
			nr(), typeof window < "u" && (window.addEventListener("scroll", rr, { passive: !0 }), window.addEventListener("resize", j, { passive: !0 }), document.addEventListener("focusin", ur)), ia(), ta(), na();
		}), ne(() => {
			typeof window < "u" && (window.removeEventListener("scroll", rr), window.removeEventListener("resize", j)), typeof document < "u" && document.removeEventListener("focusin", ur), A &&= (typeof A == "number" ? cancelAnimationFrame(A) : clearTimeout(A), 0), clearTimeout(K), aa(), Y(), ra();
		}), h(() => v.items.length, () => c(j)), h(() => v.gridRole, () => c(j)), (n, c) => (u(), i("div", {
			ref_key: "rootEl",
			ref: V,
			class: "media-grid-root",
			role: ui.value,
			onFocusin: cr,
			onFocusout: lr
		}, [s.loading && s.items.length === 0 ? (u(), i("div", {
			key: 0,
			class: te(["media-grid media-grid--skeleton", { paused: s.paused }]),
			style: l(ci.value),
			role: "status",
			"aria-busy": "true",
			"aria-label": m(b)("media.loadingMedia")
		}, [(u(!0), i(e, null, ie(s.skeletonCount, (t) => (u(), i("div", {
			key: t,
			class: "skel-card",
			style: l(li.value),
			"aria-hidden": "true"
		}, [F.value ? (u(), i("div", ut)) : (u(), i(e, { key: 1 }, [
			c[0] ||= a("div", { class: "skel-poster" }, null, -1),
			c[1] ||= a("div", { class: "skel-title" }, null, -1),
			c[2] ||= a("div", { class: "skel-sub" }, null, -1)
		], 64))], 4))), 128))], 14, lt)) : s.items.length === 0 ? (u(), i("div", dt, [f(n.$slots, "empty", {}, () => [
			o(g, {
				name: "film",
				class: "media-grid-empty__icon"
			}),
			a("p", en, p(m(b)("library.noMediaTitle")), 1),
			a("p", tn, p(m(b)("library.noMediaHint")), 1)
		], !0)])) : (u(), i(e, { key: 2 }, [
			a("div", {
				ref_key: "sizerEl",
				ref: S,
				class: "media-grid-sizer",
				style: l(oi.value),
				role: ui.value
			}, [a("div", {
				ref_key: "gridEl",
				ref: H,
				class: "media-grid",
				style: l([ai.value, si.value]),
				role: s.gridRole
			}, [(u(!0), i(e, null, ie(B.value, (t) => (u(), i(e, { key: t.item?.id ?? `skel-${t.index}` }, [t.item ? f(n.$slots, "card", {
				item: t.item,
				index: t.index
			}, () => [o(oe, {
				item: t.item,
				"data-grid-index": t.index,
				"can-match": s.canMatch,
				onPlay: (e) => y("play", t.item),
				onWatchlist: (e) => y("watchlist", t.item),
				onInfo: (e) => y("info", t.item),
				onMatch: (e) => y("match", t.item),
				onMarkWatched: (e) => y("mark-watched", t.item),
				onRefresh: (e) => y("refresh", t.item),
				onChoosePoster: (e) => y("choose-poster", t.item),
				onRemove: (e) => y("remove", t.item),
				onEditMetadata: (e) => y("edit-metadata", t.item),
				onExploreData: (e) => y("explore-data", t.item)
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
				style: l(li.value),
				"aria-hidden": "true"
			}, [F.value ? (u(), i("div", on)) : (u(), i(e, { key: 1 }, [
				c[3] ||= a("div", { class: "skel-poster" }, null, -1),
				c[4] ||= a("div", { class: "skel-title" }, null, -1),
				c[5] ||= a("div", { class: "skel-sub" }, null, -1)
			], 64))], 12, an))], 64))), 128))], 12, rn)], 12, nn),
			s.loadingMore ? (u(), i("div", {
				key: 0,
				ref_key: "moreEl",
				ref: X,
				class: te(["media-grid-more", {
					paused: s.paused,
					"is-offscreen": Z.value
				}]),
				role: "status",
				"aria-live": "polite"
			}, [c[6] ||= a("span", {
				class: "media-grid-more__spinner",
				"aria-hidden": "true"
			}, null, -1), ee(" " + p(m(b)("media.loadingMore")), 1)], 2)) : ni.value ? (u(), i("div", sn, [
				o(g, {
					name: "alert-circle",
					class: "media-grid-more__failed-icon",
					"aria-hidden": "true"
				}),
				a("span", null, p(m(b)("media.loadMoreFailed")), 1),
				a("button", {
					type: "button",
					class: "media-grid-retry",
					onClick: ri
				}, p(m(b)("common.retry")), 1)
			])) : r("", !0),
			s.hasMore && !s.loadingMore ? (u(), i("div", {
				key: 2,
				ref_key: "sentinelEl",
				ref: C,
				class: "media-grid-sentinel",
				"aria-hidden": "true"
			}, null, 512)) : r("", !0)
		], 64)), o(t, { name: "media-grid-fade" }, {
			default: ae(() => [di.value ? (u(), i("button", {
				key: 0,
				type: "button",
				class: "media-grid-top",
				"aria-label": m(b)("media.backToTop"),
				onClick: ea
			}, [o(g, { name: "arrow-up" })], 8, cn)) : r("", !0)]),
			_: 1
		})], 40, ct));
	}
}), [["__scopeId", "data-v-95104e84"]]);
export { dn as t };

//# sourceMappingURL=MediaGrid-CMb5KYQz.js.map