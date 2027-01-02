import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createVNode as o, defineComponent as s, normalizeClass as c, onBeforeUnmount as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, watch as h, withCtx as g } from "vue";
import { I as _, l as v } from "./client-56H697Xo.js";
import { r as ee } from "./useAuthStore-Be9TVDhE.js";
import { t as te } from "./Modal-DC1pWQ7U.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as ne } from "./Spinner-BX5AdmOo.js";
import { t as re } from "./useImageSrc-CaP_4WBe.js";
import { n as ie } from "./useMessages-DsjD9pAf.js";
import { t as b } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/PosterPicker.vue?vue&type=script&setup=true&lang.ts
var ae = { class: "poster-picker" }, x = {
	key: 0,
	class: "poster-picker__subject"
}, S = {
	key: 1,
	class: "poster-picker__loading",
	role: "status",
	"aria-busy": "true"
}, C = {
	key: 2,
	class: "poster-picker__state",
	role: "status"
}, w = { class: "poster-picker__state-title" }, oe = { class: "poster-picker__state-hint" }, se = {
	key: 3,
	class: "poster-picker__state",
	role: "alert"
}, ce = { class: "poster-picker__state-title" }, le = {
	key: 0,
	class: "poster-picker__apply-error",
	role: "alert"
}, T = { class: "poster-picker__section-title" }, E = ["aria-label"], D = ["aria-selected"], O = [
	"aria-label",
	"disabled",
	"onClick",
	"onPointermove"
], ue = ["src", "alt"], de = {
	key: 1,
	class: "poster-picker__thumb-fallback",
	"aria-hidden": "true"
}, et = {
	key: 0,
	class: "poster-picker__meta numeric"
}, tt = {
	key: 5,
	class: "poster-picker__state",
	role: "status"
}, nt = { class: "poster-picker__state-title" }, k = { class: "poster-picker__state-hint" }, A = 4, j = /*#__PURE__*/ b(/* @__PURE__ */ s({
	__name: "PosterPicker",
	props: {
		modelValue: { type: Boolean },
		item: {}
	},
	emits: ["update:modelValue", "applied"],
	setup(s, { emit: b }) {
		let { imgSrc: j } = re(), M = s, N = b, P = ee(), { t: F } = ie(), I = d([]), L = d([]), R = d(!1), z = d(!1), B = d(null), V = d(!1), H = d(null), U = d(null), W = d(null), G = d(0), K = d(-1), q = t({
			get: () => M.modelValue,
			set: (e) => N("update:modelValue", e)
		});
		function rt(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		function J() {
			X?.abort(), X = null;
		}
		function Y() {
			I.value = [], L.value = [], R.value = !1, z.value = !1, B.value = null, V.value = !1, H.value = null, U.value = null, W.value = null, G.value = 0, K.value = -1;
		}
		function it(e) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e) {
				if (!n.poster_url) continue;
				let e = t.get(n.provider) ?? [];
				e.push(n), t.set(n.provider, e);
			}
			let n = (e) => {
				let t = e.filter((e) => e.width != null && e.height != null);
				return t.length > 0 ? t.sort((e, t) => (t.votes ?? 0) - (e.votes ?? 0))[0] : e.sort((e, t) => (t.vote_average ?? 0) - (e.vote_average ?? 0))[0];
			};
			return Array.from(t.entries()).map(([e, t]) => ({
				provider: e,
				candidates: [n(t)]
			})).sort((e, t) => e.provider === "tmdb" ? -1 : t.provider === "tmdb" ? 1 : e.provider.localeCompare(t.provider));
		}
		let X = null;
		async function at() {
			if (!M.item) return;
			J();
			let e = typeof AbortController < "u" ? new AbortController() : null;
			X = e;
			let t = () => X !== e;
			R.value = !0, z.value = !0, B.value = null, V.value = !1, W.value = null;
			try {
				let n = await P.client.listPosters(M.item.id, e?.signal);
				if (t()) return;
				I.value = n.candidates, L.value = it(n.candidates), H.value = n.current_poster_url, L.value.length > 0 && L.value[0].candidates.length > 0 && (G.value = 0, K.value = 0);
			} catch (e) {
				if (t() || rt(e)) return;
				I.value = [], L.value = [], v(e) ? V.value = !0 : B.value = _(e, "Failed to load posters. Please try again.");
			} finally {
				t() || (R.value = !1);
			}
		}
		async function Z(e) {
			if (M.item && !U.value) {
				U.value = e.poster_url, W.value = null;
				try {
					let t = await P.client.setPoster(M.item.id, e.poster_url);
					N("applied", t), q.value = !1;
				} catch (e) {
					v(e) ? V.value = !0 : W.value = _(e, "Could not apply that poster. Please try again.");
				} finally {
					U.value = null;
				}
			}
		}
		function Q(e, t) {
			let n = 0;
			for (let t = 0; t < e; t++) n += L.value[t].candidates.length;
			return n + t;
		}
		function $(e) {
			let t = 0;
			for (let n = 0; n < L.value.length; n++) {
				let r = L.value[n].candidates.length;
				if (t + r > e) return {
					sectionIdx: n,
					localIdx: e - t
				};
				t += r;
			}
			return {
				sectionIdx: L.value.length - 1,
				localIdx: L.value.at(-1).candidates.length - 1
			};
		}
		function ot() {
			if (I.value.length === 0) return;
			let e = K.value, { sectionIdx: t, localIdx: n } = $(e);
			if (!L.value[t]) return;
			let r = A;
			if (n % r === 0) {
				if (t > 0) {
					let e = L.value[t - 1].candidates.length - 1;
					G.value = t - 1, K.value = Q(t - 1, Math.min(e, e - (3 - n)));
				} else {
					let e = L.value.at(-1), t = Math.floor((e.candidates.length - 1) / r) * r;
					G.value = L.value.length - 1, K.value = Q(L.value.length - 1, t + n % r);
				}
			} else K.value = e - 1;
		}
		function st() {
			if (I.value.length === 0) return;
			let e = K.value, { sectionIdx: t, localIdx: n } = $(e), r = L.value[t];
			if (!r) return;
			let i = A, a = Math.floor(n / i), o = i;
			if (n === a * i + o - 1 || n === r.candidates.length - 1) {
				if (t < L.value.length - 1) {
					let e = L.value[t + 1], r = Math.floor(n / i);
					G.value = t + 1, K.value = Q(t + 1, Math.min(e.candidates.length - 1, r * i + n % i));
				} else G.value = 0, K.value = Q(0, a * i + n % i);
			} else K.value = e + 1;
		}
		function ct() {
			if (I.value.length === 0) return;
			let e = K.value, { sectionIdx: t, localIdx: n } = $(e);
			if (!L.value[t]) return;
			let r = A;
			if (n < r) {
				if (t > 0) {
					let e = L.value[t - 1], i = Math.ceil(e.candidates.length / r) - 1;
					G.value = t - 1, K.value = Q(t - 1, Math.min(i * r + n % r, e.candidates.length - 1));
				} else {
					let e = L.value.at(-1), t = Math.ceil(e.candidates.length / r) - 1;
					G.value = L.value.length - 1, K.value = Q(L.value.length - 1, Math.min(t * r + n % r, e.candidates.length - 1));
				}
			} else K.value = e - r;
		}
		function lt() {
			if (I.value.length === 0) return;
			let e = K.value, { sectionIdx: t, localIdx: n } = $(e), r = L.value[t];
			if (!r) return;
			let i = A;
			Math.floor(n / i) >= Math.ceil(r.candidates.length / i) - 1 || n + i >= r.candidates.length ? t < L.value.length - 1 ? (G.value = t + 1, K.value = Q(t + 1, n % i)) : (G.value = 0, K.value = Q(0, n % i)) : K.value = e + i;
		}
		function ut(e) {
			switch (e.key) {
				case "ArrowLeft":
					e.preventDefault(), ot();
					break;
				case "ArrowRight":
					e.preventDefault(), st();
					break;
				case "ArrowUp":
					e.preventDefault(), ct();
					break;
				case "ArrowDown":
					e.preventDefault(), lt();
					break;
				case "Enter":
				case " ":
					if (e.preventDefault(), K.value >= 0) {
						let { sectionIdx: e, localIdx: t } = $(K.value), n = L.value[e]?.candidates[t];
						n && Z(n);
					}
					break;
				case "Escape": q.value &&= (e.preventDefault(), !1);
			}
		}
		return h(() => M.modelValue, (e) => {
			e && M.item ? (Y(), at()) : e || (J(), Y());
		}, { immediate: !0 }), l(J), (t, l) => (u(), n(te, {
			modelValue: q.value,
			"onUpdate:modelValue": l[0] ||= (e) => q.value = e,
			title: m(F)("media.choosePoster"),
			size: "lg",
			onKeydown: ut
		}, {
			default: g(() => [a("div", ae, [s.item ? (u(), i("p", x, p(m(F)("media.posterSubject", { name: s.item.name })), 1)) : r("", !0), R.value ? (u(), i("div", S, [o(ne, { label: m(F)("media.loadingPosters") }, null, 8, ["label"])])) : V.value ? (u(), i("div", C, [
				o(y, {
					name: "alert",
					class: "poster-picker__state-icon"
				}),
				a("p", w, p(m(F)("media.tmdbNotConfigured")), 1),
				a("p", oe, p(m(F)("media.tmdbPosterHint")), 1)
			])) : B.value ? (u(), i("div", se, [o(y, {
				name: "error",
				class: "poster-picker__state-icon"
			}), a("p", ce, p(B.value), 1)])) : L.value.length ? (u(), i(e, { key: 4 }, [W.value ? (u(), i("p", le, p(W.value), 1)) : r("", !0), (u(!0), i(e, null, f(L.value, ({ provider: t, candidates: n }, s) => (u(), i("div", {
				key: t,
				class: "poster-picker__section"
			}, [a("h3", T, p(t), 1), a("ul", {
				class: "poster-picker__grid",
				role: "listbox",
				"aria-label": m(F)("media.postersAlt", { provider: t })
			}, [(u(!0), i(e, null, f(n, (e, n) => (u(), i("li", {
				key: e.poster_url,
				class: "poster-picker__cell",
				role: "option",
				"aria-selected": e.poster_url === H.value
			}, [a("button", {
				type: "button",
				class: c(["poster-picker__thumb", {
					"is-current": e.poster_url === H.value,
					"is-active": Q(s, n) === K.value,
					"is-applying": U.value === e.poster_url
				}]),
				"aria-label": e.poster_url === H.value ? m(F)("media.posterAltCurrent", { provider: t }) : m(F)("media.posterAlt", { provider: t }),
				disabled: U.value !== null && U.value !== e.poster_url,
				onClick: (t) => void Z(e),
				onPointermove: (e) => K.value = Q(s, n)
			}, [e.poster_url ? (u(), i("img", {
				key: 0,
				src: m(j)(e.poster_url),
				alt: m(F)("media.posterAlt", { provider: t }),
				loading: "lazy",
				decoding: "async"
			}, null, 8, ue)) : (u(), i("div", de, [o(y, { name: "image" })]))], 42, O), e.vote_average == null ? r("", !0) : (u(), i("div", et, p(e.vote_average.toFixed(1)), 1))], 8, D))), 128))], 8, E)]))), 128))], 64)) : z.value && !R.value && L.value.length === 0 ? (u(), i("div", tt, [
				o(y, {
					name: "image",
					class: "poster-picker__state-icon"
				}),
				a("p", nt, p(m(F)("media.noPosters")), 1),
				a("p", k, p(m(F)("media.noPostersHint")), 1)
			])) : r("", !0)])]),
			_: 1
		}, 8, ["modelValue", "title"]));
	}
}), [["__scopeId", "data-v-450d0d54"]]);
export { j as default };

//# sourceMappingURL=PosterPicker-oFKivMA4.js.map