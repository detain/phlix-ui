import { computed as e, createElementBlock as t, createVNode as n, defineComponent as r, normalizeStyle as i, openBlock as a, unref as o } from "vue";
import { n as s, t as c } from "./Icon-CkPyiVbe.js";
import { n as l } from "./useMessages-BAEtzaex.js";
// src/components/ui/Spinner.vue?vue&type=script&setup=true&lang.ts
var u = ["aria-label"], d = /*#__PURE__*/ s(/* @__PURE__ */ r({
	__name: "Spinner",
	props: {
		size: {},
		label: {}
	},
	setup(r) {
		let s = {
			xs: "0.75rem",
			sm: "1rem",
			md: "1.5rem"
		}, d = r, { t: f } = l(), p = e(() => d.size === void 0 ? void 0 : typeof d.size == "number" ? `${d.size}px` : function(e) {
			return Object.prototype.hasOwnProperty.call(s, e);
		}(d.size) ? s[d.size] : d.size);
		return (e, s) => (a(), t("span", {
			class: "phlix-spinner",
			role: "status",
			"aria-label": r.label ?? o(f)("common.loading"),
			style: i(p.value ? { fontSize: p.value } : void 0)
		}, [n(c, {
			name: "spinner",
			class: "phlix-spinner__icon"
		})], 12, u));
	}
}), [["__scopeId", "data-v-cff964ac"]]);
export { d as t };

//# sourceMappingURL=Spinner-DcvLSWMs.js.map