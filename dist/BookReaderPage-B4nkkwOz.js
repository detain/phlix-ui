import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeClass as l, normalizeStyle as ee, onBeforeUnmount as te, onMounted as u, openBlock as d, ref as f, toDisplayString as p, unref as m, watch as h, withCtx as g } from "vue";
import { useRoute as ne, useRouter as re } from "vue-router";
import { n as ie } from "./useMessages-DSwvWYMl.js";
import { n as ae } from "./useApiBase-BXD5Hbq6.js";
import { g as oe, o as se, t as _ } from "./client-atArSQuh.js";
import { r as ce } from "./wireErrors-C8rdHvcP.js";
import { r as le } from "./useProfileStore-BftxzT9w.js";
import { t as v } from "./Icon-CW9FfPUX.js";
import { t as y } from "./Button-CvISsL1K.js";
import { t as ue } from "./Skeleton-BYvmo4Wh.js";
import { i as de } from "./usePageTitle-B0s_b3Ed.js";
import { t as b } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/BookReaderPage.vue?vue&type=script&setup=true&lang.ts
var et = { class: "reader-toolbar" }, tt = { class: "reader-toolbar__title" }, nt = { class: "reader-toolbar__controls" }, rt = ["title", "aria-label"], it = ["title", "aria-label"], at = [
	"title",
	"aria-label",
	"aria-pressed"
], x = [
	"title",
	"aria-label",
	"aria-pressed"
], S = [
	"title",
	"aria-label",
	"aria-pressed"
], ot = {
	key: 0,
	class: "reader-loading"
}, st = {
	key: 1,
	class: "reader-error",
	role: "alert"
}, ct = {
	key: 2,
	class: "reader-content"
}, lt = {
	key: 0,
	class: "reader-chapter-info"
}, ut = { class: "reader-chapter-label" }, C = {
	key: 1,
	class: "reader-description"
}, w = { class: "reader-book-info" }, T = { class: "reader-pagination" }, E = { class: "reader-pagination__indicator" }, D = {
	key: 0,
	class: "reader-pagination__unsaved",
	role: "status"
}, O = /*#__PURE__*/ b(/* @__PURE__ */ s({
	__name: "BookReaderPage",
	setup(s) {
		let { t: b } = ie(), O = c("phlixConfig", null), k = ne(), A = re(), j = ae(), dt = le(), M = t(() => String(k.params.id ?? "")), N = f(null), P = f([]), F = f(1), I = f(0), L = f(null), R = f(!0), z = f(null), B = f("light");
		de(() => N.value?.name);
		let V = f(16), H = null, U = null, W = null, G = f(!1), K = 0;
		function en() {
			return new _({ baseUrl: j.value });
		}
		let q = 0;
		async function J() {
			if (!M.value) {
				q += 1, z.value = b("books.missingBookId"), N.value = null, R.value = !1;
				return;
			}
			let e = ++q;
			R.value = !0, z.value = null;
			try {
				let t = await en().get(`/api/v1/books/${M.value}/read`);
				if (e !== q) return;
				N.value = t.book ?? null, P.value = t.chapters ?? [], F.value = t.current_page ?? 1, I.value = t.total_pages ?? 0, L.value = t.progress ?? null, N.value || (z.value = "Book not found");
			} catch (t) {
				if (e !== q) return;
				z.value = ce(t, b("books.loadFailed"), O?.locale), N.value = null;
			} finally {
				e === q && (R.value = !1);
			}
		}
		u(() => {
			J();
		});
		async function Y(e) {
			let t = ++K, n = await function(e) {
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
				return new _({
					baseUrl: j.value,
					tokenStore: t
				});
			}(e).post(`/api/v1/books/${e.bookId}/progress`, e.payload).then(() => !0).catch(() => !1);
			t === K && (G.value = !n, W = n ? null : e);
		}
		function X() {
			H &&= (clearTimeout(H), null);
			let e = U;
			U = null, e && Y(e);
			let t = W;
			t && (W = null, Y(t));
		}
		h(M, () => {
			X(), J();
		}), h(() => dt.epoch, () => {
			X();
		}), te(() => {
			q += 1, X(), N.value && F.value > 1 && Z(!0);
		});
		async function Z(e = !1) {
			if (!N.value || !L.value) return;
			let t = N.value.id, n = {
				bookId: t,
				payload: {
					position_ms: L.value.position_ms + (F.value - 1) * 6e4,
					current_page: F.value,
					total_pages: I.value,
					percent_complete: I.value > 0 ? F.value / I.value * 100 : 0
				},
				...function() {
					let e = se();
					return {
						token: e.getAccessToken(),
						mode: oe(e)
					};
				}()
			};
			if (W) {
				if (W.bookId === t) W = null;
				else {
					let e = W;
					W = null, Y(e);
				}
			}
			e ? await Y(n) : (H && clearTimeout(H), U = n, H = setTimeout(() => {
				H = null;
				let e = U;
				U = null, e && Y(e);
			}, 2e3));
		}
		function tn() {
			F.value > 1 && (F.value--, Z());
		}
		function nn() {
			F.value < I.value && (F.value++, Z());
		}
		function Q(e) {
			B.value = e;
		}
		function rn() {
			V.value < 24 && (V.value += 2);
		}
		function an() {
			V.value > 12 && (V.value -= 2);
		}
		function on() {
			A.options.history.state?.back ? A.back() : N.value ? A.replace({
				name: "book-detail",
				params: { id: N.value.id }
			}) : A.replace({ name: "books" });
		}
		let $ = t(() => {
			if (P.value.length === 0) return null;
			let e = Math.min(F.value - 1, P.value.length - 1);
			return P.value[e] ?? null;
		});
		return (t, s) => (d(), r("div", { class: l(["reader-page", `reader-page--theme-${B.value}`]) }, [
			i("header", et, [
				i("button", {
					type: "button",
					class: "reader-toolbar__back",
					onClick: on
				}, [o(v, { name: "arrow-left" }), s[3] ||= i("span", null, "Back to book", -1)]),
				i("div", tt, p(N.value?.name ?? ""), 1),
				i("div", nt, [
					i("button", {
						type: "button",
						class: "reader-btn",
						title: m(b)("reader.decreaseFont"),
						"aria-label": m(b)("reader.decreaseFont"),
						onClick: an
					}, " A- ", 8, rt),
					i("button", {
						type: "button",
						class: "reader-btn",
						title: m(b)("reader.increaseFont"),
						"aria-label": m(b)("reader.increaseFont"),
						onClick: rn
					}, " A+ ", 8, it),
					i("button", {
						type: "button",
						class: l(["reader-btn reader-btn--theme", { "reader-btn--active": B.value === "light" }]),
						title: m(b)("reader.lightMode"),
						"aria-label": m(b)("reader.lightMode"),
						"aria-pressed": B.value === "light" ? "true" : "false",
						onClick: s[0] ||= (e) => Q("light")
					}, " ☀ ", 10, at),
					i("button", {
						type: "button",
						class: l(["reader-btn reader-btn--theme", { "reader-btn--active": B.value === "sepia" }]),
						title: m(b)("reader.sepiaMode"),
						"aria-label": m(b)("reader.sepiaMode"),
						"aria-pressed": B.value === "sepia" ? "true" : "false",
						onClick: s[1] ||= (e) => Q("sepia")
					}, " 📜 ", 10, x),
					i("button", {
						type: "button",
						class: l(["reader-btn reader-btn--theme", { "reader-btn--active": B.value === "dark" }]),
						title: m(b)("reader.darkMode"),
						"aria-label": m(b)("reader.darkMode"),
						"aria-pressed": B.value === "dark" ? "true" : "false",
						onClick: s[2] ||= (e) => Q("dark")
					}, " 🌙 ", 10, S)
				])
			]),
			R.value ? (d(), r("div", ot, [o(ue, { class: "reader-loading__content" })])) : z.value ? (d(), r("div", st, [
				o(v, {
					name: "alert-circle",
					class: "reader-error__icon"
				}),
				i("p", null, p(z.value), 1),
				o(y, {
					variant: "outline",
					onClick: J
				}, {
					default: g(() => [a(p(m(b)("common.retry")), 1)]),
					_: 1
				})
			])) : N.value ? (d(), r("div", ct, [i("div", {
				class: "reader-page-content",
				style: ee({ fontSize: `${V.value}px` })
			}, [
				$.value ? (d(), r("div", lt, [i("span", ut, p($.value.title), 1)])) : n("", !0),
				s[9] ||= i("h2", null, "About this book", -1),
				N.value.metadata?.description ? (d(), r("p", C, p(N.value.metadata.description), 1)) : n("", !0),
				s[10] ||= i("h3", null, "Book information", -1),
				i("dl", w, [
					s[8] ||= i("dt", null, "Title", -1),
					i("dd", null, p(N.value.name), 1),
					N.value.metadata?.author ? (d(), r(e, { key: 0 }, [s[4] ||= i("dt", null, "Author", -1), i("dd", null, p(N.value.metadata.author), 1)], 64)) : n("", !0),
					N.value.metadata?.publisher ? (d(), r(e, { key: 1 }, [s[5] ||= i("dt", null, "Publisher", -1), i("dd", null, p(N.value.metadata.publisher), 1)], 64)) : n("", !0),
					N.value.metadata?.page_count ? (d(), r(e, { key: 2 }, [s[6] ||= i("dt", null, "Pages", -1), i("dd", null, p(N.value.metadata.page_count), 1)], 64)) : n("", !0),
					N.value.metadata?.isbn ? (d(), r(e, { key: 3 }, [s[7] ||= i("dt", null, "ISBN", -1), i("dd", null, p(N.value.metadata.isbn), 1)], 64)) : n("", !0)
				]),
				s[11] ||= i("div", { class: "reader-notice" }, [i("p", null, [i("strong", null, "Reader Notice:"), a(" This is a basic reader that displays book metadata. Full paginated EPUB rendering with text flow is planned for a future release.")]), i("p", null, "You can download the book to read it in your preferred reader application.")], -1)
			], 4)])) : n("", !0),
			i("footer", T, [
				o(y, {
					variant: "outline",
					disabled: F.value <= 1,
					onClick: tn
				}, {
					default: g(() => [...s[12] ||= [a(" Previous ", -1)]]),
					_: 1
				}, 8, ["disabled"]),
				i("span", E, [a(" Page " + p(F.value) + " ", 1), I.value > 0 ? (d(), r(e, { key: 0 }, [a(" / " + p(I.value), 1)], 64)) : n("", !0)]),
				G.value ? (d(), r("span", D, " Position not saved ")) : n("", !0),
				o(y, {
					variant: "outline",
					disabled: F.value >= I.value,
					onClick: nn
				}, {
					default: g(() => [...s[13] ||= [a(" Next ", -1)]]),
					_: 1
				}, 8, ["disabled"])
			])
		], 2));
	}
}), [["__scopeId", "data-v-ceee713a"]]);
export { O as default };

//# sourceMappingURL=BookReaderPage-B4nkkwOz.js.map