import { d as e, f as t } from "./messages-Ca6dwCDv.js";
import { n } from "./useMessages-ToYaSjFX.js";
import { computed as r, createElementBlock as i, createVNode as a, defineComponent as o, normalizeStyle as s, openBlock as c, unref as l } from "vue";
// src/components/ui/Spinner.vue?vue&type=script&setup=true&lang.ts
var u = ["aria-label"], d = /*#__PURE__*/ t(/* @__PURE__ */ o({
	__name: "Spinner",
	props: {
		size: {},
		label: {}
	},
	setup(t) {
		let o = {
			xs: "0.75rem",
			sm: "1rem",
			md: "1.5rem"
		};
		function d(e) {
			return Object.prototype.hasOwnProperty.call(o, e);
		}
		let f = t, { t: p } = n(), m = r(() => f.size === void 0 ? void 0 : typeof f.size == "number" ? `${f.size}px` : d(f.size) ? o[f.size] : f.size);
		return (n, r) => (c(), i("span", {
			class: "phlix-spinner",
			role: "status",
			"aria-label": t.label ?? l(p)("common.loading"),
			style: s(m.value ? { fontSize: m.value } : void 0)
		}, [a(e, {
			name: "spinner",
			class: "phlix-spinner__icon"
		})], 12, u));
	}
}), [["__scopeId", "data-v-cff964ac"]]);
export { d as t };

//# sourceMappingURL=Spinner-Ddx9twB8.js.map