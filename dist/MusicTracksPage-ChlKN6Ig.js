import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as ee, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, onUnmounted as ie, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelText as ae, withCtx as oe, withDirectives as se } from "vue";
import { n as ce } from "./useMessages-du0UkR0w.js";
import { n as le, r as ue } from "./useApiBase-BXD5Hbq6.js";
import { t as de } from "./useMusicPlayer-DoJsEYY3.js";
import { t as et } from "./client-xVUBlPak.js";
import { r as tt } from "./wireErrors-DSe3aD-u.js";
import { t as nt } from "./Button-CvISsL1K.js";
import { t as h } from "./Icon-CW9FfPUX.js";
import { t as rt } from "./MusicPager-Lwc6ozwy.js";
import { t as g } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/MusicTracksPage.vue?vue&type=script&setup=true&lang.ts
var _ = { class: "tracks-page" }, v = { class: "tracks-page__head" }, y = { class: "tracks-page__title" }, b = { class: "tracks-page__controls" }, x = { class: "search-box" }, S = ["placeholder", "aria-label"], C = ["disabled"], w = {
	class: "tracks-page__count",
	"data-count": "tracks",
	role: "status",
	"aria-live": "polite"
}, T = { key: 0 }, E = {
	key: 0,
	class: "tracks-page__error",
	role: "alert"
}, D = { class: "tracks-page__error-text" }, O = { id: "music-tracks-table" }, k = {
	key: 0,
	class: "tracks-page__loading",
	role: "status",
	"aria-busy": "true"
}, A = {
	key: 1,
	class: "tracks-page__empty",
	role: "status"
}, j = { class: "tracks-page__empty-text" }, M = ["aria-label"], N = {
	class: "track-table__header",
	role: "row"
}, P = {
	class: "col-title",
	role: "columnheader"
}, F = {
	class: "col-artist",
	role: "columnheader"
}, I = {
	class: "col-album",
	role: "columnheader"
}, L = {
	class: "col-duration",
	role: "columnheader"
}, R = { class: "col-num track-row__num" }, it = { class: "col-title track-row__title" }, at = { class: "col-duration track-row__duration" }, ot = ["aria-label", "onClick"], st = ["aria-label"], ct = { class: "music-bar__meta" }, lt = { class: "music-bar__title" }, ut = {
	key: 0,
	class: "music-bar__error",
	role: "alert"
}, dt = {
	key: 1,
	class: "music-bar__status",
	role: "status",
	"aria-live": "polite"
}, z = { class: "music-bar__controls" }, en = ["disabled", "aria-label"], tn = ["aria-label"], nn = ["disabled", "aria-label"], rn = { class: "music-bar__progress" }, an = { class: "music-bar__time" }, on = [
	"max",
	"value",
	"aria-label"
], sn = { class: "music-bar__time" }, B = /*#__PURE__*/ g(/* @__PURE__ */ l({
	__name: "MusicTracksPage",
	setup(l) {
		let g = d([]), B = d(!1), V = d(null), H = d(""), U = d(100), W = d(0), G = d(0), { t: K } = ce(), cn = ee("phlixConfig", null), q = le(), ln = ue(), J = de({
			apiBase: () => q.value,
			streamBase: () => ln.value || q.value
		});
		ie(() => J.dispose());
		let Y = t(() => J.playing.value ? J.currentTrack.value?.id ?? null : null);
		function un() {
			return new et({ baseUrl: q.value });
		}
		re(async () => {
			await Z(0);
		});
		let X = 0;
		async function Z(e) {
			let t = ++X;
			B.value = !0, V.value = null;
			try {
				let n = await un().listTracks({
					limit: 100,
					offset: e
				});
				if (t !== X) return;
				g.value = n.tracks, G.value = n.total, U.value = n.limit, W.value = n.offset;
			} catch (e) {
				if (t !== X) return;
				V.value = tt(e, K("music.pageLoadFailed"), cn?.locale);
			} finally {
				t === X && (B.value = !1);
			}
		}
		ne(() => {
			X += 1;
		});
		let Q = t(() => {
			let e = H.value.trim().toLowerCase();
			return e ? g.value.filter((t) => t.title.toLowerCase().includes(e)) : g.value;
		}), dn = t(() => H.value.trim() === "" ? K("music.tracksTotal", {
			count: G.value,
			total: G.value.toLocaleString()
		}) : K("music.tracksOnPage", {
			count: Q.value.length,
			total: Q.value.length.toLocaleString()
		}));
		function er(e) {
			J.currentTrack.value?.id === e.id && J.playing.value ? J.pause() : J.currentTrack.value?.id === e.id ? J.play() : (J.loadTracks(g.value), J.play(e));
		}
		function tr() {
			g.value.length !== 0 && (J.loadTracks(g.value), J.play(g.value[0]));
		}
		async function nr(e) {
			e !== W.value && await Z(e);
		}
		function $(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function rr(e) {
			let t = Number(e.target.value);
			J.seek(t);
		}
		return (t, l) => (u(), i("div", _, [
			a("header", v, [a("h1", y, p(m(K)("music.allTracks")), 1), a("div", b, [a("div", x, [c(h, {
				name: "search",
				class: "search-box__icon"
			}), se(a("input", {
				"onUpdate:modelValue": l[0] ||= (e) => H.value = e,
				type: "text",
				class: "search-box__input",
				placeholder: m(K)("music.searchTracks"),
				"aria-label": m(K)("music.searchTracksAria")
			}, null, 8, S), [[ae, H.value]])]), a("button", {
				type: "button",
				class: "btn btn--primary",
				disabled: Q.value.length === 0,
				onClick: tr
			}, [c(h, {
				name: "play",
				class: "btn__icon"
			}), s(" " + p(m(K)("music.playAll")), 1)], 8, C)])]),
			a("p", w, [s(p(dn.value) + " ", 1), H.value ? (u(), i("span", T, " (" + p(m(K)("music.matching", { query: H.value })) + ")", 1)) : r("", !0)]),
			V.value ? (u(), i("div", E, [
				c(h, {
					name: "alert-circle",
					class: "tracks-page__error-icon"
				}),
				a("p", D, p(V.value), 1),
				c(nt, {
					variant: "outline",
					size: "sm",
					"data-testid": "tracks-retry",
					onClick: l[1] ||= (e) => Z(W.value)
				}, {
					default: oe(() => [s(p(m(K)("common.retry")), 1)]),
					_: 1
				})
			])) : r("", !0),
			a("div", O, [B.value && g.value.length === 0 ? (u(), i("div", k, [(u(), i(e, null, f(8, (e) => a("div", {
				key: e,
				class: "track-skel"
			}, [...l[5] ||= [o("<div class=\"track-skel__num\" data-v-c3e9c491></div><div class=\"track-skel__title\" data-v-c3e9c491></div><div class=\"track-skel__artist\" data-v-c3e9c491></div><div class=\"track-skel__album\" data-v-c3e9c491></div><div class=\"track-skel__duration\" data-v-c3e9c491></div>", 5)]])), 64))])) : Q.value.length === 0 && !V.value ? (u(), i("div", A, [c(h, {
				name: "music",
				class: "tracks-page__empty-icon"
			}), a("p", j, p(H.value ? m(K)("music.noTracksMatch") : m(K)("music.noTracks")), 1)])) : (u(), i("div", {
				key: 2,
				class: "track-table",
				role: "table",
				"aria-label": m(K)("music.musicTracksAria")
			}, [a("div", N, [
				l[6] ||= a("span", {
					class: "col-num",
					role: "columnheader"
				}, "#", -1),
				a("span", P, p(m(K)("music.titleColumn")), 1),
				a("span", F, p(m(K)("music.artist")), 1),
				a("span", I, p(m(K)("music.album")), 1),
				a("span", L, p(m(K)("music.duration")), 1),
				l[7] ||= a("span", {
					class: "col-play",
					role: "columnheader"
				}, [a("span", { class: "sr-only" }, "Play")], -1)
			]), (u(!0), i(e, null, f(Q.value, (t) => {
				var o;
				return u(), i("div", {
					key: t.id,
					class: te(["track-row", { "is-playing": Y.value === t.id }]),
					role: "row"
				}, [
					a("span", R, [Y.value !== t.id && t.trackNumber !== null ? (u(), i(e, { key: 0 }, [s(p(t.trackNumber), 1)], 64)) : Y.value === t.id ? (u(), n(h, {
						key: 1,
						name: "pause",
						class: "track-row__playing-icon"
					})) : r("", !0)]),
					a("span", it, p(t.title), 1),
					l[8] ||= a("span", { class: "col-artist track-row__artist" }, "—", -1),
					l[9] ||= a("span", { class: "col-album track-row__album" }, "—", -1),
					a("span", at, p((o = t.durationSecs, !isFinite(o) || o < 0 ? "0:00" : `${Math.floor(o / 60)}:${Math.floor(o % 60).toString().padStart(2, "0")}`)), 1),
					a("button", {
						type: "button",
						class: "col-play track-row__play",
						"aria-label": Y.value === t.id ? m(K)("music.pause") : m(K)("music.play"),
						onClick: (e) => er(t)
					}, [c(h, {
						name: Y.value === t.id ? "pause" : "play",
						class: "track-row__play-icon"
					}, null, 8, ["name"])], 8, ot)
				], 2);
			}), 128))], 8, M))]),
			c(rt, {
				offset: W.value,
				limit: U.value,
				total: G.value,
				disabled: B.value,
				label: m(K)("music.tracks"),
				controls: "music-tracks-table",
				onGo: nr
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			]),
			m(J).currentTrack.value ? (u(), i("footer", {
				key: 1,
				class: "music-bar",
				role: "region",
				"aria-label": m(K)("music.nowPlaying")
			}, [
				a("div", ct, [a("span", lt, p(m(J).currentTrack.value.title), 1), m(J).error.value ? (u(), i("span", ut, p(m(K)("music.streamError")), 1)) : m(J).loading.value ? (u(), i("span", dt, p(m(K)("music.loading")), 1)) : r("", !0)]),
				a("div", z, [
					a("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !m(J).hasPrev.value,
						"aria-label": m(K)("music.previous"),
						onClick: l[2] ||= (e) => m(J).previous()
					}, [c(h, {
						name: "skip-back",
						class: "music-bar__icon"
					})], 8, en),
					a("button", {
						type: "button",
						class: "music-bar__btn music-bar__btn--primary",
						"aria-label": m(J).playing.value ? m(K)("music.pause") : m(K)("music.play"),
						onClick: l[3] ||= (e) => m(J).toggle()
					}, [c(h, {
						name: m(J).playing.value ? "pause" : "play",
						class: "music-bar__icon"
					}, null, 8, ["name"])], 8, tn),
					a("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !m(J).hasNext.value,
						"aria-label": m(K)("music.next"),
						onClick: l[4] ||= (e) => m(J).next()
					}, [c(h, {
						name: "skip-forward",
						class: "music-bar__icon"
					})], 8, nn)
				]),
				a("div", rn, [
					a("span", an, p($(m(J).position.value)), 1),
					a("input", {
						type: "range",
						class: "music-bar__seek",
						min: "0",
						max: m(J).duration.value || 0,
						value: m(J).position.value,
						"aria-label": m(K)("music.seek"),
						onInput: rr
					}, null, 40, on),
					a("span", sn, p($(m(J).duration.value)), 1)
				])
			], 8, st)) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-c3e9c491"]]);
export { B as default };

//# sourceMappingURL=MusicTracksPage-ChlKN6Ig.js.map