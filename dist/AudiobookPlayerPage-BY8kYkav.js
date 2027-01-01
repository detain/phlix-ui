import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createVNode as a, defineComponent as o, inject as ee, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, openBlock as s, ref as c, renderList as ie, toDisplayString as l, unref as u, watch as d } from "vue";
import { useRoute as ae, useRouter as oe } from "vue-router";
import { n as se, r as ce } from "./useApiBase-BXD5Hbq6.js";
import { t as le } from "./useImageSrc-CaP_4WBe.js";
import { n as ue } from "./useMessages-DQ3mfOpP.js";
import { N as de, t as et } from "./client-8Rvw_Gil.js";
import { n as tt, r as nt } from "./playerErrors-DbosVIkO.js";
import { t as f } from "./Icon-CW9FfPUX.js";
import { n as rt, t as it } from "./VolumeControl-DOaabtLY.js";
import { t as p } from "./Skeleton-BYvmo4Wh.js";
import { o as at } from "./usePlayerStore-CNQe4ugM.js";
import { i as ot } from "./usePageTitle-B0s_b3Ed.js";
import { t as m } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/AudiobookPlayerPage.vue?vue&type=script&setup=true&lang.ts
var st = { class: "player-page" }, ct = ["src"], lt = { class: "player-header" }, ut = { class: "player-header__title" }, dt = {
	key: 1,
	class: "player-loading"
}, en = { class: "player-loading__info" }, tn = {
	key: 2,
	class: "player-error",
	role: "alert"
}, nn = {
	key: 3,
	class: "player-content"
}, rn = { class: "player-layout" }, an = { class: "player-main" }, on = { class: "player-artwork" }, h = ["src", "alt"], g = {
	key: 1,
	class: "player-artwork__placeholder"
}, _ = { class: "player-info" }, v = { class: "player-title" }, y = {
	key: 0,
	class: "player-author"
}, b = {
	key: 1,
	class: "player-chapter"
}, x = { class: "player-progress" }, S = { class: "progress-times" }, C = { class: "player-controls" }, w = ["title"], sn = ["aria-label"], cn = ["title"], ln = { class: "player-extras" }, un = ["aria-label"], dn = { class: "player-chapters" }, er = { class: "player-chapters__title" }, tr = { class: "chapter-list" }, nr = ["onClick"], rr = { class: "chapter-index" }, ir = { class: "chapter-title" }, ar = { class: "chapter-duration" }, T = 2e3, E = /*#__PURE__*/ m(/* @__PURE__ */ o({
	__name: "AudiobookPlayerPage",
	setup(o) {
		let m = ae(), E = oe(), D = se(), { imgSrc: O } = le(), or = ce(), k = ee("phlixConfig", null), { t: A } = ue(), j = t(() => String(m.params.id ?? "")), M = c(null), N = c(null), P = c(!0), F = c(null);
		ot(() => M.value?.name);
		let I = c(null), L = c(!1), R = c(0), z = c(0), B = at(), V = c(1), H = c(0), U = [
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], W = null, G = 0;
		function K() {
			return new et({ baseUrl: D.value });
		}
		function sr() {
			let e = or.value || D.value;
			if (!M.value?.stream_url) return "";
			let t = M.value.stream_url;
			return /^https?:\/\//.test(t) ? t : `${e}${t}`;
		}
		async function q() {
			if (!j.value) F.value = A("player.missingAudiobookId"), P.value = !1;
			else {
				P.value = !0, F.value = null;
				try {
					let e = await K().get(`/api/v1/audiobooks/${j.value}/read`);
					if (M.value = e.audiobook ?? null, N.value = e.progress ?? null, !M.value) {
						F.value = A("player.audiobookNotFound");
						return;
					}
					N.value && (H.value = N.value.current_chapter_index ?? 0);
				} catch (e) {
					let t = null;
					e instanceof de && ((e.status === 403 || e.status === 429) && (t = nt(e.body, k?.locale)), t ??= tt(e, k?.locale)), F.value = t ?? A("player.audiobookLoadFailed"), M.value = null;
				} finally {
					P.value = !1;
				}
			}
		}
		re(() => {
			q();
		}), ne(() => {
			W && clearTimeout(W), I.value?.pause(), M.value && R.value > 0 && X();
		}), d(j, () => {
			W &&= (clearTimeout(W), null), G = 0, M.value && R.value > 0 && X(), I.value?.pause(), L.value = !1, R.value = 0, z.value = 0, H.value = 0, M.value = null, N.value = null, J = 0, q();
		});
		let J = 0;
		function Y() {
			let e = I.value;
			if (!e || J <= 0) return;
			let t = J;
			J = 0;
			try {
				e.currentTime = t;
			} catch {}
		}
		d(I, (e) => {
			e && N.value && (J = N.value.position_ms / 1e3, e.readyState >= 1 && Y());
		});
		function cr() {
			I.value && (z.value = I.value.duration, Y(), I.value.playbackRate = V.value, I.value.volume = B.volume, I.value.muted = B.muted);
		}
		function lr() {
			I.value && (R.value = I.value.currentTime, dr(), ei());
		}
		function ur() {
			L.value = !1, X();
		}
		function dr() {
			if (!M.value?.chapters?.length) return;
			let e = R.value * 1e3;
			for (let t = 0; t < M.value.chapters.length; t++) {
				let n = M.value.chapters[t];
				if (n.start_ms <= e && e < n.end_ms) {
					H.value = t;
					return;
				}
			}
		}
		function ei() {
			if (W) return;
			let e = G === 0 ? T : Math.max(0, T - (Date.now() - G));
			W = setTimeout(() => {
				W = null, G = Date.now(), X();
			}, e);
		}
		async function X() {
			if (!M.value) return;
			let e = M.value.id, t = [];
			N.value?.completed_chapters?.length && t.push(...N.value.completed_chapters);
			let n = z.value > 0 ? R.value / z.value * 100 : 0, r = {
				position_ms: Math.floor(R.value * 1e3),
				current_chapter_index: H.value,
				completed_chapters: t,
				percent_complete: Math.min(100, Math.max(0, n))
			};
			try {
				await K().post(`/api/v1/audiobooks/${e}/progress`, r);
			} catch {}
		}
		function ti() {
			I.value && (L.value ? (I.value.pause(), L.value = !1) : I.value.play().then(() => {
				L.value = !0;
			}).catch(() => {
				L.value = !1;
			}));
		}
		function Z(e) {
			I.value && (I.value.currentTime = Math.max(0, Math.min(z.value, I.value.currentTime + e)));
		}
		function ni(e) {
			I.value && (I.value.currentTime = e, R.value = e);
		}
		d(() => B.muted, (e) => {
			let t = I.value;
			t && t.muted !== e && (t.muted = e);
		}), d(() => B.volume, (e) => {
			let t = I.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		});
		function ri() {
			let e = (U.indexOf(V.value) + 1) % U.length;
			V.value = U[e], I.value && (I.value.playbackRate = V.value);
		}
		function ii(e) {
			if (!M.value?.chapters?.[e]) return;
			let t = M.value.chapters[e];
			H.value = e, I.value && (I.value.currentTime = t.start_ms / 1e3);
		}
		function ai() {
			M.value ? E.push({
				name: "audiobook-detail",
				params: { id: M.value.id }
			}) : E.push({ name: "audiobooks" });
		}
		function Q(e) {
			if (!isFinite(e) || e < 0) return "0:00";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), r = Math.floor(e % 60);
			return t > 0 ? `${t}:${n.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}` : `${n}:${r.toString().padStart(2, "0")}`;
		}
		let $ = t(() => M.value?.chapters?.length ? M.value.chapters[H.value] ?? null : null), oi = t(() => (M.value?.chapters ?? []).map((e) => ({
			start: e.start_ms / 1e3,
			end: e.end_ms / 1e3,
			title: e.title || void 0
		})));
		return (t, o) => (s(), r("div", st, [
			M.value?.stream_url ? (s(), r("audio", {
				key: 0,
				ref_key: "audioRef",
				ref: I,
				src: sr(),
				preload: "metadata",
				onLoadedmetadata: cr,
				onTimeupdate: lr,
				onEnded: ur
			}, null, 40, ct)) : n("", !0),
			i("header", lt, [i("button", {
				type: "button",
				class: "player-header__back",
				onClick: ai
			}, [a(f, { name: "arrow-left" }), i("span", null, l(u(A)("player.backToAudiobook")), 1)]), i("div", ut, l(M.value?.name ?? ""), 1)]),
			P.value ? (s(), r("div", dt, [a(p, { class: "player-loading__cover" }), i("div", en, [a(p, { class: "player-loading__title" }), a(p, { class: "player-loading__author" })])])) : F.value ? (s(), r("div", tn, [a(f, {
				name: "alert-circle",
				class: "player-error__icon"
			}), i("p", null, l(F.value), 1)])) : M.value ? (s(), r("div", nn, [i("div", rn, [i("main", an, [
				i("div", on, [M.value.cover_url ? (s(), r("img", {
					key: 0,
					src: u(O)(M.value.cover_url),
					alt: M.value.name,
					class: "player-artwork__img"
				}, null, 8, h)) : (s(), r("div", g, [a(f, {
					name: "bookmark",
					class: "player-artwork__placeholder-icon"
				})]))]),
				i("div", _, [
					i("h1", v, l(M.value.name), 1),
					M.value.metadata?.author ? (s(), r("p", y, l(u(A)("player.byAuthor", { author: M.value.metadata.author })), 1)) : n("", !0),
					$.value ? (s(), r("p", b, l($.value.title || u(A)("player.chapterNumber", { number: H.value + 1 })), 1)) : n("", !0)
				]),
				i("div", x, [a(rt, {
					class: "player-progress__scrubber",
					position: R.value,
					duration: z.value,
					chapters: oi.value,
					onSeek: ni
				}, null, 8, [
					"position",
					"duration",
					"chapters"
				]), i("div", S, [i("span", null, l(Q(R.value)), 1), i("span", null, l(Q(z.value)), 1)])]),
				i("div", C, [
					i("button", {
						type: "button",
						class: "control-btn",
						title: u(A)("player.skipBack30"),
						onClick: o[0] ||= (e) => Z(-30)
					}, [a(f, {
						name: "rewind",
						class: "control-btn__icon"
					}), o[2] ||= i("span", { class: "control-btn__label" }, "-30", -1)], 8, w),
					i("button", {
						type: "button",
						class: "control-btn control-btn--play",
						"aria-label": L.value ? u(A)("player.pause") : u(A)("player.play"),
						onClick: ti
					}, [a(f, {
						name: L.value ? "pause" : "play",
						class: "control-btn__icon control-btn__icon--lg"
					}, null, 8, ["name"])], 8, sn),
					i("button", {
						type: "button",
						class: "control-btn",
						title: u(A)("player.skipForward30"),
						onClick: o[1] ||= (e) => Z(30)
					}, [a(f, {
						name: "forward",
						class: "control-btn__icon"
					}), o[3] ||= i("span", { class: "control-btn__label" }, "+30", -1)], 8, cn)
				]),
				i("div", ln, [i("button", {
					type: "button",
					class: "extra-btn",
					"aria-label": u(A)("player.playbackSpeedValue", { speed: V.value }),
					onClick: ri
				}, l(V.value) + "x ", 9, un), a(it)])
			]), i("aside", dn, [i("h3", er, l(u(A)("player.chapters")), 1), i("div", tr, [(s(!0), r(e, null, ie(M.value.chapters, (e, t) => (s(), r("button", {
				key: e.index,
				type: "button",
				class: te(["chapter-item", { "is-active": t === H.value }]),
				onClick: (e) => ii(t)
			}, [
				i("span", rr, l(t + 1), 1),
				i("span", ir, l(e.title || u(A)("player.chapterNumber", { number: t + 1 })), 1),
				i("span", ar, l(Q((e.end_ms - e.start_ms) / 1e3)), 1)
			], 10, nr))), 128))])])])])) : n("", !0)
		]));
	}
}), [["__scopeId", "data-v-efc186ce"]]);
export { E as default };

//# sourceMappingURL=AudiobookPlayerPage-BY8kYkav.js.map