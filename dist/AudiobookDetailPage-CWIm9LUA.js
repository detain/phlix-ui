import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { t as r } from "./client-BWfrGOLT.js";
import { d as i, f as ee } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./Skeleton-D_aTkTGr.js";
import { i as te } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as s, computed as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as m, normalizeStyle as ne, onBeforeUnmount as re, onMounted as ie, openBlock as h, ref as g, renderList as ae, toDisplayString as _, unref as v, watch as oe, withCtx as y } from "vue";
import { useRoute as se, useRouter as ce } from "vue-router";
// src/pages/AudiobookDetailPage.vue?vue&type=script&setup=true&lang.ts
var b = { class: "audiobook-detail-page" }, x = {
	key: 0,
	class: "audiobook-detail-page__loading"
}, S = { class: "audiobook-detail-loading" }, C = { class: "audiobook-detail-loading__info" }, w = {
	key: 1,
	class: "audiobook-detail-page__error",
	role: "alert"
}, T = {
	key: 2,
	class: "audiobook-detail"
}, E = { class: "audiobook-detail__container" }, D = { class: "audiobook-detail__cover-section" }, O = { class: "audiobook-cover-large" }, k = ["src", "alt"], A = {
	key: 1,
	class: "audiobook-cover-large__placeholder"
}, j = { class: "audiobook-detail__info-section" }, M = { class: "audiobook-title" }, N = {
	key: 0,
	class: "audiobook-author"
}, P = {
	key: 1,
	class: "audiobook-narrator"
}, F = {
	key: 2,
	class: "audiobook-series"
}, I = { key: 0 }, L = { class: "audiobook-metadata" }, R = {
	key: 3,
	class: "audiobook-description"
}, z = {
	key: 4,
	class: "audiobook-progress"
}, le = { class: "audiobook-progress__bar" }, B = { class: "audiobook-progress__text" }, V = { key: 0 }, H = { class: "audiobook-actions" }, U = {
	key: 0,
	class: "audiobook-chapters-section"
}, W = { class: "chapter-list" }, ue = { class: "chapter-index" }, de = { class: "chapter-title" }, fe = { class: "chapter-duration" }, G = /*#__PURE__*/ ee(/* @__PURE__ */ m({
	__name: "AudiobookDetailPage",
	setup(ee) {
		let { t: m } = e(), G = se(), K = ce(), pe = t(), { imgSrc: me } = n(), q = c(() => String(G.params.id ?? "")), J = g(null), Y = g(!0), X = g(null);
		te(() => J.value?.name);
		function he() {
			return new r({ baseUrl: pe.value });
		}
		let Z = 0;
		async function Q() {
			if (!q.value) {
				Z += 1, X.value = "Invalid audiobook ID", J.value = null, Y.value = !1;
				return;
			}
			let e = ++Z;
			Y.value = !0, X.value = null;
			try {
				let t = await he().get(`/api/v1/audiobooks/${q.value}`);
				if (e !== Z) return;
				J.value = t.audiobook ?? null, J.value || (X.value = "Audiobook not found");
			} catch {
				if (e !== Z) return;
				X.value = "Could not load audiobook", J.value = null;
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
		function ge() {
			J.value && K.push({
				name: "audiobook-player",
				params: { id: J.value.id }
			});
		}
		function _e() {
			K.push({ name: "audiobooks" });
		}
		function $(e) {
			if (!e || e <= 0) return "—";
			let t = Math.floor(e / 1e3), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
			return n > 0 ? `${n}:${r.toString().padStart(2, "0")}:${i.toString().padStart(2, "0")}` : `${r}:${i.toString().padStart(2, "0")}`;
		}
		function ve(e) {
			return !e.start_ms || !e.end_ms ? "" : $(e.end_ms - e.start_ms);
		}
		return (e, t) => (h(), u("div", b, [d("button", {
			type: "button",
			class: "audiobook-detail-page__back",
			onClick: _e
		}, [p(i, { name: "arrow-left" }), t[0] ||= d("span", null, "Back to Library", -1)]), Y.value ? (h(), u("div", x, [d("div", S, [p(o, { class: "audiobook-detail-loading__cover" }), d("div", C, [
			p(o, { class: "audiobook-detail-loading__title" }),
			p(o, { class: "audiobook-detail-loading__author" }),
			p(o, { class: "audiobook-detail-loading__meta" }),
			p(o, { class: "audiobook-detail-loading__desc" }),
			p(o, { class: "audiobook-detail-loading__desc" })
		])])])) : X.value ? (h(), u("div", w, [
			p(i, {
				name: "alert-circle",
				class: "audiobook-detail-page__error-icon"
			}),
			d("p", null, _(X.value), 1),
			p(a, {
				variant: "outline",
				onClick: Q
			}, {
				default: y(() => [f(_(v(m)("common.retry")), 1)]),
				_: 1
			})
		])) : J.value ? (h(), u("div", T, [d("div", E, [d("div", D, [d("div", O, [J.value.cover_url ? (h(), u("img", {
			key: 0,
			src: v(me)(J.value.cover_url),
			alt: J.value.name,
			class: "audiobook-cover-large__img"
		}, null, 8, k)) : (h(), u("div", A, [p(i, {
			name: "bookmark",
			class: "audiobook-cover-large__placeholder-icon"
		})]))])]), d("div", j, [
			d("h1", M, _(J.value.name), 1),
			J.value.metadata?.author ? (h(), u("p", N, " by " + _(J.value.metadata.author), 1)) : l("", !0),
			J.value.metadata?.narrator ? (h(), u("p", P, " Narrated by " + _(J.value.metadata.narrator), 1)) : l("", !0),
			J.value.metadata?.series ? (h(), u("p", F, [f(" Part of: " + _(J.value.metadata.series) + " ", 1), J.value.metadata?.series_position ? (h(), u("span", I, " (#" + _(J.value.metadata.series_position) + ") ", 1)) : l("", !0)])) : l("", !0),
			d("dl", L, [
				J.value.metadata?.duration_ms ? (h(), u(s, { key: 0 }, [t[1] ||= d("dt", null, "Duration", -1), d("dd", null, _($(J.value.metadata.duration_ms)), 1)], 64)) : l("", !0),
				J.value.metadata?.language ? (h(), u(s, { key: 1 }, [t[2] ||= d("dt", null, "Language", -1), d("dd", null, _(J.value.metadata.language), 1)], 64)) : l("", !0),
				J.value.chapters?.length ? (h(), u(s, { key: 2 }, [t[3] ||= d("dt", null, "Chapters", -1), d("dd", null, _(J.value.chapters.length), 1)], 64)) : l("", !0)
			]),
			J.value.metadata?.description ? (h(), u("div", R, [t[4] ||= d("h3", null, "Description", -1), d("p", null, _(J.value.metadata.description), 1)])) : l("", !0),
			J.value.progress ? (h(), u("div", z, [
				t[5] ||= d("h3", null, "Listening Progress", -1),
				d("div", le, [d("div", {
					class: "audiobook-progress__fill",
					style: ne({ width: `${J.value.progress.percent_complete}%` })
				}, null, 4)]),
				d("p", B, [f(_(J.value.progress.percent_complete.toFixed(0)) + "% complete ", 1), J.value.progress.current_chapter_index > 0 ? (h(), u("span", V, " (Chapter " + _(J.value.progress.current_chapter_index + 1) + ") ", 1)) : l("", !0)])
			])) : l("", !0),
			d("div", H, [p(a, {
				variant: "solid",
				onClick: ge
			}, {
				default: y(() => [p(i, { name: "play" }), f(" " + _(J.value.progress?.percent_complete && J.value.progress.percent_complete > 0 ? "Continue Listening" : "Play"), 1)]),
				_: 1
			})])
		])]), J.value.chapters?.length ? (h(), u("div", U, [t[6] ||= d("h2", null, "Chapters", -1), d("div", W, [(h(!0), u(s, null, ae(J.value.chapters, (e, t) => (h(), u("div", {
			key: e.index,
			class: "chapter-item"
		}, [
			d("span", ue, _(t + 1), 1),
			d("span", de, _(e.title || `Chapter ${t + 1}`), 1),
			d("span", fe, _(ve(e)), 1)
		]))), 128))])])) : l("", !0)])) : l("", !0)]));
	}
}), [["__scopeId", "data-v-f62ebf37"]]);
export { G as default };

//# sourceMappingURL=AudiobookDetailPage-CWIm9LUA.js.map