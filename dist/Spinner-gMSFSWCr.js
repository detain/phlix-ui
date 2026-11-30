import { n as e, t } from "./Icon-55iG1rR7.js";
import { t as n } from "./useMessages-5UIwGPHE.js";
import { computed as r, createElementBlock as i, createVNode as a, defineComponent as o, normalizeStyle as s, openBlock as c, unref as l } from "vue";
// src/components/ui/Spinner.vue?vue&type=script&setup=true&lang.ts
var u = ["aria-label"], d = /*#__PURE__*/ e(/* @__PURE__ */ o({
	__name: "Spinner",
	props: {
		size: {},
		label: {}
	},
	setup(e) {
		let o = {
			xs: "0.75rem",
			sm: "1rem",
			md: "1.5rem"
		};
		function d(e) {
			return Object.prototype.hasOwnProperty.call(o, e);
		}
		let f = e, { t: p } = n(), m = r(() => f.size === void 0 ? void 0 : typeof f.size == "number" ? `${f.size}px` : d(f.size) ? o[f.size] : f.size);
		return (n, r) => (c(), i("span", {
			class: "phlix-spinner",
			role: "status",
			"aria-label": e.label ?? l(p)("common.loading"),
			style: s(m.value ? { fontSize: m.value } : void 0)
		}, [a(t, {
			name: "spinner",
			class: "phlix-spinner__icon"
		})], 12, u));
	}
}), [["__scopeId", "data-v-cff964ac"]]);
export { d as t };

//# sourceMappingURL=Spinner-gMSFSWCr.js.map