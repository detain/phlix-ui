import { Fragment as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineComponent as o, openBlock as s, renderList as c, toDisplayString as l, unref as u } from "vue";
import { n as d, t as f } from "./Icon-CkPyiVbe.js";
import { t as p } from "./safeHref-DBJvnC9v.js";
// src/components/ui/HelpText.vue?vue&type=script&setup=true&lang.ts
var m = { class: "phlix-help-text" }, h = { class: "phlix-help-text__paragraph" }, g = {
	key: 0,
	class: "phlix-help-text__links"
}, _ = ["href"], v = /*#__PURE__*/ d(/* @__PURE__ */ o({
	__name: "HelpText",
	props: {
		text: {},
		links: { default: void 0 }
	},
	setup(o) {
		return (d, v) => (s(), n("div", m, [r("p", h, l(o.text), 1), o.links && o.links.length ? (s(), n("ul", g, [(s(!0), n(e, null, c(o.links, (e) => (s(), n("li", { key: e.url }, [r("a", {
			href: u(p)(e.url),
			target: "_blank",
			rel: "noopener noreferrer",
			class: "phlix-help-text__link"
		}, [i(l(e.text) + " ", 1), a(f, {
			name: "external-link",
			size: .85,
			"aria-hidden": "true"
		})], 8, _)]))), 128))])) : t("", !0)]));
	}
}), [["__scopeId", "data-v-e245a4fb"]]);
export { v as t };

//# sourceMappingURL=HelpText-8bUh1rWb.js.map