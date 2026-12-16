import { computed as e, createBlock as t, createElementVNode as n, createTextVNode as r, createVNode as i, defineComponent as a, openBlock as o, toDisplayString as s, withCtx as c } from "vue";
import { t as l } from "./Modal-OX_eRDpc.js";
import { t as u } from "./Button-BPdIqb1d.js";
import { n as d } from "./useMessages-CyjUQgsH.js";
import { f } from "./messages-DNOvS52D.js";
// src/components/ui/ConfirmDialog.vue?vue&type=script&setup=true&lang.ts
var p = { class: "phlix-confirm__message" }, m = /*#__PURE__*/ f(/* @__PURE__ */ a({
	__name: "ConfirmDialog",
	props: {
		open: { type: Boolean },
		title: { default: void 0 },
		message: {},
		confirmLabel: { default: void 0 },
		danger: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"update:open",
		"confirm",
		"cancel"
	],
	setup(a, { emit: f }) {
		let m = a, h = f, { t: g } = d(), _ = e(() => m.title ?? g("confirm.title")), v = e(() => m.confirmLabel ?? g("confirm.confirm")), y = e(() => g("confirm.cancel"));
		function b() {
			h("update:open", !1), h("cancel");
		}
		function x() {
			h("confirm"), h("update:open", !1);
		}
		return (e, d) => (o(), t(l, {
			"model-value": a.open,
			title: _.value,
			"onUpdate:modelValue": d[0] ||= (e) => {
				e || b();
			}
		}, {
			footer: c(() => [i(u, {
				variant: "ghost",
				size: "sm",
				onClick: b
			}, {
				default: c(() => [r(s(y.value), 1)]),
				_: 1
			}), i(u, {
				variant: a.danger ? "danger" : "solid",
				size: "sm",
				"data-testid": "confirm-dialog-affirmative",
				onClick: x
			}, {
				default: c(() => [r(s(v.value), 1)]),
				_: 1
			}, 8, ["variant"])]),
			default: c(() => [n("p", p, s(a.message), 1)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-66a21edf"]]);
export { m as t };

//# sourceMappingURL=ConfirmDialog-DPAWyiN_.js.map