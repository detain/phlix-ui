import { n as e } from "./useMessages-YyT0f4xD.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { g as n, o as r, t as i } from "./client-CK5-Gw7N.js";
import { r as ee } from "./useProfileStore-B3JkBlbF.js";
import { d as a, f as o } from "./messages-CJrHtZON.js";
import { t as s } from "./Button-vXcAhJq4.js";
import { t as te } from "./Skeleton-hadcC6aV.js";
import { i as c } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as l, computed as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, normalizeClass as _, normalizeStyle as ne, onBeforeUnmount as v, onMounted as y, openBlock as b, ref as x, toDisplayString as S, unref as C, watch as w, withCtx as T } from "vue";
import { useRoute as re, useRouter as ie } from "vue-router";
// src/pages/BookReaderPage.vue?vue&type=script&setup=true&lang.ts
var ae = { class: "reader-toolbar" }, oe = { class: "reader-toolbar__title" }, se = { class: "reader-toolbar__controls" }, ce = ["title", "aria-label"], le = ["title", "aria-label"], ue = [
	"title",
	"aria-label",
	"aria-pressed"
], de = [
	"title",
	"aria-label",
	"aria-pressed"
], fe = [
	"title",
	"aria-label",
	"aria-pressed"
], pe = {
	key: 0,
	class: "reader-loading"
}, me = {
	key: 1,
	class: "reader-error",
	role: "alert"
}, he = {
	key: 2,
	class: "reader-content"
}, ge = {
	key: 0,
	class: "reader-chapter-info"
}, _e = { class: "reader-chapter-label" }, ve = {
	key: 1,
	class: "reader-description"
}, ye = { class: "reader-book-info" }, be = { class: "reader-pagination" }, xe = { class: "reader-pagination__indicator" }, E = {
	key: 0,
	class: "reader-pagination__unsaved",
	role: "status"
}, D = /*#__PURE__*/ o(/* @__PURE__ */ g({
	__name: "BookReaderPage",
	setup(o) {
		let { t: g } = e(), D = re(), O = ie(), k = t(), A = ee(), j = u(() => String(D.params.id ?? "")), M = x(null), N = x([]), P = x(1), F = x(0), I = x(null), L = x(!0), R = x(null), z = x("light");
		c(() => M.value?.name);
		let B = x(16), V = null, H = null, U = null, W = x(!1), G = 0;
		function Se() {
			return new i({ baseUrl: k.value });
		}
		function Ce(e) {
			let t = {
				mode: e.mode,
				getAccessToken: () => e.token,
				getRefreshToken: () => null,
				setAccessToken: () => {},
				setRefreshToken: () => {},
				getUser: () => null,
				setUser: () => {},
				clear: () => {}
			};
			return new i({
				baseUrl: k.value,
				tokenStore: t
			});
		}
		function we() {
			let e = r();
			return {
				token: e.getAccessToken(),
				mode: n(e)
			};
		}
		let K = 0;
		async function q() {
			if (!j.value) {
				K += 1, R.value = g("books.missingBookId"), M.value = null, L.value = !1;
				return;
			}
			let e = ++K;
			L.value = !0, R.value = null;
			try {
				let t = await Se().get(`/api/v1/books/${j.value}/read`);
				if (e !== K) return;
				M.value = t.book ?? null, N.value = t.chapters ?? [], P.value = t.current_page ?? 1, F.value = t.total_pages ?? 0, I.value = t.progress ?? null, M.value || (R.value = "Book not found");
			} catch {
				if (e !== K) return;
				R.value = "Couldn’t load book", M.value = null;
			} finally {
				e === K && (L.value = !1);
			}
		}
		y(() => {
			q();
		});
		async function J(e) {
			let t = ++G, n = await Ce(e).post(`/api/v1/books/${e.bookId}/progress`, e.payload).then(() => !0).catch(() => !1);
			t === G && (W.value = !n, U = n ? null : e);
		}
		function Y() {
			V &&= (clearTimeout(V), null);
			let e = H;
			H = null, e && J(e);
			let t = U;
			t && (U = null, J(t));
		}
		w(j, () => {
			Y(), q();
		}), w(() => A.epoch, () => {
			Y();
		}), v(() => {
			K += 1, Y(), M.value && P.value > 1 && X(!0);
		});
		async function X(e = !1) {
			if (!M.value || !I.value) return;
			let t = M.value.id, n = {
				bookId: t,
				payload: {
					position_ms: I.value.position_ms + (P.value - 1) * 6e4,
					current_page: P.value,
					total_pages: F.value,
					percent_complete: F.value > 0 ? P.value / F.value * 100 : 0
				},
				...we()
			};
			if (U) {
				if (U.bookId === t) U = null;
				else {
					let e = U;
					U = null, J(e);
				}
			}
			e ? await J(n) : (V && clearTimeout(V), H = n, V = setTimeout(() => {
				V = null;
				let e = H;
				H = null, e && J(e);
			}, 2e3));
		}
		function Te() {
			P.value > 1 && (P.value--, X());
		}
		function Z() {
			P.value < F.value && (P.value++, X());
		}
		function Q(e) {
			z.value = e;
		}
		function Ee() {
			B.value < 24 && (B.value += 2);
		}
		function De() {
			B.value > 12 && (B.value -= 2);
		}
		function Oe() {
			M.value ? O.push({
				name: "book-detail",
				params: { id: M.value.id }
			}) : O.push({ name: "books" });
		}
		let $ = u(() => {
			if (N.value.length === 0) return null;
			let e = Math.min(P.value - 1, N.value.length - 1);
			return N.value[e] ?? null;
		});
		return (e, t) => (b(), f("div", { class: _(["reader-page", `reader-page--theme-${z.value}`]) }, [
			p("header", ae, [
				p("button", {
					type: "button",
					class: "reader-toolbar__back",
					onClick: Oe
				}, [h(a, { name: "arrow-left" }), t[3] ||= p("span", null, "Back to book", -1)]),
				p("div", oe, S(M.value?.name ?? ""), 1),
				p("div", se, [
					p("button", {
						type: "button",
						class: "reader-btn",
						title: C(g)("reader.decreaseFont"),
						"aria-label": C(g)("reader.decreaseFont"),
						onClick: De
					}, " A- ", 8, ce),
					p("button", {
						type: "button",
						class: "reader-btn",
						title: C(g)("reader.increaseFont"),
						"aria-label": C(g)("reader.increaseFont"),
						onClick: Ee
					}, " A+ ", 8, le),
					p("button", {
						type: "button",
						class: _(["reader-btn reader-btn--theme", { "reader-btn--active": z.value === "light" }]),
						title: C(g)("reader.lightMode"),
						"aria-label": C(g)("reader.lightMode"),
						"aria-pressed": z.value === "light" ? "true" : "false",
						onClick: t[0] ||= (e) => Q("light")
					}, " ☀ ", 10, ue),
					p("button", {
						type: "button",
						class: _(["reader-btn reader-btn--theme", { "reader-btn--active": z.value === "sepia" }]),
						title: C(g)("reader.sepiaMode"),
						"aria-label": C(g)("reader.sepiaMode"),
						"aria-pressed": z.value === "sepia" ? "true" : "false",
						onClick: t[1] ||= (e) => Q("sepia")
					}, " 📜 ", 10, de),
					p("button", {
						type: "button",
						class: _(["reader-btn reader-btn--theme", { "reader-btn--active": z.value === "dark" }]),
						title: C(g)("reader.darkMode"),
						"aria-label": C(g)("reader.darkMode"),
						"aria-pressed": z.value === "dark" ? "true" : "false",
						onClick: t[2] ||= (e) => Q("dark")
					}, " 🌙 ", 10, fe)
				])
			]),
			L.value ? (b(), f("div", pe, [h(te, { class: "reader-loading__content" })])) : R.value ? (b(), f("div", me, [
				h(a, {
					name: "alert-circle",
					class: "reader-error__icon"
				}),
				p("p", null, S(R.value), 1),
				h(s, {
					variant: "outline",
					onClick: q
				}, {
					default: T(() => [m(S(C(g)("common.retry")), 1)]),
					_: 1
				})
			])) : M.value ? (b(), f("div", he, [p("div", {
				class: "reader-page-content",
				style: ne({ fontSize: `${B.value}px` })
			}, [
				$.value ? (b(), f("div", ge, [p("span", _e, S($.value.title), 1)])) : d("", !0),
				t[9] ||= p("h2", null, "About this book", -1),
				M.value.metadata?.description ? (b(), f("p", ve, S(M.value.metadata.description), 1)) : d("", !0),
				t[10] ||= p("h3", null, "Book information", -1),
				p("dl", ye, [
					t[8] ||= p("dt", null, "Title", -1),
					p("dd", null, S(M.value.name), 1),
					M.value.metadata?.author ? (b(), f(l, { key: 0 }, [t[4] ||= p("dt", null, "Author", -1), p("dd", null, S(M.value.metadata.author), 1)], 64)) : d("", !0),
					M.value.metadata?.publisher ? (b(), f(l, { key: 1 }, [t[5] ||= p("dt", null, "Publisher", -1), p("dd", null, S(M.value.metadata.publisher), 1)], 64)) : d("", !0),
					M.value.metadata?.page_count ? (b(), f(l, { key: 2 }, [t[6] ||= p("dt", null, "Pages", -1), p("dd", null, S(M.value.metadata.page_count), 1)], 64)) : d("", !0),
					M.value.metadata?.isbn ? (b(), f(l, { key: 3 }, [t[7] ||= p("dt", null, "ISBN", -1), p("dd", null, S(M.value.metadata.isbn), 1)], 64)) : d("", !0)
				]),
				t[11] ||= p("div", { class: "reader-notice" }, [p("p", null, [p("strong", null, "Reader Notice:"), m(" This is a basic reader that displays book metadata. Full paginated EPUB rendering with text flow is planned for a future release.")]), p("p", null, "You can download the book to read it in your preferred reader application.")], -1)
			], 4)])) : d("", !0),
			p("footer", be, [
				h(s, {
					variant: "outline",
					disabled: P.value <= 1,
					onClick: Te
				}, {
					default: T(() => [...t[12] ||= [m(" Previous ", -1)]]),
					_: 1
				}, 8, ["disabled"]),
				p("span", xe, [m(" Page " + S(P.value) + " ", 1), F.value > 0 ? (b(), f(l, { key: 0 }, [m(" / " + S(F.value), 1)], 64)) : d("", !0)]),
				W.value ? (b(), f("span", E, " Position not saved ")) : d("", !0),
				h(s, {
					variant: "outline",
					disabled: P.value >= F.value,
					onClick: Z
				}, {
					default: T(() => [...t[13] ||= [m(" Next ", -1)]]),
					_: 1
				}, 8, ["disabled"])
			])
		], 2));
	}
}), [["__scopeId", "data-v-31d94859"]]);
export { D as default };

//# sourceMappingURL=BookReaderPage-xCyJENsT.js.map