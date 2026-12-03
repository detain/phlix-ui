import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t, r as n } from "./useApiBase-DXTBY90j.js";
import { t as r } from "./useMusicPlayer-DLw6AelB.js";
import { t as i } from "./client-BnjOmKxh.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as ee } from "./useImageSrc-CSM61b-l.js";
import { d as o, f as s } from "./messages-Ca6dwCDv.js";
import { t as te } from "./MusicAlbumCard-CoDfGPi8.js";
import { t as ne } from "./MusicTrackList-DJTTwC6u.js";
import { t as c } from "./MusicPager-CBgjl4u8.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as re, createVNode as h, defineComponent as g, onMounted as ie, onUnmounted as ae, openBlock as _, ref as v, renderList as y, toDisplayString as b, unref as x, withCtx as oe } from "vue";
// src/components/MusicArtistCard.vue?vue&type=script&setup=true&lang.ts
var S = { class: "artist-card__image-wrap" }, C = ["src", "alt"], w = {
	key: 1,
	class: "artist-card__placeholder"
}, T = { class: "artist-card__info" }, E = { class: "artist-card__name" }, D = {
	key: 0,
	class: "artist-card__albums",
	"data-count": "albums"
}, se = /*#__PURE__*/ s(/* @__PURE__ */ g({
	__name: "MusicArtistCard",
	props: { artist: {} },
	emits: ["click"],
	setup(t) {
		let n = t, { t: r } = e(), { imgSrc: i } = ee(), a = u(() => {
			let e = n.artist.albumCount ?? 0;
			return r("music.albumsTotal", { count: e.toLocaleString() });
		});
		return (e, n) => (_(), p("button", {
			type: "button",
			class: "artist-card",
			onClick: n[0] ||= (n) => e.$emit("click", t.artist)
		}, [m("div", S, [t.artist.imageUrl ? (_(), p("img", {
			key: 0,
			src: x(i)(t.artist.imageUrl),
			alt: t.artist.name,
			class: "artist-card__image",
			loading: "lazy"
		}, null, 8, C)) : (_(), p("div", w, [h(o, {
			name: "music",
			class: "artist-card__placeholder-icon"
		})]))]), m("div", T, [m("span", E, b(t.artist.name), 1), t.artist.albumCount === void 0 ? f("", !0) : (_(), p("span", D, b(a.value), 1))])]));
	}
}), [["__scopeId", "data-v-79ad5ff9"]]), ce = { class: "music-page" }, le = { class: "music-page__head" }, ue = { class: "music-page__breadcrumb" }, de = ["aria-label"], fe = ["aria-label"], pe = { class: "music-page__crumb-current" }, me = { class: "music-page__title" }, he = {
	key: 0,
	class: "music-page__count",
	"data-count": "artists",
	role: "status"
}, ge = {
	key: 1,
	class: "music-page__count",
	"data-count": "albums",
	role: "status"
}, _e = {
	key: 0,
	class: "music-page__error",
	role: "alert"
}, ve = { class: "music-page__error-text" }, ye = {
	id: "music-artists-grid",
	class: "music-page__grid"
}, O = {
	key: 0,
	class: "music-page__loading",
	role: "status",
	"aria-busy": "true"
}, k = {
	key: 1,
	class: "music-page__empty",
	role: "status"
}, A = { class: "music-page__empty-text" }, j = {
	id: "music-albums-grid",
	class: "music-page__grid"
}, M = {
	key: 0,
	class: "music-page__loading",
	role: "status",
	"aria-busy": "true"
}, N = {
	key: 1,
	class: "music-page__empty",
	role: "status"
}, P = { class: "music-page__empty-text" }, be = { key: 3 }, xe = ["aria-label"], Se = { class: "music-bar__meta" }, Ce = { class: "music-bar__title" }, we = {
	key: 0,
	class: "music-bar__error",
	role: "alert"
}, Te = {
	key: 1,
	class: "music-bar__status",
	role: "status",
	"aria-live": "polite"
}, Ee = { class: "music-bar__controls" }, De = ["disabled", "aria-label"], Oe = ["aria-label"], ke = ["disabled", "aria-label"], Ae = { class: "music-bar__progress" }, je = { class: "music-bar__time" }, Me = [
	"max",
	"value",
	"aria-label"
], Ne = { class: "music-bar__time" }, F = /*#__PURE__*/ s(/* @__PURE__ */ g({
	__name: "MusicLibraryPage",
	setup(ee) {
		let s = v("artists"), g = v(null), S = v(null), C = 0;
		function w(e) {
			return e === C;
		}
		let T = v([]), E = v([]), D = v([]), F = v(!1), I = v(null), L = v(0), R = v(100), z = v(0), B = v(0), V = v(100), H = v(0), { t: U } = e(), W = t(), Pe = n(), G = r({
			apiBase: () => W.value,
			streamBase: () => Pe.value || W.value
		});
		ae(() => G.dispose());
		let Fe = u(() => G.playing.value ? G.currentTrack.value?.id ?? null : null);
		function K() {
			return new i({ baseUrl: W.value });
		}
		async function q(e) {
			let t = C;
			F.value = !0, I.value = null;
			try {
				let n = await K().listArtists({
					limit: 100,
					offset: e
				});
				if (!w(t)) return;
				T.value = n.artists, L.value = n.total, R.value = n.limit, z.value = n.offset;
			} catch {
				if (!w(t)) return;
				I.value = U("music.pageLoadFailed");
			} finally {
				w(t) && (F.value = !1);
			}
		}
		async function J(e, t) {
			let n = C;
			F.value = !0, I.value = null;
			try {
				let r = await K().listAlbums({
					artist: e.name,
					limit: 100,
					offset: t
				});
				if (!w(n)) return;
				E.value = r.albums, B.value = r.total, V.value = r.limit, H.value = r.offset;
			} catch {
				if (!w(n)) return;
				I.value = U("music.pageLoadFailed");
			} finally {
				w(n) && (F.value = !1);
			}
		}
		function Ie() {
			s.value === "albums" && g.value ? J(g.value, H.value) : q(z.value);
		}
		ie(async () => {
			await q(0);
		});
		let Y = u(() => s.value === "artists" ? U("music.artists") : s.value === "albums" && g.value ? g.value.name : s.value === "tracks" && S.value ? S.value.title : U("music.title")), Le = u(() => U("music.artistsTotal", { count: L.value.toLocaleString() })), Re = u(() => U("music.albumsTotal", { count: B.value.toLocaleString() }));
		function X(e) {
			s.value = e, C += 1, I.value = null, F.value = !1;
		}
		async function ze(e) {
			g.value = e, S.value = null, E.value = [], D.value = [], B.value = 0, H.value = 0, X("albums"), await J(e, 0);
		}
		async function Z(e) {
			e !== z.value && await q(e);
		}
		async function Be(e) {
			let t = g.value;
			t && e !== H.value && await J(t, e);
		}
		async function Ve(e) {
			S.value = e, X("tracks");
			let t = e.tracks ?? [];
			if (t.length > 0 && e.tracksTruncated !== !0) {
				D.value = t;
				return;
			}
			D.value = t;
			let n = C;
			F.value = !0;
			try {
				let t = await K().getAlbum(e.title, e.artist ?? g.value?.name);
				if (!w(n)) return;
				t.tracks && t.tracks.length > 0 && (D.value = t.tracks);
			} catch {} finally {
				w(n) && (F.value = !1);
			}
		}
		function He(e) {
			G.currentTrack.value?.id === e.id && G.playing.value ? G.pause() : G.currentTrack.value?.id === e.id ? G.play() : (G.loadTracks(D.value), G.play(e));
		}
		function Q(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function Ue(e) {
			let t = Number(e.target.value);
			G.seek(t);
		}
		function $() {
			X("artists"), g.value = null, S.value = null, E.value = [], B.value = 0, H.value = 0;
		}
		function We() {
			s.value === "tracks" ? (X("albums"), S.value = null, D.value = []) : s.value === "albums" && $();
		}
		return (e, t) => (_(), p("div", ce, [
			m("header", le, [
				m("div", ue, [s.value === "artists" ? f("", !0) : (_(), p("button", {
					key: 0,
					type: "button",
					class: "music-page__back",
					"aria-label": x(U)("player.back"),
					onClick: We
				}, [h(o, {
					name: "arrow-left",
					class: "music-page__back-icon"
				})], 8, de)), s.value === "artists" ? f("", !0) : (_(), p("nav", {
					key: 1,
					class: "music-page__crumb-nav",
					"aria-label": x(U)("common.breadcrumb")
				}, [
					m("button", {
						type: "button",
						class: "music-page__crumb",
						onClick: $
					}, b(x(U)("music.artists")), 1),
					h(o, {
						name: "chevron-right",
						class: "music-page__crumb-sep"
					}),
					m("span", pe, b(Y.value), 1)
				], 8, fe))]),
				m("h1", me, b(Y.value), 1),
				s.value === "artists" ? (_(), p("p", he, b(Le.value), 1)) : s.value === "albums" ? (_(), p("p", ge, b(Re.value), 1)) : f("", !0)
			]),
			I.value ? (_(), p("div", _e, [
				h(o, {
					name: "alert-circle",
					class: "music-page__error-icon"
				}),
				m("p", ve, b(I.value), 1),
				h(a, {
					variant: "outline",
					size: "sm",
					"data-testid": "music-retry",
					onClick: Ie
				}, {
					default: oe(() => [re(b(x(U)("common.retry")), 1)]),
					_: 1
				})
			])) : f("", !0),
			s.value === "artists" ? (_(), p(l, { key: 1 }, [m("div", ye, [F.value ? (_(), p("div", O, [(_(), p(l, null, y(12, (e) => m("div", {
				key: e,
				class: "artist-skel"
			}, [...t[3] ||= [
				m("div", { class: "artist-skel__img" }, null, -1),
				m("div", { class: "artist-skel__name" }, null, -1),
				m("div", { class: "artist-skel__albums" }, null, -1)
			]])), 64))])) : T.value.length === 0 && !I.value ? (_(), p("div", k, [h(o, {
				name: "music",
				class: "music-page__empty-icon"
			}), m("p", A, b(x(U)("music.noArtists")), 1)])) : (_(!0), p(l, { key: 2 }, y(T.value, (e) => (_(), d(se, {
				key: e.id,
				artist: e,
				onClick: ze
			}, null, 8, ["artist"]))), 128))]), h(c, {
				"data-pager": "artists",
				offset: z.value,
				limit: R.value,
				total: L.value,
				disabled: F.value,
				label: x(U)("music.artists"),
				controls: "music-artists-grid",
				onGo: Z
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			])], 64)) : s.value === "albums" ? (_(), p(l, { key: 2 }, [m("div", j, [F.value ? (_(), p("div", M, [(_(), p(l, null, y(8, (e) => m("div", {
				key: e,
				class: "album-skel"
			}, [...t[4] ||= [
				m("div", { class: "album-skel__cover" }, null, -1),
				m("div", { class: "album-skel__title" }, null, -1),
				m("div", { class: "album-skel__meta" }, null, -1)
			]])), 64))])) : E.value.length === 0 && !I.value ? (_(), p("div", N, [h(o, {
				name: "image",
				class: "music-page__empty-icon"
			}), m("p", P, b(x(U)("music.noAlbums")), 1)])) : (_(!0), p(l, { key: 2 }, y(E.value, (e) => (_(), d(te, {
				key: e.id,
				album: e,
				onClick: Ve
			}, null, 8, ["album"]))), 128))]), h(c, {
				"data-pager": "albums",
				offset: H.value,
				limit: V.value,
				total: B.value,
				disabled: F.value,
				label: x(U)("music.albums"),
				controls: "music-albums-grid",
				onGo: Be
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			])], 64)) : s.value === "tracks" ? (_(), p("div", be, [h(ne, {
				tracks: D.value,
				"playing-track-id": Fe.value,
				loading: F.value,
				onPlay: He
			}, null, 8, [
				"tracks",
				"playing-track-id",
				"loading"
			])])) : f("", !0),
			x(G).currentTrack.value ? (_(), p("footer", {
				key: 4,
				class: "music-bar",
				role: "region",
				"aria-label": x(U)("music.nowPlaying")
			}, [
				m("div", Se, [m("span", Ce, b(x(G).currentTrack.value.title), 1), x(G).error.value ? (_(), p("span", we, b(x(U)("music.streamError")), 1)) : x(G).loading.value ? (_(), p("span", Te, b(x(U)("music.loading")), 1)) : f("", !0)]),
				m("div", Ee, [
					m("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !x(G).hasPrev.value,
						"aria-label": x(U)("music.previous"),
						onClick: t[0] ||= (e) => x(G).previous()
					}, [h(o, {
						name: "skip-back",
						class: "music-bar__icon"
					})], 8, De),
					m("button", {
						type: "button",
						class: "music-bar__btn music-bar__btn--primary",
						"aria-label": x(G).playing.value ? x(U)("music.pause") : x(U)("music.play"),
						onClick: t[1] ||= (e) => x(G).toggle()
					}, [h(o, {
						name: x(G).playing.value ? "pause" : "play",
						class: "music-bar__icon"
					}, null, 8, ["name"])], 8, Oe),
					m("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !x(G).hasNext.value,
						"aria-label": x(U)("music.next"),
						onClick: t[2] ||= (e) => x(G).next()
					}, [h(o, {
						name: "skip-forward",
						class: "music-bar__icon"
					})], 8, ke)
				]),
				m("div", Ae, [
					m("span", je, b(Q(x(G).position.value)), 1),
					m("input", {
						type: "range",
						class: "music-bar__seek",
						min: "0",
						max: x(G).duration.value || 0,
						value: x(G).position.value,
						"aria-label": x(U)("music.seek"),
						onInput: Ue
					}, null, 40, Me),
					m("span", Ne, b(Q(x(G).duration.value)), 1)
				])
			], 8, xe)) : f("", !0)
		]));
	}
}), [["__scopeId", "data-v-b0da62c4"]]);
export { F as default };

//# sourceMappingURL=MusicLibraryPage-T8xW0Z3I.js.map