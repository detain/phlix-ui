import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, defineComponent as s, normalizeClass as c, openBlock as l, ref as u, renderList as d, renderSlot as f, toDisplayString as p, useId as m } from "vue";
import { d as h, f as g } from "./messages-DNOvS52D.js";
import { n as _ } from "./listbox-DGqPjnqk.js";
// src/components/ui/Tabs.vue?vue&type=script&setup=true&lang.ts
var v = { class: "phlix-tabs" }, y = ["aria-label"], b = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"disabled",
	"onClick"
], x = {
	key: 1,
	class: "phlix-tabs__badge"
}, S = ["id", "aria-labelledby"], C = /*#__PURE__*/ g(/* @__PURE__ */ s({
	__name: "Tabs",
	props: {
		modelValue: {},
		tabs: {},
		label: {}
	},
	emits: ["update:modelValue"],
	setup(s, { emit: g }) {
		let C = s, w = g, T = m(), E = u(null), D = t(() => C.tabs.findIndex((e) => e.value === C.modelValue)), O = (e) => `${T}-tab-${e}`, k = (e) => `${T}-panel-${e}`, A = t(() => C.tabs.map((e) => ({
			value: e.value,
			label: e.label,
			disabled: e.disabled
		})));
		function j(e) {
			let t = C.tabs.find((t) => t.value === e);
			t && !t.disabled && e !== C.modelValue && w("update:modelValue", e);
		}
		function M(e) {
			let t;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					t = _(A.value, D.value, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					t = _(A.value, D.value, -1);
					break;
				case "Home":
					t = _(A.value, -1, 1);
					break;
				case "End":
					t = _(A.value, 0, -1);
					break;
				default: return;
			}
			t >= 0 && t !== D.value && (e.preventDefault(), j(C.tabs[t].value), function(e) {
				E.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(t));
		}
		return (t, u) => (l(), i("div", v, [a("div", {
			ref_key: "listEl",
			ref: E,
			class: "phlix-tabs__list",
			role: "tablist",
			"aria-label": s.label,
			onKeydown: M
		}, [(l(!0), i(e, null, d(s.tabs, (e) => (l(), i("button", {
			id: O(e.value),
			key: e.value,
			type: "button",
			role: "tab",
			class: c(["phlix-tabs__tab", {
				"is-active": e.value === s.modelValue,
				"is-muted": e.muted
			}]),
			"aria-selected": e.value === s.modelValue,
			"aria-controls": s.modelValue && e.value === s.modelValue ? k(e.value) : void 0,
			tabindex: e.value === s.modelValue ? 0 : -1,
			disabled: e.disabled,
			onClick: (t) => j(e.value)
		}, [
			e.icon ? (l(), n(h, {
				key: 0,
				name: e.icon,
				class: "phlix-tabs__icon"
			}, null, 8, ["name"])) : r("", !0),
			o(" " + p(e.label) + " ", 1),
			e.badge ? (l(), i("span", x, p(e.badge), 1)) : r("", !0)
		], 10, b))), 128))], 40, y), s.modelValue ? (l(), i("div", {
			key: 0,
			id: k(s.modelValue),
			class: "phlix-tabs__panel",
			role: "tabpanel",
			"aria-labelledby": O(s.modelValue),
			tabindex: "0"
		}, [f(t.$slots, s.modelValue, {}, () => [f(t.$slots, "default", {}, void 0, !0)], !0)], 8, S)) : r("", !0)]));
	}
}), [["__scopeId", "data-v-3a3e74b4"]]);
export { C as t };

//# sourceMappingURL=Tabs-Dp0UBpC_.js.map