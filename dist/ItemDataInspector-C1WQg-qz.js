import { computed as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, openBlock as c, ref as l, toDisplayString as u, unref as d, watch as f, withCtx as p } from "vue";
import { t as m } from "./Modal-BIBLHPXk.js";
import { t as h } from "./Button-CvISsL1K.js";
import { n as g } from "./useMessages-jvpG1uPT.js";
import { t as _ } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ItemDataInspector.vue?vue&type=script&setup=true&lang.ts
var v = {
	key: 0,
	class: "item-inspector"
}, y = { class: "item-inspector__hint" }, b = {
	class: "item-inspector__json",
	"data-test": "item-json"
}, x = {
	key: 1,
	class: "item-inspector__empty"
}, S = {
	key: 0,
	class: "item-inspector__copied",
	role: "status"
}, C = /*#__PURE__*/ _(/* @__PURE__ */ s({
	__name: "ItemDataInspector",
	props: {
		modelValue: { type: Boolean },
		item: {}
	},
	emits: ["update:modelValue"],
	setup(s, { emit: _ }) {
		let C = s, { t: w } = g(), T = _, E = e(() => C.item ? JSON.stringify(C.item, null, 2) : ""), D = l(!1);
		f(() => C.modelValue, (e) => {
			e && (D.value = !1);
		});
		async function O() {
			if (E.value) try {
				await navigator.clipboard.writeText(E.value), D.value = !0;
			} catch {
				D.value = !1;
			}
		}
		return (e, l) => (c(), t(m, {
			"model-value": s.modelValue,
			size: "lg",
			title: s.item ? d(w)("inspector.titled", { name: s.item.name }) : d(w)("inspector.title"),
			"onUpdate:modelValue": l[1] ||= (e) => T("update:modelValue", e)
		}, {
			footer: p(() => [
				D.value ? (c(), r("span", S, u(d(w)("inspector.copied")), 1)) : n("", !0),
				o(h, {
					variant: "ghost",
					disabled: !s.item,
					onClick: O
				}, {
					default: p(() => [a(u(d(w)("inspector.copyJson")), 1)]),
					_: 1
				}, 8, ["disabled"]),
				o(h, {
					variant: "solid",
					onClick: l[0] ||= (e) => T("update:modelValue", !1)
				}, {
					default: p(() => [a(u(d(w)("common.close")), 1)]),
					_: 1
				})
			]),
			default: p(() => [s.item ? (c(), r("div", v, [i("p", y, u(d(w)("inspector.hint")), 1), i("pre", b, u(E.value), 1)])) : (c(), r("p", x, u(d(w)("inspector.noItem")), 1))]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-272bb620"]]);
export { C as default };

//# sourceMappingURL=ItemDataInspector-C1WQg-qz.js.map