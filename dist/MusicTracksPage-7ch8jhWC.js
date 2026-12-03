import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t, r as ee } from "./useApiBase-DXTBY90j.js";
import { t as te } from "./useMusicPlayer-DLw6AelB.js";
import { t as ne } from "./client-BnjOmKxh.js";
import { t as re } from "./Button-Cw7aBDq5.js";
import { d as n, f as ie } from "./messages-Ca6dwCDv.js";
import { t as r } from "./MusicPager-CBgjl4u8.js";
import { Fragment as i, computed as a, createBlock as ae, createCommentVNode as o, createElementBlock as s, createElementVNode as c, createStaticVNode as oe, createTextVNode as l, createVNode as u, defineComponent as d, normalizeClass as se, onMounted as ce, onUnmounted as le, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, vModelText as ue, withCtx as de, withDirectives as fe } from "vue";
// src/pages/MusicTracksPage.vue?vue&type=script&setup=true&lang.ts
var pe = { class: "tracks-page" }, _ = { class: "tracks-page__head" }, v = { class: "tracks-page__title" }, y = { class: "tracks-page__controls" }, b = { class: "search-box" }, x = ["placeholder", "aria-label"], S = ["disabled"], C = {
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
}, L = { class: "col-num track-row__num" }, R = { class: "col-title track-row__title" }, z = { class: "col-duration track-row__duration" }, B = ["aria-label", "onClick"], me = ["aria-label"], he = { class: "music-bar__meta" }, ge = { class: "music-bar__title" }, _e = {
	key: 0,
	class: "music-bar__error",
	role: "alert"
}, ve = {
	key: 1,
	class: "music-bar__status",
	role: "status",
	"aria-live": "polite"
}, ye = { class: "music-bar__controls" }, be = ["disabled", "aria-label"], xe = ["aria-label"], Se = ["disabled", "aria-label"], Ce = { class: "music-bar__progress" }, we = { class: "music-bar__time" }, Te = [
	"max",
	"value",
	"aria-label"
], Ee = { class: "music-bar__time" }, V = /*#__PURE__*/ ie(/* @__PURE__ */ d({
	__name: "MusicTracksPage",
	setup(ie) {
		let d = p([]), V = p(!1), H = p(null), U = p(""), W = p(100), G = p(0), K = p(0), { t: q } = e(), J = t(), De = ee(), Y = te({
			apiBase: () => J.value,
			streamBase: () => De.value || J.value
		});
		le(() => Y.dispose());
		let X = a(() => Y.playing.value ? Y.currentTrack.value?.id ?? null : null);
		function Oe() {
			return new ne({ baseUrl: J.value });
		}
		ce(async () => {
			await Z(0);
		});
		async function Z(e) {
			V.value = !0, H.value = null;
			try {
				let t = await Oe().listTracks({
					limit: 100,
					offset: e
				});
				d.value = t.tracks, K.value = t.total, W.value = t.limit, G.value = t.offset;
			} catch {
				H.value = q("music.pageLoadFailed");
			} finally {
				V.value = !1;
			}
		}
		let Q = a(() => {
			let e = U.value.trim().toLowerCase();
			return e ? d.value.filter((t) => t.title.toLowerCase().includes(e)) : d.value;
		}), ke = a(() => U.value.trim() === "" ? q("music.tracksTotal", { count: K.value.toLocaleString() }) : q("music.tracksOnPage", { count: Q.value.length.toLocaleString() }));
		function Ae(e) {
			Y.currentTrack.value?.id === e.id && Y.playing.value ? Y.pause() : Y.currentTrack.value?.id === e.id ? Y.play() : (Y.loadTracks(d.value), Y.play(e));
		}
		function je() {
			d.value.length !== 0 && (Y.loadTracks(d.value), Y.play(d.value[0]));
		}
		async function Me(e) {
			e !== G.value && await Z(e);
		}
		function Ne(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function $(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function Pe(e) {
			let t = Number(e.target.value);
			Y.seek(t);
		}
		return (e, t) => (f(), s("div", pe, [
			c("header", _, [c("h1", v, h(g(q)("music.allTracks")), 1), c("div", y, [c("div", b, [u(n, {
				name: "search",
				class: "search-box__icon"
			}), fe(c("input", {
				"onUpdate:modelValue": t[0] ||= (e) => U.value = e,
				type: "text",
				class: "search-box__input",
				placeholder: g(q)("music.searchTracks"),
				"aria-label": g(q)("music.searchTracksAria")
			}, null, 8, x), [[ue, U.value]])]), c("button", {
				type: "button",
				class: "btn btn--primary",
				disabled: Q.value.length === 0,
				onClick: je
			}, [u(n, {
				name: "play",
				class: "btn__icon"
			}), l(" " + h(g(q)("music.playAll")), 1)], 8, S)])]),
			c("p", C, [l(h(ke.value) + " ", 1), U.value ? (f(), s("span", w, " (" + h(g(q)("music.matching", { query: U.value })) + ")", 1)) : o("", !0)]),
			H.value ? (f(), s("div", T, [
				u(n, {
					name: "alert-circle",
					class: "tracks-page__error-icon"
				}),
				c("p", E, h(H.value), 1),
				u(re, {
					variant: "outline",
					size: "sm",
					"data-testid": "tracks-retry",
					onClick: t[1] ||= (e) => Z(G.value)
				}, {
					default: de(() => [l(h(g(q)("common.retry")), 1)]),
					_: 1
				})
			])) : o("", !0),
			c("div", D, [V.value && d.value.length === 0 ? (f(), s("div", O, [(f(), s(i, null, m(8, (e) => c("div", {
				key: e,
				class: "track-skel"
			}, [...t[5] ||= [oe("<div class=\"track-skel__num\" data-v-350442b1></div><div class=\"track-skel__title\" data-v-350442b1></div><div class=\"track-skel__artist\" data-v-350442b1></div><div class=\"track-skel__album\" data-v-350442b1></div><div class=\"track-skel__duration\" data-v-350442b1></div>", 5)]])), 64))])) : Q.value.length === 0 && !H.value ? (f(), s("div", k, [u(n, {
				name: "music",
				class: "tracks-page__empty-icon"
			}), c("p", A, h(U.value ? g(q)("music.noTracksMatch") : g(q)("music.noTracks")), 1)])) : (f(), s("div", {
				key: 2,
				class: "track-table",
				role: "table",
				"aria-label": g(q)("music.musicTracksAria")
			}, [c("div", M, [
				t[6] ||= c("span", {
					class: "col-num",
					role: "columnheader"
				}, "#", -1),
				c("span", N, h(g(q)("music.titleColumn")), 1),
				c("span", P, h(g(q)("music.artist")), 1),
				c("span", F, h(g(q)("music.album")), 1),
				c("span", I, h(g(q)("music.duration")), 1),
				t[7] ||= c("span", {
					class: "col-play",
					role: "columnheader"
				}, [c("span", { class: "sr-only" }, "Play")], -1)
			]), (f(!0), s(i, null, m(Q.value, (e) => (f(), s("div", {
				key: e.id,
				class: se(["track-row", { "is-playing": X.value === e.id }]),
				role: "row"
			}, [
				c("span", L, [X.value !== e.id && e.trackNumber !== null ? (f(), s(i, { key: 0 }, [l(h(e.trackNumber), 1)], 64)) : X.value === e.id ? (f(), ae(n, {
					key: 1,
					name: "pause",
					class: "track-row__playing-icon"
				})) : o("", !0)]),
				c("span", R, h(e.title), 1),
				t[8] ||= c("span", { class: "col-artist track-row__artist" }, "—", -1),
				t[9] ||= c("span", { class: "col-album track-row__album" }, "—", -1),
				c("span", z, h(Ne(e.durationSecs)), 1),
				c("button", {
					type: "button",
					class: "col-play track-row__play",
					"aria-label": X.value === e.id ? g(q)("music.pause") : g(q)("music.play"),
					onClick: (t) => Ae(e)
				}, [u(n, {
					name: X.value === e.id ? "pause" : "play",
					class: "track-row__play-icon"
				}, null, 8, ["name"])], 8, B)
			], 2))), 128))], 8, j))]),
			u(r, {
				offset: G.value,
				limit: W.value,
				total: K.value,
				disabled: V.value,
				label: g(q)("music.tracks"),
				controls: "music-tracks-table",
				onGo: Me
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			]),
			g(Y).currentTrack.value ? (f(), s("footer", {
				key: 1,
				class: "music-bar",
				role: "region",
				"aria-label": g(q)("music.nowPlaying")
			}, [
				c("div", he, [c("span", ge, h(g(Y).currentTrack.value.title), 1), g(Y).error.value ? (f(), s("span", _e, h(g(q)("music.streamError")), 1)) : g(Y).loading.value ? (f(), s("span", ve, h(g(q)("music.loading")), 1)) : o("", !0)]),
				c("div", ye, [
					c("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !g(Y).hasPrev.value,
						"aria-label": g(q)("music.previous"),
						onClick: t[2] ||= (e) => g(Y).previous()
					}, [u(n, {
						name: "skip-back",
						class: "music-bar__icon"
					})], 8, be),
					c("button", {
						type: "button",
						class: "music-bar__btn music-bar__btn--primary",
						"aria-label": g(Y).playing.value ? g(q)("music.pause") : g(q)("music.play"),
						onClick: t[3] ||= (e) => g(Y).toggle()
					}, [u(n, {
						name: g(Y).playing.value ? "pause" : "play",
						class: "music-bar__icon"
					}, null, 8, ["name"])], 8, xe),
					c("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !g(Y).hasNext.value,
						"aria-label": g(q)("music.next"),
						onClick: t[4] ||= (e) => g(Y).next()
					}, [u(n, {
						name: "skip-forward",
						class: "music-bar__icon"
					})], 8, Se)
				]),
				c("div", Ce, [
					c("span", we, h($(g(Y).position.value)), 1),
					c("input", {
						type: "range",
						class: "music-bar__seek",
						min: "0",
						max: g(Y).duration.value || 0,
						value: g(Y).position.value,
						"aria-label": g(q)("music.seek"),
						onInput: Pe
					}, null, 40, Te),
					c("span", Ee, h($(g(Y).duration.value)), 1)
				])
			], 8, me)) : o("", !0)
		]));
	}
}), [["__scopeId", "data-v-350442b1"]]);
export { V as default };

//# sourceMappingURL=MusicTracksPage-7ch8jhWC.js.map