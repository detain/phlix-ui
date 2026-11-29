import { n as e, t } from "./Icon-55iG1rR7.js";
import { t as n } from "./useMessages-DSxCHSss.js";
import { a as r } from "./usePreferencesStore-CPsVEgRs.js";
import { t as i } from "./client-CYiLOVY3.js";
import { t as a } from "./useImageSrc-CSM61b-l.js";
import { t as o } from "./Skeleton-GS8NHLEh.js";
import { Fragment as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, normalizeClass as g, openBlock as _, ref as v, renderList as y, toDisplayString as b, unref as x, withCtx as S } from "vue";
import { RouterLink as C, useRouter as w } from "vue-router";
// src/composables/useMusicPlayer.ts
var T = 20;
function E(e) {
	let t = r(), n = v(null), a = v(null), o = 0, s = /* @__PURE__ */ new WeakMap();
	function l(e, t) {
		e.src = t, e.load(), s.set(e, t);
	}
	function u(e, t) {
		return s.get(e) === t;
	}
	function d() {
		let e = new Audio();
		return e.preload = "none", e.addEventListener("timeupdate", () => N(e)), e.addEventListener("loadedmetadata", () => P(e)), e.addEventListener("ended", () => F(e)), e;
	}
	function f() {
		return n.value ||= d(), n.value;
	}
	function p() {
		return a.value ||= d(), a.value;
	}
	function m() {
		return o === 0 ? f() : p();
	}
	function h() {
		return o === 0 ? p() : f();
	}
	function g() {
		o = +(o === 0);
	}
	let _ = v([]), y = v(null), b = v(-1), x = v(!1), S = v(0), C = v(0), w = v(!1), E = v(null), D = v(!1), O = c(() => b.value >= 0 && b.value < _.value.length - 1), k = c(() => b.value > 0), A = null;
	function j() {
		A !== null && (clearInterval(A), A = null), D.value = !1;
	}
	async function M(t) {
		let n = t.streamUrl;
		if (!n) try {
			n = (await new i({ baseUrl: e.apiBase() }).getTrack(t.id)).streamUrl;
		} catch {
			n = null;
		}
		return n ? /^https?:\/\//.test(n) ? n : `${e.streamBase()}${n}` : "";
	}
	function N(e) {
		if (D.value) e === h() && (S.value = e.currentTime, isFinite(e.duration) && e.duration > 0 && (C.value = e.duration));
		else if (e === m() && (S.value = e.currentTime, t.crossfadeDuration > 0 && O.value && isFinite(e.duration) && e.duration > 0)) {
			let n = e.duration - e.currentTime;
			n > 0 && n <= t.crossfadeDuration && V();
		}
	}
	function P(e) {
		e === m() && isFinite(e.duration) && (C.value = e.duration);
	}
	function F(e) {
		e === m() && (D.value || (O.value ? z(b.value + 1) : x.value = !1));
	}
	let I = 0;
	async function L(e, t) {
		await e.play().then(() => !0, () => !1) && t === I && (x.value = !0);
	}
	async function R(e) {
		let t = _.value[e];
		if (!t) return;
		let n = ++I;
		j();
		let r = m();
		w.value = !0;
		let i = await M(t);
		E.value = i === "" ? "stream-unavailable" : null, l(r, i), r.volume = 1, y.value = t, b.value = e, S.value = 0, C.value = 0, await L(r, n), w.value = !1, U();
	}
	async function z(e) {
		t.crossfadeDuration > 0 ? await H(e) : await B(e);
	}
	async function B(e) {
		let t = _.value[e];
		if (!t) return;
		let n = ++I;
		j(), w.value = !0;
		let r = await M(t);
		E.value = r === "" ? "stream-unavailable" : null;
		let i = h(), a = m();
		u(i, r) || l(i, r), i.volume = 1, a.pause(), a.currentTime = 0, g(), y.value = t, b.value = e, S.value = 0, C.value = isFinite(i.duration) && i.duration > 0 ? i.duration : 0, await L(i, n), w.value = !1, U();
	}
	async function V() {
		O.value && await H(b.value + 1);
	}
	async function H(e) {
		let n = _.value[e];
		if (!n || D.value) return;
		let r = ++I;
		A !== null && (clearInterval(A), A = null), D.value = !0;
		let i = m(), a = h();
		w.value = !0;
		let o = await M(n);
		u(a, o) || l(a, o), E.value = o === "" ? "stream-unavailable" : null, a.volume = 0, await L(a, r), w.value = !1, y.value = n, b.value = e, S.value = 0, C.value = isFinite(a.duration) && a.duration > 0 ? a.duration : 0;
		let s = t.crossfadeDuration, c = Math.max(10, s * 1e3 / T), d = 0;
		A = setInterval(() => {
			d += 1;
			let e = Math.min(1, d / T);
			i.volume = Math.max(0, 1 - e), a.volume = Math.min(1, e), d >= T && (clearInterval(A), A = null, i.pause(), i.currentTime = 0, i.volume = 1, g(), D.value = !1, isFinite(m().duration) && m().duration > 0 && (C.value = m().duration), U());
		}, c);
	}
	async function U() {
		if (!t.gaplessEnabled || !O.value) return;
		let e = _.value[b.value + 1];
		if (!e) return;
		let n = await M(e);
		if (n === "") return;
		let r = h();
		r.preload = "auto", l(r, n);
	}
	function W(e) {
		I++, j(), _.value = [...e], y.value = null, b.value = -1, x.value = !1, S.value = 0, C.value = 0, E.value = null;
	}
	async function G(e) {
		if (e) {
			let t = _.value.findIndex((t) => t.id === e.id);
			if (t === -1) return;
			if (y.value?.id === e.id) {
				let e = ++I;
				await L(m(), e);
				return;
			}
			await R(t);
		} else if (y.value) {
			let e = ++I;
			await L(m(), e);
		} else _.value.length > 0 && await R(0);
	}
	function K() {
		I++, m().pause(), x.value = !1;
	}
	async function q() {
		x.value ? K() : await G();
	}
	function J() {
		j(), I++, f().pause(), p().pause(), f().src = "", p().src = "", s.set(f(), ""), s.set(p(), ""), x.value = !1, S.value = 0, C.value = 0, y.value = null, b.value = -1;
	}
	async function Y() {
		O.value && await z(b.value + 1);
	}
	async function X() {
		k.value && await R(b.value - 1);
	}
	function Z(e) {
		isFinite(e) && e >= 0 && (m().currentTime = e, S.value = e);
	}
	function Q() {
		j(), n.value && (n.value.pause(), n.value.src = "", s.set(n.value, "")), a.value && (a.value.pause(), a.value.src = "", s.set(a.value, ""));
	}
	return {
		queue: _,
		currentTrack: y,
		currentIndex: b,
		playing: x,
		position: S,
		duration: C,
		loading: w,
		error: E,
		crossfading: D,
		hasNext: O,
		hasPrev: k,
		loadTracks: W,
		play: G,
		pause: K,
		toggle: q,
		stop: J,
		next: Y,
		previous: X,
		seek: Z,
		dispose: Q
	};
}
// src/components/MusicTrackList.vue?vue&type=script&setup=true&lang.ts
var D = {
	class: "track-list",
	role: "list"
}, O = {
	key: 0,
	class: "track-list__loading"
}, k = {
	key: 1,
	class: "track-list__empty",
	role: "status"
}, A = { class: "track-list__empty-text" }, j = ["aria-label", "onClick"], M = { class: "track-row__num" }, N = { class: "track-row__title" }, P = { class: "track-row__duration" }, F = /*#__PURE__*/ e(/* @__PURE__ */ h({
	__name: "MusicTrackList",
	props: {
		tracks: {},
		playingTrackId: {},
		loading: { type: Boolean }
	},
	emits: ["play"],
	setup(e, { emit: r }) {
		let i = r, { t: a } = n();
		function c(e) {
			return `${Math.floor(e / 60)}:${(e % 60).toString().padStart(2, "0")}`;
		}
		return (n, r) => (_(), d("div", D, [e.loading && e.tracks.length === 0 ? (_(), d("div", O, [(_(), d(s, null, y(8, (e) => f("div", {
			key: e,
			class: "track-skel",
			role: "listitem"
		}, [
			m(o, {
				variant: "circle",
				width: "28px"
			}),
			m(o, { variant: "text" }),
			m(o, { variant: "text" }),
			m(o, { variant: "text" })
		])), 64))])) : e.tracks.length === 0 ? (_(), d("div", k, [m(t, {
			name: "music",
			class: "track-list__empty-icon"
		}), f("p", A, b(x(a)("music.noTracks")), 1)])) : (_(!0), d(s, { key: 2 }, y(e.tracks, (n) => (_(), d("div", {
			key: n.id,
			class: g(["track-row", { "is-playing": e.playingTrackId === n.id }]),
			role: "listitem"
		}, [
			f("button", {
				type: "button",
				class: "track-row__play",
				"aria-label": e.playingTrackId === n.id ? x(a)("music.pause") : x(a)("music.play"),
				onClick: (e) => i("play", n)
			}, [m(t, {
				name: e.playingTrackId === n.id ? "pause" : "play",
				class: "track-row__play-icon"
			}, null, 8, ["name"])], 8, j),
			f("span", M, [e.playingTrackId !== n.id && n.trackNumber !== null ? (_(), d(s, { key: 0 }, [p(b(n.trackNumber), 1)], 64)) : u("", !0)]),
			f("span", N, b(n.title), 1),
			f("span", P, b(c(n.durationSecs)), 1)
		], 2))), 128))]));
	}
}), [["__scopeId", "data-v-e083cbb9"]]), I = ["aria-label"], L = ["disabled", "aria-label"], R = ["disabled", "aria-label"], z = {
	class: "music-pager__info",
	"data-nav": "info",
	role: "status",
	"aria-live": "polite",
	"aria-atomic": "true"
}, B = { class: "music-pager__range" }, V = {
	key: 0,
	class: "music-pager__jump"
}, H = { class: "music-pager__jump-label" }, U = [
	"value",
	"disabled",
	"aria-controls"
], W = ["value", "aria-current"], G = ["disabled", "aria-label"], K = ["disabled", "aria-label"], q = 1e3, J = /*#__PURE__*/ e(/* @__PURE__ */ h({
	__name: "MusicPager",
	props: {
		offset: {},
		limit: {},
		total: {},
		label: { default: void 0 },
		controls: { default: void 0 },
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["go"],
	setup(e, { emit: r }) {
		let i = e, a = r, { t: o } = n(), l = c(() => i.limit > 0 ? Math.floor(i.limit) : 1), h = c(() => i.total > 0 ? Math.floor(i.total) : 0), g = c(() => Math.max(1, Math.ceil(h.value / l.value))), v = c(() => Math.min(g.value, Math.max(1, Math.floor(i.offset / l.value) + 1))), S = c(() => v.value > 1), C = c(() => v.value < g.value), w = c(() => g.value > 1 && g.value <= q), T = c(() => h.value === 0 ? 0 : (v.value - 1) * l.value + 1), E = c(() => Math.min(v.value * l.value, h.value)), D = c(() => i.label === void 0 || i.label === "" ? o("music.pagination") : o("music.paginationOf", { label: i.label }));
		function O(e) {
			if (i.disabled) return;
			let t = Math.min(g.value, Math.max(1, Math.floor(e)));
			a("go", (t - 1) * l.value);
		}
		function k(e) {
			let t = Number(e.target.value);
			Number.isFinite(t) && O(t);
		}
		return (n, r) => g.value > 1 ? (_(), d("nav", {
			key: 0,
			class: "music-pager",
			"aria-label": D.value
		}, [
			f("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: e.disabled || !S.value,
				"aria-label": x(o)("music.firstPage"),
				"data-nav": "first",
				onClick: r[0] ||= (e) => O(1)
			}, [m(t, {
				name: "chevrons-left",
				class: "music-pager__icon"
			})], 8, L),
			f("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: e.disabled || !S.value,
				"aria-label": x(o)("music.prevPage"),
				"data-nav": "prev",
				onClick: r[1] ||= (e) => O(v.value - 1)
			}, [m(t, {
				name: "chevron-left",
				class: "music-pager__icon"
			})], 8, R),
			f("span", z, [p(b(x(o)("music.pageOf", {
				page: v.value,
				pages: g.value
			})) + " ", 1), f("span", B, " · " + b(x(o)("music.showingRange", {
				from: T.value.toLocaleString(),
				to: E.value.toLocaleString(),
				total: h.value.toLocaleString()
			})), 1)]),
			w.value ? (_(), d("label", V, [f("span", H, b(x(o)("music.jumpToPage")), 1), f("select", {
				class: "music-pager__select",
				value: v.value,
				disabled: e.disabled,
				"aria-controls": e.controls,
				"data-nav": "jump",
				onChange: k
			}, [(_(!0), d(s, null, y(g.value, (e) => (_(), d("option", {
				key: e,
				value: e,
				"aria-current": e === v.value ? "page" : void 0
			}, b(e), 9, W))), 128))], 40, U)])) : u("", !0),
			f("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: e.disabled || !C.value,
				"aria-label": x(o)("music.nextPage"),
				"data-nav": "next",
				onClick: r[2] ||= (e) => O(v.value + 1)
			}, [m(t, {
				name: "chevron-right",
				class: "music-pager__icon"
			})], 8, G),
			f("button", {
				type: "button",
				class: "music-pager__btn",
				disabled: e.disabled || !C.value,
				"aria-label": x(o)("music.lastPage"),
				"data-nav": "last",
				onClick: r[3] ||= (e) => O(g.value)
			}, [m(t, {
				name: "chevrons-right",
				class: "music-pager__icon"
			})], 8, K)
		], 8, I)) : u("", !0);
	}
}), [["__scopeId", "data-v-7bd54de3"]]), Y = { class: "album-card" }, X = { class: "album-card__cover-wrap" }, Z = ["src", "alt"], Q = {
	key: 1,
	class: "album-card__placeholder"
}, $ = { class: "album-card__info" }, ee = { class: "album-card__title" }, te = { class: "album-card__meta" }, ne = { class: "album-card__year" }, re = {
	class: "album-card__tracks",
	"data-count": "tracks"
}, ie = [
	"href",
	"aria-label",
	"onClick"
], ae = ["aria-label"], oe = /*#__PURE__*/ e(/* @__PURE__ */ h({
	__name: "MusicAlbumCard",
	props: {
		album: {},
		to: {}
	},
	emits: ["click"],
	setup(e) {
		let r = e, i = w(), { t: o } = n(), { imgSrc: s } = a(), u = c(() => {
			let e = r.album.totalTracks ?? 0;
			return o("music.tracksTotal", { count: e.toLocaleString() });
		});
		function p(e) {
			return e ? String(e) : "—";
		}
		return (n, r) => (_(), d("article", Y, [
			f("div", X, [e.album.albumArtUrl ? (_(), d("img", {
				key: 0,
				src: x(s)(e.album.albumArtUrl),
				alt: e.album.title,
				class: "album-card__cover",
				loading: "lazy"
			}, null, 8, Z)) : (_(), d("div", Q, [m(t, {
				name: "image",
				class: "album-card__placeholder-icon"
			})]))]),
			f("div", $, [f("span", ee, b(e.album.title), 1), f("span", te, [
				f("span", ne, b(p(e.album.year)), 1),
				r[1] ||= f("span", {
					class: "album-card__dot",
					"aria-hidden": "true"
				}, "·", -1),
				f("span", re, b(u.value), 1)
			])]),
			e.to && x(i) ? (_(), l(x(C), {
				key: 0,
				to: e.to,
				custom: ""
			}, {
				default: S(({ href: t, navigate: n }) => [f("a", {
					href: t,
					class: "album-card__link",
					"aria-label": e.album.title,
					onClick: n
				}, null, 8, ie)]),
				_: 1
			}, 8, ["to"])) : (_(), d("button", {
				key: 1,
				type: "button",
				class: "album-card__link",
				"aria-label": e.album.title,
				onClick: r[0] ||= (t) => n.$emit("click", e.album)
			}, null, 8, ae))
		]));
	}
}), [["__scopeId", "data-v-cbf27ac8"]]);
export { E as i, J as n, F as r, oe as t };

//# sourceMappingURL=MusicAlbumCard-BfQsyhsk.js.map