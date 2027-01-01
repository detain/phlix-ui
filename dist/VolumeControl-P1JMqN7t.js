import { n as e } from "./Icon-CkPyiVbe.js";
import { t } from "./IconButton-MY9-2Fnv.js";
import { n } from "./useMessages-CcIAZYvI.js";
import { a as r } from "./usePreferencesStore-BFGGFj-4.js";
import { t as i } from "./client-CV4M6f86.js";
import { t as a } from "./Slider-BA6AddqP.js";
import { a as o } from "./usePlayerStore-BDgKNGi9.js";
import { Fragment as s, computed as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createVNode as f, defineComponent as p, normalizeClass as m, normalizeStyle as h, onBeforeUnmount as g, openBlock as _, ref as v, renderList as y, toDisplayString as b, unref as x, watch as S } from "vue";
// src/components/player/format-time.ts
function C(e) {
	if (!isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60, a = n > 0 ? String(r).padStart(2, "0") : String(r);
	return `${n > 0 ? `${n}:` : ""}${a}:${String(i).padStart(2, "0")}`;
}
function w(e) {
	if (typeof e != "object" || !e) return {
		spriteUrl: null,
		timelineUrl: null
	};
	let t = e;
	return {
		spriteUrl: typeof t.sprite_url == "string" && t.sprite_url !== "" ? t.sprite_url : null,
		timelineUrl: typeof t.timeline_url == "string" && t.timeline_url !== "" ? t.timeline_url : null
	};
}
function T(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let { time: e, x: r, y: i } = n;
		typeof e == "number" && Number.isFinite(e) && typeof r == "number" && Number.isFinite(r) && typeof i == "number" && Number.isFinite(i) && t.push({
			time: e,
			x: r,
			y: i
		});
	}
	return t.sort((e, t) => e.time - t.time), t;
}
function E(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + r >>> 1;
		if (e[i].time < t) n = i + 1;
		else if (e[i].time > t) r = i - 1;
		else return i;
	}
	return n >= e.length ? e.length - 1 : n === 0 ? 0 : t - e[n - 1].time <= e[n].time - t ? n - 1 : n;
}
function D(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function O(e) {
	let t = v(null), n = v(!1), r = v(null), a = /* @__PURE__ */ new Map();
	function o() {
		return new i({ baseUrl: e.apiBase() });
	}
	return {
		data: t,
		loading: n,
		error: r,
		thumbnailAt: function(e) {
			let n = t.value;
			return !n || n.sprite_url === null || n.timeline.length === 0 ? null : function(e, t, n) {
				let r = t % 6, i = Math.floor(t / 6), a = Math.ceil(n / 6);
				return {
					url: e,
					x: r / 5 * 100,
					y: a > 1 ? i / (a - 1) * 100 : 0
				};
			}(n.sprite_url, E(n.timeline, e), n.timeline.length);
		},
		fetch: async function(i, s) {
			if (a.has(i)) {
				t.value = a.get(i) ?? null;
				return;
			}
			let c = function(e, t) {
				return e !== void 0 && t !== void 0 ? AbortSignal.any([e, t]) : e ?? t;
			}(s, e.signal);
			if (!c?.aborted) {
				n.value = !0, r.value = null;
				try {
					let e = o(), n = w(await e.getTrickplay(i, c));
					if (n.spriteUrl === null || n.timelineUrl === null) {
						let e = {
							sprite_url: null,
							timeline: []
						};
						a.set(i, e), t.value = e;
						return;
					}
					let r = T(await e.get(n.timelineUrl, void 0, c)), s = {
						sprite_url: n.spriteUrl,
						timeline: r
					};
					a.set(i, s), t.value = s;
				} catch (e) {
					if (D(e)) return;
					a.set(i, null), r.value = e instanceof Error ? e.message : "Failed to load trickplay data", t.value = null;
				} finally {
					n.value = !1;
				}
			}
		},
		reset: function() {
			t.value = null, n.value = !1, r.value = null, a.clear();
		}
	};
}
// src/components/player/Scrubber.vue?vue&type=script&setup=true&lang.ts
var k = [
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-label"
], A = { class: "scrubber__track" }, j = ["title"], M = { class: "scrubber__time numeric" }, N = 1600, P = /*#__PURE__*/ e(/* @__PURE__ */ p({
	__name: "Scrubber",
	props: {
		position: {},
		duration: {},
		buffered: { default: 0 },
		chapters: { default: () => [] },
		thumbnailAt: {},
		step: { default: 5 }
	},
	emits: [
		"seek",
		"scrub-start",
		"scrub-end"
	],
	setup(e, { expose: t, emit: r }) {
		let { t: i } = n(), a = e, o = r, f = v(null), p = v(!1), S = v(!1), w = v(0), T = v(0), E = v(null), D = null, O = (e) => Math.min(1, Math.max(0, e));
		function P() {
			D !== null && (clearTimeout(D), D = null), E.value = null;
		}
		g(P);
		let F = c(() => p.value ? w.value : a.duration > 0 ? O(a.position / a.duration) : 0), I = c(() => a.duration > 0 ? O(a.buffered / a.duration) : 0), L = c(() => (p.value || S.value || E.value !== null) && a.duration > 0), R = c(() => p.value ? w.value : S.value ? T.value : E.value ?? 0), z = c(() => R.value * a.duration), B = c(() => L.value ? a.thumbnailAt?.(z.value) ?? null : null), V = (e) => `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")`, H = c(() => {
			let e = B.value;
			return e === null ? {} : typeof e == "string" ? { backgroundImage: V(e) } : {
				backgroundImage: V(e.url),
				backgroundPosition: `${e.x}% ${e.y}%`,
				backgroundSize: "600% auto"
			};
		}), U = c(() => `${Math.min(96, Math.max(4, R.value * 100))}%`), W = c(() => a.duration > 0 ? a.chapters.filter((e) => e.start > 0 && e.start < a.duration).map((e) => ({
			...e,
			ratio: e.start / a.duration
		})) : []);
		function G(e) {
			let t = f.value;
			if (!t) return 0;
			let n = t.getBoundingClientRect();
			return n.width <= 0 ? 0 : O((e.clientX - n.left) / n.width);
		}
		function K(e) {
			if (a.duration <= 0) return;
			P(), p.value = !0;
			try {
				f.value?.setPointerCapture?.(e.pointerId);
			} catch {}
			let t = G(e);
			w.value = t, o("scrub-start"), e.preventDefault();
		}
		function q(e) {
			let t = G(e);
			T.value = t, p.value && (w.value = t);
		}
		function J(e) {
			if (p.value) {
				p.value = !1;
				try {
					f.value?.releasePointerCapture?.(e.pointerId);
				} catch {}
				o("seek", w.value * a.duration), o("scrub-end");
			}
		}
		function Y() {
			P(), S.value = !0;
		}
		function X() {
			S.value = !1;
		}
		function Z(e) {
			let t = a.duration, n;
			if (!(t <= 0)) {
				switch (e.key) {
					case "ArrowLeft":
						n = Math.max(0, a.position - a.step);
						break;
					case "ArrowRight":
						n = Math.min(t, a.position + a.step);
						break;
					case "Home":
						n = 0;
						break;
					case "End":
						n = t;
						break;
					default: return;
				}
				o("seek", n), function(e) {
					E.value = O(e), D !== null && clearTimeout(D), D = setTimeout(() => {
						D = null, E.value = null;
					}, N);
				}(n / t), e.preventDefault();
			}
		}
		return t({
			playedRatio: F,
			previewActive: L
		}), (t, n) => (_(), u("div", {
			ref_key: "trackEl",
			ref: f,
			class: "scrubber",
			role: "slider",
			tabindex: "0",
			"aria-orientation": "horizontal",
			"aria-valuemin": 0,
			"aria-valuemax": Math.round(e.duration),
			"aria-valuenow": Math.round(e.position),
			"aria-valuetext": x(C)(e.position),
			"aria-label": x(i)("player.seek"),
			onPointerdown: K,
			onPointermove: q,
			onPointerup: J,
			onPointercancel: J,
			onPointerenter: Y,
			onPointerleave: X,
			onKeydown: Z
		}, [d("div", A, [
			d("div", {
				class: "scrubber__buffered",
				style: h({ transform: `scaleX(${I.value})` })
			}, null, 4),
			d("div", {
				class: "scrubber__played",
				style: h({ transform: `scaleX(${F.value})` })
			}, null, 4),
			(_(!0), u(s, null, y(W.value, (e, t) => (_(), u("span", {
				key: t,
				class: "scrubber__tick",
				style: h({ insetInlineStart: `${e.ratio * 100}%` }),
				title: e.title
			}, null, 12, j))), 128)),
			d("div", {
				class: m(["scrubber__head", { "is-dragging": p.value }]),
				style: h({ insetInlineStart: `${F.value * 100}%` })
			}, null, 6)
		]), L.value ? (_(), u("div", {
			key: 0,
			class: "scrubber__preview",
			style: h({ insetInlineStart: U.value }),
			"aria-hidden": "true"
		}, [B.value ? (_(), u("div", {
			key: 0,
			class: "scrubber__thumb",
			style: h(H.value)
		}, null, 4)) : l("", !0), d("span", M, b(x(C)(z.value)), 1)], 4)) : l("", !0)], 40, k));
	}
}), [["__scopeId", "data-v-00db7ed7"]]), F = { class: "volume" }, I = /*#__PURE__*/ e(/* @__PURE__ */ p({
	__name: "VolumeControl",
	setup(e) {
		let i = o(), s = r(), { t: l } = n(), d = c(() => i.muted ? 0 : i.volume), p = c(() => i.muted || i.volume <= 0 ? "mute" : i.volume < .5 ? "volume-low" : "volume");
		function m(e) {
			i.setVolume(e), e <= 0 && !i.muted && i.toggleMute();
		}
		return S(() => i.volume, (e) => {
			s.defaultVolume = e;
		}), (e, n) => (_(), u("div", F, [f(t, {
			name: p.value,
			label: x(i).muted ? x(l)("player.unmute") : x(l)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => x(i).toggleMute()
		}, null, 8, ["name", "label"]), f(a, {
			class: "volume__slider",
			"model-value": d.value,
			min: 0,
			max: 1,
			step: .05,
			label: x(l)("player.volume"),
			"format-value": (e) => `${Math.round(e * 100)}%`,
			"onUpdate:modelValue": m
		}, null, 8, [
			"model-value",
			"label",
			"format-value"
		])]));
	}
}), [["__scopeId", "data-v-e76a3b82"]]);
export { C as i, P as n, O as r, I as t };

//# sourceMappingURL=VolumeControl-P1JMqN7t.js.map