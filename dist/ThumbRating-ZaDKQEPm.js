import { computed as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createVNode as a, defineComponent as o, normalizeClass as s, openBlock as c, unref as l, withCtx as u } from "vue";
import { t as d } from "./Icon-CW9FfPUX.js";
import { t as f } from "./Tooltip-Im3-qjdB.js";
import { n as p } from "./useMessages-BOWqzxJk.js";
import { t as m } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ThumbRating.vue?vue&type=script&setup=true&lang.ts
var h = ["data-level"], g = [
	"disabled",
	"aria-label",
	"aria-pressed"
], _ = [
	"disabled",
	"aria-label",
	"aria-pressed"
], v = /*#__PURE__*/ m(/* @__PURE__ */ o({
	__name: "ThumbRating",
	props: {
		level: { default: 0 },
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["cycle", "update:level"],
	setup(o, { emit: m }) {
		let { t: v } = p(), y = o, b = m, x = e(() => {
			let e = Math.trunc(Number(y.level));
			return Number.isFinite(e) ? e < -2 ? -2 : e > 2 ? 2 : e : 0;
		}), S = e(() => x.value >= 0), C = e(() => x.value <= 0), w = e(() => x.value >= 1), T = e(() => x.value === 2), E = e(() => x.value <= -1), D = e(() => x.value === -2);
		function O() {
			if (y.disabled) return;
			let e = x.value <= 0 ? 1 : x.value === 1 ? 2 : 0;
			b("cycle", e), b("update:level", e);
		}
		function k() {
			if (y.disabled) return;
			let e = x.value >= 0 ? -1 : x.value === -1 ? -2 : 0;
			b("cycle", e), b("update:level", e);
		}
		return (e, p) => (c(), r("div", {
			class: "thumb-rating",
			"data-level": x.value
		}, [S.value ? (c(), t(f, {
			key: 0,
			text: l(v)("itemActions.like")
		}, {
			default: u(() => [i("button", {
				type: "button",
				class: s(["thumb-rating__btn thumb-rating__btn--up", {
					"is-filled": w.value,
					"is-blue": T.value
				}]),
				disabled: o.disabled,
				"aria-label": l(v)("itemActions.like"),
				"aria-pressed": w.value ? "true" : "false",
				onClick: O
			}, [a(d, {
				name: "thumbs-up",
				class: "thumb-rating__icon"
			})], 10, g)]),
			_: 1
		}, 8, ["text"])) : n("", !0), C.value ? (c(), t(f, {
			key: 1,
			text: l(v)("itemActions.dislike")
		}, {
			default: u(() => [i("button", {
				type: "button",
				class: s(["thumb-rating__btn thumb-rating__btn--down", {
					"is-filled": E.value,
					"is-blue": D.value
				}]),
				disabled: o.disabled,
				"aria-label": l(v)("itemActions.dislike"),
				"aria-pressed": E.value ? "true" : "false",
				onClick: k
			}, [a(d, {
				name: "thumbs-down",
				class: "thumb-rating__icon"
			})], 10, _)]),
			_: 1
		}, 8, ["text"])) : n("", !0)], 8, h));
	}
}), [["__scopeId", "data-v-4de56ed3"]]);
export { v as t };

//# sourceMappingURL=ThumbRating-ZaDKQEPm.js.map