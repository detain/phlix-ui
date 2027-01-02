import { t as e } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t } from "./IconButton-8aotsTxz.js";
import { n } from "./useMessages-jvpG1uPT.js";
import { a as r } from "./usePreferencesStore-C7JiIWty.js";
import { N as i, t as a } from "./client-zzAxaS7L.js";
import { t as o } from "./Slider-CRZ9GCKw.js";
import { o as s } from "./usePlayerStore-Bru3P7y1.js";
import { Fragment as c, computed as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createVNode as p, defineComponent as m, normalizeClass as h, normalizeStyle as g, onBeforeUnmount as _, openBlock as v, ref as y, renderList as b, toDisplayString as x, unref as S, watch as C } from "vue";
// src/components/player/format-time.ts
function w(e) {
	if (!isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60, a = n > 0 ? String(r).padStart(2, "0") : String(r);
	return `${n > 0 ? `${n}:` : ""}${a}:${String(i).padStart(2, "0")}`;
}
function T(e) {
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
function E(e) {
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
function D(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + r >>> 1;
		if (e[i].time < t) n = i + 1;
		else if (e[i].time > t) r = i - 1;
		else return i;
	}
	return n >= e.length ? e.length - 1 : n === 0 ? 0 : t - e[n - 1].time <= e[n].time - t ? n - 1 : n;
}
function O(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
var k = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map();
function j(e) {
	let t = A.get(e);
	return t === void 0 && (t = new a({ baseUrl: e }), A.set(e, t)), t;
}
function M(e) {
	return e instanceof i && e.status === 404;
}
function N(e) {
	let t = y(null), n = y(!1), r = y(null);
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
			}(n.sprite_url, D(n.timeline, e), n.timeline.length);
		},
		fetch: async function(i, a) {
			if (k.has(i)) {
				t.value = k.get(i) ?? null;
				return;
			}
			let o = function(e, t) {
				return e !== void 0 && t !== void 0 ? AbortSignal.any([e, t]) : e ?? t;
			}(a, e.signal);
			if (!o?.aborted) {
				n.value = !0, r.value = null;
				try {
					let n = j(e.apiBase()), r = T(await n.getTrickplay(i, o));
					if (r.spriteUrl === null || r.timelineUrl === null) {
						let e = {
							sprite_url: null,
							timeline: []
						};
						k.set(i, e), t.value = e;
						return;
					}
					let a = E(await n.get(r.timelineUrl, void 0, o)), s = {
						sprite_url: r.spriteUrl,
						timeline: a
					};
					k.set(i, s), t.value = s;
				} catch (e) {
					if (O(e)) return;
					M(e) && k.set(i, null), r.value = e instanceof Error ? e.message : "Failed to load trickplay data", t.value = null;
				} finally {
					n.value = !1;
				}
			}
		},
		reset: function() {
			t.value = null, n.value = !1, r.value = null, k.clear();
		}
	};
}
// src/components/player/Scrubber.vue?vue&type=script&setup=true&lang.ts
var P = [
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-label"
], F = { class: "scrubber__track" }, I = ["title"], L = { class: "scrubber__time numeric" }, R = 1600, z = /*#__PURE__*/ e(/* @__PURE__ */ m({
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
		let { t: i } = n(), a = e, o = r, s = y(null), p = y(!1), m = y(!1), C = y(0), T = y(0), E = y(null), D = null, O = (e) => Math.min(1, Math.max(0, e));
		function k() {
			D !== null && (clearTimeout(D), D = null), E.value = null;
		}
		_(k);
		let A = l(() => p.value ? C.value : a.duration > 0 ? O(a.position / a.duration) : 0), j = l(() => a.duration > 0 ? O(a.buffered / a.duration) : 0), M = l(() => (p.value || m.value || E.value !== null) && a.duration > 0), N = l(() => p.value ? C.value : m.value ? T.value : E.value ?? 0), z = l(() => N.value * a.duration), B = l(() => M.value ? a.thumbnailAt?.(z.value) ?? null : null), V = (e) => `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")`, H = l(() => {
			let e = B.value;
			return e === null ? {} : typeof e == "string" ? { backgroundImage: V(e) } : {
				backgroundImage: V(e.url),
				backgroundPosition: `${e.x}% ${e.y}%`,
				backgroundSize: "600% auto"
			};
		}), U = l(() => `${Math.min(96, Math.max(4, N.value * 100))}%`), W = l(() => a.duration > 0 ? a.chapters.filter((e) => e.start > 0 && e.start < a.duration).map((e) => ({
			...e,
			ratio: e.start / a.duration
		})) : []);
		function G(e) {
			let t = s.value;
			if (!t) return 0;
			let n = t.getBoundingClientRect();
			return n.width <= 0 ? 0 : O((e.clientX - n.left) / n.width);
		}
		function K(e) {
			if (a.duration <= 0) return;
			k(), p.value = !0;
			try {
				s.value?.setPointerCapture?.(e.pointerId);
			} catch {}
			let t = G(e);
			C.value = t, o("scrub-start"), e.preventDefault();
		}
		function q(e) {
			let t = G(e);
			T.value = t, p.value && (C.value = t);
		}
		function J(e) {
			if (p.value) {
				p.value = !1;
				try {
					s.value?.releasePointerCapture?.(e.pointerId);
				} catch {}
				o("seek", C.value * a.duration), o("scrub-end");
			}
		}
		function Y() {
			k(), m.value = !0;
		}
		function X() {
			m.value = !1;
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
					}, R);
				}(n / t), e.preventDefault();
			}
		}
		return t({
			playedRatio: A,
			previewActive: M
		}), (t, n) => (v(), d("div", {
			ref_key: "trackEl",
			ref: s,
			class: "scrubber",
			role: "slider",
			tabindex: "0",
			"aria-orientation": "horizontal",
			"aria-valuemin": 0,
			"aria-valuemax": Math.round(e.duration),
			"aria-valuenow": Math.round(e.position),
			"aria-valuetext": S(w)(e.position),
			"aria-label": S(i)("player.seek"),
			onPointerdown: K,
			onPointermove: q,
			onPointerup: J,
			onPointercancel: J,
			onPointerenter: Y,
			onPointerleave: X,
			onKeydown: Z
		}, [f("div", F, [
			f("div", {
				class: "scrubber__buffered",
				style: g({ transform: `scaleX(${j.value})` })
			}, null, 4),
			f("div", {
				class: "scrubber__played",
				style: g({ transform: `scaleX(${A.value})` })
			}, null, 4),
			(v(!0), d(c, null, b(W.value, (e, t) => (v(), d("span", {
				key: t,
				class: "scrubber__tick",
				style: g({ insetInlineStart: `${e.ratio * 100}%` }),
				title: e.title
			}, null, 12, I))), 128)),
			f("div", {
				class: h(["scrubber__head", { "is-dragging": p.value }]),
				style: g({ insetInlineStart: `${A.value * 100}%` })
			}, null, 6)
		]), M.value ? (v(), d("div", {
			key: 0,
			class: "scrubber__preview",
			style: g({ insetInlineStart: U.value }),
			"aria-hidden": "true"
		}, [B.value ? (v(), d("div", {
			key: 0,
			class: "scrubber__thumb",
			style: g(H.value)
		}, null, 4)) : u("", !0), f("span", L, x(S(w)(z.value)), 1)], 4)) : u("", !0)], 40, P));
	}
}), [["__scopeId", "data-v-f93d913c"]]), B = { class: "volume" }, V = /*#__PURE__*/ e(/* @__PURE__ */ m({
	__name: "VolumeControl",
	setup(e) {
		let i = s(), a = r(), { t: c } = n(), u = l(() => i.muted ? 0 : i.volume), f = l(() => i.muted || i.volume <= 0 ? "mute" : i.volume < .5 ? "volume-low" : "volume");
		function m(e) {
			i.setVolume(e), e <= 0 && !i.muted && i.toggleMute();
		}
		return C(() => i.volume, (e) => {
			a.defaultVolume = e;
		}), (e, n) => (v(), d("div", B, [p(t, {
			name: f.value,
			label: S(i).muted ? S(c)("player.unmute") : S(c)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => S(i).toggleMute()
		}, null, 8, ["name", "label"]), p(o, {
			class: "volume__slider",
			"model-value": u.value,
			min: 0,
			max: 1,
			step: .05,
			label: S(c)("player.volume"),
			"format-value": (e) => `${Math.round(e * 100)}%`,
			"onUpdate:modelValue": m
		}, null, 8, [
			"model-value",
			"label",
			"format-value"
		])]));
	}
}), [["__scopeId", "data-v-e76a3b82"]]);
export { w as i, z as n, N as r, V as t };

//# sourceMappingURL=VolumeControl-Di9GeO1L.js.map