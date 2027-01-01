import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, defineComponent as s, normalizeClass as c, openBlock as l, ref as u, renderList as d, renderSlot as f, toDisplayString as p, useId as m } from "vue";
import { t as h } from "./Icon-CW9FfPUX.js";
import { r as g } from "./listbox-CDmE1tAs.js";
import { n as _ } from "./useMessages-jvpG1uPT.js";
import { t as v } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Tabs.vue?vue&type=script&setup=true&lang.ts
var y = { class: "phlix-tabs" }, b = ["aria-label"], x = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"disabled",
	"onClick"
], S = {
	key: 1,
	class: "phlix-tabs__badge"
}, C = ["id", "aria-labelledby"], w = /*#__PURE__*/ v(/* @__PURE__ */ s({
	__name: "Tabs",
	props: {
		modelValue: {},
		tabs: {},
		label: {}
	},
	emits: ["update:modelValue"],
	setup(s, { emit: v }) {
		let w = s, T = v, { t: E } = _(), D = m(), O = u(null), k = t(() => w.tabs.findIndex((e) => e.value === w.modelValue)), A = t(() => w.label ?? E("tabs.defaultLabel")), j = t(() => w.tabs.find((e) => e.value === w.modelValue)), M = (e) => `${D}-tab-${e}`, N = (e) => `${D}-panel-${e}`, P = t(() => w.tabs.map((e) => ({
			value: e.value,
			label: e.label,
			disabled: e.disabled
		})));
		function F(e) {
			let t = w.tabs.find((t) => t.value === e);
			t && !t.disabled && e !== w.modelValue && T("update:modelValue", e);
		}
		function I(e) {
			let t;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					t = g(P.value, k.value, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					t = g(P.value, k.value, -1);
					break;
				case "Home":
					t = g(P.value, -1, 1);
					break;
				case "End":
					t = g(P.value, 0, -1);
					break;
				default: return;
			}
			t >= 0 && t !== k.value && (e.preventDefault(), F(w.tabs[t].value), function(e) {
				O.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(t));
		}
		return (t, u) => (l(), i("div", y, [a("div", {
			ref_key: "listEl",
			ref: O,
			class: "phlix-tabs__list",
			role: "tablist",
			"aria-label": A.value,
			onKeydown: I
		}, [(l(!0), i(e, null, d(s.tabs, (e) => (l(), i("button", {
			id: M(e.value),
			key: e.value,
			type: "button",
			role: "tab",
			class: c(["phlix-tabs__tab", {
				"is-active": e.value === s.modelValue,
				"is-muted": e.muted
			}]),
			"aria-selected": e.value === s.modelValue,
			"aria-controls": s.modelValue && e.value === s.modelValue ? N(e.value) : void 0,
			tabindex: e.value === s.modelValue ? 0 : -1,
			disabled: e.disabled,
			onClick: (t) => F(e.value)
		}, [
			e.icon ? (l(), n(h, {
				key: 0,
				name: e.icon,
				class: "phlix-tabs__icon"
			}, null, 8, ["name"])) : r("", !0),
			o(" " + p(e.label) + " ", 1),
			e.badge ? (l(), i("span", S, p(e.badge), 1)) : r("", !0)
		], 10, x))), 128))], 40, b), s.modelValue ? (l(), i("div", {
			key: 0,
			id: N(s.modelValue),
			class: "phlix-tabs__panel",
			role: "tabpanel",
			"aria-labelledby": j.value ? M(j.value.value) : void 0,
			tabindex: "0"
		}, [f(t.$slots, s.modelValue, {}, () => [f(t.$slots, "default", {}, void 0, !0)], !0)], 8, C)) : r("", !0)]));
	}
}), [["__scopeId", "data-v-1a09478c"]]);
export { w as t };

//# sourceMappingURL=Tabs-BTmJkn0H.js.map