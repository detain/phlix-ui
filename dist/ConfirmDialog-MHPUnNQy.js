import { computed as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, openBlock as c, ref as l, renderSlot as u, toDisplayString as d, watch as f, withCtx as p } from "vue";
import { t as m } from "./Modal-D8eqothL.js";
import { t as h } from "./Button-CvISsL1K.js";
import { n as g } from "./useMessages-BOWqzxJk.js";
import { t as _ } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/ConfirmDialog.vue?vue&type=script&setup=true&lang.ts
var v = { class: "phlix-confirm__message" }, y = {
	key: 0,
	class: "phlix-confirm__error",
	role: "alert"
}, b = /*#__PURE__*/ _(/* @__PURE__ */ s({
	__name: "ConfirmDialog",
	props: {
		open: { type: Boolean },
		title: { default: void 0 },
		message: {},
		confirmLabel: { default: void 0 },
		danger: {
			type: Boolean,
			default: !1
		},
		action: {
			type: Function,
			default: void 0
		},
		initialFocus: {
			type: [String, Function],
			default: void 0
		}
	},
	emits: [
		"update:open",
		"confirm",
		"cancel"
	],
	setup(s, { emit: _ }) {
		let b = s, x = _, { t: S } = g(), C = e(() => b.title ?? S("confirm.title")), w = e(() => b.confirmLabel ?? S("confirm.confirm")), T = e(() => S("confirm.cancel")), E = l(!1), D = l(null), O = 0;
		f(() => b.open, (e) => {
			e || (O += 1, E.value = !1, D.value = null);
		});
		async function k() {
			let e = b.action;
			if (!e || E.value) return;
			let t = ++O;
			D.value = null, E.value = !0;
			try {
				if (await e(), t !== O) return;
				x("update:open", !1);
			} catch (e) {
				if (t !== O) return;
				D.value = { error: e };
			} finally {
				t === O && (E.value = !1);
			}
		}
		function A() {
			E.value || (x("update:open", !1), x("cancel"));
		}
		function j() {
			b.action ? k() : (x("confirm"), x("update:open", !1));
		}
		return (e, l) => (c(), t(m, {
			"model-value": s.open,
			title: C.value,
			"initial-focus": b.initialFocus,
			"onUpdate:modelValue": l[0] ||= (e) => {
				e || A();
			}
		}, {
			footer: p(() => [o(h, {
				variant: "ghost",
				size: "sm",
				onClick: A
			}, {
				default: p(() => [a(d(T.value), 1)]),
				_: 1
			}), o(h, {
				variant: s.danger ? "danger" : "solid",
				size: "sm",
				loading: E.value,
				"data-testid": "confirm-dialog-affirmative",
				onClick: j
			}, {
				default: p(() => [a(d(w.value), 1)]),
				_: 1
			}, 8, ["variant", "loading"])]),
			default: p(() => [i("p", v, d(s.message), 1), D.value && e.$slots.error ? (c(), r("div", y, [u(e.$slots, "error", {
				error: D.value.error,
				retry: j
			}, void 0, !0)])) : n("", !0)]),
			_: 3
		}, 8, [
			"model-value",
			"title",
			"initial-focus"
		]));
	}
}), [["__scopeId", "data-v-ba7b1c58"]]);
export { b as t };

//# sourceMappingURL=ConfirmDialog-MHPUnNQy.js.map