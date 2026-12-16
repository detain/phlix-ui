import { Fragment as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, createTextVNode as i, createVNode as a, defineComponent as o, normalizeClass as s, openBlock as c, renderList as l, renderSlot as u, toDisplayString as d, unref as f } from "vue";
import { d as p, f as m } from "./messages-DNOvS52D.js";
import { t as h } from "./safeHref-DBJvnC9v.js";
import { n as g } from "./useMessages-CyjUQgsH.js";
// src/components/ui/PageHint.vue?vue&type=script&setup=true&lang.ts
var _ = { class: "phlix-page-hint__icon" }, v = { class: "phlix-page-hint__body" }, y = {
	key: 0,
	class: "phlix-page-hint__title"
}, b = { class: "phlix-page-hint__text" }, x = {
	key: 1,
	class: "phlix-page-hint__links"
}, S = ["href"], C = {
	key: 2,
	class: "phlix-page-hint__details"
}, w = /*#__PURE__*/ m(/* @__PURE__ */ o({
	__name: "PageHint",
	props: {
		title: { default: void 0 },
		tone: { default: "info" },
		links: { default: void 0 },
		details: { default: void 0 }
	},
	setup(o) {
		let { t: m } = g();
		return (g, w) => (c(), n("aside", {
			class: s(["phlix-page-hint", `phlix-page-hint--${o.tone}`]),
			role: "note"
		}, [r("span", _, [a(p, { name: "info" })]), r("div", v, [
			o.title ? (c(), n("p", y, d(o.title), 1)) : t("", !0),
			r("p", b, [u(g.$slots, "default", {}, void 0, !0)]),
			o.links && o.links.length ? (c(), n("div", x, [(c(!0), n(e, null, l(o.links, (e) => (c(), n("a", {
				key: e.url,
				href: f(h)(e.url),
				target: "_blank",
				rel: "noopener noreferrer",
				class: "phlix-page-hint__link"
			}, [i(d(e.text), 1), a(p, {
				name: "external-link",
				class: "phlix-page-hint__link-icon"
			})], 8, S))), 128))])) : t("", !0),
			o.details ? (c(), n("details", C, [r("summary", null, d(f(m)("common.learnMore")), 1), r("p", null, d(o.details), 1)])) : t("", !0)
		])], 2));
	}
}), [["__scopeId", "data-v-9da9ff2f"]]);
export { w as t };

//# sourceMappingURL=PageHint-CjVXuhQ7.js.map