import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as ee, onUnmounted as te, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, withCtx as ne } from "vue";
import { n as h } from "./useMessages-jvpG1uPT.js";
import { n as re, r as ie } from "./useApiBase-BXD5Hbq6.js";
import { t as ae } from "./useMusicPlayer-DSxMolg-.js";
import { t as oe } from "./client-BX-_lJa2.js";
import { r as g } from "./wireErrors-DwE17KLg.js";
import { t as se } from "./Button-CvISsL1K.js";
import { t as _ } from "./useImageSrc-CaP_4WBe.js";
import { t as v } from "./Icon-CW9FfPUX.js";
import { t as y } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as ce } from "./MusicAlbumCard-jUzDxtOc.js";
import { t as le } from "./MusicTrackList-k6djwirf.js";
import { t as b } from "./MusicPager-BSLhiHkL.js";
// src/components/MusicArtistCard.vue?vue&type=script&setup=true&lang.ts
var x = { class: "artist-card__image-wrap" }, S = ["src", "alt"], C = {
	key: 1,
	class: "artist-card__placeholder"
}, w = { class: "artist-card__info" }, T = { class: "artist-card__name" }, E = {
	key: 0,
	class: "artist-card__albums",
	"data-count": "albums"
}, ue = /*#__PURE__*/ y(/* @__PURE__ */ c({
	__name: "MusicArtistCard",
	props: { artist: {} },
	emits: ["click"],
	setup(e) {
		let n = e, { t: o } = h(), { imgSrc: c } = _(), l = t(() => {
			let e = n.artist.albumCount ?? 0;
			return o("music.albumsTotal", {
				count: e,
				total: e.toLocaleString()
			});
		});
		return (t, n) => (u(), i("button", {
			type: "button",
			class: "artist-card",
			onClick: n[0] ||= (n) => t.$emit("click", e.artist)
		}, [a("div", x, [e.artist.imageUrl ? (u(), i("img", {
			key: 0,
			src: m(c)(e.artist.imageUrl),
			alt: e.artist.name,
			class: "artist-card__image",
			loading: "lazy"
		}, null, 8, S)) : (u(), i("div", C, [s(v, {
			name: "music",
			class: "artist-card__placeholder-icon"
		})]))]), a("div", w, [a("span", T, p(e.artist.name), 1), e.artist.albumCount === void 0 ? r("", !0) : (u(), i("span", E, p(l.value), 1))])]));
	}
}), [["__scopeId", "data-v-644d195b"]]), de = { class: "music-page" }, et = { class: "music-page__head" }, tt = { class: "music-page__breadcrumb" }, nt = ["aria-label"], rt = ["aria-label"], it = { class: "music-page__crumb-current" }, at = { class: "music-page__title" }, ot = {
	key: 0,
	class: "music-page__count",
	"data-count": "artists",
	role: "status"
}, st = {
	key: 1,
	class: "music-page__count",
	"data-count": "albums",
	role: "status"
}, ct = {
	key: 0,
	class: "music-page__error",
	role: "alert"
}, lt = { class: "music-page__error-text" }, D = {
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
}, ut = {
	key: 1,
	class: "music-page__empty",
	role: "status"
}, dt = { class: "music-page__empty-text" }, en = { key: 3 }, tn = ["aria-label"], nn = { class: "music-bar__meta" }, rn = { class: "music-bar__title" }, an = {
	key: 0,
	class: "music-bar__error",
	role: "alert"
}, on = {
	key: 1,
	class: "music-bar__status",
	role: "status",
	"aria-live": "polite"
}, sn = { class: "music-bar__controls" }, cn = ["disabled", "aria-label"], ln = ["aria-label"], un = ["disabled", "aria-label"], dn = { class: "music-bar__progress" }, er = { class: "music-bar__time" }, tr = [
	"max",
	"value",
	"aria-label"
], nr = { class: "music-bar__time" }, N = /*#__PURE__*/ y(/* @__PURE__ */ c({
	__name: "MusicLibraryPage",
	setup(c) {
		let _ = d("artists"), y = d(null), x = d(null), S = 0;
		function C(e) {
			return e === S;
		}
		let w = d([]), T = d([]), E = d([]), N = d(!1), P = d(null), F = d(0), I = d(100), L = d(0), R = d(0), z = d(100), B = d(0), { t: V } = h(), H = l("phlixConfig", null), U = re(), rr = ie(), W = ae({
			apiBase: () => U.value,
			streamBase: () => rr.value || U.value
		});
		te(() => W.dispose());
		let ir = t(() => W.playing.value ? W.currentTrack.value?.id ?? null : null);
		function G() {
			return new oe({ baseUrl: U.value });
		}
		async function K(e) {
			let t = S;
			N.value = !0, P.value = null;
			try {
				let n = await G().listArtists({
					limit: 100,
					offset: e
				});
				if (!C(t)) return;
				w.value = n.artists, F.value = n.total, I.value = n.limit, L.value = n.offset;
			} catch (e) {
				if (!C(t)) return;
				P.value = g(e, V("music.pageLoadFailed"), H?.locale);
			} finally {
				C(t) && (N.value = !1);
			}
		}
		async function q(e, t) {
			let n = S;
			N.value = !0, P.value = null;
			try {
				let r = await G().listAlbums({
					artist: e.name,
					limit: 100,
					offset: t
				});
				if (!C(n)) return;
				T.value = r.albums, R.value = r.total, z.value = r.limit, B.value = r.offset;
			} catch (e) {
				if (!C(n)) return;
				P.value = g(e, V("music.pageLoadFailed"), H?.locale);
			} finally {
				C(n) && (N.value = !1);
			}
		}
		function J() {
			_.value === "albums" && y.value ? q(y.value, B.value) : _.value === "tracks" && x.value ? Z(x.value) : K(L.value);
		}
		ee(async () => {
			await K(0);
		});
		let Y = t(() => _.value === "artists" ? V("music.artists") : _.value === "albums" && y.value ? y.value.name : _.value === "tracks" && x.value ? x.value.title : V("music.title")), ar = t(() => V("music.artistsTotal", {
			count: F.value,
			total: F.value.toLocaleString()
		})), or = t(() => V("music.albumsTotal", {
			count: R.value,
			total: R.value.toLocaleString()
		}));
		function X(e) {
			_.value = e, S += 1, P.value = null, N.value = !1;
		}
		async function sr(e) {
			y.value = e, x.value = null, T.value = [], E.value = [], R.value = 0, B.value = 0, X("albums"), await q(e, 0);
		}
		async function cr(e) {
			e !== L.value && await K(e);
		}
		async function lr(e) {
			let t = y.value;
			t && e !== B.value && await q(t, e);
		}
		async function Z(e) {
			P.value = null;
			let t = e.tracks ?? [];
			if (E.value = t, t.length > 0 && e.tracksTruncated !== !0) return;
			let n = S;
			N.value = !0;
			try {
				let t = await G().getAlbum(e.title, e.artist ?? y.value?.name);
				if (!C(n)) return;
				t.tracks && t.tracks.length > 0 && (E.value = t.tracks);
			} catch (e) {
				if (!C(n)) return;
				P.value = g(e, V("music.pageLoadFailed"), H?.locale);
			} finally {
				C(n) && (N.value = !1);
			}
		}
		async function ur(e) {
			x.value = e, X("tracks"), await Z(e);
		}
		function dr(e) {
			W.currentTrack.value?.id === e.id && W.playing.value ? W.pause() : W.currentTrack.value?.id === e.id ? W.play() : (W.loadTracks(E.value), W.play(e));
		}
		function Q(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function ei(e) {
			let t = Number(e.target.value);
			W.seek(t);
		}
		function $() {
			X("artists"), y.value = null, x.value = null, T.value = [], R.value = 0, B.value = 0;
		}
		function ti() {
			_.value === "tracks" ? (X("albums"), x.value = null, E.value = []) : _.value === "albums" && $();
		}
		return (t, c) => (u(), i("div", de, [
			a("header", et, [
				a("div", tt, [_.value === "artists" ? r("", !0) : (u(), i("button", {
					key: 0,
					type: "button",
					class: "music-page__back",
					"aria-label": m(V)("player.back"),
					onClick: ti
				}, [s(v, {
					name: "arrow-left",
					class: "music-page__back-icon"
				})], 8, nt)), _.value === "artists" ? r("", !0) : (u(), i("nav", {
					key: 1,
					class: "music-page__crumb-nav",
					"aria-label": m(V)("common.breadcrumb")
				}, [
					a("button", {
						type: "button",
						class: "music-page__crumb",
						onClick: $
					}, p(m(V)("music.artists")), 1),
					s(v, {
						name: "chevron-right",
						class: "music-page__crumb-sep"
					}),
					a("span", it, p(Y.value), 1)
				], 8, rt))]),
				a("h1", at, p(Y.value), 1),
				_.value === "artists" ? (u(), i("p", ot, p(ar.value), 1)) : _.value === "albums" ? (u(), i("p", st, p(or.value), 1)) : r("", !0)
			]),
			P.value ? (u(), i("div", ct, [
				s(v, {
					name: "alert-circle",
					class: "music-page__error-icon"
				}),
				a("p", lt, p(P.value), 1),
				s(se, {
					variant: "outline",
					size: "sm",
					"data-testid": "music-retry",
					onClick: J
				}, {
					default: ne(() => [o(p(m(V)("common.retry")), 1)]),
					_: 1
				})
			])) : r("", !0),
			_.value === "artists" ? (u(), i(e, { key: 1 }, [a("div", D, [N.value ? (u(), i("div", O, [(u(), i(e, null, f(12, (e) => a("div", {
				key: e,
				class: "artist-skel"
			}, [...c[3] ||= [
				a("div", { class: "artist-skel__img" }, null, -1),
				a("div", { class: "artist-skel__name" }, null, -1),
				a("div", { class: "artist-skel__albums" }, null, -1)
			]])), 64))])) : w.value.length === 0 && !P.value ? (u(), i("div", k, [s(v, {
				name: "music",
				class: "music-page__empty-icon"
			}), a("p", A, p(m(V)("music.noArtists")), 1)])) : (u(!0), i(e, { key: 2 }, f(w.value, (e) => (u(), n(ue, {
				key: e.id,
				artist: e,
				onClick: sr
			}, null, 8, ["artist"]))), 128))]), s(b, {
				"data-pager": "artists",
				offset: L.value,
				limit: I.value,
				total: F.value,
				disabled: N.value,
				label: m(V)("music.artists"),
				controls: "music-artists-grid",
				onGo: cr
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			])], 64)) : _.value === "albums" ? (u(), i(e, { key: 2 }, [a("div", j, [N.value ? (u(), i("div", M, [(u(), i(e, null, f(8, (e) => a("div", {
				key: e,
				class: "album-skel"
			}, [...c[4] ||= [
				a("div", { class: "album-skel__cover" }, null, -1),
				a("div", { class: "album-skel__title" }, null, -1),
				a("div", { class: "album-skel__meta" }, null, -1)
			]])), 64))])) : T.value.length === 0 && !P.value ? (u(), i("div", ut, [s(v, {
				name: "image",
				class: "music-page__empty-icon"
			}), a("p", dt, p(m(V)("music.noAlbums")), 1)])) : (u(!0), i(e, { key: 2 }, f(T.value, (e) => (u(), n(ce, {
				key: e.id,
				album: e,
				onClick: ur
			}, null, 8, ["album"]))), 128))]), s(b, {
				"data-pager": "albums",
				offset: B.value,
				limit: z.value,
				total: R.value,
				disabled: N.value,
				label: m(V)("music.albums"),
				controls: "music-albums-grid",
				onGo: lr
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled",
				"label"
			])], 64)) : _.value === "tracks" ? (u(), i("div", en, [s(le, {
				tracks: E.value,
				"playing-track-id": ir.value,
				loading: N.value,
				onPlay: dr
			}, null, 8, [
				"tracks",
				"playing-track-id",
				"loading"
			])])) : r("", !0),
			m(W).currentTrack.value ? (u(), i("footer", {
				key: 4,
				class: "music-bar",
				role: "region",
				"aria-label": m(V)("music.nowPlaying")
			}, [
				a("div", nn, [a("span", rn, p(m(W).currentTrack.value.title), 1), m(W).error.value ? (u(), i("span", an, p(m(V)("music.streamError")), 1)) : m(W).loading.value ? (u(), i("span", on, p(m(V)("music.loading")), 1)) : r("", !0)]),
				a("div", sn, [
					a("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !m(W).hasPrev.value,
						"aria-label": m(V)("music.previous"),
						onClick: c[0] ||= (e) => m(W).previous()
					}, [s(v, {
						name: "skip-back",
						class: "music-bar__icon"
					})], 8, cn),
					a("button", {
						type: "button",
						class: "music-bar__btn music-bar__btn--primary",
						"aria-label": m(W).playing.value ? m(V)("music.pause") : m(V)("music.play"),
						onClick: c[1] ||= (e) => m(W).toggle()
					}, [s(v, {
						name: m(W).playing.value ? "pause" : "play",
						class: "music-bar__icon"
					}, null, 8, ["name"])], 8, ln),
					a("button", {
						type: "button",
						class: "music-bar__btn",
						disabled: !m(W).hasNext.value,
						"aria-label": m(V)("music.next"),
						onClick: c[2] ||= (e) => m(W).next()
					}, [s(v, {
						name: "skip-forward",
						class: "music-bar__icon"
					})], 8, un)
				]),
				a("div", dn, [
					a("span", er, p(Q(m(W).position.value)), 1),
					a("input", {
						type: "range",
						class: "music-bar__seek",
						min: "0",
						max: m(W).duration.value || 0,
						value: m(W).position.value,
						"aria-label": m(V)("music.seek"),
						onInput: ei
					}, null, 40, tr),
					a("span", nr, p(Q(m(W).duration.value)), 1)
				])
			], 8, tn)) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-232d6e4a"]]);
export { N as default };

//# sourceMappingURL=MusicLibraryPage-D3qjdSSa.js.map