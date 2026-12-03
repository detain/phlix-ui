import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as ee } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./safeHref-Be5nFpx7.js";
import { t as r } from "./client-CUJH-9ca.js";
import { d as i, f as a } from "./messages-Ca6dwCDv.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as s } from "./Skeleton-D_aTkTGr.js";
import { i as c } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as l, computed as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, normalizeStyle as _, onMounted as v, openBlock as y, ref as b, toDisplayString as x, unref as S, withCtx as C } from "vue";
import { useRoute as w, useRouter as T } from "vue-router";
// src/pages/BookDetailPage.vue?vue&type=script&setup=true&lang.ts
var E = { class: "book-detail-page" }, D = {
	key: 0,
	class: "book-detail-page__loading"
}, O = { class: "book-detail-loading" }, k = { class: "book-detail-loading__info" }, A = {
	key: 1,
	class: "book-detail-page__error",
	role: "alert"
}, j = {
	key: 2,
	class: "book-detail"
}, M = { class: "book-detail__container" }, N = { class: "book-detail__cover-section" }, P = { class: "book-cover-large" }, F = ["src", "alt"], I = {
	key: 1,
	class: "book-cover-large__placeholder"
}, L = { class: "book-detail__info-section" }, R = { class: "book-title" }, z = {
	key: 0,
	class: "book-author"
}, te = { class: "book-metadata" }, B = {
	key: 1,
	class: "book-description"
}, V = {
	key: 2,
	class: "book-progress"
}, H = { class: "book-progress__bar" }, U = { class: "book-progress__text" }, W = { class: "book-actions" }, G = /*#__PURE__*/ a(/* @__PURE__ */ g({
	__name: "BookDetailPage",
	setup(a) {
		let { t: g } = e(), G = w(), K = T(), q = t(), { imgSrc: J } = ee(), Y = u(() => String(G.params.id ?? "")), X = b(null), Z = b(!0), Q = b(null);
		c(() => X.value?.name);
		function ne() {
			return new r({ baseUrl: q.value });
		}
		async function $() {
			if (!Y.value) Q.value = "Invalid book ID", Z.value = !1;
			else {
				Z.value = !0, Q.value = null;
				try {
					let e = await ne().get(`/api/v1/books/${Y.value}`);
					X.value = e.book ?? null, X.value || (Q.value = "Book not found");
				} catch {
					Q.value = "Could not load book", X.value = null;
				} finally {
					Z.value = !1;
				}
			}
		}
		v(() => {
			$();
		});
		function re() {
			X.value && K.push({
				name: "book-reader",
				params: { id: X.value.id }
			});
		}
		function ie() {
			let e = X.value?.download_url ? n(X.value.download_url) : void 0;
			e && window.open(e, "_blank", "noopener,noreferrer");
		}
		function ae() {
			K.push({ name: "books" });
		}
		return (e, t) => (y(), f("div", E, [p("button", {
			type: "button",
			class: "book-detail-page__back",
			onClick: ae
		}, [h(i, { name: "arrow-left" }), t[0] ||= p("span", null, "Back to Library", -1)]), Z.value ? (y(), f("div", D, [p("div", O, [h(s, { class: "book-detail-loading__cover" }), p("div", k, [
			h(s, { class: "book-detail-loading__title" }),
			h(s, { class: "book-detail-loading__author" }),
			h(s, { class: "book-detail-loading__meta" }),
			h(s, { class: "book-detail-loading__desc" }),
			h(s, { class: "book-detail-loading__desc" })
		])])])) : Q.value ? (y(), f("div", A, [
			h(i, {
				name: "alert-circle",
				class: "book-detail-page__error-icon"
			}),
			p("p", null, x(Q.value), 1),
			h(o, {
				variant: "outline",
				onClick: $
			}, {
				default: C(() => [m(x(S(g)("common.retry")), 1)]),
				_: 1
			})
		])) : X.value ? (y(), f("div", j, [p("div", M, [p("div", N, [p("div", P, [X.value.cover_url ? (y(), f("img", {
			key: 0,
			src: S(J)(X.value.cover_url),
			alt: X.value.name,
			class: "book-cover-large__img"
		}, null, 8, F)) : (y(), f("div", I, [h(i, {
			name: "bookmark",
			class: "book-cover-large__placeholder-icon"
		})]))])]), p("div", L, [
			p("h1", R, x(X.value.name), 1),
			X.value.metadata?.author ? (y(), f("p", z, " by " + x(X.value.metadata.author), 1)) : d("", !0),
			p("dl", te, [
				X.value.metadata?.publisher ? (y(), f(l, { key: 0 }, [t[1] ||= p("dt", null, "Publisher", -1), p("dd", null, x(X.value.metadata.publisher), 1)], 64)) : d("", !0),
				X.value.metadata?.language ? (y(), f(l, { key: 1 }, [t[2] ||= p("dt", null, "Language", -1), p("dd", null, x(X.value.metadata.language), 1)], 64)) : d("", !0),
				X.value.metadata?.pub_date ? (y(), f(l, { key: 2 }, [t[3] ||= p("dt", null, "Published", -1), p("dd", null, x(X.value.metadata.pub_date), 1)], 64)) : d("", !0),
				X.value.metadata?.page_count ? (y(), f(l, { key: 3 }, [t[4] ||= p("dt", null, "Pages", -1), p("dd", null, x(X.value.metadata.page_count), 1)], 64)) : d("", !0),
				X.value.metadata?.isbn ? (y(), f(l, { key: 4 }, [t[5] ||= p("dt", null, "ISBN", -1), p("dd", null, x(X.value.metadata.isbn), 1)], 64)) : d("", !0)
			]),
			X.value.metadata?.description ? (y(), f("div", B, [t[6] ||= p("h3", null, "Description", -1), p("p", null, x(X.value.metadata.description), 1)])) : d("", !0),
			X.value.progress ? (y(), f("div", V, [
				t[7] ||= p("h3", null, "Reading Progress", -1),
				p("div", H, [p("div", {
					class: "book-progress__fill",
					style: _({ width: `${X.value.progress.percent_complete}%` })
				}, null, 4)]),
				p("p", U, x(X.value.progress.percent_complete.toFixed(0)) + "% complete (" + x(X.value.progress.current_page) + " / " + x(X.value.progress.total_pages) + " pages) ", 1)
			])) : d("", !0),
			p("div", W, [h(o, {
				variant: "solid",
				onClick: re
			}, {
				default: C(() => [h(i, { name: "film" }), m(" " + x(X.value.progress?.current_page && X.value.progress.current_page > 1 ? "Continue Reading" : "Start Reading"), 1)]),
				_: 1
			}), h(o, {
				variant: "outline",
				onClick: ie
			}, {
				default: C(() => [h(i, { name: "arrow-down" }), t[8] ||= m(" Download ", -1)]),
				_: 1
			})])
		])])])) : d("", !0)]));
	}
}), [["__scopeId", "data-v-5d43e16c"]]);
export { G as default };

//# sourceMappingURL=BookDetailPage-DlKYeI95.js.map