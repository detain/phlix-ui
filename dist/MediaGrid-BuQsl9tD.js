import { t as e } from "./MediaCard-28jQmwAF.js";
import { d as t, f as n } from "./messages-CJrHtZON.js";
import { a as r } from "./usePreferencesStore-DsvUnnJJ.js";
import { n as i } from "./useMessages-YyT0f4xD.js";
import { c as a, d as ee, f as te, i as ne, l as re, o as ie, p as ae, r as oe, u as se } from "./virtual-grid-I6U7_iMI.js";
import { Fragment as o, Transition as ce, computed as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as le, createVNode as d, defineComponent as f, nextTick as p, normalizeClass as ue, normalizeStyle as m, onBeforeUnmount as de, onMounted as fe, openBlock as h, ref as g, renderList as pe, renderSlot as _, toDisplayString as v, unref as y, watch as b, withCtx as me } from "vue";
// src/components/MediaGrid.vue?vue&type=script&setup=true&lang.ts
var he = ["role"], ge = ["aria-label"], _e = {
	key: 0,
	class: "skel-block"
}, ve = {
	key: 1,
	class: "media-grid-empty",
	role: "status"
}, ye = { class: "media-grid-empty__title" }, be = { class: "media-grid-empty__hint" }, xe = ["role"], Se = ["role"], Ce = {
	key: 0,
	class: "skel-block"
}, we = {
	key: 0,
	class: "media-grid-more",
	role: "status",
	"aria-live": "polite"
}, Te = ["aria-label"], Ee = 16, x = /*#__PURE__*/ n(/* @__PURE__ */ f({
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
	setup(n, { expose: f, emit: x }) {
		let S = n, C = x, De = r(), { t: w } = i(), T = s(() => S.cardSize ?? De.cardSize ?? 200), E = g(null), D = g(null), O = g(0), k = g(0), A = g(0), j = g(16), M = 0, N = 0;
		function P() {
			let e = E.value, t = typeof window < "u" ? window.innerHeight : 0;
			if (t > 0 && (k.value = t), e && typeof e.getBoundingClientRect == "function") {
				let t = e.getBoundingClientRect();
				t.width > 0 && (O.value = t.width), M = typeof window < "u" ? window.scrollY + t.top : 0;
			}
			if (typeof window < "u" && typeof document < "u" && typeof window.getComputedStyle == "function") {
				let e = Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize);
				Number.isFinite(e) && e > 0 && (j.value = e);
			}
		}
		function F() {
			let e = performance.now();
			if (e - N >= Ee) {
				N = e;
				let t = typeof window < "u" ? Math.max(0, window.scrollY - M) : 0;
				t !== A.value && (A.value = t, K.noteScroll());
			}
		}
		let I = 0;
		function L() {
			I ||= (typeof requestAnimationFrame == "function" ? requestAnimationFrame : (e) => setTimeout(() => e(0), 16))(() => {
				I = 0, P();
			});
		}
		let R = null, z = s(() => {
			let e = S.columns;
			return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.trunc(e) : null;
		}), B = s(() => {
			let e = S.rowHeight;
			return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : null;
		}), V = s(() => B.value !== null), H = s(() => z.value ?? ne(O.value, T.value, 20)), U = s(() => B.value ?? ie(oe(O.value, H.value, 20), te(j.value))), W = s(() => O.value > 0 && U.value > 0), Oe = s(() => se(S.items.length, S.total)), G = s(() => a({
			scrollTop: A.value,
			viewportHeight: k.value,
			rowHeight: U.value,
			columns: H.value,
			itemCount: Oe.value,
			overscan: S.overscan
		})), ke = s(() => {
			if (!W.value) return S.items.map((e, t) => ({
				item: e,
				index: t
			}));
			let e = S.items, { startIndex: t, endIndex: n } = G.value;
			if (R && R.startIndex === t && R.endIndex === n && R.source === e) return R.items;
			let r = [];
			for (let i = t; i < n; i++) r.push({
				item: e[i] ?? null,
				index: i
			});
			return R = {
				startIndex: t,
				endIndex: n,
				source: e,
				items: r
			}, r;
		}), K = re();
		b(() => [
			S.loadingMore,
			S.items.length,
			S.hasMore
		], ([e, t, n]) => K.noteAppend({
			loadingMore: e,
			loadedCount: t,
			hasMore: n
		}), { immediate: !0 }), b(() => [
			G.value.endIndex,
			S.items.length,
			S.hasMore,
			S.loading,
			S.loadingMore,
			S.paused
		], ([e, t, n, r, i, a]) => {
			W.value && K.allowsEmission(a) && ae(e, t, {
				hasMore: n,
				loading: r,
				loadingMore: i
			}) && C("load-more");
		});
		let q;
		b(() => [
			W.value,
			G.value.startIndex,
			G.value.endIndex
		], ([e, t, n]) => {
			!e || n <= t || (clearTimeout(q), q = setTimeout(() => C("need-range", t, n), 120));
		}, { immediate: !0 });
		let J = s(() => V.value ? ee(B.value ?? 0) : null), Y = s(() => J.value === null ? {} : { gridAutoRows: `${J.value}px` }), Ae = s(() => ({
			gridTemplateColumns: W.value || z.value !== null ? `repeat(${H.value}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(${T.value}px, 1fr))`,
			...Y.value
		})), je = s(() => W.value ? { height: `${G.value.totalHeight}px` } : {}), Me = s(() => W.value ? {
			position: "absolute",
			top: "0",
			left: "0",
			right: "0",
			transform: `translateY(${G.value.padTop}px)`
		} : {}), Ne = s(() => ({
			gridTemplateColumns: z.value === null ? `repeat(auto-fill, minmax(${T.value}px, 1fr))` : `repeat(${H.value}, minmax(0, 1fr))`,
			...Y.value
		})), X = s(() => J.value === null ? {} : { height: `${J.value}px` }), Pe = s(() => S.gridRole ? "presentation" : void 0), Fe = s(() => W.value && A.value > k.value * 1.5);
		function Ie() {
			if (typeof window > "u") return;
			let e = typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			window.scrollTo?.({
				top: 0,
				behavior: e ? "auto" : "smooth"
			});
		}
		function Le(e) {
			if (typeof window > "u") return;
			let t = Math.max(1, H.value), n = Math.floor(Math.max(0, e) / t) * U.value;
			window.scrollTo?.({
				top: Math.max(0, M + n),
				behavior: "auto"
			});
		}
		f({ scrollToIndex: Le });
		let Z = null;
		function Re() {
			Z || typeof IntersectionObserver > "u" || (Z = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && S.hasMore && !S.loading && !S.loadingMore && K.allowsEmission(S.paused) && C("load-more");
			}, { rootMargin: "400px 0px" }), D.value && Z.observe(D.value));
		}
		function ze() {
			Z?.disconnect(), Z = null;
		}
		b(() => D.value, (e) => {
			ze(), e && (Re(), L());
		});
		let Q = null;
		function Be() {
			!Q && typeof ResizeObserver < "u" && E.value && (Q = new ResizeObserver(L), Q.observe(E.value));
		}
		function $() {
			Q?.disconnect(), Q = null;
		}
		return b(() => E.value, (e) => {
			$(), e && (Be(), L());
		}), fe(() => {
			P(), typeof window < "u" && (window.addEventListener("scroll", F, { passive: !0 }), window.addEventListener("resize", L, { passive: !0 })), Be(), Re();
		}), de(() => {
			typeof window < "u" && (window.removeEventListener("scroll", F), window.removeEventListener("resize", L)), I &&= (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(I) : clearTimeout(I), 0), clearTimeout(q), $(), ze();
		}), b(() => S.items.length, () => p(L)), b(() => S.gridRole, () => p(L)), (r, i) => (h(), l("div", {
			class: "media-grid-root",
			role: Pe.value
		}, [n.loading && n.items.length === 0 ? (h(), l("div", {
			key: 0,
			class: ue(["media-grid media-grid--skeleton", { paused: n.paused }]),
			style: m(Ne.value),
			role: "status",
			"aria-busy": "true",
			"aria-label": y(w)("media.loadingMedia")
		}, [(h(!0), l(o, null, pe(n.skeletonCount, (e) => (h(), l("div", {
			key: e,
			class: "skel-card",
			style: m(X.value),
			"aria-hidden": "true"
		}, [V.value ? (h(), l("div", _e)) : (h(), l(o, { key: 1 }, [
			i[0] ||= u("div", { class: "skel-poster" }, null, -1),
			i[1] ||= u("div", { class: "skel-title" }, null, -1),
			i[2] ||= u("div", { class: "skel-sub" }, null, -1)
		], 64))], 4))), 128))], 14, ge)) : n.items.length === 0 ? (h(), l("div", ve, [_(r.$slots, "empty", {}, () => [
			d(t, {
				name: "film",
				class: "media-grid-empty__icon"
			}),
			u("p", ye, v(y(w)("library.noMediaTitle")), 1),
			u("p", be, v(y(w)("library.noMediaHint")), 1)
		], !0)])) : (h(), l(o, { key: 2 }, [
			u("div", {
				ref_key: "sizerEl",
				ref: E,
				class: "media-grid-sizer",
				style: m(je.value),
				role: Pe.value
			}, [u("div", {
				class: "media-grid",
				style: m([Ae.value, Me.value]),
				role: n.gridRole
			}, [(h(!0), l(o, null, pe(ke.value, (t) => (h(), l(o, { key: t.item?.id ?? `skel-${t.index}` }, [t.item ? _(r.$slots, "card", {
				item: t.item,
				index: t.index
			}, () => [d(e, {
				item: t.item,
				"can-match": n.canMatch,
				onPlay: (e) => C("play", t.item),
				onWatchlist: (e) => C("watchlist", t.item),
				onInfo: (e) => C("info", t.item),
				onMatch: (e) => C("match", t.item),
				onMarkWatched: (e) => C("mark-watched", t.item),
				onRefresh: (e) => C("refresh", t.item),
				onChoosePoster: (e) => C("choose-poster", t.item),
				onRemove: (e) => C("remove", t.item),
				onEditMetadata: (e) => C("edit-metadata", t.item),
				onExploreData: (e) => C("explore-data", t.item)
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
			])], !0, 0) : (h(), l("div", {
				key: 1,
				class: "skel-card",
				style: m(X.value),
				"aria-hidden": "true"
			}, [V.value ? (h(), l("div", Ce)) : (h(), l(o, { key: 1 }, [
				i[3] ||= u("div", { class: "skel-poster" }, null, -1),
				i[4] ||= u("div", { class: "skel-title" }, null, -1),
				i[5] ||= u("div", { class: "skel-sub" }, null, -1)
			], 64))], 4))], 64))), 128))], 12, Se)], 12, xe),
			n.loadingMore ? (h(), l("div", we, [i[6] ||= u("span", {
				class: "media-grid-more__spinner",
				"aria-hidden": "true"
			}, null, -1), le(" " + v(y(w)("media.loadingMore")), 1)])) : c("", !0),
			n.hasMore && !n.loadingMore ? (h(), l("div", {
				key: 1,
				ref_key: "sentinelEl",
				ref: D,
				class: "media-grid-sentinel",
				"aria-hidden": "true"
			}, null, 512)) : c("", !0)
		], 64)), d(ce, { name: "media-grid-fade" }, {
			default: me(() => [Fe.value ? (h(), l("button", {
				key: 0,
				type: "button",
				class: "media-grid-top",
				"aria-label": y(w)("media.backToTop"),
				onClick: Ie
			}, [d(t, { name: "arrow-up" })], 8, Te)) : c("", !0)]),
			_: 1
		})], 8, he));
	}
}), [["__scopeId", "data-v-8074162f"]]);
export { x as t };

//# sourceMappingURL=MediaGrid-BuQsl9tD.js.map