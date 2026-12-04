import { n as e } from "./useMessages-Cv_c630o.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { d as n, f as r } from "./messages-otwvvF1J.js";
import { computed as i, createBlock as a, createElementBlock as o, createElementVNode as s, createVNode as c, defineComponent as l, openBlock as u, toDisplayString as d, unref as f, withCtx as p } from "vue";
import { RouterLink as m, useRouter as h } from "vue-router";
// src/components/MusicAlbumCard.vue?vue&type=script&setup=true&lang.ts
var g = { class: "album-card" }, _ = { class: "album-card__cover-wrap" }, v = ["src", "alt"], y = {
	key: 1,
	class: "album-card__placeholder"
}, b = { class: "album-card__info" }, x = { class: "album-card__title" }, S = { class: "album-card__meta" }, C = { class: "album-card__year" }, w = {
	class: "album-card__tracks",
	"data-count": "tracks"
}, T = [
	"href",
	"aria-label",
	"onClick"
], E = ["aria-label"], D = /*#__PURE__*/ r(/* @__PURE__ */ l({
	__name: "MusicAlbumCard",
	props: {
		album: {},
		to: {}
	},
	emits: ["click"],
	setup(r) {
		let l = r, D = h(), { t: O } = e(), { imgSrc: k } = t(), A = i(() => {
			let e = l.album.totalTracks ?? 0;
			return O("music.tracksTotal", {
				count: e,
				total: e.toLocaleString()
			});
		});
		function j(e) {
			return e ? String(e) : "—";
		}
		return (e, t) => (u(), o("article", g, [
			s("div", _, [r.album.albumArtUrl ? (u(), o("img", {
				key: 0,
				src: f(k)(r.album.albumArtUrl),
				alt: r.album.title,
				class: "album-card__cover",
				loading: "lazy"
			}, null, 8, v)) : (u(), o("div", y, [c(n, {
				name: "image",
				class: "album-card__placeholder-icon"
			})]))]),
			s("div", b, [s("span", x, d(r.album.title), 1), s("span", S, [
				s("span", C, d(j(r.album.year)), 1),
				t[1] ||= s("span", {
					class: "album-card__dot",
					"aria-hidden": "true"
				}, "·", -1),
				s("span", w, d(A.value), 1)
			])]),
			r.to && f(D) ? (u(), a(f(m), {
				key: 0,
				to: r.to,
				custom: ""
			}, {
				default: p(({ href: e, navigate: t }) => [s("a", {
					href: e,
					class: "album-card__link",
					"aria-label": r.album.title,
					onClick: t
				}, null, 8, T)]),
				_: 1
			}, 8, ["to"])) : (u(), o("button", {
				key: 1,
				type: "button",
				class: "album-card__link",
				"aria-label": r.album.title,
				onClick: t[0] ||= (t) => e.$emit("click", r.album)
			}, null, 8, E))
		]));
	}
}), [["__scopeId", "data-v-341150dd"]]);
export { D as t };

//# sourceMappingURL=MusicAlbumCard-5x9-6rrx.js.map