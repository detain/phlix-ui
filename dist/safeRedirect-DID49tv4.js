import { t as e } from "./safeUrl-BwQkGg02.js";
import { t } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as n } from "./Icon-CW9FfPUX.js";
import { n as r } from "./useMessages-jvpG1uPT.js";
import { a as i, o as a, r as o, t as s } from "./formField-StMKtOG8.js";
import { Fragment as c, computed as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as g, mergeProps as _, normalizeClass as v, normalizeStyle as y, onBeforeUnmount as b, onMounted as x, openBlock as S, ref as C, renderSlot as w, toDisplayString as T, unref as E } from "vue";
// src/components/AppBackdrop.vue?vue&type=script&setup=true&lang.ts
var D = {
	key: 1,
	class: "phlix-backdrop__vignette",
	"aria-hidden": "true"
}, O = /*#__PURE__*/ t(/* @__PURE__ */ h({
	__name: "AppBackdrop",
	props: {
		enabled: {
			type: Boolean,
			default: !0
		},
		grain: {
			type: Boolean,
			default: !0
		},
		vignette: {
			type: Boolean,
			default: !0
		},
		ambient: {
			type: Boolean,
			default: !1
		},
		ambientColor: {},
		ambientImage: {},
		intensity: { default: 1 }
	},
	setup(t) {
		let n = t, r = C(!1), i = null, a = null, o = () => r.value = !!(i?.matches || a?.matches);
		x(() => {
			typeof window < "u" && typeof window.matchMedia == "function" && (i = window.matchMedia("(prefers-reduced-motion: reduce)"), a = window.matchMedia("(prefers-reduced-data: reduce)"), o(), i.addEventListener?.("change", o), a.addEventListener?.("change", o));
		}), b(() => {
			i?.removeEventListener?.("change", o), a?.removeEventListener?.("change", o);
		});
		let s = l(() => n.enabled && !r.value), f = l(() => s.value && n.ambient && !!(n.ambientColor || n.ambientImage)), p = l(() => n.ambientImage ? {
			backgroundImage: `url("${e(n.ambientImage)}")`,
			opacity: String(.55 * n.intensity)
		} : {
			background: `radial-gradient(60% 60% at 25% 12%, ${n.ambientColor}, transparent 70%),
                 radial-gradient(55% 55% at 85% 8%, color-mix(in srgb, ${n.ambientColor} 55%, transparent), transparent 70%)`,
			opacity: String(.85 * n.intensity)
		}), m = l(() => ({ opacity: `calc(var(--grain-opacity) * ${n.intensity})` }));
		return (e, n) => (S(), d(c, null, [
			f.value ? (S(), d("div", {
				key: 0,
				class: v(["phlix-backdrop__ambient", { "is-image": !!t.ambientImage }]),
				style: y(p.value),
				"aria-hidden": "true"
			}, null, 6)) : u("", !0),
			s.value && t.vignette ? (S(), d("div", D)) : u("", !0),
			s.value && t.grain ? (S(), d("div", {
				key: 2,
				class: "phlix-backdrop__grain",
				style: y(m.value),
				"aria-hidden": "true"
			}, null, 4)) : u("", !0)
		], 64));
	}
}), [["__scopeId", "data-v-eb11cde3"]]), k = { class: "authcard" }, A = { class: "authcard__body" }, j = { class: "authcard__head" }, M = {
	key: 0,
	class: "authcard__eyebrow"
}, N = { class: "authcard__brand" }, P = ["src", "alt"], F = { class: "authcard__wordmark" }, I = { class: "authcard__title" }, L = {
	key: 1,
	class: "authcard__sub"
}, R = {
	key: 0,
	class: "authcard__foot"
}, z = /*#__PURE__*/ t(/* @__PURE__ */ h({
	__name: "AuthCard",
	props: {
		eyebrow: {},
		title: {},
		subtitle: {}
	},
	setup(e) {
		let t = g("phlixConfig", null), n = l(() => t?.branding ?? {}), r = l(() => n.value.wordmark ?? "Phlix");
		return (t, i) => (S(), d("section", k, [f("div", A, [
			f("header", j, [
				e.eyebrow ? (S(), d("p", M, T(e.eyebrow), 1)) : u("", !0),
				f("div", N, [n.value.logoSrc ? (S(), d("img", {
					key: 0,
					src: n.value.logoSrc,
					alt: n.value.logoAlt ?? r.value,
					class: "authcard__logo"
				}, null, 8, P)) : u("", !0), f("span", F, [p(T(r.value), 1), i[0] ||= f("span", { class: "authcard__dot" }, ".", -1)])]),
				f("h1", I, T(e.title), 1),
				e.subtitle ? (S(), d("p", L, T(e.subtitle), 1)) : u("", !0)
			]),
			w(t.$slots, "default", {}, void 0, !0),
			t.$slots.footer ? (S(), d("div", R, [w(t.$slots, "footer", {}, void 0, !0)])) : u("", !0)
		])]));
	}
}), [["__scopeId", "data-v-6ff1ed5c"]]), B = ["for"], V = { class: "authfield__wrap" }, H = [
	"id",
	"name",
	"type",
	"value",
	"placeholder",
	"autocomplete",
	"inputmode",
	"required",
	"minlength",
	"disabled",
	"aria-label"
], U = [
	"aria-label",
	"aria-pressed",
	"disabled"
], W = ["id"], G = /*#__PURE__*/ t(/* @__PURE__ */ h({
	__name: "AuthField",
	props: {
		label: {},
		error: { default: null },
		labelVisible: {
			type: Boolean,
			default: !0
		},
		modelValue: {},
		type: { default: "text" },
		id: {},
		name: {},
		placeholder: {},
		autocomplete: {},
		inputmode: {},
		required: {
			type: Boolean,
			default: !1
		},
		minlength: {},
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:modelValue"],
	setup(e, { expose: t, emit: c }) {
		let { t: p } = r(), h = e, g = c, { fieldId: y, msgId: b } = a({
			override: () => h.id,
			prefix: "authfield"
		}), x = C(null), w = C(!1), D = l(() => h.type === "password"), O = l(() => D.value ? w.value ? "text" : "password" : h.type);
		function k(e) {
			g("update:modelValue", e.target.value);
		}
		function A() {
			w.value = !w.value;
		}
		return t({ focus: () => x.value?.focus() }), (t, r) => (S(), d("div", { class: v(["authfield", {
			"is-invalid": E(o)(e.error),
			"has-toggle": D.value
		}]) }, [
			e.labelVisible ? (S(), d("label", {
				key: 0,
				class: "authfield__label",
				for: E(y)
			}, T(e.label), 9, B)) : u("", !0),
			f("div", V, [f("input", _({
				ref_key: "inputEl",
				ref: x,
				id: E(y),
				class: "authfield__input",
				name: e.name,
				type: O.value,
				value: e.modelValue,
				placeholder: e.placeholder,
				autocomplete: e.autocomplete,
				inputmode: e.inputmode,
				required: e.required,
				minlength: e.minlength,
				disabled: e.disabled,
				"aria-label": E(i)(e.label, e.labelVisible)
			}, E(s)(e.error, E(b)), { onInput: k }), null, 16, H), D.value ? (S(), d("button", {
				key: 0,
				type: "button",
				class: "authfield__toggle",
				"aria-label": w.value ? E(p)("auth.hidePassword") : E(p)("auth.showPassword"),
				"aria-pressed": w.value,
				disabled: e.disabled,
				onClick: A
			}, [m(n, { name: w.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, U)) : u("", !0)]),
			f("p", {
				id: E(b),
				class: "authfield__msg",
				"aria-live": "polite"
			}, T(e.error || ""), 9, W)
		], 2));
	}
}), [["__scopeId", "data-v-0605466d"]]);
// src/utils/safeRedirect.ts
function K(e, t = "/app") {
	return typeof e != "string" || e === "" || e.startsWith("//") || e.startsWith("/\\") || !(t === "" ? e.startsWith("/") : e.startsWith(`${t}/`)) ? null : e;
}
export { O as i, G as n, z as r, K as t };

//# sourceMappingURL=safeRedirect-DID49tv4.js.map