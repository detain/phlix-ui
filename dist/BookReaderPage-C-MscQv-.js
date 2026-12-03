import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./client-CUJH-9ca.js";
import { d as r, f as i } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./Skeleton-D_aTkTGr.js";
import { i as s } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as c, computed as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, normalizeClass as g, normalizeStyle as _, onBeforeUnmount as v, onMounted as ee, openBlock as y, ref as b, toDisplayString as x, unref as S, withCtx as C } from "vue";
import { useRoute as w, useRouter as T } from "vue-router";
// src/pages/BookReaderPage.vue?vue&type=script&setup=true&lang.ts
var E = { class: "reader-toolbar" }, D = { class: "reader-toolbar__title" }, te = { class: "reader-toolbar__controls" }, ne = ["title"], re = ["title"], ie = ["title"], ae = ["title"], oe = ["title"], se = {
	key: 0,
	class: "reader-loading"
}, O = {
	key: 1,
	class: "reader-error",
	role: "alert"
}, ce = {
	key: 2,
	class: "reader-content"
}, k = {
	key: 0,
	class: "reader-chapter-info"
}, A = { class: "reader-chapter-label" }, j = {
	key: 1,
	class: "reader-description"
}, M = { class: "reader-book-info" }, N = { class: "reader-pagination" }, P = { class: "reader-pagination__indicator" }, F = /*#__PURE__*/ i(/* @__PURE__ */ h({
	__name: "BookReaderPage",
	setup(i) {
		let { t: h } = e(), F = w(), I = T(), L = t(), R = l(() => String(F.params.id ?? "")), z = b(null), B = b([]), V = b(1), H = b(0), U = b(null), W = b(!0), G = b(null), K = b("light");
		s(() => z.value?.name);
		let q = b(16), J = null;
		function Y() {
			return new n({ baseUrl: L.value });
		}
		async function X() {
			if (!R.value) G.value = "Invalid book ID", W.value = !1;
			else {
				W.value = !0, G.value = null;
				try {
					let e = await Y().get(`/api/v1/books/${R.value}/read`);
					z.value = e.book ?? null, B.value = e.chapters ?? [], V.value = e.current_page ?? 1, H.value = e.total_pages ?? 0, U.value = e.progress ?? null, z.value || (G.value = "Book not found");
				} catch {
					G.value = "Could not load book", z.value = null;
				} finally {
					W.value = !1;
				}
			}
		}
		ee(() => {
			X();
		}), v(() => {
			J && clearTimeout(J), z.value && V.value > 1 && Z(!0);
		});
		async function Z(e = !1) {
			if (!z.value || !U.value) return;
			let t = {
				position_ms: U.value.position_ms + (V.value - 1) * 6e4,
				current_page: V.value,
				total_pages: H.value,
				percent_complete: H.value > 0 ? V.value / H.value * 100 : 0
			};
			!e && J && clearTimeout(J);
			let n = async () => {
				try {
					await Y().post(`/api/v1/books/${z.value.id}/progress`, t);
				} catch {}
			};
			e ? await n() : J = setTimeout(n, 2e3);
		}
		function le() {
			V.value > 1 && (V.value--, Z());
		}
		function ue() {
			V.value < H.value && (V.value++, Z());
		}
		function Q(e) {
			K.value = e;
		}
		function de() {
			q.value < 24 && (q.value += 2);
		}
		function fe() {
			q.value > 12 && (q.value -= 2);
		}
		function pe() {
			z.value ? I.push({
				name: "book-detail",
				params: { id: z.value.id }
			}) : I.push({ name: "books" });
		}
		let $ = l(() => {
			if (B.value.length === 0) return null;
			let e = Math.min(V.value - 1, B.value.length - 1);
			return B.value[e] ?? null;
		});
		return (e, t) => (y(), d("div", { class: g(["reader-page", `reader-page--theme-${K.value}`]) }, [
			f("header", E, [
				f("button", {
					type: "button",
					class: "reader-toolbar__back",
					onClick: pe
				}, [m(r, { name: "arrow-left" }), t[3] ||= f("span", null, "Back to Book", -1)]),
				f("div", D, x(z.value?.name ?? ""), 1),
				f("div", te, [
					f("button", {
						type: "button",
						class: "reader-btn",
						title: S(h)("reader.decreaseFont"),
						onClick: fe
					}, " A- ", 8, ne),
					f("button", {
						type: "button",
						class: "reader-btn",
						title: S(h)("reader.increaseFont"),
						onClick: de
					}, " A+ ", 8, re),
					f("button", {
						type: "button",
						class: g(["reader-btn reader-btn--theme", { "reader-btn--active": K.value === "light" }]),
						title: S(h)("reader.lightMode"),
						onClick: t[0] ||= (e) => Q("light")
					}, " ☀ ", 10, ie),
					f("button", {
						type: "button",
						class: g(["reader-btn reader-btn--theme", { "reader-btn--active": K.value === "sepia" }]),
						title: S(h)("reader.sepiaMode"),
						onClick: t[1] ||= (e) => Q("sepia")
					}, " 📜 ", 10, ae),
					f("button", {
						type: "button",
						class: g(["reader-btn reader-btn--theme", { "reader-btn--active": K.value === "dark" }]),
						title: S(h)("reader.darkMode"),
						onClick: t[2] ||= (e) => Q("dark")
					}, " 🌙 ", 10, oe)
				])
			]),
			W.value ? (y(), d("div", se, [m(o, { class: "reader-loading__content" })])) : G.value ? (y(), d("div", O, [
				m(r, {
					name: "alert-circle",
					class: "reader-error__icon"
				}),
				f("p", null, x(G.value), 1),
				m(a, {
					variant: "outline",
					onClick: X
				}, {
					default: C(() => [p(x(S(h)("common.retry")), 1)]),
					_: 1
				})
			])) : z.value ? (y(), d("div", ce, [f("div", {
				class: "reader-page-content",
				style: _({ fontSize: `${q.value}px` })
			}, [
				$.value ? (y(), d("div", k, [f("span", A, x($.value.title), 1)])) : u("", !0),
				t[9] ||= f("h2", null, "About this Book", -1),
				z.value.metadata?.description ? (y(), d("p", j, x(z.value.metadata.description), 1)) : u("", !0),
				t[10] ||= f("h3", null, "Book Information", -1),
				f("dl", M, [
					t[8] ||= f("dt", null, "Title", -1),
					f("dd", null, x(z.value.name), 1),
					z.value.metadata?.author ? (y(), d(c, { key: 0 }, [t[4] ||= f("dt", null, "Author", -1), f("dd", null, x(z.value.metadata.author), 1)], 64)) : u("", !0),
					z.value.metadata?.publisher ? (y(), d(c, { key: 1 }, [t[5] ||= f("dt", null, "Publisher", -1), f("dd", null, x(z.value.metadata.publisher), 1)], 64)) : u("", !0),
					z.value.metadata?.page_count ? (y(), d(c, { key: 2 }, [t[6] ||= f("dt", null, "Pages", -1), f("dd", null, x(z.value.metadata.page_count), 1)], 64)) : u("", !0),
					z.value.metadata?.isbn ? (y(), d(c, { key: 3 }, [t[7] ||= f("dt", null, "ISBN", -1), f("dd", null, x(z.value.metadata.isbn), 1)], 64)) : u("", !0)
				]),
				t[11] ||= f("div", { class: "reader-notice" }, [f("p", null, [f("strong", null, "Reader Notice:"), p(" This is a basic reader that displays book metadata. Full paginated EPUB rendering with text flow is planned for a future release.")]), f("p", null, "You can download the book to read it in your preferred reader application.")], -1)
			], 4)])) : u("", !0),
			f("footer", N, [
				m(a, {
					variant: "outline",
					disabled: V.value <= 1,
					onClick: le
				}, {
					default: C(() => [...t[12] ||= [p(" Previous ", -1)]]),
					_: 1
				}, 8, ["disabled"]),
				f("span", P, [p(" Page " + x(V.value) + " ", 1), H.value > 0 ? (y(), d(c, { key: 0 }, [p(" / " + x(H.value), 1)], 64)) : u("", !0)]),
				m(a, {
					variant: "outline",
					disabled: V.value >= H.value,
					onClick: ue
				}, {
					default: C(() => [...t[13] ||= [p(" Next ", -1)]]),
					_: 1
				}, 8, ["disabled"])
			])
		], 2));
	}
}), [["__scopeId", "data-v-8e3721ca"]]);
export { F as default };

//# sourceMappingURL=BookReaderPage-C-MscQv-.js.map