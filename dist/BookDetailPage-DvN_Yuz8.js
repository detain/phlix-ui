import { n as e } from "./useMessages-YyT0f4xD.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as ee } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./safeHref-Be5nFpx7.js";
import { t as r } from "./client-BgW9vvQv.js";
import { r as i } from "./wireErrors-DOtiuZUq.js";
import { d as a, f as te } from "./messages-CJrHtZON.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as s } from "./Skeleton-hadcC6aV.js";
import { i as c } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as l, computed as ne, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as g, normalizeStyle as re, onBeforeUnmount as ie, onMounted as ae, openBlock as _, ref as v, toDisplayString as y, unref as b, watch as x, withCtx as S } from "vue";
import { useRoute as C, useRouter as w } from "vue-router";
// src/pages/BookDetailPage.vue?vue&type=script&setup=true&lang.ts
var T = { class: "book-detail-page" }, E = {
	key: 0,
	class: "book-detail-page__loading"
}, D = { class: "book-detail-loading" }, O = { class: "book-detail-loading__info" }, k = {
	key: 1,
	class: "book-detail-page__error",
	role: "alert"
}, A = {
	key: 2,
	class: "book-detail"
}, j = { class: "book-detail__container" }, M = { class: "book-detail__cover-section" }, N = { class: "book-cover-large" }, P = ["src", "alt"], F = {
	key: 1,
	class: "book-cover-large__placeholder"
}, I = { class: "book-detail__info-section" }, L = { class: "book-title" }, R = {
	key: 0,
	class: "book-author"
}, z = { class: "book-metadata" }, oe = {
	key: 1,
	class: "book-description"
}, B = {
	key: 2,
	class: "book-progress"
}, V = { class: "book-progress__bar" }, H = { class: "book-progress__text" }, U = { class: "book-actions" }, W = /*#__PURE__*/ te(/* @__PURE__ */ h({
	__name: "BookDetailPage",
	setup(te) {
		let { t: h } = e(), W = g("phlixConfig", null), G = C(), K = w(), q = t(), { imgSrc: se } = ee(), J = ne(() => String(G.params.id ?? "")), Y = v(null), X = v(!0), Z = v(null);
		c(() => Y.value?.name);
		function ce() {
			return new r({ baseUrl: q.value });
		}
		let Q = 0;
		async function $() {
			if (!J.value) {
				Q += 1, Z.value = h("books.missingBookId"), Y.value = null, X.value = !1;
				return;
			}
			let e = ++Q;
			X.value = !0, Z.value = null;
			try {
				let t = await ce().get(`/api/v1/books/${J.value}`);
				if (e !== Q) return;
				Y.value = t.book ?? null, Y.value || (Z.value = h("books.notFound"));
			} catch (t) {
				if (e !== Q) return;
				Z.value = i(t, h("books.loadFailed"), W?.locale), Y.value = null;
			} finally {
				e === Q && (X.value = !1);
			}
		}
		ae(() => {
			$();
		}), x(J, () => {
			$();
		}), ie(() => {
			Q += 1;
		});
		function le() {
			Y.value && K.push({
				name: "book-reader",
				params: { id: Y.value.id }
			});
		}
		function ue() {
			let e = Y.value?.download_url ? n(Y.value.download_url) : void 0;
			e && window.open(e, "_blank", "noopener,noreferrer");
		}
		function de() {
			K.push({ name: "books" });
		}
		return (e, t) => (_(), d("div", T, [f("button", {
			type: "button",
			class: "book-detail-page__back",
			onClick: de
		}, [m(a, { name: "arrow-left" }), t[0] ||= f("span", null, "Back to library", -1)]), X.value ? (_(), d("div", E, [f("div", D, [m(s, { class: "book-detail-loading__cover" }), f("div", O, [
			m(s, { class: "book-detail-loading__title" }),
			m(s, { class: "book-detail-loading__author" }),
			m(s, { class: "book-detail-loading__meta" }),
			m(s, { class: "book-detail-loading__desc" }),
			m(s, { class: "book-detail-loading__desc" })
		])])])) : Z.value ? (_(), d("div", k, [
			m(a, {
				name: "alert-circle",
				class: "book-detail-page__error-icon"
			}),
			f("p", null, y(Z.value), 1),
			m(o, {
				variant: "outline",
				onClick: $
			}, {
				default: S(() => [p(y(b(h)("common.retry")), 1)]),
				_: 1
			})
		])) : Y.value ? (_(), d("div", A, [f("div", j, [f("div", M, [f("div", N, [Y.value.cover_url ? (_(), d("img", {
			key: 0,
			src: b(se)(Y.value.cover_url),
			alt: Y.value.name,
			class: "book-cover-large__img"
		}, null, 8, P)) : (_(), d("div", F, [m(a, {
			name: "bookmark",
			class: "book-cover-large__placeholder-icon"
		})]))])]), f("div", I, [
			f("h1", L, y(Y.value.name), 1),
			Y.value.metadata?.author ? (_(), d("p", R, " by " + y(Y.value.metadata.author), 1)) : u("", !0),
			f("dl", z, [
				Y.value.metadata?.publisher ? (_(), d(l, { key: 0 }, [t[1] ||= f("dt", null, "Publisher", -1), f("dd", null, y(Y.value.metadata.publisher), 1)], 64)) : u("", !0),
				Y.value.metadata?.language ? (_(), d(l, { key: 1 }, [t[2] ||= f("dt", null, "Language", -1), f("dd", null, y(Y.value.metadata.language), 1)], 64)) : u("", !0),
				Y.value.metadata?.pub_date ? (_(), d(l, { key: 2 }, [t[3] ||= f("dt", null, "Published", -1), f("dd", null, y(Y.value.metadata.pub_date), 1)], 64)) : u("", !0),
				Y.value.metadata?.page_count ? (_(), d(l, { key: 3 }, [t[4] ||= f("dt", null, "Pages", -1), f("dd", null, y(Y.value.metadata.page_count), 1)], 64)) : u("", !0),
				Y.value.metadata?.isbn ? (_(), d(l, { key: 4 }, [t[5] ||= f("dt", null, "ISBN", -1), f("dd", null, y(Y.value.metadata.isbn), 1)], 64)) : u("", !0)
			]),
			Y.value.metadata?.description ? (_(), d("div", oe, [t[6] ||= f("h3", null, "Description", -1), f("p", null, y(Y.value.metadata.description), 1)])) : u("", !0),
			Y.value.progress ? (_(), d("div", B, [
				t[7] ||= f("h3", null, "Reading progress", -1),
				f("div", V, [f("div", {
					class: "book-progress__fill",
					style: re({ width: `${Y.value.progress.percent_complete}%` })
				}, null, 4)]),
				f("p", H, y(Y.value.progress.percent_complete.toFixed(0)) + "% complete (" + y(Y.value.progress.current_page) + " / " + y(Y.value.progress.total_pages) + " pages) ", 1)
			])) : u("", !0),
			f("div", U, [m(o, {
				variant: "solid",
				onClick: le
			}, {
				default: S(() => [m(a, { name: "film" }), p(" " + y(Y.value.progress?.current_page && Y.value.progress.current_page > 1 ? "Continue Reading" : "Start Reading"), 1)]),
				_: 1
			}), m(o, {
				variant: "outline",
				onClick: ue
			}, {
				default: S(() => [m(a, { name: "arrow-down" }), t[8] ||= p(" Download ", -1)]),
				_: 1
			})])
		])])])) : u("", !0)]));
	}
}), [["__scopeId", "data-v-7da61580"]]);
export { W as default };

//# sourceMappingURL=BookDetailPage-DvN_Yuz8.js.map