import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./safeHref-Be5nFpx7.js";
import { t as i } from "./client-CUJH-9ca.js";
import { d as a, f as ee } from "./messages-Ca6dwCDv.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as s } from "./Skeleton-D_aTkTGr.js";
import { i as c } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as l, computed as te, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, normalizeStyle as ne, onBeforeUnmount as re, onMounted as ie, openBlock as g, ref as _, toDisplayString as v, unref as y, watch as b, withCtx as x } from "vue";
import { useRoute as S, useRouter as C } from "vue-router";
// src/pages/BookDetailPage.vue?vue&type=script&setup=true&lang.ts
var w = { class: "book-detail-page" }, T = {
	key: 0,
	class: "book-detail-page__loading"
}, E = { class: "book-detail-loading" }, D = { class: "book-detail-loading__info" }, O = {
	key: 1,
	class: "book-detail-page__error",
	role: "alert"
}, k = {
	key: 2,
	class: "book-detail"
}, A = { class: "book-detail__container" }, j = { class: "book-detail__cover-section" }, M = { class: "book-cover-large" }, N = ["src", "alt"], P = {
	key: 1,
	class: "book-cover-large__placeholder"
}, F = { class: "book-detail__info-section" }, I = { class: "book-title" }, L = {
	key: 0,
	class: "book-author"
}, R = { class: "book-metadata" }, z = {
	key: 1,
	class: "book-description"
}, B = {
	key: 2,
	class: "book-progress"
}, V = { class: "book-progress__bar" }, H = { class: "book-progress__text" }, U = { class: "book-actions" }, W = /*#__PURE__*/ ee(/* @__PURE__ */ h({
	__name: "BookDetailPage",
	setup(ee) {
		let { t: h } = e(), W = S(), G = C(), K = t(), { imgSrc: q } = n(), J = te(() => String(W.params.id ?? "")), Y = _(null), X = _(!0), Z = _(null);
		c(() => Y.value?.name);
		function ae() {
			return new i({ baseUrl: K.value });
		}
		let Q = 0;
		async function $() {
			if (!J.value) {
				Q += 1, Z.value = "Invalid book ID", Y.value = null, X.value = !1;
				return;
			}
			let e = ++Q;
			X.value = !0, Z.value = null;
			try {
				let t = await ae().get(`/api/v1/books/${J.value}`);
				if (e !== Q) return;
				Y.value = t.book ?? null, Y.value || (Z.value = "Book not found");
			} catch {
				if (e !== Q) return;
				Z.value = "Could not load book", Y.value = null;
			} finally {
				e === Q && (X.value = !1);
			}
		}
		ie(() => {
			$();
		}), b(J, () => {
			$();
		}), re(() => {
			Q += 1;
		});
		function oe() {
			Y.value && G.push({
				name: "book-reader",
				params: { id: Y.value.id }
			});
		}
		function se() {
			let e = Y.value?.download_url ? r(Y.value.download_url) : void 0;
			e && window.open(e, "_blank", "noopener,noreferrer");
		}
		function ce() {
			G.push({ name: "books" });
		}
		return (e, t) => (g(), d("div", w, [f("button", {
			type: "button",
			class: "book-detail-page__back",
			onClick: ce
		}, [m(a, { name: "arrow-left" }), t[0] ||= f("span", null, "Back to Library", -1)]), X.value ? (g(), d("div", T, [f("div", E, [m(s, { class: "book-detail-loading__cover" }), f("div", D, [
			m(s, { class: "book-detail-loading__title" }),
			m(s, { class: "book-detail-loading__author" }),
			m(s, { class: "book-detail-loading__meta" }),
			m(s, { class: "book-detail-loading__desc" }),
			m(s, { class: "book-detail-loading__desc" })
		])])])) : Z.value ? (g(), d("div", O, [
			m(a, {
				name: "alert-circle",
				class: "book-detail-page__error-icon"
			}),
			f("p", null, v(Z.value), 1),
			m(o, {
				variant: "outline",
				onClick: $
			}, {
				default: x(() => [p(v(y(h)("common.retry")), 1)]),
				_: 1
			})
		])) : Y.value ? (g(), d("div", k, [f("div", A, [f("div", j, [f("div", M, [Y.value.cover_url ? (g(), d("img", {
			key: 0,
			src: y(q)(Y.value.cover_url),
			alt: Y.value.name,
			class: "book-cover-large__img"
		}, null, 8, N)) : (g(), d("div", P, [m(a, {
			name: "bookmark",
			class: "book-cover-large__placeholder-icon"
		})]))])]), f("div", F, [
			f("h1", I, v(Y.value.name), 1),
			Y.value.metadata?.author ? (g(), d("p", L, " by " + v(Y.value.metadata.author), 1)) : u("", !0),
			f("dl", R, [
				Y.value.metadata?.publisher ? (g(), d(l, { key: 0 }, [t[1] ||= f("dt", null, "Publisher", -1), f("dd", null, v(Y.value.metadata.publisher), 1)], 64)) : u("", !0),
				Y.value.metadata?.language ? (g(), d(l, { key: 1 }, [t[2] ||= f("dt", null, "Language", -1), f("dd", null, v(Y.value.metadata.language), 1)], 64)) : u("", !0),
				Y.value.metadata?.pub_date ? (g(), d(l, { key: 2 }, [t[3] ||= f("dt", null, "Published", -1), f("dd", null, v(Y.value.metadata.pub_date), 1)], 64)) : u("", !0),
				Y.value.metadata?.page_count ? (g(), d(l, { key: 3 }, [t[4] ||= f("dt", null, "Pages", -1), f("dd", null, v(Y.value.metadata.page_count), 1)], 64)) : u("", !0),
				Y.value.metadata?.isbn ? (g(), d(l, { key: 4 }, [t[5] ||= f("dt", null, "ISBN", -1), f("dd", null, v(Y.value.metadata.isbn), 1)], 64)) : u("", !0)
			]),
			Y.value.metadata?.description ? (g(), d("div", z, [t[6] ||= f("h3", null, "Description", -1), f("p", null, v(Y.value.metadata.description), 1)])) : u("", !0),
			Y.value.progress ? (g(), d("div", B, [
				t[7] ||= f("h3", null, "Reading Progress", -1),
				f("div", V, [f("div", {
					class: "book-progress__fill",
					style: ne({ width: `${Y.value.progress.percent_complete}%` })
				}, null, 4)]),
				f("p", H, v(Y.value.progress.percent_complete.toFixed(0)) + "% complete (" + v(Y.value.progress.current_page) + " / " + v(Y.value.progress.total_pages) + " pages) ", 1)
			])) : u("", !0),
			f("div", U, [m(o, {
				variant: "solid",
				onClick: oe
			}, {
				default: x(() => [m(a, { name: "film" }), p(" " + v(Y.value.progress?.current_page && Y.value.progress.current_page > 1 ? "Continue Reading" : "Start Reading"), 1)]),
				_: 1
			}), m(o, {
				variant: "outline",
				onClick: se
			}, {
				default: x(() => [m(a, { name: "arrow-down" }), t[8] ||= p(" Download ", -1)]),
				_: 1
			})])
		])])])) : u("", !0)]));
	}
}), [["__scopeId", "data-v-13ae9793"]]);
export { W as default };

//# sourceMappingURL=BookDetailPage-DlZPw0PN.js.map