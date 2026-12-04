import { n as e } from "./useMessages-Cv_c630o.js";
import { n as t, r as n } from "./useApiBase-DXTBY90j.js";
import { t as r } from "./useMusicPlayer-CekOO2ft.js";
import { t as i } from "./client-Bt3HbM1L.js";
import { r as a } from "./wireErrors-Bk26I41o.js";
import { t as ee } from "./Button-CwZhd4pO.js";
import { t as te } from "./useImageSrc-CSM61b-l.js";
import { d as o, f as s } from "./messages-otwvvF1J.js";
import { t as ne } from "./MusicAlbumCard-5x9-6rrx.js";
import { t as re } from "./MusicTrackList-BT-GE2-0.js";
import { t as c } from "./MusicPager-DPxV-Dwk.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as ie, createVNode as h, defineComponent as g, inject as ae, onMounted as oe, onUnmounted as se, openBlock as _, ref as v, renderList as y, toDisplayString as b, unref as x, withCtx as ce } from "vue";
// src/components/MusicArtistCard.vue?vue&type=script&setup=true&lang.ts
var S = { class: "artist-card__image-wrap" }, C = ["src", "alt"], w = {
	key: 1,
	class: "artist-card__placeholder"
}, T = { class: "artist-card__info" }, E = { class: "artist-card__name" }, D = {
	key: 0,
	class: "artist-card__albums",
	"data-count": "albums"
}, le = /*#__PURE__*/ s(/* @__PURE__ */ g({
	__name: "MusicArtistCard",
	props: { artist: {} },
	emits: ["click"],
	setup(t) {
		let n = t, { t: r } = e(), { imgSrc: i } = te(), a = u(() => {
			let e = n.artist.albumCount ?? 0;
			return r("music.albumsTotal", {
				count: e,
				total: e.toLocaleString()
			});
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
}), [["__scopeId", "data-v-60f5edd6"]]), ue = { class: "music-page" }, de = { class: "music-page__head" }, fe = { class: "music-page__breadcrumb" }, pe = ["aria-label"], me = ["aria-label"], he = { class: "music-page__crumb-current" }, ge = { class: "music-page__title" }, _e = {
	key: 0,
	class: "music-page__count",
	"data-count": "artists",
	role: "status"
}, ve = {
	key: 1,
	class: "music-page__count",
	"data-count": "albums",
	role: "status"
}, ye = {
	key: 0,
	class: "music-page__error",
	role: "alert"
}, be = { class: "music-page__error-text" }, xe = {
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
}, Se = {
	key: 1,
	class: "music-page__empty",
	role: "status"
}, Ce = { class: "music-page__empty-text" }, we = { key: 3 }, Te = ["aria-label"], Ee = { class: "music-bar__meta" }, De = { class: "music-bar__title" }, Oe = {
	key: 0,
	class: "music-bar__error",
	role: "alert"
}, ke = {
	key: 1,
	class: "music-bar__status",
	role: "status",
	"aria-live": "polite"
}, Ae = { class: "music-bar__controls" }, je = ["disabled", "aria-label"], Me = ["aria-label"], Ne = ["disabled", "aria-label"], Pe = { class: "music-bar__progress" }, Fe = { class: "music-bar__time" }, Ie = [
	"max",
	"value",
	"aria-label"
], Le = { class: "music-bar__time" }, N = /*#__PURE__*/ s(/* @__PURE__ */ g({
	__name: "MusicLibraryPage",
	setup(te) {
		let s = v("artists"), g = v(null), S = v(null), C = 0;
		function w(e) {
			return e === C;
		}
		let T = v([]), E = v([]), D = v([]), N = v(!1), P = v(null), F = v(0), I = v(100), L = v(0), R = v(0), z = v(100), B = v(0), { t: V } = e(), H = ae("phlixConfig", null), U = t(), Re = n(), W = r({
			apiBase: () => U.value,
			streamBase: () => Re.value || U.value
		});
		se(() => W.dispose());
		let ze = u(() => W.playing.value ? W.currentTrack.value?.id ?? null : null);
		function G() {
			return new i({ baseUrl: U.value });
		}
		async function K(e) {
			let t = C;
			N.value = !0, P.value = null;
			try {
				let n = await G().listArtists({
					limit: 100,
					offset: e
				});
				if (!w(t)) return;
				T.value = n.artists, F.value = n.total, I.value = n.limit, L.value = n.offset;
			} catch (e) {
				if (!w(t)) return;
				P.value = a(e, V("music.pageLoadFailed"), H?.locale);
			} finally {
				w(t) && (N.value = !1);
			}
		}
		async function q(e, t) {
			let n = C;
			N.value = !0, P.value = null;
			try {
				let r = await G().listAlbums({
					artist: e.name,
					limit: 100,
					offset: t
				});
				if (!w(n)) return;
				E.value = r.albums, R.value = r.total, z.value = r.limit, B.value = r.offset;
			} catch (e) {
				if (!w(n)) return;
				P.value = a(e, V("music.pageLoadFailed"), H?.locale);
			} finally {
				w(n) && (N.value = !1);
			}
		}
		function J() {
			s.value === "albums" && g.value ? q(g.value, B.value) : s.value === "tracks" && S.value ? Z(S.value) : K(L.value);
		}
		oe(async () => {
			await K(0);
		});
		let Y = u(() => s.value === "artists" ? V("music.artists") : s.value === "albums" && g.value ? g.value.name : s.value === "tracks" && S.value ? S.value.title : V("music.title")), Be = u(() => V("music.artistsTotal", {
			count: F.value,
			total: F.value.toLocaleString()
		})), Ve = u(() => V("music.albumsTotal", {
			count: R.value,
			total: R.value.toLocaleString()
		}));
		function X(e) {
			s.value = e, C += 1, P.value = null, N.value = !1;
		}
		async function He(e) {
			g.value = e, S.value = null, E.value = [], D.value = [], R.value = 0, B.value = 0, X("albums"), await q(e, 0);
		}
		async function Ue(e) {
			e !== L.value && await K(e);
		}
		async function We(e) {
			let t = g.value;
			t && e !== B.value && await q(t, e);
		}
		async function Z(e) {
			P.value = null;
			let t = e.tracks ?? [];
			if (D.value = t, t.length > 0 && e.tracksTruncated !== !0) return;
			let n = C;
			N.value = !0;
			try {
				let t = await G().getAlbum(e.title, e.artist ?? g.value?.name);
				if (!w(n)) return;
				t.tracks && t.tracks.length > 0 && (D.value = t.tracks);
			} catch (e) {
				if (!w(n)) return;
				P.value = a(e, V("music.pageLoadFailed"), H?.locale);
			} finally {
				w(n) && (N.value = !1);
			}
		}
		async function Ge(e) {
			S.value = e, X("tracks"), await Z(e);
		}
		function Ke(e) {
			W.currentTrack.value?.id === e.id && W.playing.value ? W.pause() : W.currentTrack.value?.id === e.id ? W.play() : (W.loadTracks(D.value), W.play(e));
		}
		function Q(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function qe(e) {
			let t = Number(e.target.value);
			W.seek(t);
		}
		function $() {
			X("artists"), g.value = null, S.value = null, E.value = [], R.value = 0, B.value = 0;
		}
		function Je() {
			s.value === "tracks" ? (X("albums"), S.value = null, D.value = []) : s.value === "albums" && $();
		}
		return (e, t) => (_(), p("div", ue, [
			m("header", de, [
				m("div", fe, [s.value === "artists" ? f("", !0) : (_(), p("button", {
					key: 0,
					type: "button",
					class: "music-page__back",
					"aria-label": x(V)("player.back"),
					onClick: Je
				}, [h(o, {
					name: "arrow-left",
					class: "music-page__back-icon"
				})], 8, pe)), s.value === "artists" ? f("", !0) : (_(), p("nav", {
					key: 1,
					class: "music-page__crumb-nav",
					"aria-label": x(V)("common.breadcrumb")
				}, [
					m("button", {
						type: "button",
						class: "music-page__crumb",
						onClick: $
					}, b(x(V)("music.artists")), 1),
					h(o, {
						name: "chevron-right",
						class: "music-page__crumb-sep"
					}),
					m("span", he, b(Y.value), 1)
				], 8, me))]),
				m("h1", ge, b(Y.value), 1),
				s.value === "artists" ? (_(), p("p", _e, b(Be.value), 1)) : s.value === "albums" ? (_(), p("p", ve, b(Ve.value), 1)) : f("", !0)
			]),
			P.value ? (_(), p("div", ye, [
				h(o, {
					name: "alert-circle",
					class: "music-page__error-icon"
				}),
				m("p", be, b(P.value), 1),
				h(ee, {
					variant: "outline",
					size: "sm",
					"data-testid": "music-retry",
					onClick: J
				}, {
					default: ce(() => [ie(b(x(V)("common.retry")), 1)]),
					_: 1
				})
			])) : f("", !0),
			s.value === "artists" ? (_(), p(l, { key: 1 }, [m("div", xe, [N.value ? (_(), p("div", O, [(_(), p(l, null, y(12, (e) => m("div", {
				key: e,
				class: "artist-skel"
			}, [...t[3] ||= [
				m("div", { class: "artist-skel__img" }, null, -1),
				m("div", { class: "artist-skel__name" }, null, -1),
				m("div", { class: "artist-skel__albums" }, null, -1)
			]])), 64))])) : T.value.length === 0 && !P.value ? (_(), p("div", k, [h(o, {
				name: "music",
				class: "music-page__empty-icon"
			}), m("p", A, b(x(V)("music.noArtists")), 1)])) : (_(!0), p(l, { key: 2 }, y(T.value, (e) => (_(), d(le, {
				key: e.id,
				artist: e,
				onClick: He
			}, null, 8, ["artist"]))), 128))]), h(c, {
				"data-pager": "artists",
				offset: L.value,
				limit: I.value,
				total: F.value,
				disabled: N.value,
				label: x(V)("music.artists"),
				controls: "music-artists-grid",
				onGo: Ue
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			])], 64)) : s.value === "albums" ? (_(), p(l, { key: 2 }, [m("div", j, [N.value ? (_(), p("div", M, [(_(), p(l, null, y(8, (e) => m("div", {
				key: e,
				class: "album-skel"
			}, [...t[4] ||= [
				m("div", { class: "album-skel__cover" }, null, -1),
				m("div", { class: "album-skel__title" }, null, -1),
				m("div", { class: "album-skel__meta" }, null, -1)
			]])), 64))])) : E.value.length === 0 && !P.value ? (_(), p("div", Se, [h(o, {
				name: "image",
				class: "music-page__empty-icon"
			}), m("p", Ce, b(x(V)("music.noAlbums")), 1)])) : (_(!0), p(l, { key: 2 }, y(E.value, (e) => (_(), d(ne, {
				key: e.id,
				album: e,
				onClick: Ge
			}, null, 8, ["album"]))), 128))]), h(c, {
				"data-pager": "albums",
				offset: B.value,
				limit: z.value,
				total: R.value,
				disabled: N.value,
				label: x(V)("music.albums"),
				controls: "music-albums-grid",
				onGo: We
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			])], 64)) : s.value === "tracks" ? (_(), p("div", we, [h(re, {
				tracks: D.value,
				"playing-track-id": ze.value,
				loading: N.value,
				onPlay: Ke
			}, null, 8, [
				"tracks",
				"playing-track-id",
				"loading"
			])])) : f("", !0),
			x(W).currentTrack.value ? (_(), p("footer", {
				key: 4,
				class: "music-bar",
				role: "region",
				"aria-label": x(V)("music.nowPlaying")
			}, [
				m("div", Ee, [m("span", De, b(x(W).currentTrack.value.title), 1), x(W).error.value ? (_(), p("span", Oe, b(x(V)("music.streamError")), 1)) : x(W).loading.value ? (_(), p("span", ke, b(x(V)("music.loading")), 1)) : f("", !0)]),
				m("div", Ae, [
					m("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !x(W).hasPrev.value,
						"aria-label": x(V)("music.previous"),
						onClick: t[0] ||= (e) => x(W).previous()
					}, [h(o, {
						name: "skip-back",
						class: "music-bar__icon"
					})], 8, je),
					m("button", {
						type: "button",
						class: "music-bar__btn music-bar__btn--primary",
						"aria-label": x(W).playing.value ? x(V)("music.pause") : x(V)("music.play"),
						onClick: t[1] ||= (e) => x(W).toggle()
					}, [h(o, {
						name: x(W).playing.value ? "pause" : "play",
						class: "music-bar__icon"
					}, null, 8, ["name"])], 8, Me),
					m("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !x(W).hasNext.value,
						"aria-label": x(V)("music.next"),
						onClick: t[2] ||= (e) => x(W).next()
					}, [h(o, {
						name: "skip-forward",
						class: "music-bar__icon"
					})], 8, Ne)
				]),
				m("div", Pe, [
					m("span", Fe, b(Q(x(W).position.value)), 1),
					m("input", {
						type: "range",
						class: "music-bar__seek",
						min: "0",
						max: x(W).duration.value || 0,
						value: x(W).position.value,
						"aria-label": x(V)("music.seek"),
						onInput: qe
					}, null, 40, Ie),
					m("span", Le, b(Q(x(W).duration.value)), 1)
				])
			], 8, Te)) : f("", !0)
		]));
	}
}), [["__scopeId", "data-v-54c41954"]]);
export { N as default };

//# sourceMappingURL=MusicLibraryPage-wNIOgvq4.js.map