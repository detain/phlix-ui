import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createVNode as a, defineComponent as o, inject as ee, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, openBlock as s, ref as c, renderList as ie, toDisplayString as l, unref as u, watch as d } from "vue";
import { useRoute as ae, useRouter as oe } from "vue-router";
import { n as se, r as ce } from "./useApiBase-BXD5Hbq6.js";
import { t as le } from "./useImageSrc-CaP_4WBe.js";
import { n as ue } from "./useMessages-CyjUQgsH.js";
import { M as de, t as et } from "./client-BcECtrP-.js";
import { n as tt, r as nt } from "./playerErrors-pWbdrh4C.js";
import { d as f, f as p } from "./messages-DNOvS52D.js";
import { n as rt, t as it } from "./VolumeControl-C9K7qi-L.js";
import { t as m } from "./Skeleton-DcwNpP2V.js";
import { a as at } from "./usePlayerStore-Bo859OIS.js";
import { i as ot } from "./usePageTitle-B0s_b3Ed.js";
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
}, rn = { class: "player-layout" }, h = { class: "player-main" }, g = { class: "player-artwork" }, _ = ["src", "alt"], v = {
	key: 1,
	class: "player-artwork__placeholder"
}, y = { class: "player-info" }, b = { class: "player-title" }, x = {
	key: 0,
	class: "player-author"
}, S = {
	key: 1,
	class: "player-chapter"
}, C = { class: "player-progress" }, w = { class: "progress-times" }, T = { class: "player-controls" }, E = ["title"], an = ["aria-label"], on = ["title"], sn = { class: "player-extras" }, cn = ["aria-label"], ln = { class: "player-chapters" }, un = { class: "player-chapters__title" }, dn = { class: "chapter-list" }, er = ["onClick"], tr = { class: "chapter-index" }, nr = { class: "chapter-title" }, rr = { class: "chapter-duration" }, D = /*#__PURE__*/ p(/* @__PURE__ */ o({
	__name: "AudiobookPlayerPage",
	setup(o) {
		let p = ae(), D = oe(), O = se(), { imgSrc: ir } = le(), ar = ce(), k = ee("phlixConfig", null), { t: A } = ue(), j = t(() => String(p.params.id ?? "")), M = c(null), N = c(null), P = c(!0), F = c(null);
		ot(() => M.value?.name);
		let I = c(null), L = c(!1), R = c(0), z = c(0), B = at(), V = c(1), H = c(0), U = [
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], W = null;
		function G() {
			return new et({ baseUrl: O.value });
		}
		function or() {
			let e = ar.value || O.value;
			if (!M.value?.stream_url) return "";
			let t = M.value.stream_url;
			return /^https?:\/\//.test(t) ? t : `${e}${t}`;
		}
		async function K() {
			if (!j.value) F.value = A("player.missingAudiobookId"), P.value = !1;
			else {
				P.value = !0, F.value = null;
				try {
					let e = await G().get(`/api/v1/audiobooks/${j.value}/read`);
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
			K();
		}), ne(() => {
			W && clearTimeout(W), I.value?.pause(), M.value && R.value > 0 && Y();
		}), d(j, () => {
			W &&= (clearTimeout(W), null), M.value && R.value > 0 && Y(), I.value?.pause(), L.value = !1, R.value = 0, z.value = 0, H.value = 0, M.value = null, N.value = null, q = 0, K();
		});
		let q = 0;
		function J() {
			let e = I.value;
			if (!e || q <= 0) return;
			let t = q;
			q = 0;
			try {
				e.currentTime = t;
			} catch {}
		}
		d(I, (e) => {
			e && N.value && (q = N.value.position_ms / 1e3, e.readyState >= 1 && J());
		});
		function sr() {
			I.value && (z.value = I.value.duration, J(), I.value.playbackRate = V.value, I.value.volume = B.volume, I.value.muted = B.muted);
		}
		function cr() {
			I.value && (R.value = I.value.currentTime, ur(), W && clearTimeout(W), W = setTimeout(() => {
				W = null, Y();
			}, 2e3));
		}
		function lr() {
			L.value = !1, Y();
		}
		function ur() {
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
		async function Y() {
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
				await G().post(`/api/v1/audiobooks/${e}/progress`, r);
			} catch {}
		}
		function dr() {
			I.value && (L.value ? (I.value.pause(), L.value = !1) : I.value.play().then(() => {
				L.value = !0;
			}).catch(() => {
				L.value = !1;
			}));
		}
		function X(e) {
			I.value && (I.value.currentTime = Math.max(0, Math.min(z.value, I.value.currentTime + e)));
		}
		function Z(e) {
			I.value && (I.value.currentTime = e, R.value = e);
		}
		d(() => B.muted, (e) => {
			let t = I.value;
			t && t.muted !== e && (t.muted = e);
		}), d(() => B.volume, (e) => {
			let t = I.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		});
		function ei() {
			let e = (U.indexOf(V.value) + 1) % U.length;
			V.value = U[e], I.value && (I.value.playbackRate = V.value);
		}
		function ti(e) {
			if (!M.value?.chapters?.[e]) return;
			let t = M.value.chapters[e];
			H.value = e, I.value && (I.value.currentTime = t.start_ms / 1e3);
		}
		function ni() {
			M.value ? D.push({
				name: "audiobook-detail",
				params: { id: M.value.id }
			}) : D.push({ name: "audiobooks" });
		}
		function Q(e) {
			if (!isFinite(e) || e < 0) return "0:00";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), r = Math.floor(e % 60);
			return t > 0 ? `${t}:${n.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}` : `${n}:${r.toString().padStart(2, "0")}`;
		}
		let $ = t(() => M.value?.chapters?.length ? M.value.chapters[H.value] ?? null : null), ri = t(() => (M.value?.chapters ?? []).map((e) => ({
			start: e.start_ms / 1e3,
			end: e.end_ms / 1e3,
			title: e.title || void 0
		})));
		return (t, o) => (s(), r("div", st, [
			M.value?.stream_url ? (s(), r("audio", {
				key: 0,
				ref_key: "audioRef",
				ref: I,
				src: or(),
				preload: "metadata",
				onLoadedmetadata: sr,
				onTimeupdate: cr,
				onEnded: lr
			}, null, 40, ct)) : n("", !0),
			i("header", lt, [i("button", {
				type: "button",
				class: "player-header__back",
				onClick: ni
			}, [a(f, { name: "arrow-left" }), i("span", null, l(u(A)("player.backToAudiobook")), 1)]), i("div", ut, l(M.value?.name ?? ""), 1)]),
			P.value ? (s(), r("div", dt, [a(m, { class: "player-loading__cover" }), i("div", en, [a(m, { class: "player-loading__title" }), a(m, { class: "player-loading__author" })])])) : F.value ? (s(), r("div", tn, [a(f, {
				name: "alert-circle",
				class: "player-error__icon"
			}), i("p", null, l(F.value), 1)])) : M.value ? (s(), r("div", nn, [i("div", rn, [i("main", h, [
				i("div", g, [M.value.cover_url ? (s(), r("img", {
					key: 0,
					src: u(ir)(M.value.cover_url),
					alt: M.value.name,
					class: "player-artwork__img"
				}, null, 8, _)) : (s(), r("div", v, [a(f, {
					name: "bookmark",
					class: "player-artwork__placeholder-icon"
				})]))]),
				i("div", y, [
					i("h1", b, l(M.value.name), 1),
					M.value.metadata?.author ? (s(), r("p", x, l(u(A)("player.byAuthor", { author: M.value.metadata.author })), 1)) : n("", !0),
					$.value ? (s(), r("p", S, l($.value.title || u(A)("player.chapterNumber", { number: H.value + 1 })), 1)) : n("", !0)
				]),
				i("div", C, [a(rt, {
					class: "player-progress__scrubber",
					position: R.value,
					duration: z.value,
					chapters: ri.value,
					onSeek: Z
				}, null, 8, [
					"position",
					"duration",
					"chapters"
				]), i("div", w, [i("span", null, l(Q(R.value)), 1), i("span", null, l(Q(z.value)), 1)])]),
				i("div", T, [
					i("button", {
						type: "button",
						class: "control-btn",
						title: u(A)("player.skipBack30"),
						onClick: o[0] ||= (e) => X(-30)
					}, [a(f, {
						name: "rewind",
						class: "control-btn__icon"
					}), o[2] ||= i("span", { class: "control-btn__label" }, "-30", -1)], 8, E),
					i("button", {
						type: "button",
						class: "control-btn control-btn--play",
						"aria-label": L.value ? u(A)("player.pause") : u(A)("player.play"),
						onClick: dr
					}, [a(f, {
						name: L.value ? "pause" : "play",
						class: "control-btn__icon control-btn__icon--lg"
					}, null, 8, ["name"])], 8, an),
					i("button", {
						type: "button",
						class: "control-btn",
						title: u(A)("player.skipForward30"),
						onClick: o[1] ||= (e) => X(30)
					}, [a(f, {
						name: "forward",
						class: "control-btn__icon"
					}), o[3] ||= i("span", { class: "control-btn__label" }, "+30", -1)], 8, on)
				]),
				i("div", sn, [i("button", {
					type: "button",
					class: "extra-btn",
					"aria-label": u(A)("player.playbackSpeedValue", { speed: V.value }),
					onClick: ei
				}, l(V.value) + "x ", 9, cn), a(it)])
			]), i("aside", ln, [i("h3", un, l(u(A)("player.chapters")), 1), i("div", dn, [(s(!0), r(e, null, ie(M.value.chapters, (e, t) => (s(), r("button", {
				key: e.index,
				type: "button",
				class: te(["chapter-item", { "is-active": t === H.value }]),
				onClick: (e) => ti(t)
			}, [
				i("span", tr, l(t + 1), 1),
				i("span", nr, l(e.title || u(A)("player.chapterNumber", { number: t + 1 })), 1),
				i("span", rr, l(Q((e.end_ms - e.start_ms) / 1e3)), 1)
			], 10, er))), 128))])])])])) : n("", !0)
		]));
	}
}), [["__scopeId", "data-v-954213d7"]]);
export { D as default };

//# sourceMappingURL=AudiobookPlayerPage-DVJxQOzo.js.map