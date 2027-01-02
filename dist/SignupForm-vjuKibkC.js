import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, openBlock as u, ref as d, renderSlot as ee, resolveComponent as f, toDisplayString as p, unref as m, watch as h, withCtx as g, withModifiers as _ } from "vue";
import { useRoute as v, useRouter as y } from "vue-router";
import { n as b, r as te, t as x } from "./safeRedirect-CDtrgn1L.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./Icon-CW9FfPUX.js";
import { r as ne } from "./useAuthStore-BJfMhGFt.js";
import { n as w } from "./useMessages-du0UkR0w.js";
import { S as T } from "./client-xVUBlPak.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/SignupForm.vue?vue&type=script&setup=true&lang.ts
var D = {
	key: 0,
	class: "signup__banner",
	role: "alert"
}, O = { class: "signup__divider" }, k = { class: "signup__oauth" }, A = /*#__PURE__*/ E(/* @__PURE__ */ c({
	__name: "SignupForm",
	emits: ["success"],
	setup(c, { emit: E }) {
		let A = E, j = ne(), M = y(), re = v(), { t: N } = w(), P = l("phlixConfig", null), ie = t(() => P?.home ?? P?.routerBase ?? "/app"), F = t(() => `${P?.routerBase ?? "/app"}/login`), I = t(() => T(Y.value, P?.locale, J.value ?? N("auth.signupFailed"))), L = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, R = d(""), z = d(""), B = d(""), V = d(""), H = d(null), U = d(null), W = d(null), G = d(null), K = d(!1), q = d(!1), J = d(null), Y = d(null), X = d(null), Z = d(null), Q = d(null), $ = d(null);
		function ae() {
			return H.value = R.value.trim() ? L.test(R.value.trim()) ? null : N("auth.emailInvalid") : N("auth.emailRequired"), U.value = z.value.trim() ? z.value.trim().length < 3 ? N("auth.usernameMinLength") : null : N("auth.usernameRequired"), W.value = B.value ? B.value.length < 8 ? N("auth.passwordMinLength") : null : N("auth.passwordChoose"), G.value = V.value ? V.value === B.value ? null : N("auth.passwordMismatch") : N("auth.confirmPasswordRequired"), !H.value && !U.value && !W.value && !G.value;
		}
		h(R, () => {
			H.value = null;
		}), h(z, () => {
			U.value = null;
		}), h(B, () => {
			W.value = null;
		}), h(V, () => {
			G.value = null;
		});
		async function oe() {
			if (!q.value) {
				if (!ae()) H.value ? X.value?.focus() : U.value ? Z.value?.focus() : W.value ? Q.value?.focus() : G.value && $.value?.focus();
				else {
					q.value = !0, K.value = !1, J.value = null, Y.value = null;
					try {
						if (await j.signup(R.value.trim(), z.value.trim(), B.value)) {
							A("success");
							let e = x(re.query.redirect, P?.routerBase ?? "/app");
							e ? M.replace(e) : M.push(ie.value);
						} else K.value = !0, J.value = j.error, Y.value = j.errorCode;
					} catch {
						K.value = !0, J.value = null, Y.value = null;
					} finally {
						q.value = !1;
					}
				}
			}
		}
		return (t, c) => {
			let l = f("RouterLink");
			return u(), n(te, {
				eyebrow: m(N)("auth.signupEyebrow"),
				title: m(N)("auth.signupTitle"),
				subtitle: m(N)("auth.signupSubtitle")
			}, {
				footer: g(() => [o(p(m(N)("auth.signupFooterPrompt")) + " ", 1), s(l, {
					to: F.value,
					class: "signup__link"
				}, {
					default: g(() => [o(p(m(N)("auth.signInLink")), 1)]),
					_: 1
				}, 8, ["to"])]),
				default: g(() => [K.value ? (u(), i("p", D, [s(C, {
					name: "alert",
					class: "signup__banner-icon"
				}), a("span", null, p(I.value), 1)])) : r("", !0), a("form", {
					class: "signup__form",
					novalidate: "",
					onSubmit: _(oe, ["prevent"])
				}, [
					s(b, {
						ref_key: "emailField",
						ref: X,
						modelValue: R.value,
						"onUpdate:modelValue": c[0] ||= (e) => R.value = e,
						label: m(N)("auth.email"),
						type: "email",
						autocomplete: "email",
						inputmode: "email",
						placeholder: m(N)("auth.emailPlaceholder"),
						error: H.value,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					s(b, {
						ref_key: "usernameField",
						ref: Z,
						modelValue: z.value,
						"onUpdate:modelValue": c[1] ||= (e) => z.value = e,
						label: m(N)("auth.username"),
						type: "text",
						autocomplete: "username",
						placeholder: m(N)("auth.usernamePlaceholder"),
						error: U.value,
						minlength: 3,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					s(b, {
						ref_key: "passwordField",
						ref: Q,
						modelValue: B.value,
						"onUpdate:modelValue": c[2] ||= (e) => B.value = e,
						label: m(N)("auth.password"),
						type: "password",
						autocomplete: "new-password",
						placeholder: m(N)("auth.passwordSignupPlaceholder"),
						error: W.value,
						minlength: 8,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					s(b, {
						ref_key: "confirmField",
						ref: $,
						modelValue: V.value,
						"onUpdate:modelValue": c[3] ||= (e) => V.value = e,
						label: m(N)("auth.confirmPassword"),
						type: "password",
						autocomplete: "new-password",
						placeholder: m(N)("auth.confirmPasswordPlaceholder"),
						error: G.value,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					s(S, {
						type: "submit",
						variant: "solid",
						size: "lg",
						block: "",
						loading: q.value
					}, {
						default: g(() => [o(p(q.value ? m(N)("auth.creatingAccount") : m(N)("auth.createAccount")), 1)]),
						_: 1
					}, 8, ["loading"]),
					t.$slots.oauth ? (u(), i(e, { key: 0 }, [a("div", O, p(m(N)("auth.orContinueWith")), 1), a("div", k, [ee(t.$slots, "oauth", {}, void 0, !0)])], 64)) : r("", !0)
				], 32)]),
				_: 3
			}, 8, [
				"eyebrow",
				"title",
				"subtitle"
			]);
		};
	}
}), [["__scopeId", "data-v-a77598a6"]]);
export { A as t };

//# sourceMappingURL=SignupForm-vjuKibkC.js.map