import { n as e } from "./useMessages-Cv_c630o.js";
import { n as t, r as n } from "./useApiBase-DXTBY90j.js";
import { t as ee } from "./useMusicPlayer-CekOO2ft.js";
import { t as te } from "./client-Bt3HbM1L.js";
import { r as ne } from "./wireErrors-Bk26I41o.js";
import { t as re } from "./Button-CwZhd4pO.js";
import { d as r, f as ie } from "./messages-otwvvF1J.js";
import { t as ae } from "./MusicPager-DPxV-Dwk.js";
import { Fragment as i, computed as a, createBlock as oe, createCommentVNode as o, createElementBlock as s, createElementVNode as c, createStaticVNode as se, createTextVNode as l, createVNode as u, defineComponent as d, inject as ce, normalizeClass as le, onBeforeUnmount as ue, onMounted as de, onUnmounted as fe, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, vModelText as pe, withCtx as me, withDirectives as he } from "vue";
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
}, R = { class: "col-num track-row__num" }, z = { class: "col-title track-row__title" }, ge = { class: "col-duration track-row__duration" }, _e = ["aria-label", "onClick"], ve = ["aria-label"], ye = { class: "music-bar__meta" }, be = { class: "music-bar__title" }, xe = {
	key: 0,
	class: "music-bar__error",
	role: "alert"
}, Se = {
	key: 1,
	class: "music-bar__status",
	role: "status",
	"aria-live": "polite"
}, Ce = { class: "music-bar__controls" }, we = ["disabled", "aria-label"], Te = ["aria-label"], Ee = ["disabled", "aria-label"], De = { class: "music-bar__progress" }, Oe = { class: "music-bar__time" }, ke = [
	"max",
	"value",
	"aria-label"
], Ae = { class: "music-bar__time" }, B = /*#__PURE__*/ ie(/* @__PURE__ */ d({
	__name: "MusicTracksPage",
	setup(ie) {
		let d = p([]), B = p(!1), V = p(null), H = p(""), U = p(100), W = p(0), G = p(0), { t: K } = e(), je = ce("phlixConfig", null), q = t(), Me = n(), J = ee({
			apiBase: () => q.value,
			streamBase: () => Me.value || q.value
		});
		fe(() => J.dispose());
		let Y = a(() => J.playing.value ? J.currentTrack.value?.id ?? null : null);
		function Ne() {
			return new te({ baseUrl: q.value });
		}
		de(async () => {
			await Z(0);
		});
		let X = 0;
		async function Z(e) {
			let t = ++X;
			B.value = !0, V.value = null;
			try {
				let n = await Ne().listTracks({
					limit: 100,
					offset: e
				});
				if (t !== X) return;
				d.value = n.tracks, G.value = n.total, U.value = n.limit, W.value = n.offset;
			} catch (e) {
				if (t !== X) return;
				V.value = ne(e, K("music.pageLoadFailed"), je?.locale);
			} finally {
				t === X && (B.value = !1);
			}
		}
		ue(() => {
			X += 1;
		});
		let Q = a(() => {
			let e = H.value.trim().toLowerCase();
			return e ? d.value.filter((t) => t.title.toLowerCase().includes(e)) : d.value;
		}), Pe = a(() => H.value.trim() === "" ? K("music.tracksTotal", {
			count: G.value,
			total: G.value.toLocaleString()
		}) : K("music.tracksOnPage", {
			count: Q.value.length,
			total: Q.value.length.toLocaleString()
		}));
		function Fe(e) {
			J.currentTrack.value?.id === e.id && J.playing.value ? J.pause() : J.currentTrack.value?.id === e.id ? J.play() : (J.loadTracks(d.value), J.play(e));
		}
		function Ie() {
			d.value.length !== 0 && (J.loadTracks(d.value), J.play(d.value[0]));
		}
		async function Le(e) {
			e !== W.value && await Z(e);
		}
		function Re(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function $(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function ze(e) {
			let t = Number(e.target.value);
			J.seek(t);
		}
		return (e, t) => (f(), s("div", _, [
			c("header", v, [c("h1", y, h(g(K)("music.allTracks")), 1), c("div", b, [c("div", x, [u(r, {
				name: "search",
				class: "search-box__icon"
			}), he(c("input", {
				"onUpdate:modelValue": t[0] ||= (e) => H.value = e,
				type: "text",
				class: "search-box__input",
				placeholder: g(K)("music.searchTracks"),
				"aria-label": g(K)("music.searchTracksAria")
			}, null, 8, S), [[pe, H.value]])]), c("button", {
				type: "button",
				class: "btn btn--primary",
				disabled: Q.value.length === 0,
				onClick: Ie
			}, [u(r, {
				name: "play",
				class: "btn__icon"
			}), l(" " + h(g(K)("music.playAll")), 1)], 8, C)])]),
			c("p", w, [l(h(Pe.value) + " ", 1), H.value ? (f(), s("span", T, " (" + h(g(K)("music.matching", { query: H.value })) + ")", 1)) : o("", !0)]),
			V.value ? (f(), s("div", E, [
				u(r, {
					name: "alert-circle",
					class: "tracks-page__error-icon"
				}),
				c("p", D, h(V.value), 1),
				u(re, {
					variant: "outline",
					size: "sm",
					"data-testid": "tracks-retry",
					onClick: t[1] ||= (e) => Z(W.value)
				}, {
					default: me(() => [l(h(g(K)("common.retry")), 1)]),
					_: 1
				})
			])) : o("", !0),
			c("div", O, [B.value && d.value.length === 0 ? (f(), s("div", k, [(f(), s(i, null, m(8, (e) => c("div", {
				key: e,
				class: "track-skel"
			}, [...t[5] ||= [se("<div class=\"track-skel__num\" data-v-ac010a73></div><div class=\"track-skel__title\" data-v-ac010a73></div><div class=\"track-skel__artist\" data-v-ac010a73></div><div class=\"track-skel__album\" data-v-ac010a73></div><div class=\"track-skel__duration\" data-v-ac010a73></div>", 5)]])), 64))])) : Q.value.length === 0 && !V.value ? (f(), s("div", A, [u(r, {
				name: "music",
				class: "tracks-page__empty-icon"
			}), c("p", j, h(H.value ? g(K)("music.noTracksMatch") : g(K)("music.noTracks")), 1)])) : (f(), s("div", {
				key: 2,
				class: "track-table",
				role: "table",
				"aria-label": g(K)("music.musicTracksAria")
			}, [c("div", N, [
				t[6] ||= c("span", {
					class: "col-num",
					role: "columnheader"
				}, "#", -1),
				c("span", P, h(g(K)("music.titleColumn")), 1),
				c("span", F, h(g(K)("music.artist")), 1),
				c("span", I, h(g(K)("music.album")), 1),
				c("span", L, h(g(K)("music.duration")), 1),
				t[7] ||= c("span", {
					class: "col-play",
					role: "columnheader"
				}, [c("span", { class: "sr-only" }, "Play")], -1)
			]), (f(!0), s(i, null, m(Q.value, (e) => (f(), s("div", {
				key: e.id,
				class: le(["track-row", { "is-playing": Y.value === e.id }]),
				role: "row"
			}, [
				c("span", R, [Y.value !== e.id && e.trackNumber !== null ? (f(), s(i, { key: 0 }, [l(h(e.trackNumber), 1)], 64)) : Y.value === e.id ? (f(), oe(r, {
					key: 1,
					name: "pause",
					class: "track-row__playing-icon"
				})) : o("", !0)]),
				c("span", z, h(e.title), 1),
				t[8] ||= c("span", { class: "col-artist track-row__artist" }, "—", -1),
				t[9] ||= c("span", { class: "col-album track-row__album" }, "—", -1),
				c("span", ge, h(Re(e.durationSecs)), 1),
				c("button", {
					type: "button",
					class: "col-play track-row__play",
					"aria-label": Y.value === e.id ? g(K)("music.pause") : g(K)("music.play"),
					onClick: (t) => Fe(e)
				}, [u(r, {
					name: Y.value === e.id ? "pause" : "play",
					class: "track-row__play-icon"
				}, null, 8, ["name"])], 8, _e)
			], 2))), 128))], 8, M))]),
			u(ae, {
				offset: W.value,
				limit: U.value,
				total: G.value,
				disabled: B.value,
				label: g(K)("music.tracks"),
				controls: "music-tracks-table",
				onGo: Le
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			]),
			g(J).currentTrack.value ? (f(), s("footer", {
				key: 1,
				class: "music-bar",
				role: "region",
				"aria-label": g(K)("music.nowPlaying")
			}, [
				c("div", ye, [c("span", be, h(g(J).currentTrack.value.title), 1), g(J).error.value ? (f(), s("span", xe, h(g(K)("music.streamError")), 1)) : g(J).loading.value ? (f(), s("span", Se, h(g(K)("music.loading")), 1)) : o("", !0)]),
				c("div", Ce, [
					c("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !g(J).hasPrev.value,
						"aria-label": g(K)("music.previous"),
						onClick: t[2] ||= (e) => g(J).previous()
					}, [u(r, {
						name: "skip-back",
						class: "music-bar__icon"
					})], 8, we),
					c("button", {
						type: "button",
						class: "music-bar__btn music-bar__btn--primary",
						"aria-label": g(J).playing.value ? g(K)("music.pause") : g(K)("music.play"),
						onClick: t[3] ||= (e) => g(J).toggle()
					}, [u(r, {
						name: g(J).playing.value ? "pause" : "play",
						class: "music-bar__icon"
					}, null, 8, ["name"])], 8, Te),
					c("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !g(J).hasNext.value,
						"aria-label": g(K)("music.next"),
						onClick: t[4] ||= (e) => g(J).next()
					}, [u(r, {
						name: "skip-forward",
						class: "music-bar__icon"
					})], 8, Ee)
				]),
				c("div", De, [
					c("span", Oe, h($(g(J).position.value)), 1),
					c("input", {
						type: "range",
						class: "music-bar__seek",
						min: "0",
						max: g(J).duration.value || 0,
						value: g(J).position.value,
						"aria-label": g(K)("music.seek"),
						onInput: ze
					}, null, 40, ke),
					c("span", Ae, h($(g(J).duration.value)), 1)
				])
			], 8, ve)) : o("", !0)
		]));
	}
}), [["__scopeId", "data-v-ac010a73"]]);
export { B as default };

//# sourceMappingURL=MusicTracksPage-DMXwqLu5.js.map