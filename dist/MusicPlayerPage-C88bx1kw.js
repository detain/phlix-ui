import { n as e } from "./useMessages-ToYaSjFX.js";
import { n as t, r as n } from "./useApiBase-DXTBY90j.js";
import { t as r } from "./useMusicPlayer-BLxQqG7m.js";
import { d as i, f as a } from "./messages-Ca6dwCDv.js";
import { Fragment as o, computed as s, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createStaticVNode as ee, createTextVNode as te, createVNode as f, defineComponent as p, normalizeClass as m, normalizeStyle as h, onUnmounted as g, openBlock as _, ref as ne, renderList as v, toDisplayString as y, unref as b } from "vue";
// src/pages/MusicPlayerPage.vue?vue&type=script&setup=true&lang.ts
var x = { class: "player-page" }, S = { class: "player-layout" }, C = { class: "player-main" }, w = { class: "player-info" }, T = { class: "player-track-name" }, E = {
	key: 0,
	class: "player-error",
	role: "alert"
}, D = { class: "player-progress" }, O = { class: "progress-time" }, k = { class: "progress-bar" }, A = [
	"max",
	"value",
	"aria-label"
], j = { class: "progress-time" }, M = { class: "player-controls" }, N = ["aria-label", "title"], P = ["disabled", "aria-label"], F = ["aria-label"], I = ["disabled", "aria-label"], L = ["aria-label", "title"], re = { class: "player-volume" }, R = ["aria-label", "title"], z = ["value", "aria-label"], B = { class: "player-queue" }, V = { class: "player-queue__title" }, H = {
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
}, Y = { class: "sr-only" }, X = /*#__PURE__*/ a(/* @__PURE__ */ p({
	__name: "MusicPlayerPage",
	setup(a) {
		let { t: p } = e(), X = t(), ie = n(), Z = r({
			apiBase: () => X.value,
			streamBase: () => ie.value || X.value
		});
		g(() => Z.dispose());
		let Q = ne(!1);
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
		let le = s(() => Z.repeatMode.value === "one" ? "repeat-1" : "repeat"), ue = s(() => Z.muted.value || Z.volume.value === 0 ? "mute" : Z.volume.value < .5 ? "volume-low" : "volume");
		return (e, t) => (_(), u("div", x, [d("div", S, [d("main", C, [
			t[6] ||= ee("<div class=\"player-artwork\" data-v-ba8e9c55><svg viewBox=\"0 0 100 100\" class=\"album-icon\" data-v-ba8e9c55><rect x=\"10\" y=\"10\" width=\"80\" height=\"80\" rx=\"5\" fill=\"#3b2d5c\" data-v-ba8e9c55></rect><rect x=\"25\" y=\"25\" width=\"50\" height=\"50\" rx=\"3\" fill=\"#6b4d8a\" data-v-ba8e9c55></rect><circle cx=\"50\" cy=\"50\" r=\"12\" fill=\"#3b2d5c\" data-v-ba8e9c55></circle><circle cx=\"50\" cy=\"50\" r=\"4\" fill=\"#6b4d8a\" data-v-ba8e9c55></circle></svg></div>", 1),
			d("div", w, [
				d("h2", T, y(b(Z).currentTrack.value?.title ?? b(p)("player.selectTrack")), 1),
				t[4] ||= d("p", { class: "player-artist-name" }, "—", -1),
				t[5] ||= d("p", { class: "player-album-name" }, "—", -1)
			]),
			b(Z).error.value ? (_(), u("div", E, [f(i, {
				name: "alert-circle",
				class: "player-error__icon"
			}), d("span", null, y(b(p)("music.streamError")), 1)])) : l("", !0),
			d("div", D, [
				d("span", O, y($(b(Z).position.value)), 1),
				d("div", k, [d("div", {
					class: "progress-fill",
					style: h({ width: b(Z).duration.value > 0 ? `${b(Z).position.value / b(Z).duration.value * 100}%` : "0%" })
				}, null, 4), d("input", {
					type: "range",
					class: "progress-seek",
					min: "0",
					max: b(Z).duration.value || 0,
					value: b(Z).position.value,
					"aria-label": b(p)("music.seek"),
					onInput: se
				}, null, 40, A)]),
				d("span", j, y($(b(Z).duration.value)), 1)
			]),
			d("div", M, [
				d("button", {
					type: "button",
					class: m(["control-btn", { "is-active": Q.value }]),
					"aria-label": b(p)("player.shuffle"),
					title: b(p)("player.shuffle"),
					onClick: ae
				}, [f(i, {
					name: "shuffle",
					class: "control-btn__icon"
				})], 10, N),
				d("button", {
					type: "button",
					class: "control-btn",
					disabled: !b(Z).hasPrev.value,
					"aria-label": b(p)("music.previous"),
					onClick: t[0] ||= (e) => b(Z).previous()
				}, [f(i, {
					name: "skip-back",
					class: "control-btn__icon"
				})], 8, P),
				d("button", {
					type: "button",
					class: "control-btn control-btn--play",
					"aria-label": b(Z).playing.value ? b(p)("music.pause") : b(p)("music.play"),
					onClick: t[1] ||= (e) => b(Z).toggle()
				}, [f(i, {
					name: b(Z).playing.value ? "pause" : "play",
					class: "control-btn__icon control-btn__icon--lg"
				}, null, 8, ["name"])], 8, F),
				d("button", {
					type: "button",
					class: "control-btn",
					disabled: !b(Z).hasNext.value,
					"aria-label": b(p)("music.next"),
					onClick: t[2] ||= (e) => b(Z).next()
				}, [f(i, {
					name: "skip-forward",
					class: "control-btn__icon"
				})], 8, I),
				d("button", {
					type: "button",
					class: m(["control-btn", { "is-active": b(Z).repeatMode.value !== "off" }]),
					"aria-label": b(p)("player.repeat"),
					title: b(p)("player.repeat"),
					onClick: oe
				}, [f(i, {
					name: le.value,
					class: "control-btn__icon"
				}, null, 8, ["name"])], 10, L)
			]),
			d("div", re, [d("button", {
				type: "button",
				class: "volume-btn",
				"aria-label": b(Z).muted.value ? b(p)("player.unmute") : b(p)("player.mute"),
				title: b(Z).muted.value ? b(p)("player.unmute") : b(p)("player.mute"),
				onClick: t[3] ||= (e) => b(Z).toggleMute()
			}, [f(i, {
				name: ue.value,
				class: "volume-btn__icon"
			}, null, 8, ["name"])], 8, R), d("input", {
				type: "range",
				class: "volume-slider",
				min: "0",
				max: "100",
				value: Math.round(b(Z).volume.value * 100),
				"aria-label": b(p)("player.volume"),
				onInput: ce
			}, null, 40, z)])
		]), d("aside", B, [d("h3", V, y(b(p)("player.queue")), 1), b(Z).queue.value.length === 0 ? (_(), u("div", H, [f(i, {
			name: "list-music",
			class: "player-queue__empty-icon"
		}), d("p", null, y(b(p)("player.queueEmpty")), 1)])) : (_(), u("ul", U, [(_(!0), u(o, null, v(b(Z).queue.value, (e, t) => (_(), u("li", {
			key: e.id,
			class: m(["queue-item", {
				"is-current": b(Z).currentIndex.value === t,
				"is-playing": b(Z).currentIndex.value === t && b(Z).playing.value
			}]),
			role: "listitem"
		}, [
			d("span", W, [b(Z).currentIndex.value === t ? b(Z).playing.value ? (_(), c(i, {
				key: 1,
				name: "play",
				class: "queue-item__playing-icon"
			})) : (_(), c(i, {
				key: 2,
				name: "pause",
				class: "queue-item__playing-icon"
			})) : (_(), u(o, { key: 0 }, [te(y(t + 1), 1)], 64))]),
			d("span", G, y(e.title), 1),
			d("span", K, y($(e.durationSecs)), 1),
			d("button", {
				type: "button",
				class: "queue-item__remove",
				"aria-label": b(p)("player.removeFromQueue"),
				onClick: (t) => b(Z).removeTrack(e.id)
			}, [f(i, {
				name: "x",
				class: "queue-item__remove-icon"
			})], 8, q)
		], 2))), 128))]))])]), b(Z).loading.value ? (_(), u("div", J, [t[7] ||= d("div", { class: "player-loading__spinner" }, null, -1), d("span", Y, y(b(p)("music.loading")), 1)])) : l("", !0)]));
	}
}), [["__scopeId", "data-v-ba8e9c55"]]);
export { X as default };

//# sourceMappingURL=MusicPlayerPage-C88bx1kw.js.map