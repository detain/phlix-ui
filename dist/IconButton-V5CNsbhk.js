import { d as e, f as t } from "./messages-Ca6dwCDv.js";
import { createElementBlock as n, createVNode as r, defineComponent as i, normalizeClass as a, onBeforeUnmount as o, onMounted as s, openBlock as c, ref as l } from "vue";
// src/components/ui/IconButton.vue?vue&type=script&setup=true&lang.ts
var u = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-label",
	"title",
	"aria-pressed",
	"aria-busy"
], d = /*#__PURE__*/ t(/* @__PURE__ */ i({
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
	setup(t) {
		let i = t, d = l(null);
		function f(e) {
			i.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function p(e) {
			i.loading && "submitter" in e && e.submitter === d.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let m = null;
		return s(() => {
			let e = d.value?.closest("form");
			e && (e.addEventListener("submit", p, !0), m = e);
		}), o(() => {
			m?.removeEventListener("submit", p, !0), m = null;
		}), (i, o) => (c(), n("button", {
			ref_key: "rootEl",
			ref: d,
			type: t.type,
			class: a(["phlix-iconbtn", [
				`phlix-iconbtn--${t.variant}`,
				`phlix-iconbtn--${t.size}`,
				{
					"is-pressed": t.pressed,
					"is-loading": t.loading
				}
			]]),
			disabled: t.disabled || void 0,
			"aria-disabled": t.loading || void 0,
			"aria-label": t.label,
			title: t.label,
			"aria-pressed": t.pressed === void 0 ? void 0 : t.pressed,
			"aria-busy": t.loading || void 0,
			onClick: f
		}, [r(e, {
			name: t.loading ? "spinner" : t.name,
			class: a({ "phlix-iconbtn__spin": t.loading })
		}, null, 8, ["name", "class"])], 10, u));
	}
}), [["__scopeId", "data-v-e23891ee"]]);
export { d as t };

//# sourceMappingURL=IconButton-V5CNsbhk.js.map