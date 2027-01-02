import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, normalizeClass as u, normalizeStyle as d, onBeforeUnmount as f, onMounted as ee, onUnmounted as te, openBlock as p, ref as m, renderList as h, toDisplayString as g, unref as _, withCtx as v } from "vue";
import { n as y } from "./useMessages-du0UkR0w.js";
import { n as ne, r as re } from "./useApiBase-BXD5Hbq6.js";
import { t as ie } from "./useMusicPlayer-DoJsEYY3.js";
import { t as b } from "./Icon-CW9FfPUX.js";
import { t as ae } from "./Sheet-B4yf3fy4.js";
import { t as x } from "./IconButton-8aotsTxz.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { n as oe } from "./useQuantizedSeconds-C5zXCART.js";
// src/components/player/QueueList.vue?vue&type=script&setup=true&lang.ts
var C = {
	key: 0,
	class: "player-queue__empty"
}, w = {
	key: 1,
	class: "queue-list",
	role: "list"
}, T = { class: "queue-item__num" }, E = { class: "queue-item__title" }, D = { class: "queue-item__duration" }, O = /*#__PURE__*/ S(/* @__PURE__ */ l({
	__name: "QueueList",
	props: {
		tracks: {},
		currentIndex: {},
		playing: { type: Boolean }
	},
	emits: ["remove", "move"],
	setup(t, { emit: r }) {
		let o = r, { t: l } = y();
		return (r, d) => t.tracks.length === 0 ? (p(), i("div", C, [c(b, {
			name: "list-music",
			class: "player-queue__empty-icon"
		}), a("p", null, g(_(l)("player.queueEmpty")), 1)])) : (p(), i("ul", w, [(p(!0), i(e, null, h(t.tracks, (r, d) => {
			var f;
			return p(), i("li", {
				key: r.id,
				class: u(["queue-item", {
					"is-current": t.currentIndex === d,
					"is-playing": t.currentIndex === d && t.playing
				}]),
				role: "listitem"
			}, [
				a("span", T, [t.currentIndex === d ? t.playing ? (p(), n(b, {
					key: 1,
					name: "play",
					class: "queue-item__playing-icon"
				})) : (p(), n(b, {
					key: 2,
					name: "pause",
					class: "queue-item__playing-icon"
				})) : (p(), i(e, { key: 0 }, [s(g(d + 1), 1)], 64))]),
				a("span", E, g(r.title), 1),
				a("span", D, g((f = r.durationSecs, !isFinite(f) || f < 0 ? "0:00" : `${Math.floor(f / 60)}:${Math.floor(f % 60).toString().padStart(2, "0")}`)), 1),
				c(x, {
					class: "queue-item__move",
					name: "arrow-up",
					size: "sm",
					label: _(l)("player.moveUp", { title: r.title }),
					disabled: d === 0,
					onClick: (e) => o("move", r.id, -1)
				}, null, 8, [
					"label",
					"disabled",
					"onClick"
				]),
				c(x, {
					class: "queue-item__move",
					name: "arrow-down",
					size: "sm",
					label: _(l)("player.moveDown", { title: r.title }),
					disabled: d === t.tracks.length - 1,
					onClick: (e) => o("move", r.id, 1)
				}, null, 8, [
					"label",
					"disabled",
					"onClick"
				]),
				c(x, {
					class: "queue-item__remove",
					name: "x",
					size: "sm",
					label: _(l)("player.removeFromQueue"),
					onClick: (e) => o("remove", r.id)
				}, null, 8, ["label", "onClick"])
			], 2);
		}), 128))]));
	}
}), [["__scopeId", "data-v-f46373ae"]]), se = { class: "player-page" }, ce = { class: "player-layout" }, le = { class: "player-main" }, ue = { class: "player-info" }, k = { class: "player-track-name" }, A = {
	key: 0,
	class: "player-error",
	role: "alert"
}, j = { class: "player-progress" }, M = { class: "progress-time" }, N = { class: "progress-bar" }, P = [
	"max",
	"value",
	"aria-label",
	"disabled",
	"title"
], F = { class: "progress-time" }, I = { class: "player-controls" }, L = ["aria-label", "title"], R = ["disabled", "aria-label"], z = ["aria-label"], B = ["disabled", "aria-label"], V = ["aria-label", "title"], H = { class: "player-volume" }, U = ["aria-label", "title"], de = ["value", "aria-label"], et = { class: "player-queue" }, tt = { class: "player-queue__title" }, nt = { class: "player-queue-fab" }, rt = ["aria-label", "title"], it = {
	key: 0,
	class: "player-loading",
	role: "status",
	"aria-live": "polite"
}, at = { class: "sr-only" }, W = /*#__PURE__*/ S(/* @__PURE__ */ l({
	__name: "MusicPlayerPage",
	setup(e) {
		let { t: n } = y(), s = ne(), l = re(), h = ie({
			apiBase: () => s.value,
			streamBase: () => l.value || s.value
		});
		te(() => h.dispose());
		let S = m(!1);
		function C() {
			if (S.value = !S.value, S.value) {
				let e = h.currentTrack.value, t = h.queue.value.filter((t) => t.id !== e?.id);
				for (let e = t.length - 1; e > 0; e--) {
					let n = Math.floor(Math.random() * (e + 1));
					[t[e], t[n]] = [t[n], t[e]];
				}
				if (e) {
					let n = h.playing.value;
					h.loadTracks([e, ...t]), n && h.play();
				}
			}
		}
		function w() {
			let e = h.repeatMode.value;
			h.setRepeatMode(e === "off" ? "all" : e === "all" ? "one" : "off");
		}
		function T(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		let E = m(!1), D = m(0), W = null, G = t(() => h.duration.value > 0), ot = oe(() => h.position.value), K = t(() => E.value ? D.value : ot.value);
		function q(e) {
			W !== e && (W = e, h.seek(e));
		}
		function st() {
			G.value && (E.value = !0, D.value = h.position.value, W = null);
		}
		function ct(e) {
			if (!G.value) return;
			let t = Number(e.target.value);
			E.value ? D.value = t : q(t);
		}
		function lt() {
			E.value && (E.value = !1, q(D.value));
		}
		function J() {
			E.value = !1;
		}
		function ut(e) {
			let t = Number(e.target.value);
			E.value = !1, q(t);
		}
		function dt(e) {
			let t = Number(e.target.value) / 100;
			h.setVolume(t);
		}
		let Y = t(() => h.repeatMode.value === "one" ? "repeat-1" : "repeat"), en = t(() => h.muted.value || h.volume.value === 0 ? "mute" : h.volume.value < .5 ? "volume-low" : "volume"), X = m(!1), Z = null;
		function Q(e) {
			e.matches && (X.value = !1);
		}
		ee(() => {
			typeof window < "u" && typeof window.matchMedia == "function" && (Z = window.matchMedia("(min-width: 769px)"), Z.addEventListener("change", Q));
		}), f(() => {
			Z?.removeEventListener("change", Q), Z = null;
		});
		function $(e, t) {
			h.moveTrack(e, t);
		}
		return (e, t) => (p(), i("div", se, [
			a("div", ce, [a("main", le, [
				t[6] ||= o("<div class=\"player-artwork\" data-v-40e68130><svg viewBox=\"0 0 100 100\" class=\"album-icon\" data-v-40e68130><rect x=\"10\" y=\"10\" width=\"80\" height=\"80\" rx=\"5\" fill=\"#3b2d5c\" data-v-40e68130></rect><rect x=\"25\" y=\"25\" width=\"50\" height=\"50\" rx=\"3\" fill=\"#6b4d8a\" data-v-40e68130></rect><circle cx=\"50\" cy=\"50\" r=\"12\" fill=\"#3b2d5c\" data-v-40e68130></circle><circle cx=\"50\" cy=\"50\" r=\"4\" fill=\"#6b4d8a\" data-v-40e68130></circle></svg></div>", 1),
				a("div", ue, [a("h2", k, g(_(h).currentTrack.value?.title ?? _(n)("player.selectTrack")), 1)]),
				_(h).error.value ? (p(), i("div", A, [c(b, {
					name: "alert-circle",
					class: "player-error__icon"
				}), a("span", null, g(_(n)("music.streamError")), 1)])) : r("", !0),
				a("div", j, [
					a("span", M, g(T(K.value)), 1),
					a("div", N, [a("div", {
						class: u(["progress-fill", { "is-scrubbing": E.value }]),
						style: d({ width: G.value ? `${K.value / _(h).duration.value * 100}%` : "0%" })
					}, null, 6), a("input", {
						type: "range",
						class: "progress-seek",
						min: "0",
						max: _(h).duration.value || 0,
						value: K.value,
						"aria-label": _(n)("music.seek"),
						disabled: !G.value,
						title: G.value ? void 0 : _(n)("music.loading"),
						onPointerdown: st,
						onPointerup: lt,
						onPointercancel: J,
						onInput: ct,
						onChange: ut
					}, null, 40, P)]),
					a("span", F, g(T(_(h).duration.value)), 1)
				]),
				a("div", I, [
					a("button", {
						type: "button",
						class: u(["control-btn", { "is-active": S.value }]),
						"aria-label": _(n)("player.shuffle"),
						title: _(n)("player.shuffle"),
						onClick: C
					}, [c(b, {
						name: "shuffle",
						class: "control-btn__icon"
					})], 10, L),
					a("button", {
						type: "button",
						class: "control-btn",
						disabled: !_(h).hasPrev.value,
						"aria-label": _(n)("music.previous"),
						onClick: t[0] ||= (e) => _(h).previous()
					}, [c(b, {
						name: "skip-back",
						class: "control-btn__icon"
					})], 8, R),
					a("button", {
						type: "button",
						class: "control-btn control-btn--play",
						"aria-label": _(h).playing.value ? _(n)("music.pause") : _(n)("music.play"),
						onClick: t[1] ||= (e) => _(h).toggle()
					}, [c(b, {
						name: _(h).playing.value ? "pause" : "play",
						class: "control-btn__icon control-btn__icon--lg"
					}, null, 8, ["name"])], 8, z),
					a("button", {
						type: "button",
						class: "control-btn",
						disabled: !_(h).hasNext.value,
						"aria-label": _(n)("music.next"),
						onClick: t[2] ||= (e) => _(h).next()
					}, [c(b, {
						name: "skip-forward",
						class: "control-btn__icon"
					})], 8, B),
					a("button", {
						type: "button",
						class: u(["control-btn", { "is-active": _(h).repeatMode.value !== "off" }]),
						"aria-label": _(n)("player.repeat"),
						title: _(n)("player.repeat"),
						onClick: w
					}, [c(b, {
						name: Y.value,
						class: "control-btn__icon"
					}, null, 8, ["name"])], 10, V)
				]),
				a("div", H, [a("button", {
					type: "button",
					class: "volume-btn",
					"aria-label": _(h).muted.value ? _(n)("player.unmute") : _(n)("player.mute"),
					title: _(h).muted.value ? _(n)("player.unmute") : _(n)("player.mute"),
					onClick: t[3] ||= (e) => _(h).toggleMute()
				}, [c(b, {
					name: en.value,
					class: "volume-btn__icon"
				}, null, 8, ["name"])], 8, U), a("input", {
					type: "range",
					class: "volume-slider",
					min: "0",
					max: "100",
					value: Math.round(_(h).volume.value * 100),
					"aria-label": _(n)("player.volume"),
					onInput: dt
				}, null, 40, de)])
			]), a("aside", et, [a("h3", tt, g(_(n)("player.queue")), 1), c(O, {
				tracks: _(h).queue.value,
				"current-index": _(h).currentIndex.value,
				playing: _(h).playing.value,
				onRemove: _(h).removeTrack,
				onMove: $
			}, null, 8, [
				"tracks",
				"current-index",
				"playing",
				"onRemove"
			])])]),
			a("div", nt, [c(x, {
				name: "list-music",
				label: _(n)("player.openQueue"),
				pressed: X.value,
				onClick: t[4] ||= (e) => X.value = !X.value
			}, null, 8, ["label", "pressed"])]),
			c(ae, {
				modelValue: X.value,
				"onUpdate:modelValue": t[5] ||= (e) => X.value = e,
				side: "bottom",
				title: _(n)("player.queue")
			}, {
				footer: v(() => [a("button", {
					type: "button",
					class: u(["control-btn", { "is-active": _(h).repeatMode.value !== "off" }]),
					"aria-label": _(n)("player.repeat"),
					title: _(n)("player.repeat"),
					onClick: w
				}, [c(b, {
					name: Y.value,
					class: "control-btn__icon"
				}, null, 8, ["name"])], 10, rt)]),
				default: v(() => [c(O, {
					tracks: _(h).queue.value,
					"current-index": _(h).currentIndex.value,
					playing: _(h).playing.value,
					onRemove: _(h).removeTrack,
					onMove: $
				}, null, 8, [
					"tracks",
					"current-index",
					"playing",
					"onRemove"
				])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			_(h).loading.value ? (p(), i("div", it, [t[7] ||= a("div", { class: "player-loading__spinner" }, null, -1), a("span", at, g(_(n)("music.loading")), 1)])) : r("", !0)
		]));
	}
}), [["__scopeId", "data-v-40e68130"]]);
export { W as default };

//# sourceMappingURL=MusicPlayerPage-Du4BcICo.js.map