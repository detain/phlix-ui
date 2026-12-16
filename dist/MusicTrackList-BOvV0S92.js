import { Fragment as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineComponent as o, normalizeClass as s, openBlock as c, renderList as l, toDisplayString as u, unref as d } from "vue";
import { d as f, f as p } from "./messages-DNOvS52D.js";
import { t as m } from "./Skeleton-DcwNpP2V.js";
import { n as h } from "./useMessages-CyjUQgsH.js";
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
}, y = { class: "track-list__empty-text" }, b = ["aria-label", "onClick"], x = { class: "track-row__num" }, S = { class: "track-row__title" }, C = { class: "track-row__duration" }, w = /*#__PURE__*/ p(/* @__PURE__ */ o({
	__name: "MusicTrackList",
	props: {
		tracks: {},
		playingTrackId: {},
		loading: { type: Boolean }
	},
	emits: ["play"],
	setup(o, { emit: p }) {
		let w = p, { t: T } = h();
		return (p, h) => (c(), n("div", g, [o.loading && o.tracks.length === 0 ? (c(), n("div", _, [(c(), n(e, null, l(8, (e) => r("div", {
			key: e,
			class: "track-skel",
			role: "listitem"
		}, [
			a(m, {
				variant: "circle",
				width: "28px"
			}),
			a(m, { variant: "text" }),
			a(m, { variant: "text" }),
			a(m, { variant: "text" })
		])), 64))])) : o.tracks.length === 0 ? (c(), n("div", v, [a(f, {
			name: "music",
			class: "track-list__empty-icon"
		}), r("p", y, u(d(T)("music.noTracks")), 1)])) : (c(!0), n(e, { key: 2 }, l(o.tracks, (l) => {
			var p;
			return c(), n("div", {
				key: l.id,
				class: s(["track-row", { "is-playing": o.playingTrackId === l.id }]),
				role: "listitem"
			}, [
				r("button", {
					type: "button",
					class: "track-row__play",
					"aria-label": o.playingTrackId === l.id ? d(T)("music.pause") : d(T)("music.play"),
					onClick: (e) => w("play", l)
				}, [a(f, {
					name: o.playingTrackId === l.id ? "pause" : "play",
					class: "track-row__play-icon"
				}, null, 8, ["name"])], 8, b),
				r("span", x, [o.playingTrackId !== l.id && l.trackNumber !== null ? (c(), n(e, { key: 0 }, [i(u(l.trackNumber), 1)], 64)) : t("", !0)]),
				r("span", S, u(l.title), 1),
				r("span", C, u((p = l.durationSecs, `${Math.floor(p / 60)}:${(p % 60).toString().padStart(2, "0")}`)), 1)
			], 2);
		}), 128))]));
	}
}), [["__scopeId", "data-v-e083cbb9"]]);
export { w as t };

//# sourceMappingURL=MusicTrackList-BOvV0S92.js.map