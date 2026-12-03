import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./client-BWfrGOLT.js";
import { d as r, f as i } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./Skeleton-D_aTkTGr.js";
import { i as s } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as c, computed as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, normalizeClass as g, normalizeStyle as _, onBeforeUnmount as v, onMounted as ee, openBlock as y, ref as b, toDisplayString as x, unref as S, watch as C, withCtx as w } from "vue";
import { useRoute as T, useRouter as E } from "vue-router";
// src/pages/BookReaderPage.vue?vue&type=script&setup=true&lang.ts
var te = { class: "reader-toolbar" }, ne = { class: "reader-toolbar__title" }, re = { class: "reader-toolbar__controls" }, ie = ["title"], ae = ["title"], oe = ["title"], se = ["title"], ce = ["title"], le = {
	key: 0,
	class: "reader-loading"
}, ue = {
	key: 1,
	class: "reader-error",
	role: "alert"
}, de = {
	key: 2,
	class: "reader-content"
}, fe = {
	key: 0,
	class: "reader-chapter-info"
}, D = { class: "reader-chapter-label" }, O = {
	key: 1,
	class: "reader-description"
}, k = { class: "reader-book-info" }, A = { class: "reader-pagination" }, j = { class: "reader-pagination__indicator" }, M = /*#__PURE__*/ i(/* @__PURE__ */ h({
	__name: "BookReaderPage",
	setup(i) {
		let { t: h } = e(), M = T(), N = E(), P = t(), F = l(() => String(M.params.id ?? "")), I = b(null), L = b([]), R = b(1), z = b(0), B = b(null), V = b(!0), H = b(null), U = b("light");
		s(() => I.value?.name);
		let W = b(16), G = null, K = null;
		function q() {
			return new n({ baseUrl: P.value });
		}
		let J = 0;
		async function Y() {
			if (!F.value) {
				J += 1, H.value = "Invalid book ID", I.value = null, V.value = !1;
				return;
			}
			let e = ++J;
			V.value = !0, H.value = null;
			try {
				let t = await q().get(`/api/v1/books/${F.value}/read`);
				if (e !== J) return;
				I.value = t.book ?? null, L.value = t.chapters ?? [], R.value = t.current_page ?? 1, z.value = t.total_pages ?? 0, B.value = t.progress ?? null, I.value || (H.value = "Book not found");
			} catch {
				if (e !== J) return;
				H.value = "Could not load book", I.value = null;
			} finally {
				e === J && (V.value = !1);
			}
		}
		ee(() => {
			Y();
		});
		async function X(e, t) {
			try {
				await q().post(`/api/v1/books/${e}/progress`, t);
			} catch {}
		}
		C(F, () => {
			G &&= (clearTimeout(G), null);
			let e = K;
			K = null, e && X(e.bookId, e.payload), Y();
		}), v(() => {
			J += 1, G && clearTimeout(G), I.value && R.value > 1 && Z(!0);
		});
		async function Z(e = !1) {
			if (!I.value || !B.value) return;
			let t = I.value.id, n = {
				position_ms: B.value.position_ms + (R.value - 1) * 6e4,
				current_page: R.value,
				total_pages: z.value,
				percent_complete: z.value > 0 ? R.value / z.value * 100 : 0
			};
			e ? await X(t, n) : (G && clearTimeout(G), K = {
				bookId: t,
				payload: n
			}, G = setTimeout(() => {
				G = null;
				let e = K;
				K = null, e && X(e.bookId, e.payload);
			}, 2e3));
		}
		function pe() {
			R.value > 1 && (R.value--, Z());
		}
		function me() {
			R.value < z.value && (R.value++, Z());
		}
		function Q(e) {
			U.value = e;
		}
		function he() {
			W.value < 24 && (W.value += 2);
		}
		function ge() {
			W.value > 12 && (W.value -= 2);
		}
		function _e() {
			I.value ? N.push({
				name: "book-detail",
				params: { id: I.value.id }
			}) : N.push({ name: "books" });
		}
		let $ = l(() => {
			if (L.value.length === 0) return null;
			let e = Math.min(R.value - 1, L.value.length - 1);
			return L.value[e] ?? null;
		});
		return (e, t) => (y(), d("div", { class: g(["reader-page", `reader-page--theme-${U.value}`]) }, [
			f("header", te, [
				f("button", {
					type: "button",
					class: "reader-toolbar__back",
					onClick: _e
				}, [m(r, { name: "arrow-left" }), t[3] ||= f("span", null, "Back to Book", -1)]),
				f("div", ne, x(I.value?.name ?? ""), 1),
				f("div", re, [
					f("button", {
						type: "button",
						class: "reader-btn",
						title: S(h)("reader.decreaseFont"),
						onClick: ge
					}, " A- ", 8, ie),
					f("button", {
						type: "button",
						class: "reader-btn",
						title: S(h)("reader.increaseFont"),
						onClick: he
					}, " A+ ", 8, ae),
					f("button", {
						type: "button",
						class: g(["reader-btn reader-btn--theme", { "reader-btn--active": U.value === "light" }]),
						title: S(h)("reader.lightMode"),
						onClick: t[0] ||= (e) => Q("light")
					}, " ☀ ", 10, oe),
					f("button", {
						type: "button",
						class: g(["reader-btn reader-btn--theme", { "reader-btn--active": U.value === "sepia" }]),
						title: S(h)("reader.sepiaMode"),
						onClick: t[1] ||= (e) => Q("sepia")
					}, " 📜 ", 10, se),
					f("button", {
						type: "button",
						class: g(["reader-btn reader-btn--theme", { "reader-btn--active": U.value === "dark" }]),
						title: S(h)("reader.darkMode"),
						onClick: t[2] ||= (e) => Q("dark")
					}, " 🌙 ", 10, ce)
				])
			]),
			V.value ? (y(), d("div", le, [m(o, { class: "reader-loading__content" })])) : H.value ? (y(), d("div", ue, [
				m(r, {
					name: "alert-circle",
					class: "reader-error__icon"
				}),
				f("p", null, x(H.value), 1),
				m(a, {
					variant: "outline",
					onClick: Y
				}, {
					default: w(() => [p(x(S(h)("common.retry")), 1)]),
					_: 1
				})
			])) : I.value ? (y(), d("div", de, [f("div", {
				class: "reader-page-content",
				style: _({ fontSize: `${W.value}px` })
			}, [
				$.value ? (y(), d("div", fe, [f("span", D, x($.value.title), 1)])) : u("", !0),
				t[9] ||= f("h2", null, "About this Book", -1),
				I.value.metadata?.description ? (y(), d("p", O, x(I.value.metadata.description), 1)) : u("", !0),
				t[10] ||= f("h3", null, "Book Information", -1),
				f("dl", k, [
					t[8] ||= f("dt", null, "Title", -1),
					f("dd", null, x(I.value.name), 1),
					I.value.metadata?.author ? (y(), d(c, { key: 0 }, [t[4] ||= f("dt", null, "Author", -1), f("dd", null, x(I.value.metadata.author), 1)], 64)) : u("", !0),
					I.value.metadata?.publisher ? (y(), d(c, { key: 1 }, [t[5] ||= f("dt", null, "Publisher", -1), f("dd", null, x(I.value.metadata.publisher), 1)], 64)) : u("", !0),
					I.value.metadata?.page_count ? (y(), d(c, { key: 2 }, [t[6] ||= f("dt", null, "Pages", -1), f("dd", null, x(I.value.metadata.page_count), 1)], 64)) : u("", !0),
					I.value.metadata?.isbn ? (y(), d(c, { key: 3 }, [t[7] ||= f("dt", null, "ISBN", -1), f("dd", null, x(I.value.metadata.isbn), 1)], 64)) : u("", !0)
				]),
				t[11] ||= f("div", { class: "reader-notice" }, [f("p", null, [f("strong", null, "Reader Notice:"), p(" This is a basic reader that displays book metadata. Full paginated EPUB rendering with text flow is planned for a future release.")]), f("p", null, "You can download the book to read it in your preferred reader application.")], -1)
			], 4)])) : u("", !0),
			f("footer", A, [
				m(a, {
					variant: "outline",
					disabled: R.value <= 1,
					onClick: pe
				}, {
					default: w(() => [...t[12] ||= [p(" Previous ", -1)]]),
					_: 1
				}, 8, ["disabled"]),
				f("span", j, [p(" Page " + x(R.value) + " ", 1), z.value > 0 ? (y(), d(c, { key: 0 }, [p(" / " + x(z.value), 1)], 64)) : u("", !0)]),
				m(a, {
					variant: "outline",
					disabled: R.value >= z.value,
					onClick: me
				}, {
					default: w(() => [...t[13] ||= [p(" Next ", -1)]]),
					_: 1
				}, 8, ["disabled"])
			])
		], 2));
	}
}), [["__scopeId", "data-v-e0e00e6a"]]);
export { M as default };

//# sourceMappingURL=BookReaderPage-DNy7hi67.js.map