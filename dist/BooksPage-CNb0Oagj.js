import { n as e } from "./useMessages-BB_tWzWy.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./client-CeOWigCl.js";
import { r as i } from "./wireErrors-D3U4fL0a.js";
import { t as a } from "./libraries-DY4wD9zH.js";
import { d as o, f as s } from "./messages-DJWXoUr6.js";
import { t as c } from "./Button-BL2R8l_1.js";
import { t as l } from "./MusicPager-DA4zqL3J.js";
import { Fragment as u, computed as d, createBlock as ee, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as v, onMounted as te, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, withCtx as w } from "vue";
import { useRouter as T } from "vue-router";
// src/pages/BooksPage.vue?vue&type=script&setup=true&lang.ts
var E = { class: "books-page" }, D = {
	key: 0,
	class: "books-page__toolbar"
}, O = {
	class: "books-page__library-label",
	for: "books-library"
}, k = ["value", "disabled"], ne = ["value"], re = {
	key: 1,
	class: "books-page__error",
	role: "alert"
}, ie = {
	key: 2,
	class: "books-page__loading",
	role: "status",
	"aria-busy": "true"
}, ae = {
	key: 3,
	class: "books-page__error",
	role: "alert"
}, oe = {
	key: 4,
	class: "books-page__empty",
	role: "status"
}, se = {
	id: "books-grid",
	class: "books-page__grid"
}, ce = ["onClick"], A = { class: "book-card__cover" }, j = ["src", "alt"], M = {
	key: 1,
	class: "book-card__placeholder"
}, N = { class: "book-card__info" }, P = { class: "book-card__title" }, F = {
	key: 0,
	class: "book-card__author"
}, I = {
	key: 1,
	class: "book-card__pages"
}, L = /*#__PURE__*/ s(/* @__PURE__ */ _({
	__name: "BooksPage",
	setup(s) {
		let _ = T(), { t: L } = e(), R = v("phlixConfig", null), z = t(), { imgSrc: B } = n(), V = b([]), H = b(!1), U = b(null), W = b([]), G = b(null), K = b(0), q = b(100), J = b(0), le = d(() => G.value !== null), ue = d(() => W.value.length > 1);
		function Y() {
			return new r({ baseUrl: z.value });
		}
		async function X(e) {
			let t = G.value;
			if (t !== null) {
				H.value = !0, U.value = null, Q.value = null;
				try {
					let n = await Y().get("/api/v1/books", {
						library_id: t,
						limit: "100",
						offset: String(e)
					}), r = W.value.find((e) => e.id === t);
					V.value = n.books ?? [], q.value = typeof n.limit == "number" && n.limit > 0 ? n.limit : 100, K.value = typeof n.offset == "number" ? n.offset : e, J.value = typeof r?.item_count == "number" && r.item_count > 0 ? r.item_count : 0;
				} catch (t) {
					U.value = i(t, L("books.loadFailed"), R?.locale), Q.value = e;
				} finally {
					H.value = !1;
				}
			}
		}
		async function Z() {
			H.value = !0, U.value = null;
			let e = Y().get("/api/v1/books", {
				limit: "100",
				offset: "0"
			}), t = a(z.value), n = [], r = !1, o = null;
			try {
				n = (await e).books ?? [];
			} catch (e) {
				r = !0, o = e;
			}
			let s = [];
			try {
				s = (await t).filter((e) => e.type === "book");
			} catch {}
			H.value = !1;
			let c = s[0];
			c === void 0 ? r ? (U.value = i(o, L("books.loadFailed"), R?.locale), V.value = []) : (V.value = n, K.value = 0, q.value = 100, J.value = 0) : (W.value = s, G.value = c.id, await X(0));
		}
		let Q = b(null);
		function $() {
			G.value === null ? Z() : X(Q.value ?? K.value);
		}
		te(() => {
			Z();
		});
		function de(e) {
			let t = e.target.value;
			t && t !== G.value && (G.value = t, X(0));
		}
		function fe(e) {
			e !== K.value && X(e);
		}
		function pe(e) {
			_.push({
				name: "book-detail",
				params: { id: e.id }
			});
		}
		return (e, t) => (y(), p("div", E, [
			t[4] ||= m("header", { class: "books-page__header" }, [m("h1", { class: "books-page__title" }, "Books"), m("p", { class: "books-page__description" }, "Your book library")], -1),
			ue.value ? (y(), p("div", D, [m("label", O, [t[0] ||= h(" Library ", -1), m("select", {
				id: "books-library",
				class: "books-page__library-select",
				value: G.value ?? "",
				disabled: H.value,
				"data-testid": "books-library",
				onChange: de
			}, [(y(!0), p(u, null, x(W.value, (e) => (y(), p("option", {
				key: e.id,
				value: e.id
			}, S(e.name), 9, ne))), 128))], 40, k)])])) : f("", !0),
			!H.value && U.value && V.value.length > 0 ? (y(), p("div", re, [
				g(o, {
					name: "alert-circle",
					class: "books-page__error-icon"
				}),
				m("p", null, S(U.value), 1),
				g(c, {
					variant: "outline",
					size: "sm",
					"data-testid": "books-retry",
					onClick: $
				}, {
					default: w(() => [h(S(C(L)("common.retry")), 1)]),
					_: 1
				})
			])) : f("", !0),
			H.value ? (y(), p("div", ie, [(y(), p(u, null, x(12, (e) => m("div", {
				key: e,
				class: "book-skel"
			}, [...t[1] ||= [
				m("div", { class: "book-skel__cover" }, null, -1),
				m("div", { class: "book-skel__title" }, null, -1),
				m("div", { class: "book-skel__author" }, null, -1)
			]])), 64))])) : U.value && V.value.length === 0 ? (y(), p("div", ae, [
				g(o, {
					name: "alert-circle",
					class: "books-page__error-icon"
				}),
				m("p", null, S(U.value), 1),
				g(c, {
					variant: "outline",
					size: "sm",
					"data-testid": "books-retry",
					onClick: $
				}, {
					default: w(() => [h(S(C(L)("common.retry")), 1)]),
					_: 1
				})
			])) : V.value.length === 0 ? (y(), p("div", oe, [
				g(o, {
					name: "bookmark",
					class: "books-page__empty-icon"
				}),
				t[2] ||= m("p", null, "No books found in your library.", -1),
				t[3] ||= m("p", { class: "books-page__empty-hint" }, " Add a book library to start browsing your collection. ", -1)
			])) : (y(), p(u, { key: 5 }, [m("div", se, [(y(!0), p(u, null, x(V.value, (e) => (y(), p("button", {
				key: e.id,
				type: "button",
				class: "book-card",
				onClick: (t) => pe(e)
			}, [m("div", A, [e.cover_url ? (y(), p("img", {
				key: 0,
				src: C(B)(e.cover_url),
				alt: e.name,
				class: "book-card__img",
				loading: "lazy"
			}, null, 8, j)) : (y(), p("div", M, [g(o, {
				name: "bookmark",
				class: "book-card__placeholder-icon"
			})]))]), m("div", N, [
				m("h3", P, S(e.name), 1),
				e.metadata?.author ? (y(), p("span", F, S(e.metadata.author), 1)) : f("", !0),
				e.metadata?.page_count ? (y(), p("span", I, S(e.metadata.page_count) + " pages ", 1)) : f("", !0)
			])], 8, ce))), 128))]), le.value ? (y(), ee(l, {
				key: 0,
				"data-pager": "books",
				offset: K.value,
				limit: q.value,
				total: J.value,
				disabled: H.value,
				label: "Books",
				controls: "books-grid",
				onGo: fe
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled"
			])) : f("", !0)], 64))
		]));
	}
}), [["__scopeId", "data-v-87a04bc4"]]);
export { L as default };

//# sourceMappingURL=BooksPage-CNb0Oagj.js.map