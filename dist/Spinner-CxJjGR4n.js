import { computed as e, createElementBlock as t, createVNode as n, defineComponent as r, normalizeStyle as i, openBlock as a, unref as o } from "vue";
import { d as s, f as c } from "./messages-DNOvS52D.js";
import { n as l } from "./useMessages-CyjUQgsH.js";
// src/components/ui/Spinner.vue?vue&type=script&setup=true&lang.ts
var u = ["aria-label"], d = /*#__PURE__*/ c(/* @__PURE__ */ r({
	__name: "Spinner",
	props: {
		size: {},
		label: {}
	},
	setup(r) {
		let c = {
			xs: "0.75rem",
			sm: "1rem",
			md: "1.5rem"
		}, d = r, { t: f } = l(), p = e(() => d.size === void 0 ? void 0 : typeof d.size == "number" ? `${d.size}px` : function(e) {
			return Object.prototype.hasOwnProperty.call(c, e);
		}(d.size) ? c[d.size] : d.size);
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

//# sourceMappingURL=Spinner-CxJjGR4n.js.map