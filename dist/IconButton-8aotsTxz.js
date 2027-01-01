import { createElementBlock as e, createVNode as t, defineComponent as n, normalizeClass as r, onBeforeUnmount as i, onMounted as a, openBlock as o, ref as s } from "vue";
import { t as c } from "./Icon-CW9FfPUX.js";
import { t as l } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/ui/IconButton.vue?vue&type=script&setup=true&lang.ts
var u = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-label",
	"title",
	"aria-pressed",
	"aria-busy"
], d = /*#__PURE__*/ l(/* @__PURE__ */ n({
	__name: "IconButton",
	props: {
		name: {},
		label: {},
		variant: { default: "ghost" },
		size: { default: "md" },
		type: { default: "button" },
		loading: {
			type: Boolean,
			default: !1
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		pressed: {
			type: Boolean,
			default: void 0
		}
	},
	setup(n) {
		let l = n, d = s(null);
		function f(e) {
			l.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function p(e) {
			l.loading && "submitter" in e && e.submitter === d.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let m = null;
		return a(() => {
			let e = d.value?.closest("form");
			e && (e.addEventListener("submit", p, !0), m = e);
		}), i(() => {
			m?.removeEventListener("submit", p, !0), m = null;
		}), (i, a) => (o(), e("button", {
			ref_key: "rootEl",
			ref: d,
			type: n.type,
			class: r(["phlix-iconbtn", [
				`phlix-iconbtn--${n.variant}`,
				`phlix-iconbtn--${n.size}`,
				{
					"is-pressed": n.pressed,
					"is-loading": n.loading
				}
			]]),
			disabled: n.disabled || void 0,
			"aria-disabled": n.loading || void 0,
			"aria-label": n.label,
			title: n.label,
			"aria-pressed": n.pressed === void 0 ? void 0 : n.pressed,
			"aria-busy": n.loading || void 0,
			onClick: f
		}, [t(c, {
			name: n.loading ? "spinner" : n.name,
			class: r({ "phlix-iconbtn__spin": n.loading })
		}, null, 8, ["name", "class"])], 10, u));
	}
}), [["__scopeId", "data-v-ff7a9a38"]]);
export { d as t };

//# sourceMappingURL=IconButton-8aotsTxz.js.map