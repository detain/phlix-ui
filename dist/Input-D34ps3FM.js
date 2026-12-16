import { computed as e, createCommentVNode as t, createElementBlock as n, createElementVNode as r, defineComponent as i, normalizeClass as a, openBlock as o, toDisplayString as s, unref as c, useId as l } from "vue";
import { f as u } from "./messages-DNOvS52D.js";
// src/components/ui/Input.vue?vue&type=script&setup=true&lang.ts
var d = ["for"], f = [
	"id",
	"type",
	"value",
	"placeholder",
	"min",
	"max",
	"disabled",
	"aria-invalid",
	"aria-describedby"
], p = ["id"], m = /*#__PURE__*/ u(/* @__PURE__ */ i({
	__name: "Input",
	props: {
		modelValue: {},
		label: {},
		placeholder: {},
		type: { default: "text" },
		min: {},
		max: {},
		disabled: {
			type: Boolean,
			default: !1
		},
		error: { default: null }
	},
	emits: ["update:modelValue"],
	setup(i, { emit: u }) {
		let m = i, h = u, g = l(), _ = e(() => `${g}-msg`);
		function v(e) {
			let t = e.target;
			m.type === "number" ? h("update:modelValue", t.value === "" ? "" : Number(t.value)) : h("update:modelValue", t.value);
		}
		return (e, l) => (o(), n("div", { class: a(["phlix-input", {
			"is-disabled": i.disabled,
			"is-invalid": !!i.error
		}]) }, [
			i.label ? (o(), n("label", {
				key: 0,
				for: c(g),
				class: "phlix-input__label"
			}, s(i.label), 9, d)) : t("", !0),
			r("input", {
				id: c(g),
				class: "phlix-input__field",
				type: i.type,
				value: i.modelValue,
				placeholder: i.placeholder,
				min: i.min,
				max: i.max,
				disabled: i.disabled,
				"aria-invalid": i.error ? "true" : void 0,
				"aria-describedby": i.error ? _.value : void 0,
				onInput: v
			}, null, 40, f),
			r("p", {
				id: _.value,
				class: "phlix-input__error",
				"aria-live": "polite"
			}, s(i.error || ""), 9, p)
		], 2));
	}
}), [["__scopeId", "data-v-1c7c895d"]]);
export { m as t };

//# sourceMappingURL=Input-D34ps3FM.js.map