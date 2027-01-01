import { computed as e, createBlock as t, createElementBlock as n, createElementVNode as r, createVNode as i, defineComponent as a, openBlock as o, toDisplayString as s, unref as c, withCtx as l } from "vue";
import { RouterLink as u, useRouter as d } from "vue-router";
import { n as f } from "./useMessages-jvpG1uPT.js";
import { t as p } from "./useImageSrc-CaP_4WBe.js";
import { t as m } from "./Icon-CW9FfPUX.js";
import { t as h } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
], E = ["aria-label"], D = /*#__PURE__*/ h(/* @__PURE__ */ a({
	__name: "MusicAlbumCard",
	props: {
		album: {},
		to: {}
	},
	emits: ["click"],
	setup(a) {
		let h = a, D = d(), { t: O } = f(), { imgSrc: k } = p(), A = e(() => {
			let e = h.album.totalTracks ?? 0;
			return O("music.tracksTotal", {
				count: e,
				total: e.toLocaleString()
			});
		});
		return (e, d) => {
			var f;
			return o(), n("article", g, [
				r("div", _, [a.album.albumArtUrl ? (o(), n("img", {
					key: 0,
					src: c(k)(a.album.albumArtUrl),
					alt: a.album.title,
					class: "album-card__cover",
					loading: "lazy"
				}, null, 8, v)) : (o(), n("div", y, [i(m, {
					name: "image",
					class: "album-card__placeholder-icon"
				})]))]),
				r("div", b, [r("span", x, s(a.album.title), 1), r("span", S, [
					r("span", C, s((f = a.album.year) ? String(f) : "—"), 1),
					d[1] ||= r("span", {
						class: "album-card__dot",
						"aria-hidden": "true"
					}, "·", -1),
					r("span", w, s(A.value), 1)
				])]),
				a.to && c(D) ? (o(), t(c(u), {
					key: 0,
					to: a.to,
					custom: ""
				}, {
					default: l(({ href: e, navigate: t }) => [r("a", {
						href: e,
						class: "album-card__link",
						"aria-label": a.album.title,
						onClick: t
					}, null, 8, T)]),
					_: 1
				}, 8, ["to"])) : (o(), n("button", {
					key: 1,
					type: "button",
					class: "album-card__link",
					"aria-label": a.album.title,
					onClick: d[0] ||= (t) => e.$emit("click", a.album)
				}, null, 8, E))
			]);
		};
	}
}), [["__scopeId", "data-v-3657c153"]]);
export { D as t };

//# sourceMappingURL=MusicAlbumCard-jUzDxtOc.js.map