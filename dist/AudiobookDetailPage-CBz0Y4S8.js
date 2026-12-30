import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeStyle as ee, onBeforeUnmount as l, onMounted as te, openBlock as u, ref as d, renderList as ne, toDisplayString as f, unref as p, watch as m, withCtx as h } from "vue";
import { useRoute as g, useRouter as re } from "vue-router";
import { n as ie } from "./useMessages-DlSv0oiA.js";
import { n as ae } from "./useApiBase-BXD5Hbq6.js";
import { t as oe } from "./useImageSrc-CaP_4WBe.js";
import { t as se } from "./client-DlPEoRga.js";
import { r as ce } from "./wireErrors-BPJrp8Hi.js";
import { n as _, t as v } from "./Icon-CkPyiVbe.js";
import { t as y } from "./Button-CuF_qgrT.js";
import { t as b } from "./Skeleton-C0xAhLqP.js";
import { i as x } from "./usePageTitle-B0s_b3Ed.js";
// src/pages/AudiobookDetailPage.vue?vue&type=script&setup=true&lang.ts
var S = { class: "audiobook-detail-page" }, C = {
	key: 0,
	class: "audiobook-detail-page__loading"
}, w = { class: "audiobook-detail-loading" }, T = { class: "audiobook-detail-loading__info" }, E = {
	key: 1,
	class: "audiobook-detail-page__error",
	role: "alert"
}, D = {
	key: 2,
	class: "audiobook-detail"
}, O = { class: "audiobook-detail__container" }, k = { class: "audiobook-detail__cover-section" }, A = { class: "audiobook-cover-large" }, j = ["src", "alt"], M = {
	key: 1,
	class: "audiobook-cover-large__placeholder"
}, N = { class: "audiobook-detail__info-section" }, P = { class: "audiobook-title" }, F = {
	key: 0,
	class: "audiobook-author"
}, I = {
	key: 1,
	class: "audiobook-narrator"
}, L = {
	key: 2,
	class: "audiobook-series"
}, R = { key: 0 }, z = { class: "audiobook-metadata" }, B = {
	key: 3,
	class: "audiobook-description"
}, V = {
	key: 4,
	class: "audiobook-progress"
}, le = { class: "audiobook-progress__bar" }, H = { class: "audiobook-progress__text" }, U = { key: 0 }, W = { class: "audiobook-actions" }, ue = {
	key: 0,
	class: "audiobook-chapters-section"
}, de = { class: "chapter-list" }, et = { class: "chapter-index" }, tt = { class: "chapter-title" }, nt = { class: "chapter-duration" }, G = /*#__PURE__*/ _(/* @__PURE__ */ s({
	__name: "AudiobookDetailPage",
	setup(s) {
		let { t: _ } = ie(), G = c("phlixConfig", null), rt = g(), K = re(), it = ae(), { imgSrc: at } = oe(), q = t(() => String(rt.params.id ?? "")), J = d(null), Y = d(!0), X = d(null);
		x(() => J.value?.name);
		function ot() {
			return new se({ baseUrl: it.value });
		}
		let Z = 0;
		async function Q() {
			if (!q.value) {
				Z += 1, X.value = _("player.missingAudiobookId"), J.value = null, Y.value = !1;
				return;
			}
			let e = ++Z;
			Y.value = !0, X.value = null;
			try {
				let t = await ot().get(`/api/v1/audiobooks/${q.value}`);
				if (e !== Z) return;
				J.value = t.audiobook ?? null, J.value || (X.value = _("player.audiobookNotFound"));
			} catch (t) {
				if (e !== Z) return;
				X.value = ce(t, _("player.audiobookLoadFailed"), G?.locale), J.value = null;
			} finally {
				e === Z && (Y.value = !1);
			}
		}
		te(() => {
			Q();
		}), m(q, () => {
			Q();
		}), l(() => {
			Z += 1;
		});
		function st() {
			J.value && K.push({
				name: "audiobook-player",
				params: { id: J.value.id }
			});
		}
		function ct() {
			K.push({ name: "audiobooks" });
		}
		function $(e) {
			if (!e || e <= 0) return "—";
			let t = Math.floor(e / 1e3), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
			return n > 0 ? `${n}:${r.toString().padStart(2, "0")}:${i.toString().padStart(2, "0")}` : `${r}:${i.toString().padStart(2, "0")}`;
		}
		return (t, s) => (u(), r("div", S, [i("button", {
			type: "button",
			class: "audiobook-detail-page__back",
			onClick: ct
		}, [o(v, { name: "arrow-left" }), s[0] ||= i("span", null, "Back to library", -1)]), Y.value ? (u(), r("div", C, [i("div", w, [o(b, { class: "audiobook-detail-loading__cover" }), i("div", T, [
			o(b, { class: "audiobook-detail-loading__title" }),
			o(b, { class: "audiobook-detail-loading__author" }),
			o(b, { class: "audiobook-detail-loading__meta" }),
			o(b, { class: "audiobook-detail-loading__desc" }),
			o(b, { class: "audiobook-detail-loading__desc" })
		])])])) : X.value ? (u(), r("div", E, [
			o(v, {
				name: "alert-circle",
				class: "audiobook-detail-page__error-icon"
			}),
			i("p", null, f(X.value), 1),
			o(y, {
				variant: "outline",
				onClick: Q
			}, {
				default: h(() => [a(f(p(_)("common.retry")), 1)]),
				_: 1
			})
		])) : J.value ? (u(), r("div", D, [i("div", O, [i("div", k, [i("div", A, [J.value.cover_url ? (u(), r("img", {
			key: 0,
			src: p(at)(J.value.cover_url),
			alt: J.value.name,
			class: "audiobook-cover-large__img"
		}, null, 8, j)) : (u(), r("div", M, [o(v, {
			name: "bookmark",
			class: "audiobook-cover-large__placeholder-icon"
		})]))])]), i("div", N, [
			i("h1", P, f(J.value.name), 1),
			J.value.metadata?.author ? (u(), r("p", F, " by " + f(J.value.metadata.author), 1)) : n("", !0),
			J.value.metadata?.narrator ? (u(), r("p", I, " Narrated by " + f(J.value.metadata.narrator), 1)) : n("", !0),
			J.value.metadata?.series ? (u(), r("p", L, [a(" Part of: " + f(J.value.metadata.series) + " ", 1), J.value.metadata?.series_position ? (u(), r("span", R, " (#" + f(J.value.metadata.series_position) + ") ", 1)) : n("", !0)])) : n("", !0),
			i("dl", z, [
				J.value.metadata?.duration_ms ? (u(), r(e, { key: 0 }, [s[1] ||= i("dt", null, "Duration", -1), i("dd", null, f($(J.value.metadata.duration_ms)), 1)], 64)) : n("", !0),
				J.value.metadata?.language ? (u(), r(e, { key: 1 }, [s[2] ||= i("dt", null, "Language", -1), i("dd", null, f(J.value.metadata.language), 1)], 64)) : n("", !0),
				J.value.chapters?.length ? (u(), r(e, { key: 2 }, [s[3] ||= i("dt", null, "Chapters", -1), i("dd", null, f(J.value.chapters.length), 1)], 64)) : n("", !0)
			]),
			J.value.metadata?.description ? (u(), r("div", B, [s[4] ||= i("h3", null, "Description", -1), i("p", null, f(J.value.metadata.description), 1)])) : n("", !0),
			J.value.progress ? (u(), r("div", V, [
				s[5] ||= i("h3", null, "Listening progress", -1),
				i("div", le, [i("div", {
					class: "audiobook-progress__fill",
					style: ee({ width: `${J.value.progress.percent_complete}%` })
				}, null, 4)]),
				i("p", H, [a(f(J.value.progress.percent_complete.toFixed(0)) + "% complete ", 1), J.value.progress.current_chapter_index > 0 ? (u(), r("span", U, " (Chapter " + f(J.value.progress.current_chapter_index + 1) + ") ", 1)) : n("", !0)])
			])) : n("", !0),
			i("div", W, [o(y, {
				variant: "solid",
				onClick: st
			}, {
				default: h(() => [o(v, { name: "play" }), a(" " + f(J.value.progress?.percent_complete && J.value.progress.percent_complete > 0 ? "Continue Listening" : "Play"), 1)]),
				_: 1
			})])
		])]), J.value.chapters?.length ? (u(), r("div", ue, [s[6] ||= i("h2", null, "Chapters", -1), i("div", de, [(u(!0), r(e, null, ne(J.value.chapters, (e, t) => (u(), r("div", {
			key: e.index,
			class: "chapter-item"
		}, [
			i("span", et, f(t + 1), 1),
			i("span", tt, f(e.title || `Chapter ${t + 1}`), 1),
			i("span", nt, f(!e.start_ms || !e.end_ms ? "" : $(e.end_ms - e.start_ms)), 1)
		]))), 128))])])) : n("", !0)])) : n("", !0)]));
	}
}), [["__scopeId", "data-v-7805a883"]]);
export { G as default };

//# sourceMappingURL=AudiobookDetailPage-CBz0Y4S8.js.map