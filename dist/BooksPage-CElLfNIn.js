import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./client-BnjOmKxh.js";
import { t as r } from "./libraries-BIJPt07u.js";
import { d as i, f as a } from "./messages-Ca6dwCDv.js";
import { t as o } from "./MusicPager-CBgjl4u8.js";
import { Fragment as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, onMounted as g, openBlock as _, ref as v, renderList as y, toDisplayString as b, unref as x } from "vue";
import { useRouter as S } from "vue-router";
// src/pages/BooksPage.vue?vue&type=script&setup=true&lang.ts
var C = { class: "books-page" }, w = {
	key: 0,
	class: "books-page__toolbar"
}, T = {
	class: "books-page__library-label",
	for: "books-library"
}, E = ["value", "disabled"], D = ["value"], O = {
	key: 1,
	class: "books-page__error",
	role: "alert"
}, k = {
	key: 2,
	class: "books-page__loading",
	role: "status",
	"aria-busy": "true"
}, ee = {
	key: 3,
	class: "books-page__error",
	role: "alert"
}, A = {
	key: 4,
	class: "books-page__empty",
	role: "status"
}, j = {
	id: "books-grid",
	class: "books-page__grid"
}, M = ["onClick"], N = { class: "book-card__cover" }, P = ["src", "alt"], F = {
	key: 1,
	class: "book-card__placeholder"
}, I = { class: "book-card__info" }, L = { class: "book-card__title" }, R = {
	key: 0,
	class: "book-card__author"
}, z = {
	key: 1,
	class: "book-card__pages"
}, B = /*#__PURE__*/ a(/* @__PURE__ */ h({
	__name: "BooksPage",
	setup(a) {
		let h = S(), B = e(), { imgSrc: V } = t(), H = v([]), U = v(!1), W = v(null), G = v([]), K = v(null), q = v(0), J = v(100), Y = v(0), X = c(() => K.value !== null), Z = c(() => G.value.length > 1);
		function Q() {
			return new n({ baseUrl: B.value });
		}
		async function $(e) {
			let t = K.value;
			if (t !== null) {
				U.value = !0, W.value = null;
				try {
					let n = await Q().get("/api/v1/books", {
						library_id: t,
						limit: "100",
						offset: String(e)
					}), r = G.value.find((e) => e.id === t);
					H.value = n.books ?? [], J.value = typeof n.limit == "number" && n.limit > 0 ? n.limit : 100, q.value = typeof n.offset == "number" ? n.offset : e, Y.value = typeof r?.item_count == "number" && r.item_count > 0 ? r.item_count : 0;
				} catch {
					W.value = "Could not load books";
				} finally {
					U.value = !1;
				}
			}
		}
		async function te() {
			U.value = !0, W.value = null;
			let e = Q().get("/api/v1/books", {
				limit: "100",
				offset: "0"
			}), t = r(B.value), n = [], i = !1;
			try {
				n = (await e).books ?? [];
			} catch {
				i = !0;
			}
			let a = [];
			try {
				a = (await t).filter((e) => e.type === "book");
			} catch {}
			U.value = !1;
			let o = a[0];
			o === void 0 ? i ? (W.value = "Could not load books", H.value = []) : (H.value = n, q.value = 0, J.value = 100, Y.value = 0) : (G.value = a, K.value = o.id, await $(0));
		}
		g(() => {
			te();
		});
		function ne(e) {
			let t = e.target.value;
			t && t !== K.value && (K.value = t, $(0));
		}
		function re(e) {
			e !== q.value && $(e);
		}
		function ie(e) {
			h.push({
				name: "book-detail",
				params: { id: e.id }
			});
		}
		return (e, t) => (_(), d("div", C, [
			t[4] ||= f("header", { class: "books-page__header" }, [f("h1", { class: "books-page__title" }, "Books"), f("p", { class: "books-page__description" }, "Your book library")], -1),
			Z.value ? (_(), d("div", w, [f("label", T, [t[0] ||= p(" Library ", -1), f("select", {
				id: "books-library",
				class: "books-page__library-select",
				value: K.value ?? "",
				disabled: U.value,
				"data-testid": "books-library",
				onChange: ne
			}, [(_(!0), d(s, null, y(G.value, (e) => (_(), d("option", {
				key: e.id,
				value: e.id
			}, b(e.name), 9, D))), 128))], 40, E)])])) : u("", !0),
			!U.value && W.value && H.value.length > 0 ? (_(), d("div", O, [m(i, {
				name: "alert-circle",
				class: "books-page__error-icon"
			}), f("p", null, b(W.value), 1)])) : u("", !0),
			U.value ? (_(), d("div", k, [(_(), d(s, null, y(12, (e) => f("div", {
				key: e,
				class: "book-skel"
			}, [...t[1] ||= [
				f("div", { class: "book-skel__cover" }, null, -1),
				f("div", { class: "book-skel__title" }, null, -1),
				f("div", { class: "book-skel__author" }, null, -1)
			]])), 64))])) : W.value && H.value.length === 0 ? (_(), d("div", ee, [m(i, {
				name: "alert-circle",
				class: "books-page__error-icon"
			}), f("p", null, b(W.value), 1)])) : H.value.length === 0 ? (_(), d("div", A, [
				m(i, {
					name: "bookmark",
					class: "books-page__empty-icon"
				}),
				t[2] ||= f("p", null, "No books found in your library.", -1),
				t[3] ||= f("p", { class: "books-page__empty-hint" }, " Add a book library to start browsing your collection. ", -1)
			])) : (_(), d(s, { key: 5 }, [f("div", j, [(_(!0), d(s, null, y(H.value, (e) => (_(), d("button", {
				key: e.id,
				type: "button",
				class: "book-card",
				onClick: (t) => ie(e)
			}, [f("div", N, [e.cover_url ? (_(), d("img", {
				key: 0,
				src: x(V)(e.cover_url),
				alt: e.name,
				class: "book-card__img",
				loading: "lazy"
			}, null, 8, P)) : (_(), d("div", F, [m(i, {
				name: "bookmark",
				class: "book-card__placeholder-icon"
			})]))]), f("div", I, [
				f("h3", L, b(e.name), 1),
				e.metadata?.author ? (_(), d("span", R, b(e.metadata.author), 1)) : u("", !0),
				e.metadata?.page_count ? (_(), d("span", z, b(e.metadata.page_count) + " pages ", 1)) : u("", !0)
			])], 8, M))), 128))]), X.value ? (_(), l(o, {
				key: 0,
				"data-pager": "books",
				offset: q.value,
				limit: J.value,
				total: Y.value,
				disabled: U.value,
				label: "Books",
				controls: "books-grid",
				onGo: re
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled"
			])) : u("", !0)], 64))
		]));
	}
}), [["__scopeId", "data-v-c775d850"]]);
export { B as default };

//# sourceMappingURL=BooksPage-CElLfNIn.js.map