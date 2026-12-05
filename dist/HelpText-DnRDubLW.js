import { d as e, f as t } from "./messages-CJrHtZON.js";
import { t as n } from "./safeHref-Be5nFpx7.js";
import { Fragment as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, openBlock as u, renderList as d, toDisplayString as f, unref as p } from "vue";
// src/components/ui/HelpText.vue?vue&type=script&setup=true&lang.ts
var m = { class: "phlix-help-text" }, h = { class: "phlix-help-text__paragraph" }, g = {
	key: 0,
	class: "phlix-help-text__links"
}, _ = ["href"], v = /*#__PURE__*/ t(/* @__PURE__ */ l({
	__name: "HelpText",
	props: {
		text: {},
		links: { default: void 0 }
	},
	setup(t) {
		return (l, v) => (u(), a("div", m, [o("p", h, f(t.text), 1), t.links && t.links.length ? (u(), a("ul", g, [(u(!0), a(r, null, d(t.links, (t) => (u(), a("li", { key: t.url }, [o("a", {
			href: p(n)(t.url),
			target: "_blank",
			rel: "noopener noreferrer",
			class: "phlix-help-text__link"
		}, [s(f(t.text) + " ", 1), c(e, {
			name: "external-link",
			size: .85,
			"aria-hidden": "true"
		})], 8, _)]))), 128))])) : i("", !0)]));
	}
}), [["__scopeId", "data-v-e245a4fb"]]);
export { v as t };

//# sourceMappingURL=HelpText-DnRDubLW.js.map