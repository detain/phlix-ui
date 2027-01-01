import { Fragment as e, createElementBlock as t, defineComponent as n, normalizeClass as r, normalizeStyle as i, openBlock as a, renderList as o } from "vue";
import { t as s } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/Skeleton.vue?vue&type=script&setup=true&lang.ts
var c = {
	key: 0,
	class: "phlix-skel-text",
	"aria-hidden": "true"
}, l = /*#__PURE__*/ s(/* @__PURE__ */ n({
	__name: "Skeleton",
	props: {
		variant: { default: "rect" },
		width: {},
		height: {},
		radius: {},
		lines: { default: 1 }
	},
	setup(n) {
		return (s, l) => n.variant === "text" ? (a(), t("div", c, [(a(!0), t(e, null, o(n.lines, (e) => (a(), t("span", {
			key: e,
			class: "phlix-skel phlix-skel--text",
			style: i({ width: e === n.lines && n.lines > 1 ? "60%" : n.width })
		}, null, 4))), 128))])) : (a(), t("span", {
			key: 1,
			class: r(["phlix-skel", `phlix-skel--${n.variant}`]),
			"aria-hidden": "true",
			style: i({
				width: n.width,
				height: n.height,
				borderRadius: n.radius
			})
		}, null, 6));
	}
}), [["__scopeId", "data-v-9812e1a3"]]);
export { l as t };

//# sourceMappingURL=Skeleton-BYvmo4Wh.js.map