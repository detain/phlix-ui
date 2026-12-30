import { t as e } from "./safeUrl-BwQkGg02.js";
import { n as t, t as n } from "./Icon-CkPyiVbe.js";
import { n as r } from "./useMessages-CHsy9sAJ.js";
import { Fragment as i, computed as a, createCommentVNode as o, createElementBlock as s, createElementVNode as c, createTextVNode as l, createVNode as u, defineComponent as d, inject as f, normalizeClass as p, normalizeStyle as m, onBeforeUnmount as h, onMounted as g, openBlock as _, ref as v, renderSlot as y, toDisplayString as b, unref as x, useId as S } from "vue";
// src/components/AppBackdrop.vue?vue&type=script&setup=true&lang.ts
var C = {
	key: 1,
	class: "phlix-backdrop__vignette",
	"aria-hidden": "true"
}, w = /*#__PURE__*/ t(/* @__PURE__ */ d({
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
		let n = t, r = v(!1), c = null, l = null, u = () => r.value = !!(c?.matches || l?.matches);
		g(() => {
			typeof window < "u" && typeof window.matchMedia == "function" && (c = window.matchMedia("(prefers-reduced-motion: reduce)"), l = window.matchMedia("(prefers-reduced-data: reduce)"), u(), c.addEventListener?.("change", u), l.addEventListener?.("change", u));
		}), h(() => {
			c?.removeEventListener?.("change", u), l?.removeEventListener?.("change", u);
		});
		let d = a(() => n.enabled && !r.value), f = a(() => d.value && n.ambient && !!(n.ambientColor || n.ambientImage)), y = a(() => n.ambientImage ? {
			backgroundImage: `url("${e(n.ambientImage)}")`,
			opacity: String(.55 * n.intensity)
		} : {
			background: `radial-gradient(60% 60% at 25% 12%, ${n.ambientColor}, transparent 70%),
                 radial-gradient(55% 55% at 85% 8%, color-mix(in srgb, ${n.ambientColor} 55%, transparent), transparent 70%)`,
			opacity: String(.85 * n.intensity)
		}), b = a(() => ({ opacity: `calc(var(--grain-opacity) * ${n.intensity})` }));
		return (e, n) => (_(), s(i, null, [
			f.value ? (_(), s("div", {
				key: 0,
				class: p(["phlix-backdrop__ambient", { "is-image": !!t.ambientImage }]),
				style: m(y.value),
				"aria-hidden": "true"
			}, null, 6)) : o("", !0),
			d.value && t.vignette ? (_(), s("div", C)) : o("", !0),
			d.value && t.grain ? (_(), s("div", {
				key: 2,
				class: "phlix-backdrop__grain",
				style: m(b.value),
				"aria-hidden": "true"
			}, null, 4)) : o("", !0)
		], 64));
	}
}), [["__scopeId", "data-v-eb11cde3"]]), T = { class: "authcard" }, E = { class: "authcard__body" }, D = { class: "authcard__head" }, O = {
	key: 0,
	class: "authcard__eyebrow"
}, k = { class: "authcard__brand" }, A = ["src", "alt"], j = { class: "authcard__wordmark" }, M = { class: "authcard__title" }, N = {
	key: 1,
	class: "authcard__sub"
}, P = {
	key: 0,
	class: "authcard__foot"
}, F = /*#__PURE__*/ t(/* @__PURE__ */ d({
	__name: "AuthCard",
	props: {
		eyebrow: {},
		title: {},
		subtitle: {}
	},
	setup(e) {
		let t = f("phlixConfig", null), n = a(() => t?.branding ?? {}), r = a(() => n.value.wordmark ?? "Phlix");
		return (t, i) => (_(), s("section", T, [c("div", E, [
			c("header", D, [
				e.eyebrow ? (_(), s("p", O, b(e.eyebrow), 1)) : o("", !0),
				c("div", k, [n.value.logoSrc ? (_(), s("img", {
					key: 0,
					src: n.value.logoSrc,
					alt: n.value.logoAlt ?? r.value,
					class: "authcard__logo"
				}, null, 8, A)) : o("", !0), c("span", j, [l(b(r.value), 1), i[0] ||= c("span", { class: "authcard__dot" }, ".", -1)])]),
				c("h1", M, b(e.title), 1),
				e.subtitle ? (_(), s("p", N, b(e.subtitle), 1)) : o("", !0)
			]),
			y(t.$slots, "default", {}, void 0, !0),
			t.$slots.footer ? (_(), s("div", P, [y(t.$slots, "footer", {}, void 0, !0)])) : o("", !0)
		])]));
	}
}), [["__scopeId", "data-v-6ff1ed5c"]]), I = ["for"], L = { class: "authfield__wrap" }, R = [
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
	"aria-invalid",
	"aria-describedby"
], z = [
	"aria-label",
	"aria-pressed",
	"disabled"
], B = ["id"], V = /*#__PURE__*/ t(/* @__PURE__ */ d({
	__name: "AuthField",
	props: {
		modelValue: {},
		label: {},
		type: { default: "text" },
		id: {},
		name: {},
		placeholder: {},
		autocomplete: {},
		inputmode: {},
		error: { default: null },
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
	setup(e, { expose: t, emit: i }) {
		let { t: l } = r(), d = e, f = i, m = S(), h = a(() => d.id ?? `authfield-${m}`), g = a(() => `${h.value}-msg`), y = v(null), C = v(!1), w = a(() => d.type === "password"), T = a(() => w.value ? C.value ? "text" : "password" : d.type);
		function E(e) {
			f("update:modelValue", e.target.value);
		}
		function D() {
			C.value = !C.value;
		}
		return t({ focus: () => y.value?.focus() }), (t, r) => (_(), s("div", { class: p(["authfield", {
			"is-invalid": !!e.error,
			"has-toggle": w.value
		}]) }, [
			c("label", {
				class: "authfield__label",
				for: h.value
			}, b(e.label), 9, I),
			c("div", L, [c("input", {
				ref_key: "inputEl",
				ref: y,
				id: h.value,
				class: "authfield__input",
				name: e.name,
				type: T.value,
				value: e.modelValue,
				placeholder: e.placeholder,
				autocomplete: e.autocomplete,
				inputmode: e.inputmode,
				required: e.required,
				minlength: e.minlength,
				disabled: e.disabled,
				"aria-invalid": e.error ? "true" : void 0,
				"aria-describedby": e.error ? g.value : void 0,
				onInput: E
			}, null, 40, R), w.value ? (_(), s("button", {
				key: 0,
				type: "button",
				class: "authfield__toggle",
				"aria-label": C.value ? x(l)("auth.hidePassword") : x(l)("auth.showPassword"),
				"aria-pressed": C.value,
				disabled: e.disabled,
				onClick: D
			}, [u(n, { name: C.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, z)) : o("", !0)]),
			c("p", {
				id: g.value,
				class: "authfield__msg",
				"aria-live": "polite"
			}, b(e.error || ""), 9, B)
		], 2));
	}
}), [["__scopeId", "data-v-411965d4"]]);
// src/utils/safeRedirect.ts
function H(e, t = "/app") {
	return typeof e != "string" || e === "" || e.startsWith("//") || e.startsWith("/\\") || !(t === "" ? e.startsWith("/") : e.startsWith(`${t}/`)) ? null : e;
}
export { w as i, V as n, F as r, H as t };

//# sourceMappingURL=safeRedirect-B62_8_N_.js.map