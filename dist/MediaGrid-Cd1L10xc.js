import { Fragment as e, Transition as t, computed as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as ee, createVNode as o, defineComponent as s, nextTick as c, normalizeClass as te, normalizeStyle as l, onBeforeUnmount as ne, onMounted as re, openBlock as u, ref as d, renderList as f, renderSlot as p, toDisplayString as m, unref as h, watch as g, withCtx as ie } from "vue";
import { t as ae } from "./MediaCard-CjCYqN-U.js";
import { d as _, f as v } from "./messages-DK5SZmXa.js";
import { a as oe } from "./usePreferencesStore-2FthqVWQ.js";
import { n as se } from "./useMessages-Io0kI8ve.js";
import { c as ce, d as le, f as ue, i as de, l as et, o as tt, p as nt, r as rt, u as it } from "./virtual-grid-BEIUBLsd.js";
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
}, rn = ["aria-label"], an = 16, on = /*#__PURE__*/ v(/* @__PURE__ */ s({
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
	setup(s, { expose: v, emit: on }) {
		let y = s, b = on, sn = oe(), { t: x } = se(), S = n(() => y.cardSize ?? sn.cardSize ?? 200), C = d(null), w = d(null), T = d(0), E = d(0), D = d(0), O = d(16), k = d(1), A = 0, j = 0;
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
			if (e - j >= an) {
				j = e;
				let t = typeof window < "u" ? Math.max(0, window.scrollY - A) : 0;
				t !== D.value && (D.value = t, W.noteScroll());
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
		}), z = n(() => R.value !== null), B = n(() => L.value ?? de(T.value, S.value, 20)), V = n(() => R.value ?? tt(rt(T.value, B.value, 20), ue(O.value, k.value))), H = n(() => T.value > 0 && V.value > 0), cn = n(() => it(y.items.length, y.total)), U = n(() => ce({
			scrollTop: D.value,
			viewportHeight: E.value,
			rowHeight: V.value,
			columns: B.value,
			itemCount: cn.value,
			overscan: y.overscan
		})), ln = n(() => {
			if (!H.value) return y.items.map((e, t) => ({
				item: e,
				index: t
			}));
			let e = y.items, { startIndex: t, endIndex: n } = U.value;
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
			y.loadingMore,
			y.items.length,
			y.hasMore
		], ([e, t, n]) => W.noteAppend({
			loadingMore: e,
			loadedCount: t,
			hasMore: n
		}), { immediate: !0 }), g(() => [
			U.value.endIndex,
			y.items.length,
			y.hasMore,
			y.loading,
			y.loadingMore,
			y.paused
		], ([e, t, n, r, i, a]) => {
			H.value && W.allowsEmission(a) && nt(e, t, {
				hasMore: n,
				loading: r,
				loadingMore: i
			}) && b("load-more");
		});
		let G;
		g(() => [
			H.value,
			U.value.startIndex,
			U.value.endIndex
		], ([e, t, n]) => {
			!e || n <= t || (clearTimeout(G), G = setTimeout(() => b("need-range", t, n), 120));
		}, { immediate: !0 });
		let K = n(() => z.value ? le(R.value ?? 0) : null), q = n(() => K.value === null ? {} : { gridAutoRows: `${K.value}px` }), un = n(() => ({
			gridTemplateColumns: H.value || L.value !== null ? `repeat(${B.value}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(${S.value}px, 1fr))`,
			...q.value
		})), dn = n(() => H.value ? { height: `${U.value.totalHeight}px` } : {}), er = n(() => H.value ? {
			position: "absolute",
			top: "0",
			left: "0",
			right: "0",
			transform: `translateY(${U.value.padTop}px)`
		} : {}), tr = n(() => ({
			gridTemplateColumns: L.value === null ? `repeat(auto-fill, minmax(${S.value}px, 1fr))` : `repeat(${B.value}, minmax(0, 1fr))`,
			...q.value
		})), J = n(() => K.value === null ? {} : { height: `${K.value}px` }), Y = n(() => y.gridRole ? "presentation" : void 0), nr = n(() => H.value && D.value > E.value * 1.5);
		function rr() {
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
				e.some((e) => e.isIntersecting) && y.hasMore && !y.loading && !y.loadingMore && W.allowsEmission(y.paused) && b("load-more");
			}, { rootMargin: "400px 0px" }), w.value && X.observe(w.value));
		}
		function Q() {
			X?.disconnect(), X = null;
		}
		g(() => w.value, (e) => {
			Q(), e && (Z(), F());
		});
		let $ = null;
		function ir() {
			!$ && typeof ResizeObserver < "u" && C.value && ($ = new ResizeObserver(F), $.observe(C.value));
		}
		function ar() {
			$?.disconnect(), $ = null;
		}
		return g(() => C.value, (e) => {
			ar(), e && (ir(), F());
		}), re(() => {
			M(), typeof window < "u" && (window.addEventListener("scroll", N, { passive: !0 }), window.addEventListener("resize", F, { passive: !0 })), ir(), Z();
		}), ne(() => {
			typeof window < "u" && (window.removeEventListener("scroll", N), window.removeEventListener("resize", F)), P &&= (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(P) : clearTimeout(P), 0), clearTimeout(G), ar(), Q();
		}), g(() => y.items.length, () => c(F)), g(() => y.gridRole, () => c(F)), (n, c) => (u(), i("div", {
			class: "media-grid-root",
			role: Y.value
		}, [s.loading && s.items.length === 0 ? (u(), i("div", {
			key: 0,
			class: te(["media-grid media-grid--skeleton", { paused: s.paused }]),
			style: l(tr.value),
			role: "status",
			"aria-busy": "true",
			"aria-label": h(x)("media.loadingMedia")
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
			a("p", lt, m(h(x)("library.noMediaTitle")), 1),
			a("p", ut, m(h(x)("library.noMediaHint")), 1)
		], !0)])) : (u(), i(e, { key: 2 }, [
			a("div", {
				ref_key: "sizerEl",
				ref: C,
				class: "media-grid-sizer",
				style: l(dn.value),
				role: Y.value
			}, [a("div", {
				class: "media-grid",
				style: l([un.value, er.value]),
				role: s.gridRole
			}, [(u(!0), i(e, null, f(ln.value, (t) => (u(), i(e, { key: t.item?.id ?? `skel-${t.index}` }, [t.item ? p(n.$slots, "card", {
				item: t.item,
				index: t.index
			}, () => [o(ae, {
				item: t.item,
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
			}, null, -1), ee(" " + m(h(x)("media.loadingMore")), 1)])) : r("", !0),
			s.hasMore && !s.loadingMore ? (u(), i("div", {
				key: 1,
				ref_key: "sentinelEl",
				ref: w,
				class: "media-grid-sentinel",
				"aria-hidden": "true"
			}, null, 512)) : r("", !0)
		], 64)), o(t, { name: "media-grid-fade" }, {
			default: ie(() => [nr.value ? (u(), i("button", {
				key: 0,
				type: "button",
				class: "media-grid-top",
				"aria-label": h(x)("media.backToTop"),
				onClick: rr
			}, [o(_, { name: "arrow-up" })], 8, rn)) : r("", !0)]),
			_: 1
		})], 8, at));
	}
}), [["__scopeId", "data-v-38163d6c"]]);
export { on as t };

//# sourceMappingURL=MediaGrid-Cd1L10xc.js.map