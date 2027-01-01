import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as o, createVNode as s, defineComponent as c, normalizeClass as l, normalizeStyle as u, onUnmounted as d, openBlock as f, ref as te, renderList as ne, toDisplayString as p, unref as m } from "vue";
import { n as h } from "./useMessages-DQ3mfOpP.js";
import { n as g, r as _ } from "./useApiBase-BXD5Hbq6.js";
import { t as v } from "./useMusicPlayer-BCRd_PJ4.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as b } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/MusicPlayerPage.vue?vue&type=script&setup=true&lang.ts
var x = { class: "player-page" }, S = { class: "player-layout" }, C = { class: "player-main" }, w = { class: "player-info" }, T = { class: "player-track-name" }, E = {
	key: 0,
	class: "player-error",
	role: "alert"
}, D = { class: "player-progress" }, O = { class: "progress-time" }, k = { class: "progress-bar" }, A = [
	"max",
	"value",
	"aria-label"
], j = { class: "progress-time" }, M = { class: "player-controls" }, N = ["aria-label", "title"], P = ["disabled", "aria-label"], F = ["aria-label"], re = ["disabled", "aria-label"], I = ["aria-label", "title"], L = { class: "player-volume" }, R = ["aria-label", "title"], z = ["value", "aria-label"], B = { class: "player-queue" }, V = { class: "player-queue__title" }, H = {
	key: 0,
	class: "player-queue__empty"
}, U = {
	key: 1,
	class: "queue-list",
	role: "list"
}, W = { class: "queue-item__num" }, G = { class: "queue-item__title" }, K = { class: "queue-item__duration" }, q = ["aria-label", "onClick"], J = {
	key: 0,
	class: "player-loading",
	role: "status",
	"aria-live": "polite"
}, Y = { class: "sr-only" }, X = /*#__PURE__*/ b(/* @__PURE__ */ c({
	__name: "MusicPlayerPage",
	setup(c) {
		let { t: b } = h(), X = g(), ie = _(), Z = v({
			apiBase: () => X.value,
			streamBase: () => ie.value || X.value
		});
		d(() => Z.dispose());
		let Q = te(!1);
		function ae() {
			if (Q.value = !Q.value, Q.value) {
				let e = Z.currentTrack.value, t = Z.queue.value.filter((t) => t.id !== e?.id);
				for (let e = t.length - 1; e > 0; e--) {
					let n = Math.floor(Math.random() * (e + 1));
					[t[e], t[n]] = [t[n], t[e]];
				}
				if (e) {
					let n = Z.playing.value;
					Z.loadTracks([e, ...t]), n && Z.play();
				}
			}
		}
		function oe() {
			let e = Z.repeatMode.value;
			Z.setRepeatMode(e === "off" ? "all" : e === "all" ? "one" : "off");
		}
		function $(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		function se(e) {
			let t = Number(e.target.value);
			Z.seek(t);
		}
		function ce(e) {
			let t = Number(e.target.value) / 100;
			Z.setVolume(t);
		}
		let le = t(() => Z.repeatMode.value === "one" ? "repeat-1" : "repeat"), ue = t(() => Z.muted.value || Z.volume.value === 0 ? "mute" : Z.volume.value < .5 ? "volume-low" : "volume");
		return (t, c) => (f(), i("div", x, [a("div", S, [a("main", C, [
			c[6] ||= ee("<div class=\"player-artwork\" data-v-eadf7c1b><svg viewBox=\"0 0 100 100\" class=\"album-icon\" data-v-eadf7c1b><rect x=\"10\" y=\"10\" width=\"80\" height=\"80\" rx=\"5\" fill=\"#3b2d5c\" data-v-eadf7c1b></rect><rect x=\"25\" y=\"25\" width=\"50\" height=\"50\" rx=\"3\" fill=\"#6b4d8a\" data-v-eadf7c1b></rect><circle cx=\"50\" cy=\"50\" r=\"12\" fill=\"#3b2d5c\" data-v-eadf7c1b></circle><circle cx=\"50\" cy=\"50\" r=\"4\" fill=\"#6b4d8a\" data-v-eadf7c1b></circle></svg></div>", 1),
			a("div", w, [
				a("h2", T, p(m(Z).currentTrack.value?.title ?? m(b)("player.selectTrack")), 1),
				c[4] ||= a("p", { class: "player-artist-name" }, "—", -1),
				c[5] ||= a("p", { class: "player-album-name" }, "—", -1)
			]),
			m(Z).error.value ? (f(), i("div", E, [s(y, {
				name: "alert-circle",
				class: "player-error__icon"
			}), a("span", null, p(m(b)("music.streamError")), 1)])) : r("", !0),
			a("div", D, [
				a("span", O, p($(m(Z).position.value)), 1),
				a("div", k, [a("div", {
					class: "progress-fill",
					style: u({ width: m(Z).duration.value > 0 ? `${m(Z).position.value / m(Z).duration.value * 100}%` : "0%" })
				}, null, 4), a("input", {
					type: "range",
					class: "progress-seek",
					min: "0",
					max: m(Z).duration.value || 0,
					value: m(Z).position.value,
					"aria-label": m(b)("music.seek"),
					onInput: se
				}, null, 40, A)]),
				a("span", j, p($(m(Z).duration.value)), 1)
			]),
			a("div", M, [
				a("button", {
					type: "button",
					class: l(["control-btn", { "is-active": Q.value }]),
					"aria-label": m(b)("player.shuffle"),
					title: m(b)("player.shuffle"),
					onClick: ae
				}, [s(y, {
					name: "shuffle",
					class: "control-btn__icon"
				})], 10, N),
				a("button", {
					type: "button",
					class: "control-btn",
					disabled: !m(Z).hasPrev.value,
					"aria-label": m(b)("music.previous"),
					onClick: c[0] ||= (e) => m(Z).previous()
				}, [s(y, {
					name: "skip-back",
					class: "control-btn__icon"
				})], 8, P),
				a("button", {
					type: "button",
					class: "control-btn control-btn--play",
					"aria-label": m(Z).playing.value ? m(b)("music.pause") : m(b)("music.play"),
					onClick: c[1] ||= (e) => m(Z).toggle()
				}, [s(y, {
					name: m(Z).playing.value ? "pause" : "play",
					class: "control-btn__icon control-btn__icon--lg"
				}, null, 8, ["name"])], 8, F),
				a("button", {
					type: "button",
					class: "control-btn",
					disabled: !m(Z).hasNext.value,
					"aria-label": m(b)("music.next"),
					onClick: c[2] ||= (e) => m(Z).next()
				}, [s(y, {
					name: "skip-forward",
					class: "control-btn__icon"
				})], 8, re),
				a("button", {
					type: "button",
					class: l(["control-btn", { "is-active": m(Z).repeatMode.value !== "off" }]),
					"aria-label": m(b)("player.repeat"),
					title: m(b)("player.repeat"),
					onClick: oe
				}, [s(y, {
					name: le.value,
					class: "control-btn__icon"
				}, null, 8, ["name"])], 10, I)
			]),
			a("div", L, [a("button", {
				type: "button",
				class: "volume-btn",
				"aria-label": m(Z).muted.value ? m(b)("player.unmute") : m(b)("player.mute"),
				title: m(Z).muted.value ? m(b)("player.unmute") : m(b)("player.mute"),
				onClick: c[3] ||= (e) => m(Z).toggleMute()
			}, [s(y, {
				name: ue.value,
				class: "volume-btn__icon"
			}, null, 8, ["name"])], 8, R), a("input", {
				type: "range",
				class: "volume-slider",
				min: "0",
				max: "100",
				value: Math.round(m(Z).volume.value * 100),
				"aria-label": m(b)("player.volume"),
				onInput: ce
			}, null, 40, z)])
		]), a("aside", B, [a("h3", V, p(m(b)("player.queue")), 1), m(Z).queue.value.length === 0 ? (f(), i("div", H, [s(y, {
			name: "list-music",
			class: "player-queue__empty-icon"
		}), a("p", null, p(m(b)("player.queueEmpty")), 1)])) : (f(), i("ul", U, [(f(!0), i(e, null, ne(m(Z).queue.value, (t, r) => (f(), i("li", {
			key: t.id,
			class: l(["queue-item", {
				"is-current": m(Z).currentIndex.value === r,
				"is-playing": m(Z).currentIndex.value === r && m(Z).playing.value
			}]),
			role: "listitem"
		}, [
			a("span", W, [m(Z).currentIndex.value === r ? m(Z).playing.value ? (f(), n(y, {
				key: 1,
				name: "play",
				class: "queue-item__playing-icon"
			})) : (f(), n(y, {
				key: 2,
				name: "pause",
				class: "queue-item__playing-icon"
			})) : (f(), i(e, { key: 0 }, [o(p(r + 1), 1)], 64))]),
			a("span", G, p(t.title), 1),
			a("span", K, p($(t.durationSecs)), 1),
			a("button", {
				type: "button",
				class: "queue-item__remove",
				"aria-label": m(b)("player.removeFromQueue"),
				onClick: (e) => m(Z).removeTrack(t.id)
			}, [s(y, {
				name: "x",
				class: "queue-item__remove-icon"
			})], 8, q)
		], 2))), 128))]))])]), m(Z).loading.value ? (f(), i("div", J, [c[7] ||= a("div", { class: "player-loading__spinner" }, null, -1), a("span", Y, p(m(b)("music.loading")), 1)])) : r("", !0)]));
	}
}), [["__scopeId", "data-v-eadf7c1b"]]);
export { X as default };

//# sourceMappingURL=MusicPlayerPage-CxBleW40.js.map