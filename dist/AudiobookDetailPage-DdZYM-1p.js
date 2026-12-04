import { n as e } from "./useMessages-Cv_c630o.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./client-Bt3HbM1L.js";
import { r as i } from "./wireErrors-Bk26I41o.js";
import { d as a, f as ee } from "./messages-otwvvF1J.js";
import { t as o } from "./Button-CwZhd4pO.js";
import { t as s } from "./Skeleton-BA2JbByw.js";
import { i as te } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as c, computed as ne, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as m, inject as h, normalizeStyle as g, onBeforeUnmount as re, onMounted as ie, openBlock as _, ref as v, renderList as ae, toDisplayString as y, unref as b, watch as oe, withCtx as x } from "vue";
import { useRoute as se, useRouter as ce } from "vue-router";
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
}, le = {
	key: 4,
	class: "audiobook-progress"
}, V = { class: "audiobook-progress__bar" }, H = { class: "audiobook-progress__text" }, U = { key: 0 }, W = { class: "audiobook-actions" }, ue = {
	key: 0,
	class: "audiobook-chapters-section"
}, de = { class: "chapter-list" }, fe = { class: "chapter-index" }, pe = { class: "chapter-title" }, me = { class: "chapter-duration" }, G = /*#__PURE__*/ ee(/* @__PURE__ */ m({
	__name: "AudiobookDetailPage",
	setup(ee) {
		let { t: m } = e(), G = h("phlixConfig", null), he = se(), K = ce(), ge = t(), { imgSrc: _e } = n(), q = ne(() => String(he.params.id ?? "")), J = v(null), Y = v(!0), X = v(null);
		te(() => J.value?.name);
		function ve() {
			return new r({ baseUrl: ge.value });
		}
		let Z = 0;
		async function Q() {
			if (!q.value) {
				Z += 1, X.value = m("player.missingAudiobookId"), J.value = null, Y.value = !1;
				return;
			}
			let e = ++Z;
			Y.value = !0, X.value = null;
			try {
				let t = await ve().get(`/api/v1/audiobooks/${q.value}`);
				if (e !== Z) return;
				J.value = t.audiobook ?? null, J.value || (X.value = m("player.audiobookNotFound"));
			} catch (t) {
				if (e !== Z) return;
				X.value = i(t, m("player.audiobookLoadFailed"), G?.locale), J.value = null;
			} finally {
				e === Z && (Y.value = !1);
			}
		}
		ie(() => {
			Q();
		}), oe(q, () => {
			Q();
		}), re(() => {
			Z += 1;
		});
		function ye() {
			J.value && K.push({
				name: "audiobook-player",
				params: { id: J.value.id }
			});
		}
		function be() {
			K.push({ name: "audiobooks" });
		}
		function $(e) {
			if (!e || e <= 0) return "—";
			let t = Math.floor(e / 1e3), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
			return n > 0 ? `${n}:${r.toString().padStart(2, "0")}:${i.toString().padStart(2, "0")}` : `${r}:${i.toString().padStart(2, "0")}`;
		}
		function xe(e) {
			return !e.start_ms || !e.end_ms ? "" : $(e.end_ms - e.start_ms);
		}
		return (e, t) => (_(), u("div", S, [d("button", {
			type: "button",
			class: "audiobook-detail-page__back",
			onClick: be
		}, [p(a, { name: "arrow-left" }), t[0] ||= d("span", null, "Back to library", -1)]), Y.value ? (_(), u("div", C, [d("div", w, [p(s, { class: "audiobook-detail-loading__cover" }), d("div", T, [
			p(s, { class: "audiobook-detail-loading__title" }),
			p(s, { class: "audiobook-detail-loading__author" }),
			p(s, { class: "audiobook-detail-loading__meta" }),
			p(s, { class: "audiobook-detail-loading__desc" }),
			p(s, { class: "audiobook-detail-loading__desc" })
		])])])) : X.value ? (_(), u("div", E, [
			p(a, {
				name: "alert-circle",
				class: "audiobook-detail-page__error-icon"
			}),
			d("p", null, y(X.value), 1),
			p(o, {
				variant: "outline",
				onClick: Q
			}, {
				default: x(() => [f(y(b(m)("common.retry")), 1)]),
				_: 1
			})
		])) : J.value ? (_(), u("div", D, [d("div", O, [d("div", k, [d("div", A, [J.value.cover_url ? (_(), u("img", {
			key: 0,
			src: b(_e)(J.value.cover_url),
			alt: J.value.name,
			class: "audiobook-cover-large__img"
		}, null, 8, j)) : (_(), u("div", M, [p(a, {
			name: "bookmark",
			class: "audiobook-cover-large__placeholder-icon"
		})]))])]), d("div", N, [
			d("h1", P, y(J.value.name), 1),
			J.value.metadata?.author ? (_(), u("p", F, " by " + y(J.value.metadata.author), 1)) : l("", !0),
			J.value.metadata?.narrator ? (_(), u("p", I, " Narrated by " + y(J.value.metadata.narrator), 1)) : l("", !0),
			J.value.metadata?.series ? (_(), u("p", L, [f(" Part of: " + y(J.value.metadata.series) + " ", 1), J.value.metadata?.series_position ? (_(), u("span", R, " (#" + y(J.value.metadata.series_position) + ") ", 1)) : l("", !0)])) : l("", !0),
			d("dl", z, [
				J.value.metadata?.duration_ms ? (_(), u(c, { key: 0 }, [t[1] ||= d("dt", null, "Duration", -1), d("dd", null, y($(J.value.metadata.duration_ms)), 1)], 64)) : l("", !0),
				J.value.metadata?.language ? (_(), u(c, { key: 1 }, [t[2] ||= d("dt", null, "Language", -1), d("dd", null, y(J.value.metadata.language), 1)], 64)) : l("", !0),
				J.value.chapters?.length ? (_(), u(c, { key: 2 }, [t[3] ||= d("dt", null, "Chapters", -1), d("dd", null, y(J.value.chapters.length), 1)], 64)) : l("", !0)
			]),
			J.value.metadata?.description ? (_(), u("div", B, [t[4] ||= d("h3", null, "Description", -1), d("p", null, y(J.value.metadata.description), 1)])) : l("", !0),
			J.value.progress ? (_(), u("div", le, [
				t[5] ||= d("h3", null, "Listening progress", -1),
				d("div", V, [d("div", {
					class: "audiobook-progress__fill",
					style: g({ width: `${J.value.progress.percent_complete}%` })
				}, null, 4)]),
				d("p", H, [f(y(J.value.progress.percent_complete.toFixed(0)) + "% complete ", 1), J.value.progress.current_chapter_index > 0 ? (_(), u("span", U, " (Chapter " + y(J.value.progress.current_chapter_index + 1) + ") ", 1)) : l("", !0)])
			])) : l("", !0),
			d("div", W, [p(o, {
				variant: "solid",
				onClick: ye
			}, {
				default: x(() => [p(a, { name: "play" }), f(" " + y(J.value.progress?.percent_complete && J.value.progress.percent_complete > 0 ? "Continue Listening" : "Play"), 1)]),
				_: 1
			})])
		])]), J.value.chapters?.length ? (_(), u("div", ue, [t[6] ||= d("h2", null, "Chapters", -1), d("div", de, [(_(!0), u(c, null, ae(J.value.chapters, (e, t) => (_(), u("div", {
			key: e.index,
			class: "chapter-item"
		}, [
			d("span", fe, y(t + 1), 1),
			d("span", pe, y(e.title || `Chapter ${t + 1}`), 1),
			d("span", me, y(xe(e)), 1)
		]))), 128))])])) : l("", !0)])) : l("", !0)]));
	}
}), [["__scopeId", "data-v-7805a883"]]);
export { G as default };

//# sourceMappingURL=AudiobookDetailPage-DdZYM-1p.js.map