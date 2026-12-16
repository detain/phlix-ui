import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, openBlock as u, ref as d, renderSlot as f, resolveComponent as p, toDisplayString as m, unref as h, watch as g, withCtx as _, withModifiers as v } from "vue";
import { useRoute as y, useRouter as b } from "vue-router";
import { n as x, r as S, t as C } from "./safeRedirect-Dz7XqYbC.js";
import { t as w } from "./Button-BPdIqb1d.js";
import { d as T, f as E } from "./messages-DNOvS52D.js";
import { t as D } from "./useAuthStore-CRoAd_39.js";
import { n as O } from "./useMessages-CyjUQgsH.js";
import { S as k } from "./client-QmEItb09.js";
// src/components/SignupForm.vue?vue&type=script&setup=true&lang.ts
var A = {
	key: 0,
	class: "signup__banner",
	role: "alert"
}, j = { class: "signup__divider" }, M = { class: "signup__oauth" }, N = /*#__PURE__*/ E(/* @__PURE__ */ c({
	__name: "SignupForm",
	emits: ["success"],
	setup(c, { emit: E }) {
		let N = E, P = D(), F = b(), I = y(), { t: L } = O(), R = l("phlixConfig", null), z = t(() => R?.home ?? R?.routerBase ?? "/app"), B = t(() => `${R?.routerBase ?? "/app"}/login`), V = t(() => k(P.errorCode, R?.locale, P.error ?? L("auth.signupFailed"))), H = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, U = d(""), W = d(""), G = d(""), K = d(""), q = d(null), J = d(null), Y = d(null), X = d(null), Z = d(!1);
		function Q() {
			return q.value = U.value.trim() ? H.test(U.value.trim()) ? null : L("auth.emailInvalid") : L("auth.emailRequired"), J.value = W.value.trim() ? W.value.trim().length < 3 ? L("auth.usernameMinLength") : null : L("auth.usernameRequired"), Y.value = G.value ? G.value.length < 8 ? L("auth.passwordMinLength") : null : L("auth.passwordChoose"), X.value = K.value ? K.value === G.value ? null : L("auth.passwordMismatch") : L("auth.confirmPasswordRequired"), !q.value && !J.value && !Y.value && !X.value;
		}
		g(U, () => {
			q.value = null;
		}), g(W, () => {
			J.value = null;
		}), g(G, () => {
			Y.value = null;
		}), g(K, () => {
			X.value = null;
		});
		async function $() {
			if (Q()) {
				if (Z.value = !1, await P.signup(U.value.trim(), W.value.trim(), G.value)) {
					N("success");
					let e = C(I.query.redirect, R?.routerBase ?? "/app");
					e ? F.replace(e) : F.push(z.value);
				} else Z.value = !0;
			}
		}
		return (t, c) => {
			let l = p("RouterLink");
			return u(), n(S, {
				eyebrow: h(L)("auth.signupEyebrow"),
				title: h(L)("auth.signupTitle"),
				subtitle: h(L)("auth.signupSubtitle")
			}, {
				footer: _(() => [o(m(h(L)("auth.signupFooterPrompt")) + " ", 1), s(l, {
					to: B.value,
					class: "signup__link"
				}, {
					default: _(() => [o(m(h(L)("auth.signInLink")), 1)]),
					_: 1
				}, 8, ["to"])]),
				default: _(() => [Z.value ? (u(), i("p", A, [s(T, {
					name: "alert",
					class: "signup__banner-icon"
				}), a("span", null, m(V.value), 1)])) : r("", !0), a("form", {
					class: "signup__form",
					novalidate: "",
					onSubmit: v($, ["prevent"])
				}, [
					s(x, {
						modelValue: U.value,
						"onUpdate:modelValue": c[0] ||= (e) => U.value = e,
						label: h(L)("auth.email"),
						type: "email",
						autocomplete: "email",
						inputmode: "email",
						placeholder: h(L)("auth.emailPlaceholder"),
						error: q.value,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					s(x, {
						modelValue: W.value,
						"onUpdate:modelValue": c[1] ||= (e) => W.value = e,
						label: h(L)("auth.username"),
						type: "text",
						autocomplete: "username",
						placeholder: h(L)("auth.usernamePlaceholder"),
						error: J.value,
						minlength: 3,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					s(x, {
						modelValue: G.value,
						"onUpdate:modelValue": c[2] ||= (e) => G.value = e,
						label: h(L)("auth.password"),
						type: "password",
						autocomplete: "new-password",
						placeholder: h(L)("auth.passwordSignupPlaceholder"),
						error: Y.value,
						minlength: 8,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					s(x, {
						modelValue: K.value,
						"onUpdate:modelValue": c[3] ||= (e) => K.value = e,
						label: h(L)("auth.confirmPassword"),
						type: "password",
						autocomplete: "new-password",
						placeholder: h(L)("auth.confirmPasswordPlaceholder"),
						error: X.value,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					s(w, {
						type: "submit",
						variant: "solid",
						size: "lg",
						block: "",
						loading: h(P).loading
					}, {
						default: _(() => [o(m(h(P).loading ? h(L)("auth.creatingAccount") : h(L)("auth.createAccount")), 1)]),
						_: 1
					}, 8, ["loading"]),
					t.$slots.oauth ? (u(), i(e, { key: 0 }, [a("div", j, m(h(L)("auth.orContinueWith")), 1), a("div", M, [f(t.$slots, "oauth", {}, void 0, !0)])], 64)) : r("", !0)
				], 32)]),
				_: 3
			}, 8, [
				"eyebrow",
				"title",
				"subtitle"
			]);
		};
	}
}), [["__scopeId", "data-v-50b503be"]]);
export { N as t };

//# sourceMappingURL=SignupForm-B64uxbVe.js.map