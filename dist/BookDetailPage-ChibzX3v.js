import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeStyle as l, onBeforeUnmount as u, onMounted as d, openBlock as f, ref as p, toDisplayString as m, unref as h, watch as g, withCtx as _ } from "vue";
import { useRoute as v, useRouter as ee } from "vue-router";
import { n as te } from "./useMessages-Br-x7cJ8.js";
import { n as ne } from "./useApiBase-BXD5Hbq6.js";
import { t as re } from "./useImageSrc-CaP_4WBe.js";
import { t as ie } from "./safeHref-DBJvnC9v.js";
import { t as ae } from "./client-C42mtboM.js";
import { r as oe } from "./wireErrors-Cr0wKtAT.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as x } from "./Skeleton-BYvmo4Wh.js";
import { i as S } from "./usePageTitle-B0s_b3Ed.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, R = { class: "book-metadata" }, se = {
	key: 1,
	class: "book-description"
}, z = {
	key: 2,
	class: "book-progress"
}, B = { class: "book-progress__bar" }, V = { class: "book-progress__text" }, H = { class: "book-actions" }, U = /*#__PURE__*/ C(/* @__PURE__ */ s({
	__name: "BookDetailPage",
	setup(s) {
		let { t: C } = te(), U = c("phlixConfig", null), W = v(), G = ee(), K = ne(), { imgSrc: ce } = re(), q = t(() => String(W.params.id ?? "")), J = p(null), Y = p(!0), X = p(null);
		S(() => J.value?.name);
		function le() {
			return new ae({ baseUrl: K.value });
		}
		let Z = 0;
		async function Q() {
			if (!q.value) {
				Z += 1, X.value = C("books.missingBookId"), J.value = null, Y.value = !1;
				return;
			}
			let e = ++Z;
			Y.value = !0, X.value = null;
			try {
				let t = await le().get(`/api/v1/books/${q.value}`);
				if (e !== Z) return;
				J.value = t.book ?? null, J.value || (X.value = C("books.notFound"));
			} catch (t) {
				if (e !== Z) return;
				X.value = oe(t, C("books.loadFailed"), U?.locale), J.value = null;
			} finally {
				e === Z && (Y.value = !1);
			}
		}
		d(() => {
			Q();
		}), g(q, () => {
			Q();
		}), u(() => {
			Z += 1;
		});
		function $() {
			J.value && G.push({
				name: "book-reader",
				params: { id: J.value.id }
			});
		}
		function ue() {
			let e = J.value?.download_url ? ie(J.value.download_url) : void 0;
			e && window.open(e, "_blank", "noopener,noreferrer");
		}
		function de() {
			G.options.history.state?.back ? G.back() : G.replace({ name: "books" });
		}
		return (t, s) => (f(), r("div", w, [i("button", {
			type: "button",
			class: "book-detail-page__back",
			onClick: de
		}, [o(y, { name: "arrow-left" }), s[0] ||= i("span", null, "Back to library", -1)]), Y.value ? (f(), r("div", T, [i("div", E, [o(x, { class: "book-detail-loading__cover" }), i("div", D, [
			o(x, { class: "book-detail-loading__title" }),
			o(x, { class: "book-detail-loading__author" }),
			o(x, { class: "book-detail-loading__meta" }),
			o(x, { class: "book-detail-loading__desc" }),
			o(x, { class: "book-detail-loading__desc" })
		])])])) : X.value ? (f(), r("div", O, [
			o(y, {
				name: "alert-circle",
				class: "book-detail-page__error-icon"
			}),
			i("p", null, m(X.value), 1),
			o(b, {
				variant: "outline",
				onClick: Q
			}, {
				default: _(() => [a(m(h(C)("common.retry")), 1)]),
				_: 1
			})
		])) : J.value ? (f(), r("div", k, [i("div", A, [i("div", j, [i("div", M, [J.value.cover_url ? (f(), r("img", {
			key: 0,
			src: h(ce)(J.value.cover_url),
			alt: J.value.name,
			class: "book-cover-large__img"
		}, null, 8, N)) : (f(), r("div", P, [o(y, {
			name: "bookmark",
			class: "book-cover-large__placeholder-icon"
		})]))])]), i("div", F, [
			i("h1", I, m(J.value.name), 1),
			J.value.metadata?.author ? (f(), r("p", L, " by " + m(J.value.metadata.author), 1)) : n("", !0),
			i("dl", R, [
				J.value.metadata?.publisher ? (f(), r(e, { key: 0 }, [s[1] ||= i("dt", null, "Publisher", -1), i("dd", null, m(J.value.metadata.publisher), 1)], 64)) : n("", !0),
				J.value.metadata?.language ? (f(), r(e, { key: 1 }, [s[2] ||= i("dt", null, "Language", -1), i("dd", null, m(J.value.metadata.language), 1)], 64)) : n("", !0),
				J.value.metadata?.pub_date ? (f(), r(e, { key: 2 }, [s[3] ||= i("dt", null, "Published", -1), i("dd", null, m(J.value.metadata.pub_date), 1)], 64)) : n("", !0),
				J.value.metadata?.page_count ? (f(), r(e, { key: 3 }, [s[4] ||= i("dt", null, "Pages", -1), i("dd", null, m(J.value.metadata.page_count), 1)], 64)) : n("", !0),
				J.value.metadata?.isbn ? (f(), r(e, { key: 4 }, [s[5] ||= i("dt", null, "ISBN", -1), i("dd", null, m(J.value.metadata.isbn), 1)], 64)) : n("", !0)
			]),
			J.value.metadata?.description ? (f(), r("div", se, [s[6] ||= i("h3", null, "Description", -1), i("p", null, m(J.value.metadata.description), 1)])) : n("", !0),
			J.value.progress ? (f(), r("div", z, [
				s[7] ||= i("h3", null, "Reading progress", -1),
				i("div", B, [i("div", {
					class: "book-progress__fill",
					style: l({ width: `${J.value.progress.percent_complete}%` })
				}, null, 4)]),
				i("p", V, m(J.value.progress.percent_complete.toFixed(0)) + "% complete (" + m(J.value.progress.current_page) + " / " + m(h(C)("books.pagesCount", { count: J.value.progress.total_pages })) + ") ", 1)
			])) : n("", !0),
			i("div", H, [o(b, {
				variant: "solid",
				onClick: $
			}, {
				default: _(() => [o(y, { name: "film" }), a(" " + m(J.value.progress?.current_page && J.value.progress.current_page > 1 ? "Continue Reading" : "Start Reading"), 1)]),
				_: 1
			}), o(b, {
				variant: "outline",
				onClick: ue
			}, {
				default: _(() => [o(y, { name: "arrow-down" }), s[8] ||= a(" Download ", -1)]),
				_: 1
			})])
		])])])) : n("", !0)]));
	}
}), [["__scopeId", "data-v-af3a59e5"]]);
export { U as default };

//# sourceMappingURL=BookDetailPage-ChibzX3v.js.map