import { d as e, f as t } from "./messages-otwvvF1J.js";
import { t as n } from "./Skeleton-BA2JbByw.js";
import { n as r } from "./useMessages-Cv_c630o.js";
import { Fragment as i, createCommentVNode as a, createElementBlock as o, createElementVNode as s, createTextVNode as c, createVNode as l, defineComponent as u, normalizeClass as d, openBlock as f, renderList as p, toDisplayString as m, unref as h } from "vue";
// src/components/MusicTrackList.vue?vue&type=script&setup=true&lang.ts
var g = {
	class: "track-list",
	role: "list"
}, _ = {
	key: 0,
	class: "track-list__loading"
}, v = {
	key: 1,
	class: "track-list__empty",
	role: "status"
}, y = { class: "track-list__empty-text" }, b = ["aria-label", "onClick"], x = { class: "track-row__num" }, S = { class: "track-row__title" }, C = { class: "track-row__duration" }, w = /*#__PURE__*/ t(/* @__PURE__ */ u({
	__name: "MusicTrackList",
	props: {
		tracks: {},
		playingTrackId: {},
		loading: { type: Boolean }
	},
	emits: ["play"],
	setup(t, { emit: u }) {
		let w = u, { t: T } = r();
		function E(e) {
			return `${Math.floor(e / 60)}:${(e % 60).toString().padStart(2, "0")}`;
		}
		return (r, u) => (f(), o("div", g, [t.loading && t.tracks.length === 0 ? (f(), o("div", _, [(f(), o(i, null, p(8, (e) => s("div", {
			key: e,
			class: "track-skel",
			role: "listitem"
		}, [
			l(n, {
				variant: "circle",
				width: "28px"
			}),
			l(n, { variant: "text" }),
			l(n, { variant: "text" }),
			l(n, { variant: "text" })
		])), 64))])) : t.tracks.length === 0 ? (f(), o("div", v, [l(e, {
			name: "music",
			class: "track-list__empty-icon"
		}), s("p", y, m(h(T)("music.noTracks")), 1)])) : (f(!0), o(i, { key: 2 }, p(t.tracks, (n) => (f(), o("div", {
			key: n.id,
			class: d(["track-row", { "is-playing": t.playingTrackId === n.id }]),
			role: "listitem"
		}, [
			s("button", {
				type: "button",
				class: "track-row__play",
				"aria-label": t.playingTrackId === n.id ? h(T)("music.pause") : h(T)("music.play"),
				onClick: (e) => w("play", n)
			}, [l(e, {
				name: t.playingTrackId === n.id ? "pause" : "play",
				class: "track-row__play-icon"
			}, null, 8, ["name"])], 8, b),
			s("span", x, [t.playingTrackId !== n.id && n.trackNumber !== null ? (f(), o(i, { key: 0 }, [c(m(n.trackNumber), 1)], 64)) : a("", !0)]),
			s("span", S, m(n.title), 1),
			s("span", C, m(E(n.durationSecs)), 1)
		], 2))), 128))]));
	}
}), [["__scopeId", "data-v-e083cbb9"]]);
export { w as t };

//# sourceMappingURL=MusicTrackList-BT-GE2-0.js.map