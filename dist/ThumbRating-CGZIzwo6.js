import { d as e, f as t, t as n } from "./messages-DJWXoUr6.js";
import { n as r } from "./useMessages-BB_tWzWy.js";
import { F as i, M as a, N as o, P as s, t as c } from "./client-CeOWigCl.js";
import { t as l } from "./useAuthStore-B6Orh9D_.js";
import { r as u } from "./useProfileStore-D8Sz8j_M.js";
import { t as d } from "./useToastStore-C4gUSEOn.js";
import { r as f } from "./useServerStore-B8--N3pj.js";
import { t as p } from "./Tooltip-COQNR3xj.js";
import { computed as m, createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createVNode as y, defineComponent as b, normalizeClass as x, openBlock as S, ref as C, unref as w, watch as T, withCtx as E } from "vue";
import { defineStore as D, getActivePinia as O } from "pinia";
// src/composables/useMediaItemCache.ts
var k = 6e4, A = /* @__PURE__ */ new Map(), j = null, M = null;
function N() {
	if (O() == null) return;
	let e = u();
	e !== j && (M?.(), j = e, M = T(() => e.epoch, () => {
		A.clear();
	}));
}
function P(e) {
	return `${O() == null ? "" : f().currentServerId ?? ""}\u0000${e}`;
}
function F(e) {
	return N(), A.get(P(e));
}
function I(e, t = Date.now()) {
	return e !== void 0 && t - e.ts < 6e4;
}
function L(e, t, n = Date.now()) {
	N(), A.set(P(e), {
		item: t,
		ts: n
	});
}
function R() {
	N(), A.clear();
}
// src/stores/useUserItemDataStore.ts
var z = Object.freeze({
	favorite: !1,
	rating: null,
	like_level: 0,
	watched: !1
}), B = D("user-item-data", () => {
	let e = C(/* @__PURE__ */ new Map()), t = u();
	T(() => t.epoch, () => {
		e.value = /* @__PURE__ */ new Map(), x.clear();
	});
	let f = l();
	T(() => f.accountEpoch, () => {
		e.value = /* @__PURE__ */ new Map(), x.clear(), h = null, R();
	});
	let { t: p } = r();
	function m(e) {
		return e instanceof o ? p("errors.network") : e instanceof s ? p("errors.timeout") : e instanceof a && e.message === n.errors.requestFailed ? p("errors.requestFailed") : i(e, p("errors.requestFailed"));
	}
	let h = null;
	function g(e) {
		return h ? h.setBaseUrl(e) : h = new c({ baseUrl: e }), h;
	}
	function _(t) {
		return e.value.get(t)?.favorite ?? !1;
	}
	function v(t) {
		return e.value.get(t)?.like_level ?? 0;
	}
	function y(t) {
		return e.value.get(t)?.watched ?? !1;
	}
	function b(t) {
		return e.value.get(t) ?? { ...z };
	}
	let x = /* @__PURE__ */ new Map();
	function S(e, t) {
		let n = x.get(e) ?? { ...z };
		x.set(e, {
			...n,
			...t
		});
	}
	function w(t) {
		if (!t || typeof t.id != "string") return;
		let n = t.user_data, r = {
			favorite: n?.favorite ?? !1,
			rating: n?.rating ?? null,
			like_level: n?.like_level ?? 0,
			watched: n?.watched ?? !1
		};
		e.value.set(t.id, r), x.set(t.id, { ...r });
	}
	function E(t, n) {
		let r = e.value.get(t) ?? { ...z };
		e.value.set(t, {
			...r,
			...n
		});
	}
	async function D(e, t) {
		let n = _(e), r = !n;
		E(e, { favorite: r });
		try {
			let n = g(t);
			r ? await n.addFavorite(e) : await n.removeFavorite(e), S(e, { favorite: r });
		} catch (t) {
			let i = x.get(e);
			E(e, { favorite: i ? i.favorite : n });
			let a = p(r ? "itemActions.favoriteAddError" : "itemActions.favoriteRemoveError");
			d().error(`${a}: ${m(t)}`);
		}
	}
	async function O(e, t) {
		let n = y(e), r = !n;
		E(e, { watched: r });
		try {
			let n = g(t);
			r ? await n.markWatched(e) : await n.markUnwatched(e), S(e, { watched: r });
		} catch (t) {
			let i = x.get(e);
			E(e, { watched: i ? i.watched : n });
			let a = p(r ? "itemActions.markWatchedError" : "itemActions.markUnwatchedError");
			d().error(`${a}: ${m(t)}`);
		}
	}
	async function k(e, t, n) {
		let r = Math.trunc(Number(t));
		Number.isFinite(r) || (r = 0), r < -2 && (r = -2), r > 2 && (r = 2);
		let i = v(e);
		E(e, { like_level: r });
		try {
			await g(n).setLikeLevel(e, r), S(e, { like_level: r });
		} catch (t) {
			let n = x.get(e);
			E(e, { like_level: n ? n.like_level : i }), d().error(`${p("itemActions.ratingSaveError")}: ${m(t)}`);
		}
	}
	function A() {
		e.value = /* @__PURE__ */ new Map(), x.clear(), h = null;
	}
	return {
		entries: e,
		isFavorite: _,
		likeLevel: v,
		isWatched: y,
		get: b,
		hydrate: w,
		toggleFavorite: D,
		toggleWatched: O,
		setLike: k,
		reset: A
	};
}), V = ["data-level"], H = [
	"disabled",
	"aria-label",
	"aria-pressed"
], U = [
	"disabled",
	"aria-label",
	"aria-pressed"
], W = /*#__PURE__*/ t(/* @__PURE__ */ b({
	__name: "ThumbRating",
	props: {
		level: { default: 0 },
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["cycle", "update:level"],
	setup(t, { emit: n }) {
		let { t: i } = r(), a = t, o = n, s = m(() => {
			let e = Math.trunc(Number(a.level));
			return Number.isFinite(e) ? e < -2 ? -2 : e > 2 ? 2 : e : 0;
		}), c = m(() => s.value >= 0), l = m(() => s.value <= 0), u = m(() => s.value >= 1), d = m(() => s.value === 2), f = m(() => s.value <= -1), b = m(() => s.value === -2);
		function C() {
			return s.value <= 0 ? 1 : s.value === 1 ? 2 : 0;
		}
		function T() {
			return s.value >= 0 ? -1 : s.value === -1 ? -2 : 0;
		}
		function D() {
			if (a.disabled) return;
			let e = C();
			o("cycle", e), o("update:level", e);
		}
		function O() {
			if (a.disabled) return;
			let e = T();
			o("cycle", e), o("update:level", e);
		}
		return (n, r) => (S(), _("div", {
			class: "thumb-rating",
			"data-level": s.value
		}, [c.value ? (S(), h(p, {
			key: 0,
			text: w(i)("itemActions.like")
		}, {
			default: E(() => [v("button", {
				type: "button",
				class: x(["thumb-rating__btn thumb-rating__btn--up", {
					"is-filled": u.value,
					"is-blue": d.value
				}]),
				disabled: t.disabled,
				"aria-label": w(i)("itemActions.like"),
				"aria-pressed": u.value ? "true" : "false",
				onClick: D
			}, [y(e, {
				name: "thumbs-up",
				class: "thumb-rating__icon"
			})], 10, H)]),
			_: 1
		}, 8, ["text"])) : g("", !0), l.value ? (S(), h(p, {
			key: 1,
			text: w(i)("itemActions.dislike")
		}, {
			default: E(() => [v("button", {
				type: "button",
				class: x(["thumb-rating__btn thumb-rating__btn--down", {
					"is-filled": f.value,
					"is-blue": b.value
				}]),
				disabled: t.disabled,
				"aria-label": w(i)("itemActions.dislike"),
				"aria-pressed": f.value ? "true" : "false",
				onClick: O
			}, [y(e, {
				name: "thumbs-down",
				class: "thumb-rating__icon"
			})], 10, U)]),
			_: 1
		}, 8, ["text"])) : g("", !0)], 8, V));
	}
}), [["__scopeId", "data-v-4de56ed3"]]);
export { R as a, L as i, B as n, F as o, k as r, I as s, W as t };

//# sourceMappingURL=ThumbRating-CGZIzwo6.js.map