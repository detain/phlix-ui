import { Transition as e, createCommentVNode as t, createElementBlock as n, createTextVNode as r, createVNode as i, defineComponent as a, nextTick as o, normalizeClass as s, onBeforeUnmount as c, openBlock as l, ref as u, renderSlot as d, toDisplayString as f, unref as p, useId as m, withCtx as h, withKeys as g } from "vue";
import { t as _ } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Tooltip.vue?vue&type=script&setup=true&lang.ts
var v = ["id"], y = 8, b = /*#__PURE__*/ _(/* @__PURE__ */ a({
	__name: "Tooltip",
	props: {
		text: {},
		placement: { default: "top" },
		delay: { default: 300 },
		disabled: {
			type: Boolean,
			default: !1
		},
		variant: { default: "inline" }
	},
	setup(a) {
		let _ = a, b = m(), x = u(!1), S = u(null), C = u(null), w;
		function T() {
			return S.value?.firstElementChild ?? null;
		}
		function E(e) {
			let t = e.parentElement;
			for (; t && t !== document.body && t !== document.documentElement;) {
				let e = getComputedStyle(t);
				if (e.overflowX !== "visible" || e.overflow !== "" && e.overflow !== "visible") return t;
				t = t.parentElement;
			}
			return null;
		}
		function D(e) {
			e && (e.style.maxWidth = "", e.style.whiteSpace = "", e.style.removeProperty("--phlix-tooltip-shift"));
		}
		function O() {
			let e = S.value, t = C.value;
			if (!e || !t || (D(t), _.placement === "left" || _.placement === "right")) return;
			let n = E(e);
			if (!n) return;
			let r = n.getBoundingClientRect();
			if (r.width <= 0) return;
			t.style.maxWidth = `${Math.max(0, r.width - 16)}px`, t.style.whiteSpace = "normal";
			let i = t.getBoundingClientRect(), a = i.right - (r.right - y), o = r.left + y - i.left, s = 0;
			a > 0 ? s = -a : o > 0 && (s = o), s !== 0 && t.style.setProperty("--phlix-tooltip-shift", `${s}px`);
		}
		function k() {
			_.disabled || (clearTimeout(w), w = setTimeout(() => {
				x.value = !0, T()?.setAttribute("aria-describedby", b), o(O);
			}, _.delay));
		}
		function A() {
			clearTimeout(w), D(C.value), x.value = !1, T()?.removeAttribute("aria-describedby");
		}
		return c(() => clearTimeout(w)), (o, c) => (l(), n("span", {
			ref_key: "wrapEl",
			ref: S,
			class: "phlix-tooltip-wrap",
			onMouseenter: k,
			onMouseleave: A,
			onFocusin: k,
			onFocusout: A,
			onKeydown: g(A, ["esc"])
		}, [d(o.$slots, "default", {}, void 0, !0), i(e, { name: "phlix-tooltip" }, {
			default: h(() => [x.value && (a.text || o.$slots.content) ? (l(), n("span", {
				key: 0,
				id: p(b),
				ref_key: "tipEl",
				ref: C,
				role: "tooltip",
				class: s(["phlix-tooltip", [`phlix-tooltip--${a.placement}`, `phlix-tooltip--${a.variant}`]])
			}, [d(o.$slots, "content", {}, () => [r(f(a.text), 1)], !0)], 10, v)) : t("", !0)]),
			_: 3
		})], 544));
	}
}), [["__scopeId", "data-v-3be664c7"]]);
export { b as t };

//# sourceMappingURL=Tooltip-Im3-qjdB.js.map