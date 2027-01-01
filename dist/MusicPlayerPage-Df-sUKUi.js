import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as te, createVNode as o, defineComponent as s, normalizeClass as c, normalizeStyle as ne, onUnmounted as re, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p } from "vue";
import { n as ie } from "./useMessages-DQ3mfOpP.js";
import { n as ae, r as oe } from "./useApiBase-BXD5Hbq6.js";
import { t as se } from "./useMusicPlayer-BCRd_PJ4.js";
import { t as m } from "./Icon-CW9FfPUX.js";
import { t as h } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/MusicPlayerPage.vue?vue&type=script&setup=true&lang.ts
var ce = { class: "player-page" }, le = { class: "player-layout" }, g = { class: "player-main" }, _ = { class: "player-info" }, v = { class: "player-track-name" }, y = {
	key: 0,
	class: "player-error",
	role: "alert"
}, b = { class: "player-progress" }, x = { class: "progress-time" }, S = { class: "progress-bar" }, C = [
	"max",
	"value",
	"aria-label",
	"disabled",
	"title"
], w = { class: "progress-time" }, T = { class: "player-controls" }, E = ["aria-label", "title"], D = ["disabled", "aria-label"], O = ["aria-label"], k = ["disabled", "aria-label"], A = ["aria-label", "title"], j = { class: "player-volume" }, M = ["aria-label", "title"], N = ["value", "aria-label"], P = { class: "player-queue" }, F = { class: "player-queue__title" }, I = {
	key: 0,
	class: "player-queue__empty"
}, L = {
	key: 1,
	class: "queue-list",
	role: "list"
}, R = { class: "queue-item__num" }, z = { class: "queue-item__title" }, ue = { class: "queue-item__duration" }, B = ["aria-label", "onClick"], V = {
	key: 0,
	class: "player-loading",
	role: "status",
	"aria-live": "polite"
}, H = { class: "sr-only" }, U = /*#__PURE__*/ h(/* @__PURE__ */ s({
	__name: "MusicPlayerPage",
	setup(s) {
		let { t: h } = ie(), U = ae(), de = oe(), W = se({
			apiBase: () => U.value,
			streamBase: () => de.value || U.value
		});
		re(() => W.dispose());
		let G = u(!1);
		function et() {
			if (G.value = !G.value, G.value) {
				let e = W.currentTrack.value, t = W.queue.value.filter((t) => t.id !== e?.id);
				for (let e = t.length - 1; e > 0; e--) {
					let n = Math.floor(Math.random() * (e + 1));
					[t[e], t[n]] = [t[n], t[e]];
				}
				if (e) {
					let n = W.playing.value;
					W.loadTracks([e, ...t]), n && W.play();
				}
			}
		}
		function tt() {
			let e = W.repeatMode.value;
			W.setRepeatMode(e === "off" ? "all" : e === "all" ? "one" : "off");
		}
		function K(e) {
			return !isFinite(e) || e < 0 ? "0:00" : `${Math.floor(e / 60)}:${Math.floor(e % 60).toString().padStart(2, "0")}`;
		}
		let q = u(!1), J = u(0), Y = null, X = t(() => W.duration.value > 0), Z = t(() => q.value ? J.value : W.position.value);
		function Q(e) {
			Y !== e && (Y = e, W.seek(e));
		}
		function nt() {
			X.value && (q.value = !0, J.value = W.position.value, Y = null);
		}
		function rt(e) {
			if (!X.value) return;
			let t = Number(e.target.value);
			q.value ? J.value = t : Q(t);
		}
		function it() {
			q.value && (q.value = !1, Q(J.value));
		}
		function $() {
			q.value = !1;
		}
		function at(e) {
			let t = Number(e.target.value);
			q.value = !1, Q(t);
		}
		function ot(e) {
			let t = Number(e.target.value) / 100;
			W.setVolume(t);
		}
		let st = t(() => W.repeatMode.value === "one" ? "repeat-1" : "repeat"), ct = t(() => W.muted.value || W.volume.value === 0 ? "mute" : W.volume.value < .5 ? "volume-low" : "volume");
		return (t, s) => (l(), i("div", ce, [a("div", le, [a("main", g, [
			s[6] ||= ee("<div class=\"player-artwork\" data-v-b43bbdc2><svg viewBox=\"0 0 100 100\" class=\"album-icon\" data-v-b43bbdc2><rect x=\"10\" y=\"10\" width=\"80\" height=\"80\" rx=\"5\" fill=\"#3b2d5c\" data-v-b43bbdc2></rect><rect x=\"25\" y=\"25\" width=\"50\" height=\"50\" rx=\"3\" fill=\"#6b4d8a\" data-v-b43bbdc2></rect><circle cx=\"50\" cy=\"50\" r=\"12\" fill=\"#3b2d5c\" data-v-b43bbdc2></circle><circle cx=\"50\" cy=\"50\" r=\"4\" fill=\"#6b4d8a\" data-v-b43bbdc2></circle></svg></div>", 1),
			a("div", _, [
				a("h2", v, f(p(W).currentTrack.value?.title ?? p(h)("player.selectTrack")), 1),
				s[4] ||= a("p", { class: "player-artist-name" }, "—", -1),
				s[5] ||= a("p", { class: "player-album-name" }, "—", -1)
			]),
			p(W).error.value ? (l(), i("div", y, [o(m, {
				name: "alert-circle",
				class: "player-error__icon"
			}), a("span", null, f(p(h)("music.streamError")), 1)])) : r("", !0),
			a("div", b, [
				a("span", x, f(K(Z.value)), 1),
				a("div", S, [a("div", {
					class: c(["progress-fill", { "is-scrubbing": q.value }]),
					style: ne({ width: X.value ? `${Z.value / p(W).duration.value * 100}%` : "0%" })
				}, null, 6), a("input", {
					type: "range",
					class: "progress-seek",
					min: "0",
					max: p(W).duration.value || 0,
					value: Z.value,
					"aria-label": p(h)("music.seek"),
					disabled: !X.value,
					title: X.value ? void 0 : p(h)("music.loading"),
					onPointerdown: nt,
					onPointerup: it,
					onPointercancel: $,
					onInput: rt,
					onChange: at
				}, null, 40, C)]),
				a("span", w, f(K(p(W).duration.value)), 1)
			]),
			a("div", T, [
				a("button", {
					type: "button",
					class: c(["control-btn", { "is-active": G.value }]),
					"aria-label": p(h)("player.shuffle"),
					title: p(h)("player.shuffle"),
					onClick: et
				}, [o(m, {
					name: "shuffle",
					class: "control-btn__icon"
				})], 10, E),
				a("button", {
					type: "button",
					class: "control-btn",
					disabled: !p(W).hasPrev.value,
					"aria-label": p(h)("music.previous"),
					onClick: s[0] ||= (e) => p(W).previous()
				}, [o(m, {
					name: "skip-back",
					class: "control-btn__icon"
				})], 8, D),
				a("button", {
					type: "button",
					class: "control-btn control-btn--play",
					"aria-label": p(W).playing.value ? p(h)("music.pause") : p(h)("music.play"),
					onClick: s[1] ||= (e) => p(W).toggle()
				}, [o(m, {
					name: p(W).playing.value ? "pause" : "play",
					class: "control-btn__icon control-btn__icon--lg"
				}, null, 8, ["name"])], 8, O),
				a("button", {
					type: "button",
					class: "control-btn",
					disabled: !p(W).hasNext.value,
					"aria-label": p(h)("music.next"),
					onClick: s[2] ||= (e) => p(W).next()
				}, [o(m, {
					name: "skip-forward",
					class: "control-btn__icon"
				})], 8, k),
				a("button", {
					type: "button",
					class: c(["control-btn", { "is-active": p(W).repeatMode.value !== "off" }]),
					"aria-label": p(h)("player.repeat"),
					title: p(h)("player.repeat"),
					onClick: tt
				}, [o(m, {
					name: st.value,
					class: "control-btn__icon"
				}, null, 8, ["name"])], 10, A)
			]),
			a("div", j, [a("button", {
				type: "button",
				class: "volume-btn",
				"aria-label": p(W).muted.value ? p(h)("player.unmute") : p(h)("player.mute"),
				title: p(W).muted.value ? p(h)("player.unmute") : p(h)("player.mute"),
				onClick: s[3] ||= (e) => p(W).toggleMute()
			}, [o(m, {
				name: ct.value,
				class: "volume-btn__icon"
			}, null, 8, ["name"])], 8, M), a("input", {
				type: "range",
				class: "volume-slider",
				min: "0",
				max: "100",
				value: Math.round(p(W).volume.value * 100),
				"aria-label": p(h)("player.volume"),
				onInput: ot
			}, null, 40, N)])
		]), a("aside", P, [a("h3", F, f(p(h)("player.queue")), 1), p(W).queue.value.length === 0 ? (l(), i("div", I, [o(m, {
			name: "list-music",
			class: "player-queue__empty-icon"
		}), a("p", null, f(p(h)("player.queueEmpty")), 1)])) : (l(), i("ul", L, [(l(!0), i(e, null, d(p(W).queue.value, (t, r) => (l(), i("li", {
			key: t.id,
			class: c(["queue-item", {
				"is-current": p(W).currentIndex.value === r,
				"is-playing": p(W).currentIndex.value === r && p(W).playing.value
			}]),
			role: "listitem"
		}, [
			a("span", R, [p(W).currentIndex.value === r ? p(W).playing.value ? (l(), n(m, {
				key: 1,
				name: "play",
				class: "queue-item__playing-icon"
			})) : (l(), n(m, {
				key: 2,
				name: "pause",
				class: "queue-item__playing-icon"
			})) : (l(), i(e, { key: 0 }, [te(f(r + 1), 1)], 64))]),
			a("span", z, f(t.title), 1),
			a("span", ue, f(K(t.durationSecs)), 1),
			a("button", {
				type: "button",
				class: "queue-item__remove",
				"aria-label": p(h)("player.removeFromQueue"),
				onClick: (e) => p(W).removeTrack(t.id)
			}, [o(m, {
				name: "x",
				class: "queue-item__remove-icon"
			})], 8, B)
		], 2))), 128))]))])]), p(W).loading.value ? (l(), i("div", V, [s[7] ||= a("div", { class: "player-loading__spinner" }, null, -1), a("span", H, f(p(h)("music.loading")), 1)])) : r("", !0)]));
	}
}), [["__scopeId", "data-v-b43bbdc2"]]);
export { U as default };

//# sourceMappingURL=MusicPlayerPage-Df-sUKUi.js.map