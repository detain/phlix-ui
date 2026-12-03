import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t, r as n } from "./useApiBase-DXTBY90j.js";
import { t as ee } from "./useMusicPlayer-DMJEdu-C.js";
import { t as te } from "./client-BWfrGOLT.js";
import { t as r } from "./Button-Cw7aBDq5.js";
import { d as i, f as ne } from "./messages-Ca6dwCDv.js";
import { t as re } from "./MusicPager-CBgjl4u8.js";
import { Fragment as a, computed as o, createBlock as ie, createCommentVNode as s, createElementBlock as c, createElementVNode as l, createStaticVNode as ae, createTextVNode as u, createVNode as d, defineComponent as f, normalizeClass as oe, onBeforeUnmount as se, onMounted as ce, onUnmounted as le, openBlock as p, ref as m, renderList as h, toDisplayString as g, unref as _, vModelText as ue, withCtx as de, withDirectives as fe } from "vue";
// src/pages/MusicTracksPage.vue?vue&type=script&setup=true&lang.ts
var pe = { class: "tracks-page" }, me = { class: "tracks-page__head" }, v = { class: "tracks-page__title" }, y = { class: "tracks-page__controls" }, b = { class: "search-box" }, x = ["placeholder", "aria-label"], S = ["disabled"], C = {
	class: "tracks-page__count",
	"data-count": "tracks",
	role: "status",
	"aria-live": "polite"
}, w = { key: 0 }, T = {
	key: 0,
	class: "tracks-page__error",
	role: "alert"
}, E = { class: "tracks-page__error-text" }, D = { id: "music-tracks-table" }, O = {
	key: 0,
	class: "tracks-page__loading",
	role: "status",
	"aria-busy": "true"
}, k = {
	key: 1,
	class: "tracks-page__empty",
	role: "status"
}, A = { class: "tracks-page__empty-text" }, j = ["aria-label"], M = {
	class: "track-table__header",
	role: "row"
}, N = {
	class: "col-title",
	role: "columnheader"
}, P = {
	class: "col-artist",
	role: "columnheader"
}, F = {
	class: "col-album",
	role: "columnheader"
}, I = {
	class: "col-duration",
	role: "columnheader"
}, L = { class: "col-num track-row__num" }, R = { class: "col-title track-row__title" }, z = { class: "col-duration track-row__duration" }, he = ["aria-label", "onClick"], ge = ["aria-label"], _e = { class: "music-bar__meta" }, ve = { class: "music-bar__title" }, ye = {
	key: 0,
	class: "music-bar__error",
	role: "alert"
}, be = {
	key: 1,
	class: "music-bar__status",
	role: "status",
	"aria-live": "polite"
}, xe = { class: "music-bar__controls" }, Se = ["disabled", "aria-label"], Ce = ["aria-label"], we = ["disabled", "aria-label"], Te = { class: "music-bar__progress" }, Ee = { class: "music-bar__time" }, De = [
	"max",
	"value",
	"aria-label"
], Oe = { class: "music-bar__time" }, B = /*#__PURE__*/ ne(/* @__PURE__ */ f({
	__name: "MusicTracksPage",
	setup(ne) {
		let f = m([]), B = m(!1), V = m(null), H = m(""), U = m(100), W = m(0), G = m(0), { t: K } = e(), q = t(), ke = n(), J = ee({
			apiBase: () => q.value,
			streamBase: () => ke.value || q.value
		});
		le(() => J.dispose());
		let Y = o(() => J.playing.value ? J.currentTrack.value?.id ?? null : null);
		function Ae() {
			return new te({ baseUrl: q.value });
		}
		ce(async () => {
			await Z(0);
		});
		let X = 0;
		async function Z(e) {
			let t = ++X;
			B.value = !0, V.value = null;
			try {
				let n = await Ae().listTracks({
					limit: 100,
					offset: e
				});
				if (t !== X) return;
				f.value = n.tracks, G.value = n.total, U.value = n.limit, W.value = n.offset;
			} catch {
				if (t !== X) return;
				V.value = K("music.pageLoadFailed");
			} finally {
				t === X && (B.value = !1);
			}
		}
		se(() => {
			X += 1;
		});
		let Q = o(() => {
			let e = H.value.trim().toLowerCase();
			return e ? f.value.filter((t) => t.title.toLowerCase().includes(e)) : f.value;
		}), je = o(() => H.value.trim() === "" ? K("music.tracksTotal", { count: G.value.toLocaleString() }) : K("music.tracksOnPage", { count: Q.value.length.toLocaleString() }));
		function Me(e) {
			J.currentTrack.value?.id === e.id && J.playing.value ? J.pause() : J.currentTrack.value?.id === e.id ? J.play() : (J.loadTracks(f.value), J.play(e));
		}
		function Ne() {
			f.value.length !== 0 && (J.loadTracks(f.value), J.play(f.value[0]));
		}
		async function Pe(e) {
			e !== W.value && await Z(e);
		}
		function Fe(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function $(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function Ie(e) {
			let t = Number(e.target.value);
			J.seek(t);
		}
		return (e, t) => (p(), c("div", pe, [
			l("header", me, [l("h1", v, g(_(K)("music.allTracks")), 1), l("div", y, [l("div", b, [d(i, {
				name: "search",
				class: "search-box__icon"
			}), fe(l("input", {
				"onUpdate:modelValue": t[0] ||= (e) => H.value = e,
				type: "text",
				class: "search-box__input",
				placeholder: _(K)("music.searchTracks"),
				"aria-label": _(K)("music.searchTracksAria")
			}, null, 8, x), [[ue, H.value]])]), l("button", {
				type: "button",
				class: "btn btn--primary",
				disabled: Q.value.length === 0,
				onClick: Ne
			}, [d(i, {
				name: "play",
				class: "btn__icon"
			}), u(" " + g(_(K)("music.playAll")), 1)], 8, S)])]),
			l("p", C, [u(g(je.value) + " ", 1), H.value ? (p(), c("span", w, " (" + g(_(K)("music.matching", { query: H.value })) + ")", 1)) : s("", !0)]),
			V.value ? (p(), c("div", T, [
				d(i, {
					name: "alert-circle",
					class: "tracks-page__error-icon"
				}),
				l("p", E, g(V.value), 1),
				d(r, {
					variant: "outline",
					size: "sm",
					"data-testid": "tracks-retry",
					onClick: t[1] ||= (e) => Z(W.value)
				}, {
					default: de(() => [u(g(_(K)("common.retry")), 1)]),
					_: 1
				})
			])) : s("", !0),
			l("div", D, [B.value && f.value.length === 0 ? (p(), c("div", O, [(p(), c(a, null, h(8, (e) => l("div", {
				key: e,
				class: "track-skel"
			}, [...t[5] ||= [ae("<div class=\"track-skel__num\" data-v-7c0ff7be></div><div class=\"track-skel__title\" data-v-7c0ff7be></div><div class=\"track-skel__artist\" data-v-7c0ff7be></div><div class=\"track-skel__album\" data-v-7c0ff7be></div><div class=\"track-skel__duration\" data-v-7c0ff7be></div>", 5)]])), 64))])) : Q.value.length === 0 && !V.value ? (p(), c("div", k, [d(i, {
				name: "music",
				class: "tracks-page__empty-icon"
			}), l("p", A, g(H.value ? _(K)("music.noTracksMatch") : _(K)("music.noTracks")), 1)])) : (p(), c("div", {
				key: 2,
				class: "track-table",
				role: "table",
				"aria-label": _(K)("music.musicTracksAria")
			}, [l("div", M, [
				t[6] ||= l("span", {
					class: "col-num",
					role: "columnheader"
				}, "#", -1),
				l("span", N, g(_(K)("music.titleColumn")), 1),
				l("span", P, g(_(K)("music.artist")), 1),
				l("span", F, g(_(K)("music.album")), 1),
				l("span", I, g(_(K)("music.duration")), 1),
				t[7] ||= l("span", {
					class: "col-play",
					role: "columnheader"
				}, [l("span", { class: "sr-only" }, "Play")], -1)
			]), (p(!0), c(a, null, h(Q.value, (e) => (p(), c("div", {
				key: e.id,
				class: oe(["track-row", { "is-playing": Y.value === e.id }]),
				role: "row"
			}, [
				l("span", L, [Y.value !== e.id && e.trackNumber !== null ? (p(), c(a, { key: 0 }, [u(g(e.trackNumber), 1)], 64)) : Y.value === e.id ? (p(), ie(i, {
					key: 1,
					name: "pause",
					class: "track-row__playing-icon"
				})) : s("", !0)]),
				l("span", R, g(e.title), 1),
				t[8] ||= l("span", { class: "col-artist track-row__artist" }, "—", -1),
				t[9] ||= l("span", { class: "col-album track-row__album" }, "—", -1),
				l("span", z, g(Fe(e.durationSecs)), 1),
				l("button", {
					type: "button",
					class: "col-play track-row__play",
					"aria-label": Y.value === e.id ? _(K)("music.pause") : _(K)("music.play"),
					onClick: (t) => Me(e)
				}, [d(i, {
					name: Y.value === e.id ? "pause" : "play",
					class: "track-row__play-icon"
				}, null, 8, ["name"])], 8, he)
			], 2))), 128))], 8, j))]),
			d(re, {
				offset: W.value,
				limit: U.value,
				total: G.value,
				disabled: B.value,
				label: _(K)("music.tracks"),
				controls: "music-tracks-table",
				onGo: Pe
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			]),
			_(J).currentTrack.value ? (p(), c("footer", {
				key: 1,
				class: "music-bar",
				role: "region",
				"aria-label": _(K)("music.nowPlaying")
			}, [
				l("div", _e, [l("span", ve, g(_(J).currentTrack.value.title), 1), _(J).error.value ? (p(), c("span", ye, g(_(K)("music.streamError")), 1)) : _(J).loading.value ? (p(), c("span", be, g(_(K)("music.loading")), 1)) : s("", !0)]),
				l("div", xe, [
					l("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !_(J).hasPrev.value,
						"aria-label": _(K)("music.previous"),
						onClick: t[2] ||= (e) => _(J).previous()
					}, [d(i, {
						name: "skip-back",
						class: "music-bar__icon"
					})], 8, Se),
					l("button", {
						type: "button",
						class: "music-bar__btn music-bar__btn--primary",
						"aria-label": _(J).playing.value ? _(K)("music.pause") : _(K)("music.play"),
						onClick: t[3] ||= (e) => _(J).toggle()
					}, [d(i, {
						name: _(J).playing.value ? "pause" : "play",
						class: "music-bar__icon"
					}, null, 8, ["name"])], 8, Ce),
					l("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !_(J).hasNext.value,
						"aria-label": _(K)("music.next"),
						onClick: t[4] ||= (e) => _(J).next()
					}, [d(i, {
						name: "skip-forward",
						class: "music-bar__icon"
					})], 8, we)
				]),
				l("div", Te, [
					l("span", Ee, g($(_(J).position.value)), 1),
					l("input", {
						type: "range",
						class: "music-bar__seek",
						min: "0",
						max: _(J).duration.value || 0,
						value: _(J).position.value,
						"aria-label": _(K)("music.seek"),
						onInput: Ie
					}, null, 40, De),
					l("span", Oe, g($(_(J).duration.value)), 1)
				])
			], 8, ge)) : s("", !0)
		]));
	}
}), [["__scopeId", "data-v-7c0ff7be"]]);
export { B as default };

//# sourceMappingURL=MusicTracksPage-wnzbPhva.js.map