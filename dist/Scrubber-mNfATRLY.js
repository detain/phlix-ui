import { n as e } from "./useMessages-YyT0f4xD.js";
import { t } from "./client-BgW9vvQv.js";
import { f as n } from "./messages-CJrHtZON.js";
import { Fragment as r, computed as i, createCommentVNode as a, createElementBlock as o, createElementVNode as s, defineComponent as c, normalizeClass as l, normalizeStyle as u, onBeforeUnmount as d, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g } from "vue";
// src/components/player/format-time.ts
function _(e) {
	if (!isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60, a = n > 0 ? String(r).padStart(2, "0") : String(r);
	return `${n > 0 ? `${n}:` : ""}${a}:${String(i).padStart(2, "0")}`;
}
function v(e) {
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
function y(e) {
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
function b(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + r >>> 1;
		if (e[i].time < t) n = i + 1;
		else if (e[i].time > t) r = i - 1;
		else return i;
	}
	return n >= e.length ? e.length - 1 : n === 0 ? 0 : t - e[n - 1].time <= e[n].time - t ? n - 1 : n;
}
function x(e, t, n) {
	let r = t % 6, i = Math.floor(t / 6), a = Math.ceil(n / 6);
	return {
		url: e,
		x: r / 5 * 100,
		y: a > 1 ? i / (a - 1) * 100 : 0
	};
}
function S(e, t) {
	return e !== void 0 && t !== void 0 ? AbortSignal.any([e, t]) : e ?? t;
}
function C(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function w(e) {
	let n = p(null), r = p(!1), i = p(null), a = /* @__PURE__ */ new Map();
	function o() {
		return new t({ baseUrl: e.apiBase() });
	}
	function s(e) {
		let t = n.value;
		return !t || t.sprite_url === null || t.timeline.length === 0 ? null : x(t.sprite_url, b(t.timeline, e), t.timeline.length);
	}
	async function c(t, s) {
		if (a.has(t)) {
			n.value = a.get(t) ?? null;
			return;
		}
		let c = S(s, e.signal);
		if (!c?.aborted) {
			r.value = !0, i.value = null;
			try {
				let e = o(), r = v(await e.getTrickplay(t, c));
				if (r.spriteUrl === null || r.timelineUrl === null) {
					let e = {
						sprite_url: null,
						timeline: []
					};
					a.set(t, e), n.value = e;
					return;
				}
				let i = y(await e.get(r.timelineUrl, void 0, c)), s = {
					sprite_url: r.spriteUrl,
					timeline: i
				};
				a.set(t, s), n.value = s;
			} catch (e) {
				if (C(e)) return;
				a.set(t, null), i.value = e instanceof Error ? e.message : "Failed to load trickplay data", n.value = null;
			} finally {
				r.value = !1;
			}
		}
	}
	function l() {
		n.value = null, r.value = !1, i.value = null, a.clear();
	}
	return {
		data: n,
		loading: r,
		error: i,
		thumbnailAt: s,
		fetch: c,
		reset: l
	};
}
// src/components/player/Scrubber.vue?vue&type=script&setup=true&lang.ts
var T = [
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-label"
], E = { class: "scrubber__track" }, D = ["title"], O = { class: "scrubber__time numeric" }, k = 1600, A = /*#__PURE__*/ n(/* @__PURE__ */ c({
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
	setup(t, { expose: n, emit: c }) {
		let { t: v } = e(), y = t, b = c, x = p(null), S = p(!1), C = p(!1), w = p(0), A = p(0), j = p(null), M = null, N = (e) => Math.min(1, Math.max(0, e));
		function P(e) {
			j.value = N(e), M !== null && clearTimeout(M), M = setTimeout(() => {
				M = null, j.value = null;
			}, k);
		}
		function F() {
			M !== null && (clearTimeout(M), M = null), j.value = null;
		}
		d(F);
		let I = i(() => S.value ? w.value : y.duration > 0 ? N(y.position / y.duration) : 0), L = i(() => y.duration > 0 ? N(y.buffered / y.duration) : 0), R = i(() => (S.value || C.value || j.value !== null) && y.duration > 0), z = i(() => S.value ? w.value : C.value ? A.value : j.value ?? 0), B = i(() => z.value * y.duration), V = i(() => R.value ? y.thumbnailAt?.(B.value) ?? null : null), H = (e) => `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")`, U = i(() => {
			let e = V.value;
			return e === null ? {} : typeof e == "string" ? { backgroundImage: H(e) } : {
				backgroundImage: H(e.url),
				backgroundPosition: `${e.x}% ${e.y}%`,
				backgroundSize: "600% auto"
			};
		}), W = i(() => `${Math.min(96, Math.max(4, z.value * 100))}%`), G = i(() => y.duration > 0 ? y.chapters.filter((e) => e.start > 0 && e.start < y.duration).map((e) => ({
			...e,
			ratio: e.start / y.duration
		})) : []);
		function K(e) {
			let t = x.value;
			if (!t) return 0;
			let n = t.getBoundingClientRect();
			return n.width <= 0 ? 0 : N((e.clientX - n.left) / n.width);
		}
		function q(e) {
			if (y.duration <= 0) return;
			F(), S.value = !0;
			try {
				x.value?.setPointerCapture?.(e.pointerId);
			} catch {}
			let t = K(e);
			w.value = t, b("scrub-start"), e.preventDefault();
		}
		function J(e) {
			let t = K(e);
			A.value = t, S.value && (w.value = t);
		}
		function Y(e) {
			if (S.value) {
				S.value = !1;
				try {
					x.value?.releasePointerCapture?.(e.pointerId);
				} catch {}
				b("seek", w.value * y.duration), b("scrub-end");
			}
		}
		function X() {
			F(), C.value = !0;
		}
		function Z() {
			C.value = !1;
		}
		function Q(e) {
			let t = y.duration;
			if (t <= 0) return;
			let n;
			switch (e.key) {
				case "ArrowLeft":
					n = Math.max(0, y.position - y.step);
					break;
				case "ArrowRight":
					n = Math.min(t, y.position + y.step);
					break;
				case "Home":
					n = 0;
					break;
				case "End":
					n = t;
					break;
				default: return;
			}
			b("seek", n), P(n / t), e.preventDefault();
		}
		return n({
			playedRatio: I,
			previewActive: R
		}), (e, n) => (f(), o("div", {
			ref_key: "trackEl",
			ref: x,
			class: "scrubber",
			role: "slider",
			tabindex: "0",
			"aria-orientation": "horizontal",
			"aria-valuemin": 0,
			"aria-valuemax": Math.round(t.duration),
			"aria-valuenow": Math.round(t.position),
			"aria-valuetext": g(_)(t.position),
			"aria-label": g(v)("player.seek"),
			onPointerdown: q,
			onPointermove: J,
			onPointerup: Y,
			onPointercancel: Y,
			onPointerenter: X,
			onPointerleave: Z,
			onKeydown: Q
		}, [s("div", E, [
			s("div", {
				class: "scrubber__buffered",
				style: u({ transform: `scaleX(${L.value})` })
			}, null, 4),
			s("div", {
				class: "scrubber__played",
				style: u({ transform: `scaleX(${I.value})` })
			}, null, 4),
			(f(!0), o(r, null, m(G.value, (e, t) => (f(), o("span", {
				key: t,
				class: "scrubber__tick",
				style: u({ left: `${e.ratio * 100}%` }),
				title: e.title
			}, null, 12, D))), 128)),
			s("div", {
				class: l(["scrubber__head", { "is-dragging": S.value }]),
				style: u({ left: `${I.value * 100}%` })
			}, null, 6)
		]), R.value ? (f(), o("div", {
			key: 0,
			class: "scrubber__preview",
			style: u({ left: W.value }),
			"aria-hidden": "true"
		}, [V.value ? (f(), o("div", {
			key: 0,
			class: "scrubber__thumb",
			style: u(U.value)
		}, null, 4)) : a("", !0), s("span", O, h(g(_)(B.value)), 1)], 4)) : a("", !0)], 40, T));
	}
}), [["__scopeId", "data-v-8a2e1bc6"]]);
export { w as n, _ as r, A as t };

//# sourceMappingURL=Scrubber-mNfATRLY.js.map