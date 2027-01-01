import { computed as e, createElementBlock as t, createVNode as n, defineComponent as r, normalizeStyle as i, openBlock as a, unref as o } from "vue";
import { t as s } from "./Icon-CW9FfPUX.js";
import { n as c } from "./useMessages-jvpG1uPT.js";
import { t as l } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Spinner.vue?vue&type=script&setup=true&lang.ts
var u = ["aria-label"], d = /*#__PURE__*/ l(/* @__PURE__ */ r({
	__name: "Spinner",
	props: {
		size: {},
		label: {}
	},
	setup(r) {
		let l = {
			xs: "0.75rem",
			sm: "1rem",
			md: "1.5rem"
		}, d = r, { t: f } = c(), p = e(() => d.size === void 0 ? void 0 : typeof d.size == "number" ? `${d.size}px` : function(e) {
			return Object.prototype.hasOwnProperty.call(l, e);
		}(d.size) ? l[d.size] : d.size);
		return (e, c) => (a(), t("span", {
			class: "phlix-spinner",
			role: "status",
			"aria-label": r.label ?? o(f)("common.loading"),
			style: i(p.value ? { fontSize: p.value } : void 0)
		}, [n(s, {
			name: "spinner",
			class: "phlix-spinner__icon"
		})], 12, u));
	}
}), [["__scopeId", "data-v-cff964ac"]]);
export { d as t };

//# sourceMappingURL=Spinner-D13j5S0J.js.map