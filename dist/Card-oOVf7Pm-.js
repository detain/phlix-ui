import { createElementBlock as e, defineComponent as t, normalizeClass as n, openBlock as r, renderSlot as i } from "vue";
import { t as a } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Card.vue
var o = /*#__PURE__*/ a(/* @__PURE__ */ t({
	__name: "Card",
	props: { padding: {
		type: Boolean,
		default: !0
	} },
	setup(t) {
		return (a, o) => (r(), e("div", { class: n(["phlix-card", { "phlix-card--no-padding": !t.padding }]) }, [i(a.$slots, "default", {}, void 0, !0)], 2));
	}
}), [["__scopeId", "data-v-0e99c3b2"]]);
export { o as t };

//# sourceMappingURL=Card-oOVf7Pm-.js.map