import { d as e, f as t, t as n } from "./messages-Ca6dwCDv.js";
import { n as r } from "./useMessages-ToYaSjFX.js";
import { F as i, M as a, N as o, P as s, t as c } from "./client-BnjOmKxh.js";
import { r as l } from "./useProfileStore-COYl5r1o.js";
import { t as u } from "./useToastStore-C4gUSEOn.js";
import { t as d } from "./Tooltip-Brp6FeSf.js";
import { computed as f, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createVNode as _, defineComponent as v, normalizeClass as y, openBlock as b, ref as x, unref as S, watch as C, withCtx as w } from "vue";
import { defineStore as T } from "pinia";
// src/stores/useUserItemDataStore.ts
var E = Object.freeze({
	favorite: !1,
	rating: null,
	like_level: 0,
	watched: !1
}), D = T("user-item-data", () => {
	let e = x(/* @__PURE__ */ new Map()), t = l();
	C(() => t.epoch, () => {
		e.value = /* @__PURE__ */ new Map(), y.clear();
	});
	let { t: d } = r();
	function f(e) {
		return e instanceof o ? d("errors.network") : e instanceof s ? d("errors.timeout") : e instanceof a && e.message === n.errors.requestFailed ? d("errors.requestFailed") : i(e, d("errors.requestFailed"));
	}
	let p = null;
	function m(e) {
		return p ? p.setBaseUrl(e) : p = new c({ baseUrl: e }), p;
	}
	function h(t) {
		return e.value.get(t)?.favorite ?? !1;
	}
	function g(t) {
		return e.value.get(t)?.like_level ?? 0;
	}
	function _(t) {
		return e.value.get(t)?.watched ?? !1;
	}
	function v(t) {
		return e.value.get(t) ?? { ...E };
	}
	let y = /* @__PURE__ */ new Map();
	function b(e, t) {
		let n = y.get(e) ?? { ...E };
		y.set(e, {
			...n,
			...t
		});
	}
	function S(t) {
		if (!t || typeof t.id != "string") return;
		let n = t.user_data, r = {
			favorite: n?.favorite ?? !1,
			rating: n?.rating ?? null,
			like_level: n?.like_level ?? 0,
			watched: n?.watched ?? !1
		};
		e.value.set(t.id, r), y.set(t.id, { ...r });
	}
	function w(t, n) {
		let r = e.value.get(t) ?? { ...E };
		e.value.set(t, {
			...r,
			...n
		});
	}
	async function T(e, t) {
		let n = h(e), r = !n;
		w(e, { favorite: r });
		try {
			let n = m(t);
			r ? await n.addFavorite(e) : await n.removeFavorite(e), b(e, { favorite: r });
		} catch (t) {
			let i = y.get(e);
			w(e, { favorite: i ? i.favorite : n });
			let a = d(r ? "itemActions.favoriteAddError" : "itemActions.favoriteRemoveError");
			u().error(`${a}: ${f(t)}`);
		}
	}
	async function D(e, t) {
		let n = _(e), r = !n;
		w(e, { watched: r });
		try {
			let n = m(t);
			r ? await n.markWatched(e) : await n.markUnwatched(e), b(e, { watched: r });
		} catch (t) {
			let i = y.get(e);
			w(e, { watched: i ? i.watched : n });
			let a = d(r ? "itemActions.markWatchedError" : "itemActions.markUnwatchedError");
			u().error(`${a}: ${f(t)}`);
		}
	}
	async function O(e, t, n) {
		let r = Math.trunc(Number(t));
		Number.isFinite(r) || (r = 0), r < -2 && (r = -2), r > 2 && (r = 2);
		let i = g(e);
		w(e, { like_level: r });
		try {
			await m(n).setLikeLevel(e, r), b(e, { like_level: r });
		} catch (t) {
			let n = y.get(e);
			w(e, { like_level: n ? n.like_level : i }), u().error(`${d("itemActions.ratingSaveError")}: ${f(t)}`);
		}
	}
	function k() {
		e.value = /* @__PURE__ */ new Map(), y.clear(), p = null;
	}
	return {
		entries: e,
		isFavorite: h,
		likeLevel: g,
		isWatched: _,
		get: v,
		hydrate: S,
		toggleFavorite: T,
		toggleWatched: D,
		setLike: O,
		reset: k
	};
}), O = ["data-level"], k = [
	"disabled",
	"aria-label",
	"aria-pressed"
], A = [
	"disabled",
	"aria-label",
	"aria-pressed"
], j = /*#__PURE__*/ t(/* @__PURE__ */ v({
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
		let { t: i } = r(), a = t, o = n, s = f(() => {
			let e = Math.trunc(Number(a.level));
			return Number.isFinite(e) ? e < -2 ? -2 : e > 2 ? 2 : e : 0;
		}), c = f(() => s.value >= 0), l = f(() => s.value <= 0), u = f(() => s.value >= 1), v = f(() => s.value === 2), x = f(() => s.value <= -1), C = f(() => s.value === -2);
		function T() {
			return s.value <= 0 ? 1 : s.value === 1 ? 2 : 0;
		}
		function E() {
			return s.value >= 0 ? -1 : s.value === -1 ? -2 : 0;
		}
		function D() {
			if (a.disabled) return;
			let e = T();
			o("cycle", e), o("update:level", e);
		}
		function j() {
			if (a.disabled) return;
			let e = E();
			o("cycle", e), o("update:level", e);
		}
		return (n, r) => (b(), h("div", {
			class: "thumb-rating",
			"data-level": s.value
		}, [c.value ? (b(), p(d, {
			key: 0,
			text: S(i)("itemActions.like")
		}, {
			default: w(() => [g("button", {
				type: "button",
				class: y(["thumb-rating__btn thumb-rating__btn--up", {
					"is-filled": u.value,
					"is-blue": v.value
				}]),
				disabled: t.disabled,
				"aria-label": S(i)("itemActions.like"),
				"aria-pressed": u.value ? "true" : "false",
				onClick: D
			}, [_(e, {
				name: "thumbs-up",
				class: "thumb-rating__icon"
			})], 10, k)]),
			_: 1
		}, 8, ["text"])) : m("", !0), l.value ? (b(), p(d, {
			key: 1,
			text: S(i)("itemActions.dislike")
		}, {
			default: w(() => [g("button", {
				type: "button",
				class: y(["thumb-rating__btn thumb-rating__btn--down", {
					"is-filled": x.value,
					"is-blue": C.value
				}]),
				disabled: t.disabled,
				"aria-label": S(i)("itemActions.dislike"),
				"aria-pressed": x.value ? "true" : "false",
				onClick: j
			}, [_(e, {
				name: "thumbs-down",
				class: "thumb-rating__icon"
			})], 10, A)]),
			_: 1
		}, 8, ["text"])) : m("", !0)], 8, O));
	}
}), [["__scopeId", "data-v-4de56ed3"]]);
export { D as n, j as t };

//# sourceMappingURL=ThumbRating-D-IBAWD_.js.map