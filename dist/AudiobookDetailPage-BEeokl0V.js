import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeStyle as l, onBeforeUnmount as u, onMounted as ee, openBlock as d, ref as f, renderList as te, toDisplayString as p, unref as m, watch as ne, withCtx as h } from "vue";
import { useRoute as g, useRouter as re } from "vue-router";
import { n as ie } from "./useMessages-DsjD9pAf.js";
import { n as ae } from "./useApiBase-BXD5Hbq6.js";
import { t as oe } from "./useImageSrc-CaP_4WBe.js";
import { t as se } from "./client-56H697Xo.js";
import { r as ce } from "./wireErrors-spflSUqr.js";
import { t as _ } from "./Icon-CW9FfPUX.js";
import { t as v } from "./Button-CvISsL1K.js";
import { t as y } from "./Skeleton-BYvmo4Wh.js";
import { i as b } from "./usePageTitle-B0s_b3Ed.js";
import { t as x } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, de = { class: "chapter-list" }, et = { class: "chapter-index" }, tt = { class: "chapter-title" }, nt = { class: "chapter-duration" }, G = /*#__PURE__*/ x(/* @__PURE__ */ s({
	__name: "AudiobookDetailPage",
	setup(s) {
		let { t: x } = ie(), G = c("phlixConfig", null), rt = g(), K = re(), it = ae(), { imgSrc: at } = oe(), q = t(() => String(rt.params.id ?? "")), J = f(null), Y = f(!0), X = f(null);
		b(() => J.value?.name);
		function ot() {
			return new se({ baseUrl: it.value });
		}
		let Z = 0;
		async function Q() {
			if (!q.value) {
				Z += 1, X.value = x("player.missingAudiobookId"), J.value = null, Y.value = !1;
				return;
			}
			let e = ++Z;
			Y.value = !0, X.value = null;
			try {
				let t = await ot().get(`/api/v1/audiobooks/${q.value}`);
				if (e !== Z) return;
				J.value = t.audiobook ?? null, J.value || (X.value = x("player.audiobookNotFound"));
			} catch (t) {
				if (e !== Z) return;
				X.value = ce(t, x("player.audiobookLoadFailed"), G?.locale), J.value = null;
			} finally {
				e === Z && (Y.value = !1);
			}
		}
		ee(() => {
			Q();
		}), ne(q, () => {
			Q();
		}), u(() => {
			Z += 1;
		});
		function st() {
			J.value && K.push({
				name: "audiobook-player",
				params: { id: J.value.id }
			});
		}
		function ct() {
			K.options.history.state?.back ? K.back() : K.replace({ name: "audiobooks" });
		}
		function $(e) {
			if (!e || e <= 0) return "—";
			let t = Math.floor(e / 1e3), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
			return n > 0 ? `${n}:${r.toString().padStart(2, "0")}:${i.toString().padStart(2, "0")}` : `${r}:${i.toString().padStart(2, "0")}`;
		}
		return (t, s) => (d(), r("div", S, [i("button", {
			type: "button",
			class: "audiobook-detail-page__back",
			onClick: ct
		}, [o(_, { name: "arrow-left" }), s[0] ||= i("span", null, "Back to library", -1)]), Y.value ? (d(), r("div", C, [i("div", w, [o(y, { class: "audiobook-detail-loading__cover" }), i("div", T, [
			o(y, { class: "audiobook-detail-loading__title" }),
			o(y, { class: "audiobook-detail-loading__author" }),
			o(y, { class: "audiobook-detail-loading__meta" }),
			o(y, { class: "audiobook-detail-loading__desc" }),
			o(y, { class: "audiobook-detail-loading__desc" })
		])])])) : X.value ? (d(), r("div", E, [
			o(_, {
				name: "alert-circle",
				class: "audiobook-detail-page__error-icon"
			}),
			i("p", null, p(X.value), 1),
			o(v, {
				variant: "outline",
				onClick: Q
			}, {
				default: h(() => [a(p(m(x)("common.retry")), 1)]),
				_: 1
			})
		])) : J.value ? (d(), r("div", D, [i("div", O, [i("div", k, [i("div", A, [J.value.cover_url ? (d(), r("img", {
			key: 0,
			src: m(at)(J.value.cover_url),
			alt: J.value.name,
			class: "audiobook-cover-large__img"
		}, null, 8, j)) : (d(), r("div", M, [o(_, {
			name: "bookmark",
			class: "audiobook-cover-large__placeholder-icon"
		})]))])]), i("div", N, [
			i("h1", P, p(J.value.name), 1),
			J.value.metadata?.author ? (d(), r("p", F, " by " + p(J.value.metadata.author), 1)) : n("", !0),
			J.value.metadata?.narrator ? (d(), r("p", I, " Narrated by " + p(J.value.metadata.narrator), 1)) : n("", !0),
			J.value.metadata?.series ? (d(), r("p", L, [a(" Part of: " + p(J.value.metadata.series) + " ", 1), J.value.metadata?.series_position ? (d(), r("span", R, " (#" + p(J.value.metadata.series_position) + ") ", 1)) : n("", !0)])) : n("", !0),
			i("dl", z, [
				J.value.metadata?.duration_ms ? (d(), r(e, { key: 0 }, [s[1] ||= i("dt", null, "Duration", -1), i("dd", null, p($(J.value.metadata.duration_ms)), 1)], 64)) : n("", !0),
				J.value.metadata?.language ? (d(), r(e, { key: 1 }, [s[2] ||= i("dt", null, "Language", -1), i("dd", null, p(J.value.metadata.language), 1)], 64)) : n("", !0),
				J.value.chapters?.length ? (d(), r(e, { key: 2 }, [s[3] ||= i("dt", null, "Chapters", -1), i("dd", null, p(J.value.chapters.length), 1)], 64)) : n("", !0)
			]),
			J.value.metadata?.description ? (d(), r("div", B, [s[4] ||= i("h3", null, "Description", -1), i("p", null, p(J.value.metadata.description), 1)])) : n("", !0),
			J.value.progress ? (d(), r("div", V, [
				s[5] ||= i("h3", null, "Listening progress", -1),
				i("div", le, [i("div", {
					class: "audiobook-progress__fill",
					style: l({ width: `${J.value.progress.percent_complete}%` })
				}, null, 4)]),
				i("p", H, [a(p(J.value.progress.percent_complete.toFixed(0)) + "% complete ", 1), J.value.progress.current_chapter_index > 0 ? (d(), r("span", U, " (Chapter " + p(J.value.progress.current_chapter_index + 1) + ") ", 1)) : n("", !0)])
			])) : n("", !0),
			i("div", W, [o(v, {
				variant: "solid",
				onClick: st
			}, {
				default: h(() => [o(_, { name: "play" }), a(" " + p(J.value.progress?.percent_complete && J.value.progress.percent_complete > 0 ? "Continue Listening" : "Play"), 1)]),
				_: 1
			})])
		])]), J.value.chapters?.length ? (d(), r("div", ue, [s[6] ||= i("h2", null, "Chapters", -1), i("div", de, [(d(!0), r(e, null, te(J.value.chapters, (e, t) => (d(), r("div", {
			key: e.index,
			class: "chapter-item"
		}, [
			i("span", et, p(t + 1), 1),
			i("span", tt, p(e.title || `Chapter ${t + 1}`), 1),
			i("span", nt, p(!e.start_ms || !e.end_ms ? "" : $(e.end_ms - e.start_ms)), 1)
		]))), 128))])])) : n("", !0)])) : n("", !0)]));
	}
}), [["__scopeId", "data-v-a0c8c14e"]]);
export { G as default };

//# sourceMappingURL=AudiobookDetailPage-BEeokl0V.js.map