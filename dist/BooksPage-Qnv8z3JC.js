import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as u, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as h, withCtx as g } from "vue";
import { useRouter as _ } from "vue-router";
import { n as v } from "./useMessages-CHdJ-LPD.js";
import { n as ee } from "./useApiBase-BXD5Hbq6.js";
import { t as te } from "./useImageSrc-CaP_4WBe.js";
import { t as ne } from "./client-Di6G7Ka3.js";
import { r as y } from "./wireErrors-Dk2wZOLC.js";
import { t as b } from "./libraries-BWj756Qa.js";
import { t as x } from "./Icon-CW9FfPUX.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./MusicPager-BAws4Dn9.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/BooksPage.vue?vue&type=script&setup=true&lang.ts
var T = { class: "books-page" }, E = {
	key: 0,
	class: "books-page__toolbar"
}, re = {
	class: "books-page__library-label",
	for: "books-library"
}, ie = ["value", "disabled"], ae = ["value"], oe = {
	key: 1,
	class: "books-page__error",
	role: "alert"
}, se = {
	key: 2,
	class: "books-page__loading",
	role: "status",
	"aria-busy": "true"
}, ce = {
	key: 3,
	class: "books-page__error",
	role: "alert"
}, D = {
	key: 4,
	class: "books-page__empty",
	role: "status"
}, O = {
	id: "books-grid",
	class: "books-page__grid"
}, k = ["onClick"], A = { class: "book-card__cover" }, j = ["src", "alt"], M = {
	key: 1,
	class: "book-card__placeholder"
}, N = { class: "book-card__info" }, P = { class: "book-card__title" }, F = {
	key: 0,
	class: "book-card__author"
}, I = {
	key: 1,
	class: "book-card__pages"
}, L = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "BooksPage",
	setup(c) {
		let w = _(), { t: L } = v(), R = l("phlixConfig", null), z = ee(), { imgSrc: B } = te(), V = f([]), H = f(!1), U = f(null), W = f([]), G = f(null), K = f(0), q = f(100), J = f(0), le = t(() => G.value !== null), ue = t(() => W.value.length > 1);
		function Y() {
			return new ne({ baseUrl: z.value });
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
					U.value = y(t, L("books.loadFailed"), R?.locale), Q.value = e;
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
			}), t = b(z.value), n = [], r = !1, i = null;
			try {
				n = (await e).books ?? [];
			} catch (e) {
				r = !0, i = e;
			}
			let a = [];
			try {
				a = (await t).filter((e) => e.type === "book");
			} catch {}
			H.value = !1;
			let o = a[0];
			o === void 0 ? r ? (U.value = y(i, L("books.loadFailed"), R?.locale), V.value = []) : (V.value = n, K.value = 0, q.value = 100, J.value = 0) : (W.value = a, G.value = o.id, await X(0));
		}
		let Q = f(null);
		function $() {
			G.value === null ? Z() : X(Q.value ?? K.value);
		}
		u(() => {
			Z();
		});
		function de(e) {
			let t = e.target.value;
			t && t !== G.value && (G.value = t, X(0));
		}
		function et(e) {
			e !== K.value && X(e);
		}
		return (t, c) => (d(), i("div", T, [
			c[4] ||= a("header", { class: "books-page__header" }, [a("h1", { class: "books-page__title" }, "Books"), a("p", { class: "books-page__description" }, "Your book library")], -1),
			ue.value ? (d(), i("div", E, [a("label", re, [c[0] ||= o(" Library ", -1), a("select", {
				id: "books-library",
				class: "books-page__library-select",
				value: G.value ?? "",
				disabled: H.value,
				"data-testid": "books-library",
				onChange: de
			}, [(d(!0), i(e, null, p(W.value, (e) => (d(), i("option", {
				key: e.id,
				value: e.id
			}, m(e.name), 9, ae))), 128))], 40, ie)])])) : r("", !0),
			!H.value && U.value && V.value.length > 0 ? (d(), i("div", oe, [
				s(x, {
					name: "alert-circle",
					class: "books-page__error-icon"
				}),
				a("p", null, m(U.value), 1),
				s(S, {
					variant: "outline",
					size: "sm",
					"data-testid": "books-retry",
					onClick: $
				}, {
					default: g(() => [o(m(h(L)("common.retry")), 1)]),
					_: 1
				})
			])) : r("", !0),
			H.value ? (d(), i("div", se, [(d(), i(e, null, p(12, (e) => a("div", {
				key: e,
				class: "book-skel"
			}, [...c[1] ||= [
				a("div", { class: "book-skel__cover" }, null, -1),
				a("div", { class: "book-skel__title" }, null, -1),
				a("div", { class: "book-skel__author" }, null, -1)
			]])), 64))])) : U.value && V.value.length === 0 ? (d(), i("div", ce, [
				s(x, {
					name: "alert-circle",
					class: "books-page__error-icon"
				}),
				a("p", null, m(U.value), 1),
				s(S, {
					variant: "outline",
					size: "sm",
					"data-testid": "books-retry",
					onClick: $
				}, {
					default: g(() => [o(m(h(L)("common.retry")), 1)]),
					_: 1
				})
			])) : V.value.length === 0 ? (d(), i("div", D, [
				s(x, {
					name: "bookmark",
					class: "books-page__empty-icon"
				}),
				c[2] ||= a("p", null, "No books found in your library.", -1),
				c[3] ||= a("p", { class: "books-page__empty-hint" }, " Add a book library to start browsing your collection. ", -1)
			])) : (d(), i(e, { key: 5 }, [a("div", O, [(d(!0), i(e, null, p(V.value, (e) => (d(), i("button", {
				key: e.id,
				type: "button",
				class: "book-card",
				onClick: (t) => function(e) {
					w.push({
						name: "book-detail",
						params: { id: e.id }
					});
				}(e)
			}, [a("div", A, [e.cover_url ? (d(), i("img", {
				key: 0,
				src: h(B)(e.cover_url),
				alt: e.name,
				class: "book-card__img",
				loading: "lazy"
			}, null, 8, j)) : (d(), i("div", M, [s(x, {
				name: "bookmark",
				class: "book-card__placeholder-icon"
			})]))]), a("div", N, [
				a("h3", P, m(e.name), 1),
				e.metadata?.author ? (d(), i("span", F, m(e.metadata.author), 1)) : r("", !0),
				e.metadata?.page_count ? (d(), i("span", I, m(h(L)("books.pagesCount", { count: e.metadata.page_count })), 1)) : r("", !0)
			])], 8, k))), 128))]), le.value ? (d(), n(C, {
				key: 0,
				"data-pager": "books",
				offset: K.value,
				limit: q.value,
				total: J.value,
				disabled: H.value,
				label: "Books",
				controls: "books-grid",
				onGo: et
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled"
			])) : r("", !0)], 64))
		]));
	}
}), [["__scopeId", "data-v-6aec16b2"]]);
export { L as default };

//# sourceMappingURL=BooksPage-Qnv8z3JC.js.map