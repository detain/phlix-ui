import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, normalizeClass as c, normalizeStyle as ee, onBeforeUnmount as te, onMounted as ne, openBlock as l, ref as u, toDisplayString as d, unref as f, watch as p, withCtx as m } from "vue";
import { useRoute as re, useRouter as h } from "vue-router";
import { n as g } from "./useMessages-Br-x7cJ8.js";
import { n as _ } from "./useApiBase-BXD5Hbq6.js";
import { g as v, o as y, t as b } from "./client-C42mtboM.js";
import { r as ie } from "./useProfileStore-DUPunnOR.js";
import { t as x } from "./Icon-CW9FfPUX.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as ae } from "./Skeleton-BYvmo4Wh.js";
import { i as oe } from "./usePageTitle-B0s_b3Ed.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/BookReaderPage.vue?vue&type=script&setup=true&lang.ts
var se = { class: "reader-toolbar" }, ce = { class: "reader-toolbar__title" }, le = { class: "reader-toolbar__controls" }, ue = ["title", "aria-label"], de = ["title", "aria-label"], et = [
	"title",
	"aria-label",
	"aria-pressed"
], tt = [
	"title",
	"aria-label",
	"aria-pressed"
], nt = [
	"title",
	"aria-label",
	"aria-pressed"
], rt = {
	key: 0,
	class: "reader-loading"
}, it = {
	key: 1,
	class: "reader-error",
	role: "alert"
}, at = {
	key: 2,
	class: "reader-content"
}, ot = {
	key: 0,
	class: "reader-chapter-info"
}, st = { class: "reader-chapter-label" }, ct = {
	key: 1,
	class: "reader-description"
}, lt = { class: "reader-book-info" }, w = { class: "reader-pagination" }, T = { class: "reader-pagination__indicator" }, E = {
	key: 0,
	class: "reader-pagination__unsaved",
	role: "status"
}, D = /*#__PURE__*/ C(/* @__PURE__ */ s({
	__name: "BookReaderPage",
	setup(s) {
		let { t: C } = g(), D = re(), O = h(), k = _(), A = ie(), j = t(() => String(D.params.id ?? "")), M = u(null), N = u([]), P = u(1), F = u(0), I = u(null), L = u(!0), R = u(null), z = u("light");
		oe(() => M.value?.name);
		let B = u(16), V = null, H = null, U = null, W = u(!1), G = 0;
		function ut() {
			return new b({ baseUrl: k.value });
		}
		let K = 0;
		async function q() {
			if (!j.value) {
				K += 1, R.value = C("books.missingBookId"), M.value = null, L.value = !1;
				return;
			}
			let e = ++K;
			L.value = !0, R.value = null;
			try {
				let t = await ut().get(`/api/v1/books/${j.value}/read`);
				if (e !== K) return;
				M.value = t.book ?? null, N.value = t.chapters ?? [], P.value = t.current_page ?? 1, F.value = t.total_pages ?? 0, I.value = t.progress ?? null, M.value || (R.value = "Book not found");
			} catch {
				if (e !== K) return;
				R.value = "Couldn’t load book", M.value = null;
			} finally {
				e === K && (L.value = !1);
			}
		}
		ne(() => {
			q();
		});
		async function J(e) {
			let t = ++G, n = await function(e) {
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
				return new b({
					baseUrl: k.value,
					tokenStore: t
				});
			}(e).post(`/api/v1/books/${e.bookId}/progress`, e.payload).then(() => !0).catch(() => !1);
			t === G && (W.value = !n, U = n ? null : e);
		}
		function Y() {
			V &&= (clearTimeout(V), null);
			let e = H;
			H = null, e && J(e);
			let t = U;
			t && (U = null, J(t));
		}
		p(j, () => {
			Y(), q();
		}), p(() => A.epoch, () => {
			Y();
		}), te(() => {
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
				...function() {
					let e = y();
					return {
						token: e.getAccessToken(),
						mode: v(e)
					};
				}()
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
		function dt() {
			P.value > 1 && (P.value--, X());
		}
		function en() {
			P.value < F.value && (P.value++, X());
		}
		function Z(e) {
			z.value = e;
		}
		function Q() {
			B.value < 24 && (B.value += 2);
		}
		function tn() {
			B.value > 12 && (B.value -= 2);
		}
		function nn() {
			O.options.history.state?.back ? O.back() : M.value ? O.replace({
				name: "book-detail",
				params: { id: M.value.id }
			}) : O.replace({ name: "books" });
		}
		let $ = t(() => {
			if (N.value.length === 0) return null;
			let e = Math.min(P.value - 1, N.value.length - 1);
			return N.value[e] ?? null;
		});
		return (t, s) => (l(), r("div", { class: c(["reader-page", `reader-page--theme-${z.value}`]) }, [
			i("header", se, [
				i("button", {
					type: "button",
					class: "reader-toolbar__back",
					onClick: nn
				}, [o(x, { name: "arrow-left" }), s[3] ||= i("span", null, "Back to book", -1)]),
				i("div", ce, d(M.value?.name ?? ""), 1),
				i("div", le, [
					i("button", {
						type: "button",
						class: "reader-btn",
						title: f(C)("reader.decreaseFont"),
						"aria-label": f(C)("reader.decreaseFont"),
						onClick: tn
					}, " A- ", 8, ue),
					i("button", {
						type: "button",
						class: "reader-btn",
						title: f(C)("reader.increaseFont"),
						"aria-label": f(C)("reader.increaseFont"),
						onClick: Q
					}, " A+ ", 8, de),
					i("button", {
						type: "button",
						class: c(["reader-btn reader-btn--theme", { "reader-btn--active": z.value === "light" }]),
						title: f(C)("reader.lightMode"),
						"aria-label": f(C)("reader.lightMode"),
						"aria-pressed": z.value === "light" ? "true" : "false",
						onClick: s[0] ||= (e) => Z("light")
					}, " ☀ ", 10, et),
					i("button", {
						type: "button",
						class: c(["reader-btn reader-btn--theme", { "reader-btn--active": z.value === "sepia" }]),
						title: f(C)("reader.sepiaMode"),
						"aria-label": f(C)("reader.sepiaMode"),
						"aria-pressed": z.value === "sepia" ? "true" : "false",
						onClick: s[1] ||= (e) => Z("sepia")
					}, " 📜 ", 10, tt),
					i("button", {
						type: "button",
						class: c(["reader-btn reader-btn--theme", { "reader-btn--active": z.value === "dark" }]),
						title: f(C)("reader.darkMode"),
						"aria-label": f(C)("reader.darkMode"),
						"aria-pressed": z.value === "dark" ? "true" : "false",
						onClick: s[2] ||= (e) => Z("dark")
					}, " 🌙 ", 10, nt)
				])
			]),
			L.value ? (l(), r("div", rt, [o(ae, { class: "reader-loading__content" })])) : R.value ? (l(), r("div", it, [
				o(x, {
					name: "alert-circle",
					class: "reader-error__icon"
				}),
				i("p", null, d(R.value), 1),
				o(S, {
					variant: "outline",
					onClick: q
				}, {
					default: m(() => [a(d(f(C)("common.retry")), 1)]),
					_: 1
				})
			])) : M.value ? (l(), r("div", at, [i("div", {
				class: "reader-page-content",
				style: ee({ fontSize: `${B.value}px` })
			}, [
				$.value ? (l(), r("div", ot, [i("span", st, d($.value.title), 1)])) : n("", !0),
				s[9] ||= i("h2", null, "About this book", -1),
				M.value.metadata?.description ? (l(), r("p", ct, d(M.value.metadata.description), 1)) : n("", !0),
				s[10] ||= i("h3", null, "Book information", -1),
				i("dl", lt, [
					s[8] ||= i("dt", null, "Title", -1),
					i("dd", null, d(M.value.name), 1),
					M.value.metadata?.author ? (l(), r(e, { key: 0 }, [s[4] ||= i("dt", null, "Author", -1), i("dd", null, d(M.value.metadata.author), 1)], 64)) : n("", !0),
					M.value.metadata?.publisher ? (l(), r(e, { key: 1 }, [s[5] ||= i("dt", null, "Publisher", -1), i("dd", null, d(M.value.metadata.publisher), 1)], 64)) : n("", !0),
					M.value.metadata?.page_count ? (l(), r(e, { key: 2 }, [s[6] ||= i("dt", null, "Pages", -1), i("dd", null, d(M.value.metadata.page_count), 1)], 64)) : n("", !0),
					M.value.metadata?.isbn ? (l(), r(e, { key: 3 }, [s[7] ||= i("dt", null, "ISBN", -1), i("dd", null, d(M.value.metadata.isbn), 1)], 64)) : n("", !0)
				]),
				s[11] ||= i("div", { class: "reader-notice" }, [i("p", null, [i("strong", null, "Reader Notice:"), a(" This is a basic reader that displays book metadata. Full paginated EPUB rendering with text flow is planned for a future release.")]), i("p", null, "You can download the book to read it in your preferred reader application.")], -1)
			], 4)])) : n("", !0),
			i("footer", w, [
				o(S, {
					variant: "outline",
					disabled: P.value <= 1,
					onClick: dt
				}, {
					default: m(() => [...s[12] ||= [a(" Previous ", -1)]]),
					_: 1
				}, 8, ["disabled"]),
				i("span", T, [a(" Page " + d(P.value) + " ", 1), F.value > 0 ? (l(), r(e, { key: 0 }, [a(" / " + d(F.value), 1)], 64)) : n("", !0)]),
				W.value ? (l(), r("span", E, " Position not saved ")) : n("", !0),
				o(S, {
					variant: "outline",
					disabled: P.value >= F.value,
					onClick: en
				}, {
					default: m(() => [...s[13] ||= [a(" Next ", -1)]]),
					_: 1
				}, 8, ["disabled"])
			])
		], 2));
	}
}), [["__scopeId", "data-v-b184d70e"]]);
export { D as default };

//# sourceMappingURL=BookReaderPage-DXiDdZZy.js.map