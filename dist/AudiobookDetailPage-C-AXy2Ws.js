import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./client-BnjOmKxh.js";
import { d as i, f as ee } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./Skeleton-D_aTkTGr.js";
import { i as s } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as c, computed as te, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as m, normalizeStyle as ne, onMounted as re, openBlock as h, ref as g, renderList as ie, toDisplayString as _, unref as v, withCtx as y } from "vue";
import { useRoute as ae, useRouter as oe } from "vue-router";
// src/pages/AudiobookDetailPage.vue?vue&type=script&setup=true&lang.ts
var se = { class: "audiobook-detail-page" }, b = {
	key: 0,
	class: "audiobook-detail-page__loading"
}, x = { class: "audiobook-detail-loading" }, S = { class: "audiobook-detail-loading__info" }, C = {
	key: 1,
	class: "audiobook-detail-page__error",
	role: "alert"
}, w = {
	key: 2,
	class: "audiobook-detail"
}, T = { class: "audiobook-detail__container" }, E = { class: "audiobook-detail__cover-section" }, D = { class: "audiobook-cover-large" }, O = ["src", "alt"], k = {
	key: 1,
	class: "audiobook-cover-large__placeholder"
}, A = { class: "audiobook-detail__info-section" }, j = { class: "audiobook-title" }, M = {
	key: 0,
	class: "audiobook-author"
}, N = {
	key: 1,
	class: "audiobook-narrator"
}, P = {
	key: 2,
	class: "audiobook-series"
}, F = { key: 0 }, I = { class: "audiobook-metadata" }, L = {
	key: 3,
	class: "audiobook-description"
}, R = {
	key: 4,
	class: "audiobook-progress"
}, z = { class: "audiobook-progress__bar" }, ce = { class: "audiobook-progress__text" }, B = { key: 0 }, V = { class: "audiobook-actions" }, H = {
	key: 0,
	class: "audiobook-chapters-section"
}, U = { class: "chapter-list" }, W = { class: "chapter-index" }, G = { class: "chapter-title" }, le = { class: "chapter-duration" }, K = /*#__PURE__*/ ee(/* @__PURE__ */ m({
	__name: "AudiobookDetailPage",
	setup(ee) {
		let { t: m } = e(), K = ae(), q = oe(), ue = t(), { imgSrc: de } = n(), J = te(() => String(K.params.id ?? "")), Y = g(null), X = g(!0), Z = g(null);
		s(() => Y.value?.name);
		function fe() {
			return new r({ baseUrl: ue.value });
		}
		async function Q() {
			if (!J.value) Z.value = "Invalid audiobook ID", X.value = !1;
			else {
				X.value = !0, Z.value = null;
				try {
					let e = await fe().get(`/api/v1/audiobooks/${J.value}`);
					Y.value = e.audiobook ?? null, Y.value || (Z.value = "Audiobook not found");
				} catch {
					Z.value = "Could not load audiobook", Y.value = null;
				} finally {
					X.value = !1;
				}
			}
		}
		re(() => {
			Q();
		});
		function pe() {
			Y.value && q.push({
				name: "audiobook-player",
				params: { id: Y.value.id }
			});
		}
		function me() {
			q.push({ name: "audiobooks" });
		}
		function $(e) {
			if (!e || e <= 0) return "—";
			let t = Math.floor(e / 1e3), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
			return n > 0 ? `${n}:${r.toString().padStart(2, "0")}:${i.toString().padStart(2, "0")}` : `${r}:${i.toString().padStart(2, "0")}`;
		}
		function he(e) {
			return !e.start_ms || !e.end_ms ? "" : $(e.end_ms - e.start_ms);
		}
		return (e, t) => (h(), u("div", se, [d("button", {
			type: "button",
			class: "audiobook-detail-page__back",
			onClick: me
		}, [p(i, { name: "arrow-left" }), t[0] ||= d("span", null, "Back to Library", -1)]), X.value ? (h(), u("div", b, [d("div", x, [p(o, { class: "audiobook-detail-loading__cover" }), d("div", S, [
			p(o, { class: "audiobook-detail-loading__title" }),
			p(o, { class: "audiobook-detail-loading__author" }),
			p(o, { class: "audiobook-detail-loading__meta" }),
			p(o, { class: "audiobook-detail-loading__desc" }),
			p(o, { class: "audiobook-detail-loading__desc" })
		])])])) : Z.value ? (h(), u("div", C, [
			p(i, {
				name: "alert-circle",
				class: "audiobook-detail-page__error-icon"
			}),
			d("p", null, _(Z.value), 1),
			p(a, {
				variant: "outline",
				onClick: Q
			}, {
				default: y(() => [f(_(v(m)("common.retry")), 1)]),
				_: 1
			})
		])) : Y.value ? (h(), u("div", w, [d("div", T, [d("div", E, [d("div", D, [Y.value.cover_url ? (h(), u("img", {
			key: 0,
			src: v(de)(Y.value.cover_url),
			alt: Y.value.name,
			class: "audiobook-cover-large__img"
		}, null, 8, O)) : (h(), u("div", k, [p(i, {
			name: "bookmark",
			class: "audiobook-cover-large__placeholder-icon"
		})]))])]), d("div", A, [
			d("h1", j, _(Y.value.name), 1),
			Y.value.metadata?.author ? (h(), u("p", M, " by " + _(Y.value.metadata.author), 1)) : l("", !0),
			Y.value.metadata?.narrator ? (h(), u("p", N, " Narrated by " + _(Y.value.metadata.narrator), 1)) : l("", !0),
			Y.value.metadata?.series ? (h(), u("p", P, [f(" Part of: " + _(Y.value.metadata.series) + " ", 1), Y.value.metadata?.series_position ? (h(), u("span", F, " (#" + _(Y.value.metadata.series_position) + ") ", 1)) : l("", !0)])) : l("", !0),
			d("dl", I, [
				Y.value.metadata?.duration_ms ? (h(), u(c, { key: 0 }, [t[1] ||= d("dt", null, "Duration", -1), d("dd", null, _($(Y.value.metadata.duration_ms)), 1)], 64)) : l("", !0),
				Y.value.metadata?.language ? (h(), u(c, { key: 1 }, [t[2] ||= d("dt", null, "Language", -1), d("dd", null, _(Y.value.metadata.language), 1)], 64)) : l("", !0),
				Y.value.chapters?.length ? (h(), u(c, { key: 2 }, [t[3] ||= d("dt", null, "Chapters", -1), d("dd", null, _(Y.value.chapters.length), 1)], 64)) : l("", !0)
			]),
			Y.value.metadata?.description ? (h(), u("div", L, [t[4] ||= d("h3", null, "Description", -1), d("p", null, _(Y.value.metadata.description), 1)])) : l("", !0),
			Y.value.progress ? (h(), u("div", R, [
				t[5] ||= d("h3", null, "Listening Progress", -1),
				d("div", z, [d("div", {
					class: "audiobook-progress__fill",
					style: ne({ width: `${Y.value.progress.percent_complete}%` })
				}, null, 4)]),
				d("p", ce, [f(_(Y.value.progress.percent_complete.toFixed(0)) + "% complete ", 1), Y.value.progress.current_chapter_index > 0 ? (h(), u("span", B, " (Chapter " + _(Y.value.progress.current_chapter_index + 1) + ") ", 1)) : l("", !0)])
			])) : l("", !0),
			d("div", V, [p(a, {
				variant: "solid",
				onClick: pe
			}, {
				default: y(() => [p(i, { name: "play" }), f(" " + _(Y.value.progress?.percent_complete && Y.value.progress.percent_complete > 0 ? "Continue Listening" : "Play"), 1)]),
				_: 1
			})])
		])]), Y.value.chapters?.length ? (h(), u("div", H, [t[6] ||= d("h2", null, "Chapters", -1), d("div", U, [(h(!0), u(c, null, ie(Y.value.chapters, (e, t) => (h(), u("div", {
			key: e.index,
			class: "chapter-item"
		}, [
			d("span", W, _(t + 1), 1),
			d("span", G, _(e.title || `Chapter ${t + 1}`), 1),
			d("span", le, _(he(e)), 1)
		]))), 128))])])) : l("", !0)])) : l("", !0)]));
	}
}), [["__scopeId", "data-v-737c2a39"]]);
export { K as default };

//# sourceMappingURL=AudiobookDetailPage-C-AXy2Ws.js.map