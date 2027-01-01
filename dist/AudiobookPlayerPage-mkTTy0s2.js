import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createVNode as a, defineComponent as o, inject as ee, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, openBlock as s, ref as c, renderList as ie, toDisplayString as l, unref as u, watch as d } from "vue";
import { useRoute as ae, useRouter as oe } from "vue-router";
import { n as se, r as ce } from "./useApiBase-BXD5Hbq6.js";
import { t as le } from "./useImageSrc-CaP_4WBe.js";
import { n as ue } from "./useMessages-jvpG1uPT.js";
import { N as de, t as et } from "./client-BX-_lJa2.js";
import { n as tt, r as nt } from "./playerErrors-D4eZCLfY.js";
import { t as f } from "./Icon-CW9FfPUX.js";
import { n as rt, t as it } from "./VolumeControl-CUiTqQAK.js";
import { t as p } from "./Skeleton-BYvmo4Wh.js";
import { o as at } from "./usePlayerStore-D5U_JYqE.js";
import { i as ot } from "./usePageTitle-B0s_b3Ed.js";
import { n as st } from "./useQuantizedSeconds-C5zXCART.js";
import { t as m } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/AudiobookPlayerPage.vue?vue&type=script&setup=true&lang.ts
var ct = { class: "player-page" }, lt = ["src"], ut = { class: "player-header" }, dt = { class: "player-header__title" }, en = {
	key: 1,
	class: "player-loading"
}, tn = { class: "player-loading__info" }, nn = {
	key: 2,
	class: "player-error",
	role: "alert"
}, rn = {
	key: 3,
	class: "player-content"
}, an = { class: "player-layout" }, on = { class: "player-main" }, sn = { class: "player-artwork" }, h = ["src", "alt"], g = {
	key: 1,
	class: "player-artwork__placeholder"
}, _ = { class: "player-info" }, v = { class: "player-title" }, y = {
	key: 0,
	class: "player-author"
}, b = {
	key: 1,
	class: "player-chapter"
}, x = { class: "player-progress" }, S = { class: "progress-times" }, C = { class: "player-controls" }, cn = ["title"], ln = ["aria-label"], un = ["title"], dn = { class: "player-extras" }, er = ["aria-label"], tr = { class: "player-chapters" }, nr = { class: "player-chapters__title" }, rr = { class: "chapter-list" }, ir = ["onClick"], ar = { class: "chapter-index" }, or = { class: "chapter-title" }, sr = { class: "chapter-duration" }, w = 2e3, T = /*#__PURE__*/ m(/* @__PURE__ */ o({
	__name: "AudiobookPlayerPage",
	setup(o) {
		let m = ae(), T = oe(), E = se(), { imgSrc: cr } = le(), lr = ce(), D = ee("phlixConfig", null), { t: O } = ue(), k = t(() => String(m.params.id ?? "")), A = c(null), j = c(null), M = c(!0), N = c(null);
		ot(() => A.value?.name);
		let P = c(null), F = c(!1), I = c(0), L = c(0), R = st(I), z = at(), B = c(1), V = c(0), H = [
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], U = null, W = 0;
		function G() {
			return new et({ baseUrl: E.value });
		}
		function ur() {
			let e = lr.value || E.value;
			if (!A.value?.stream_url) return "";
			let t = A.value.stream_url;
			return /^https?:\/\//.test(t) ? t : `${e}${t}`;
		}
		async function K() {
			if (!k.value) N.value = O("player.missingAudiobookId"), M.value = !1;
			else {
				M.value = !0, N.value = null;
				try {
					let e = await G().get(`/api/v1/audiobooks/${k.value}/read`);
					if (A.value = e.audiobook ?? null, j.value = e.progress ?? null, !A.value) {
						N.value = O("player.audiobookNotFound");
						return;
					}
					j.value && (V.value = j.value.current_chapter_index ?? 0);
				} catch (e) {
					let t = null;
					e instanceof de && ((e.status === 403 || e.status === 429) && (t = nt(e.body, D?.locale)), t ??= tt(e, D?.locale)), N.value = t ?? O("player.audiobookLoadFailed"), A.value = null;
				} finally {
					M.value = !1;
				}
			}
		}
		re(() => {
			K();
		}), ne(() => {
			U && clearTimeout(U), P.value?.pause(), A.value && I.value > 0 && X();
		}), d(k, () => {
			U &&= (clearTimeout(U), null), W = 0, A.value && I.value > 0 && X(), P.value?.pause(), F.value = !1, I.value = 0, L.value = 0, V.value = 0, A.value = null, j.value = null, q = 0, K();
		});
		let q = 0;
		function J() {
			let e = P.value;
			if (!e || q <= 0) return;
			let t = q;
			q = 0;
			try {
				e.currentTime = t;
			} catch {}
		}
		d(P, (e) => {
			e && j.value && (q = j.value.position_ms / 1e3, e.readyState >= 1 && J());
		});
		function Y() {
			P.value && (L.value = P.value.duration, J(), P.value.playbackRate = B.value, P.value.volume = z.volume, P.value.muted = z.muted);
		}
		function dr() {
			P.value && (I.value = P.value.currentTime, ti(), ni());
		}
		function ei() {
			F.value = !1, X();
		}
		function ti() {
			if (!A.value?.chapters?.length) return;
			let e = I.value * 1e3;
			for (let t = 0; t < A.value.chapters.length; t++) {
				let n = A.value.chapters[t];
				if (n.start_ms <= e && e < n.end_ms) {
					V.value = t;
					return;
				}
			}
		}
		function ni() {
			if (U) return;
			let e = W === 0 ? w : Math.max(0, w - (Date.now() - W));
			U = setTimeout(() => {
				U = null, W = Date.now(), X();
			}, e);
		}
		async function X() {
			if (!A.value) return;
			let e = A.value.id, t = [];
			j.value?.completed_chapters?.length && t.push(...j.value.completed_chapters);
			let n = L.value > 0 ? I.value / L.value * 100 : 0, r = {
				position_ms: Math.floor(I.value * 1e3),
				current_chapter_index: V.value,
				completed_chapters: t,
				percent_complete: Math.min(100, Math.max(0, n))
			};
			try {
				await G().post(`/api/v1/audiobooks/${e}/progress`, r);
			} catch {}
		}
		function ri() {
			P.value && (F.value ? (P.value.pause(), F.value = !1) : P.value.play().then(() => {
				F.value = !0;
			}).catch(() => {
				F.value = !1;
			}));
		}
		function Z(e) {
			P.value && (P.value.currentTime = Math.max(0, Math.min(L.value, P.value.currentTime + e)));
		}
		function ii(e) {
			P.value && (P.value.currentTime = e, I.value = e);
		}
		d(() => z.muted, (e) => {
			let t = P.value;
			t && t.muted !== e && (t.muted = e);
		}), d(() => z.volume, (e) => {
			let t = P.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		});
		function ai() {
			let e = (H.indexOf(B.value) + 1) % H.length;
			B.value = H[e], P.value && (P.value.playbackRate = B.value);
		}
		function oi(e) {
			if (!A.value?.chapters?.[e]) return;
			let t = A.value.chapters[e];
			V.value = e, P.value && (P.value.currentTime = t.start_ms / 1e3);
		}
		function si() {
			A.value ? T.push({
				name: "audiobook-detail",
				params: { id: A.value.id }
			}) : T.push({ name: "audiobooks" });
		}
		function Q(e) {
			if (!isFinite(e) || e < 0) return "0:00";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), r = Math.floor(e % 60);
			return t > 0 ? `${t}:${n.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}` : `${n}:${r.toString().padStart(2, "0")}`;
		}
		let $ = t(() => A.value?.chapters?.length ? A.value.chapters[V.value] ?? null : null), ci = t(() => (A.value?.chapters ?? []).map((e) => ({
			start: e.start_ms / 1e3,
			end: e.end_ms / 1e3,
			title: e.title || void 0
		})));
		return (t, o) => (s(), r("div", ct, [
			A.value?.stream_url ? (s(), r("audio", {
				key: 0,
				ref_key: "audioRef",
				ref: P,
				src: ur(),
				preload: "metadata",
				onLoadedmetadata: Y,
				onTimeupdate: dr,
				onEnded: ei
			}, null, 40, lt)) : n("", !0),
			i("header", ut, [i("button", {
				type: "button",
				class: "player-header__back",
				onClick: si
			}, [a(f, { name: "arrow-left" }), i("span", null, l(u(O)("player.backToAudiobook")), 1)]), i("div", dt, l(A.value?.name ?? ""), 1)]),
			M.value ? (s(), r("div", en, [a(p, { class: "player-loading__cover" }), i("div", tn, [a(p, { class: "player-loading__title" }), a(p, { class: "player-loading__author" })])])) : N.value ? (s(), r("div", nn, [a(f, {
				name: "alert-circle",
				class: "player-error__icon"
			}), i("p", null, l(N.value), 1)])) : A.value ? (s(), r("div", rn, [i("div", an, [i("main", on, [
				i("div", sn, [A.value.cover_url ? (s(), r("img", {
					key: 0,
					src: u(cr)(A.value.cover_url),
					alt: A.value.name,
					class: "player-artwork__img"
				}, null, 8, h)) : (s(), r("div", g, [a(f, {
					name: "bookmark",
					class: "player-artwork__placeholder-icon"
				})]))]),
				i("div", _, [
					i("h1", v, l(A.value.name), 1),
					A.value.metadata?.author ? (s(), r("p", y, l(u(O)("player.byAuthor", { author: A.value.metadata.author })), 1)) : n("", !0),
					$.value ? (s(), r("p", b, l($.value.title || u(O)("player.chapterNumber", { number: V.value + 1 })), 1)) : n("", !0)
				]),
				i("div", x, [a(rt, {
					class: "player-progress__scrubber",
					position: u(R),
					duration: L.value,
					chapters: ci.value,
					onSeek: ii
				}, null, 8, [
					"position",
					"duration",
					"chapters"
				]), i("div", S, [i("span", null, l(Q(u(R))), 1), i("span", null, l(Q(L.value)), 1)])]),
				i("div", C, [
					i("button", {
						type: "button",
						class: "control-btn",
						title: u(O)("player.skipBack30"),
						onClick: o[0] ||= (e) => Z(-30)
					}, [a(f, {
						name: "rewind",
						class: "control-btn__icon"
					}), o[2] ||= i("span", { class: "control-btn__label" }, "-30", -1)], 8, cn),
					i("button", {
						type: "button",
						class: "control-btn control-btn--play",
						"aria-label": F.value ? u(O)("player.pause") : u(O)("player.play"),
						onClick: ri
					}, [a(f, {
						name: F.value ? "pause" : "play",
						class: "control-btn__icon control-btn__icon--lg"
					}, null, 8, ["name"])], 8, ln),
					i("button", {
						type: "button",
						class: "control-btn",
						title: u(O)("player.skipForward30"),
						onClick: o[1] ||= (e) => Z(30)
					}, [a(f, {
						name: "forward",
						class: "control-btn__icon"
					}), o[3] ||= i("span", { class: "control-btn__label" }, "+30", -1)], 8, un)
				]),
				i("div", dn, [i("button", {
					type: "button",
					class: "extra-btn",
					"aria-label": u(O)("player.playbackSpeedValue", { speed: B.value }),
					onClick: ai
				}, l(B.value) + "x ", 9, er), a(it)])
			]), i("aside", tr, [i("h3", nr, l(u(O)("player.chapters")), 1), i("div", rr, [(s(!0), r(e, null, ie(A.value.chapters, (e, t) => (s(), r("button", {
				key: e.index,
				type: "button",
				class: te(["chapter-item", { "is-active": t === V.value }]),
				onClick: (e) => oi(t)
			}, [
				i("span", ar, l(t + 1), 1),
				i("span", or, l(e.title || u(O)("player.chapterNumber", { number: t + 1 })), 1),
				i("span", sr, l(Q((e.end_ms - e.start_ms) / 1e3)), 1)
			], 10, ir))), 128))])])])])) : n("", !0)
		]));
	}
}), [["__scopeId", "data-v-a1a6e73c"]]);
export { T as default };

//# sourceMappingURL=AudiobookPlayerPage-mkTTy0s2.js.map