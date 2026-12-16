import { createCommentVNode as e, createElementBlock as t, createElementVNode as n, createTextVNode as r, createVNode as i, defineComponent as a, openBlock as o, renderSlot as s, toDisplayString as c } from "vue";
import { d as l, f as u } from "./messages-DNOvS52D.js";
// src/components/ui/EmptyState.vue?vue&type=script&setup=true&lang.ts
var d = {
	class: "phlix-empty",
	role: "status"
}, f = { class: "phlix-empty__icon" }, p = { class: "phlix-empty__title" }, m = {
	key: 0,
	class: "phlix-empty__desc"
}, h = {
	key: 1,
	class: "phlix-empty__actions"
}, g = /*#__PURE__*/ u(/* @__PURE__ */ a({
	__name: "EmptyState",
	props: {
		icon: { default: "film" },
		title: {},
		description: {}
	},
	setup(a) {
		return (u, g) => (o(), t("div", d, [
			n("span", f, [i(l, { name: a.icon }, null, 8, ["name"])]),
			n("h3", p, c(a.title), 1),
			a.description || u.$slots.default ? (o(), t("p", m, [s(u.$slots, "default", {}, () => [r(c(a.description), 1)], !0)])) : e("", !0),
			u.$slots.actions ? (o(), t("div", h, [s(u.$slots, "actions", {}, void 0, !0)])) : e("", !0)
		]));
	}
}), [["__scopeId", "data-v-1790dcf5"]]);
export { g as t };

//# sourceMappingURL=EmptyState-0x_3GxOz.js.map