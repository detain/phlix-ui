import { d as e, f as t } from "./messages-DJWXoUr6.js";
import { n } from "./useMessages-BB_tWzWy.js";
import { L as r } from "./client-WlRfSKmL.js";
import { t as i } from "./Select-BGUgQWBn.js";
import { Fragment as a, computed as o, createCommentVNode as s, createElementBlock as c, createElementVNode as l, createTextVNode as u, createVNode as d, defineComponent as f, openBlock as p, renderList as m, toDisplayString as h, unref as g } from "vue";
// src/components/SourcePriorityEditor.vue?vue&type=script&setup=true&lang.ts
var _ = ["aria-label"], v = {
	key: 0,
	class: "source-priority__list"
}, y = {
	class: "source-priority__rank",
	"aria-hidden": "true"
}, b = { class: "source-priority__name" }, x = ["title"], S = { class: "source-priority__controls" }, C = [
	"disabled",
	"aria-label",
	"onClick"
], w = [
	"disabled",
	"aria-label",
	"onClick"
], T = ["aria-label", "onClick"], E = {
	key: 1,
	class: "source-priority__empty",
	role: "status"
}, D = {
	key: 2,
	class: "source-priority__add"
}, O = /*#__PURE__*/ t(/* @__PURE__ */ f({
	__name: "SourcePriorityEditor",
	props: {
		modelValue: {},
		available: { default: () => [] },
		label: { default: "" }
	},
	emits: ["update:modelValue"],
	setup(t, { emit: r }) {
		let { t: f } = n(), O = t, k = r, A = o(() => Array.isArray(O.modelValue) ? O.modelValue : []);
		function j(e) {
			return !O.available.includes(e);
		}
		let M = o(() => O.available.filter((e) => !A.value.includes(e)).map((e) => ({
			value: e,
			label: e
		}))), N = o(() => M.value.length > 0);
		function P(e) {
			k("update:modelValue", e);
		}
		function F(e) {
			if (e <= 0) return;
			let t = A.value.slice();
			[t[e - 1], t[e]] = [t[e], t[e - 1]], P(t);
		}
		function I(e) {
			if (e >= A.value.length - 1) return;
			let t = A.value.slice();
			[t[e], t[e + 1]] = [t[e + 1], t[e]], P(t);
		}
		function L(e) {
			let t = A.value.slice();
			t.splice(e, 1), P(t);
		}
		function R(e) {
			let t = String(e);
			t && !A.value.includes(t) && P([...A.value, t]);
		}
		return (n, r) => (p(), c("div", {
			class: "source-priority",
			"aria-label": t.label || void 0,
			role: "group"
		}, [A.value.length > 0 ? (p(), c("ol", v, [(p(!0), c(a, null, m(A.value, (t, n) => (p(), c("li", {
			key: t,
			class: "source-priority__item"
		}, [
			l("span", y, h(n + 1), 1),
			l("span", b, [u(h(t) + " ", 1), j(t) ? (p(), c("span", {
				key: 0,
				class: "source-priority__unknown",
				title: g(f)("source.notKnownSource")
			}, h(g(f)("source.unknownMark")), 9, x)) : s("", !0)]),
			l("div", S, [
				l("button", {
					type: "button",
					class: "source-priority__btn",
					disabled: n === 0,
					"aria-label": g(f)("source.moveUp", { name: t }),
					onClick: (e) => F(n)
				}, [d(e, { name: "arrow-up" })], 8, C),
				l("button", {
					type: "button",
					class: "source-priority__btn",
					disabled: n === A.value.length - 1,
					"aria-label": g(f)("source.moveDown", { name: t }),
					onClick: (e) => I(n)
				}, [d(e, { name: "arrow-down" })], 8, w),
				l("button", {
					type: "button",
					class: "source-priority__btn source-priority__btn--remove",
					"aria-label": g(f)("filter.removePill", { label: t }),
					onClick: (e) => L(n)
				}, [d(e, { name: "x" })], 8, T)
			])
		]))), 128))])) : (p(), c("p", E, h(g(f)("source.empty")), 1)), N.value ? (p(), c("div", D, [d(i, {
			"model-value": null,
			options: M.value,
			placeholder: g(f)("source.addPlaceholder"),
			label: t.label ? g(f)("source.addLabeled", { label: t.label }) : g(f)("source.add"),
			"onUpdate:modelValue": R
		}, null, 8, [
			"options",
			"placeholder",
			"label"
		])])) : s("", !0)], 8, _));
	}
}), [["__scopeId", "data-v-8423eb68"]]), k = class {
	constructor(e) {
		r(this, "client", void 0), this.client = e;
	}
	async listSources() {
		let { sources: e } = await this.client.get("/api/v1/admin/metadata/sources");
		return Array.isArray(e) ? e : [];
	}
};
export { O as n, k as t };

//# sourceMappingURL=metadata-sources-D1YJxYpn.js.map