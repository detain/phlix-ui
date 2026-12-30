import { createCommentVNode as e, createElementBlock as t, createElementVNode as n, createTextVNode as r, createVNode as i, defineComponent as a, openBlock as o, renderSlot as s, toDisplayString as c } from "vue";
import { n as l, t as u } from "./Icon-CkPyiVbe.js";
// src/components/ui/EmptyState.vue?vue&type=script&setup=true&lang.ts
var d = ["role"], f = { class: "phlix-empty__icon" }, p = { class: "phlix-empty__title" }, m = {
	key: 0,
	class: "phlix-empty__desc"
}, h = {
	key: 1,
	class: "phlix-empty__actions"
}, g = /*#__PURE__*/ l(/* @__PURE__ */ a({
	__name: "EmptyState",
	props: {
		icon: { default: "film" },
		title: {},
		description: {},
		role: { default: "status" }
	},
	setup(a) {
		return (l, g) => (o(), t("div", {
			class: "phlix-empty",
			role: a.role
		}, [
			n("span", f, [i(u, { name: a.icon }, null, 8, ["name"])]),
			n("h3", p, c(a.title), 1),
			a.description || l.$slots.default ? (o(), t("p", m, [s(l.$slots, "default", {}, () => [r(c(a.description), 1)], !0)])) : e("", !0),
			l.$slots.actions ? (o(), t("div", h, [s(l.$slots, "actions", {}, void 0, !0)])) : e("", !0)
		], 8, d));
	}
}), [["__scopeId", "data-v-2f67f260"]]);
export { g as t };

//# sourceMappingURL=EmptyState-CWbF6ybR.js.map