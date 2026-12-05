import { n as e, r as t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./useImageSrc-CSM61b-l.js";
import { n as r } from "./useMessages-YyT0f4xD.js";
import { M as ee, t as te } from "./client-BgW9vvQv.js";
import { n as ne, r as re } from "./playerErrors-CqqYpN2o.js";
import { d as i, f as ie } from "./messages-CJrHtZON.js";
import { t as ae } from "./Scrubber-mNfATRLY.js";
import { t as a } from "./Skeleton-hadcC6aV.js";
import { i as oe } from "./usePageTitle-j6j9gAmo.js";
import { Fragment as se, computed as o, createCommentVNode as s, createElementBlock as c, createElementVNode as l, createVNode as u, defineComponent as d, inject as ce, normalizeClass as le, onBeforeUnmount as ue, onMounted as de, openBlock as f, ref as p, renderList as fe, toDisplayString as m, unref as h, watch as g } from "vue";
import { useRoute as pe, useRouter as me } from "vue-router";
// src/pages/AudiobookPlayerPage.vue?vue&type=script&setup=true&lang.ts
var he = { class: "player-page" }, ge = ["src"], _e = { class: "player-header" }, ve = { class: "player-header__title" }, ye = {
	key: 1,
	class: "player-loading"
}, be = { class: "player-loading__info" }, xe = {
	key: 2,
	class: "player-error",
	role: "alert"
}, Se = {
	key: 3,
	class: "player-content"
}, Ce = { class: "player-layout" }, we = { class: "player-main" }, Te = { class: "player-artwork" }, Ee = ["src", "alt"], De = {
	key: 1,
	class: "player-artwork__placeholder"
}, _ = { class: "player-info" }, v = { class: "player-title" }, y = {
	key: 0,
	class: "player-author"
}, b = {
	key: 1,
	class: "player-chapter"
}, x = { class: "player-progress" }, S = { class: "progress-times" }, C = { class: "player-controls" }, w = ["title"], T = ["aria-label"], E = ["title"], Oe = { class: "player-extras" }, D = ["aria-label"], ke = { class: "volume-control" }, Ae = ["value", "aria-label"], je = { class: "player-chapters" }, Me = { class: "player-chapters__title" }, Ne = { class: "chapter-list" }, Pe = ["onClick"], Fe = { class: "chapter-index" }, Ie = { class: "chapter-title" }, Le = { class: "chapter-duration" }, O = /*#__PURE__*/ ie(/* @__PURE__ */ d({
	__name: "AudiobookPlayerPage",
	setup(ie) {
		let d = pe(), O = me(), k = e(), { imgSrc: Re } = n(), ze = t(), A = ce("phlixConfig", null), { t: j } = r(), M = o(() => String(d.params.id ?? "")), N = p(null), P = p(null), F = p(!0), I = p(null);
		oe(() => N.value?.name);
		let L = p(null), R = p(!1), z = p(0), B = p(0), V = p(1), H = p(1), U = p(0), W = [
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], G = null;
		function K() {
			return new te({ baseUrl: k.value });
		}
		function Be() {
			let e = ze.value || k.value;
			if (!N.value?.stream_url) return "";
			let t = N.value.stream_url;
			return /^https?:\/\//.test(t) ? t : `${e}${t}`;
		}
		async function q() {
			if (!M.value) I.value = j("player.missingAudiobookId"), F.value = !1;
			else {
				F.value = !0, I.value = null;
				try {
					let e = await K().get(`/api/v1/audiobooks/${M.value}/read`);
					if (N.value = e.audiobook ?? null, P.value = e.progress ?? null, !N.value) {
						I.value = j("player.audiobookNotFound");
						return;
					}
					P.value && (U.value = P.value.current_chapter_index ?? 0);
				} catch (e) {
					let t = null;
					e instanceof ee && ((e.status === 403 || e.status === 429) && (t = re(e.body, A?.locale)), t ??= ne(e, A?.locale)), I.value = t ?? j("player.audiobookLoadFailed"), N.value = null;
				} finally {
					F.value = !1;
				}
			}
		}
		de(() => {
			q();
		}), ue(() => {
			G && clearTimeout(G), L.value?.pause(), N.value && z.value > 0 && X();
		}), g(M, () => {
			G &&= (clearTimeout(G), null), N.value && z.value > 0 && X(), L.value?.pause(), R.value = !1, z.value = 0, B.value = 0, U.value = 0, N.value = null, P.value = null, J = 0, q();
		});
		let J = 0;
		function Y() {
			let e = L.value;
			if (!e || J <= 0) return;
			let t = J;
			J = 0;
			try {
				e.currentTime = t;
			} catch {}
		}
		g(L, (e) => {
			e && P.value && (J = P.value.position_ms / 1e3, e.readyState >= 1 && Y());
		});
		function Ve() {
			L.value && (B.value = L.value.duration, Y(), L.value.playbackRate = H.value);
		}
		function He() {
			L.value && (z.value = L.value.currentTime, We(), Ge());
		}
		function Ue() {
			R.value = !1, X();
		}
		function We() {
			if (!N.value?.chapters?.length) return;
			let e = z.value * 1e3;
			for (let t = 0; t < N.value.chapters.length; t++) {
				let n = N.value.chapters[t];
				if (n.start_ms <= e && e < n.end_ms) {
					U.value = t;
					return;
				}
			}
		}
		function Ge() {
			G && clearTimeout(G), G = setTimeout(() => {
				G = null, X();
			}, 2e3);
		}
		async function X() {
			if (!N.value) return;
			let e = N.value.id, t = [];
			P.value?.completed_chapters?.length && t.push(...P.value.completed_chapters);
			let n = B.value > 0 ? z.value / B.value * 100 : 0, r = {
				position_ms: Math.floor(z.value * 1e3),
				current_chapter_index: U.value,
				completed_chapters: t,
				percent_complete: Math.min(100, Math.max(0, n))
			};
			try {
				await K().post(`/api/v1/audiobooks/${e}/progress`, r);
			} catch {}
		}
		function Ke() {
			L.value && (R.value ? (L.value.pause(), R.value = !1) : L.value.play().then(() => {
				R.value = !0;
			}).catch(() => {
				R.value = !1;
			}));
		}
		function Z(e) {
			L.value && (L.value.currentTime = Math.max(0, Math.min(B.value, L.value.currentTime + e)));
		}
		function qe(e) {
			L.value && (L.value.currentTime = e, z.value = e);
		}
		function Je(e) {
			let t = Number(e.target.value) / 100;
			V.value = Math.max(0, Math.min(1, t)), L.value && (L.value.volume = V.value);
		}
		function Ye() {
			let e = (W.indexOf(H.value) + 1) % W.length;
			H.value = W[e], L.value && (L.value.playbackRate = H.value);
		}
		function Xe(e) {
			if (!N.value?.chapters?.[e]) return;
			let t = N.value.chapters[e];
			U.value = e, L.value && (L.value.currentTime = t.start_ms / 1e3);
		}
		function Ze() {
			N.value ? O.push({
				name: "audiobook-detail",
				params: { id: N.value.id }
			}) : O.push({ name: "audiobooks" });
		}
		function Q(e) {
			if (!isFinite(e) || e < 0) return "0:00";
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), r = Math.floor(e % 60);
			return t > 0 ? `${t}:${n.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}` : `${n}:${r.toString().padStart(2, "0")}`;
		}
		let $ = o(() => N.value?.chapters?.length ? N.value.chapters[U.value] ?? null : null), Qe = o(() => (N.value?.chapters ?? []).map((e) => ({
			start: e.start_ms / 1e3,
			end: e.end_ms / 1e3,
			title: e.title || void 0
		})));
		return (e, t) => (f(), c("div", he, [
			N.value?.stream_url ? (f(), c("audio", {
				key: 0,
				ref_key: "audioRef",
				ref: L,
				src: Be(),
				preload: "metadata",
				onLoadedmetadata: Ve,
				onTimeupdate: He,
				onEnded: Ue
			}, null, 40, ge)) : s("", !0),
			l("header", _e, [l("button", {
				type: "button",
				class: "player-header__back",
				onClick: Ze
			}, [u(i, { name: "arrow-left" }), l("span", null, m(h(j)("player.backToAudiobook")), 1)]), l("div", ve, m(N.value?.name ?? ""), 1)]),
			F.value ? (f(), c("div", ye, [u(a, { class: "player-loading__cover" }), l("div", be, [u(a, { class: "player-loading__title" }), u(a, { class: "player-loading__author" })])])) : I.value ? (f(), c("div", xe, [u(i, {
				name: "alert-circle",
				class: "player-error__icon"
			}), l("p", null, m(I.value), 1)])) : N.value ? (f(), c("div", Se, [l("div", Ce, [l("main", we, [
				l("div", Te, [N.value.cover_url ? (f(), c("img", {
					key: 0,
					src: h(Re)(N.value.cover_url),
					alt: N.value.name,
					class: "player-artwork__img"
				}, null, 8, Ee)) : (f(), c("div", De, [u(i, {
					name: "bookmark",
					class: "player-artwork__placeholder-icon"
				})]))]),
				l("div", _, [
					l("h1", v, m(N.value.name), 1),
					N.value.metadata?.author ? (f(), c("p", y, m(h(j)("player.byAuthor", { author: N.value.metadata.author })), 1)) : s("", !0),
					$.value ? (f(), c("p", b, m($.value.title || h(j)("player.chapterNumber", { number: U.value + 1 })), 1)) : s("", !0)
				]),
				l("div", x, [u(ae, {
					class: "player-progress__scrubber",
					position: z.value,
					duration: B.value,
					chapters: Qe.value,
					onSeek: qe
				}, null, 8, [
					"position",
					"duration",
					"chapters"
				]), l("div", S, [l("span", null, m(Q(z.value)), 1), l("span", null, m(Q(B.value)), 1)])]),
				l("div", C, [
					l("button", {
						type: "button",
						class: "control-btn",
						title: h(j)("player.skipBack30"),
						onClick: t[0] ||= (e) => Z(-30)
					}, [u(i, {
						name: "rewind",
						class: "control-btn__icon"
					}), t[2] ||= l("span", { class: "control-btn__label" }, "-30", -1)], 8, w),
					l("button", {
						type: "button",
						class: "control-btn control-btn--play",
						"aria-label": R.value ? h(j)("player.pause") : h(j)("player.play"),
						onClick: Ke
					}, [u(i, {
						name: R.value ? "pause" : "play",
						class: "control-btn__icon control-btn__icon--lg"
					}, null, 8, ["name"])], 8, T),
					l("button", {
						type: "button",
						class: "control-btn",
						title: h(j)("player.skipForward30"),
						onClick: t[1] ||= (e) => Z(30)
					}, [u(i, {
						name: "forward",
						class: "control-btn__icon"
					}), t[3] ||= l("span", { class: "control-btn__label" }, "+30", -1)], 8, E)
				]),
				l("div", Oe, [l("button", {
					type: "button",
					class: "extra-btn",
					"aria-label": h(j)("player.playbackSpeedValue", { speed: H.value }),
					onClick: Ye
				}, m(H.value) + "x ", 9, D), l("div", ke, [u(i, {
					name: "volume",
					class: "volume-icon"
				}), l("input", {
					type: "range",
					class: "volume-slider",
					min: "0",
					max: "100",
					value: V.value * 100,
					"aria-label": h(j)("player.volume"),
					onInput: Je
				}, null, 40, Ae)])])
			]), l("aside", je, [l("h3", Me, m(h(j)("player.chapters")), 1), l("div", Ne, [(f(!0), c(se, null, fe(N.value.chapters, (e, t) => (f(), c("button", {
				key: e.index,
				type: "button",
				class: le(["chapter-item", { "is-active": t === U.value }]),
				onClick: (e) => Xe(t)
			}, [
				l("span", Fe, m(t + 1), 1),
				l("span", Ie, m(e.title || h(j)("player.chapterNumber", { number: t + 1 })), 1),
				l("span", Le, m(Q((e.end_ms - e.start_ms) / 1e3)), 1)
			], 10, Pe))), 128))])])])])) : s("", !0)
		]));
	}
}), [["__scopeId", "data-v-2f9d08ed"]]);
export { O as default };

//# sourceMappingURL=AudiobookPlayerPage-ChiVlTrH.js.map