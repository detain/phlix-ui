import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, openBlock as u, ref as d, renderSlot as f, resolveComponent as p, toDisplayString as m, unref as h, watch as g, withCtx as _, withModifiers as v } from "vue";
import { useRoute as y, useRouter as b } from "vue-router";
import { n as x, r as S, t as C } from "./safeRedirect-B-mq3KIv.js";
import { t as w } from "./Button-CvISsL1K.js";
import { t as T } from "./Icon-CW9FfPUX.js";
import { r as E } from "./useAuthStore-BT-x5_GD.js";
import { n as D } from "./useMessages-jvpG1uPT.js";
import { S as O } from "./client-zzAxaS7L.js";
import { t as k } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/LoginForm.vue?vue&type=script&setup=true&lang.ts
var A = {
	key: 0,
	class: "login__banner",
	role: "alert"
}, j = { class: "login__divider" }, M = { class: "login__oauth" }, N = { class: "login__hint" }, P = /*#__PURE__*/ k(/* @__PURE__ */ c({
	__name: "LoginForm",
	emits: ["success"],
	setup(c, { emit: k }) {
		let P = k, F = E(), I = b(), L = y(), { t: R } = D(), z = l("phlixConfig", null), B = t(() => z?.home ?? z?.routerBase ?? "/app"), V = t(() => `${z?.routerBase ?? "/app"}/signup`), H = t(() => O(X.value, z?.locale, Y.value ?? R("auth.signInFailed"))), U = d(""), W = d(""), G = d(null), K = d(null), q = d(!1), J = d(!1), Y = d(null), X = d(null), Z = d(null), Q = d(null);
		g(U, () => {
			G.value = null;
		}), g(W, () => {
			K.value = null;
		});
		async function $() {
			if (!J.value) {
				if (G.value = U.value.trim() ? null : R("auth.identifierRequired"), K.value = W.value ? null : R("auth.passwordRequired"), G.value || K.value) G.value ? Z.value?.focus() : K.value && Q.value?.focus();
				else {
					J.value = !0, q.value = !1, Y.value = null, X.value = null;
					try {
						if (!await F.login(U.value.trim(), W.value)) q.value = !0, Y.value = F.error, X.value = F.errorCode;
						else {
							P("success");
							let e = C(L.query.redirect, z?.routerBase ?? "/app");
							e ? I.replace(e) : I.push(B.value);
						}
					} catch {
						q.value = !0, Y.value = null, X.value = null;
					} finally {
						J.value = !1;
					}
				}
			}
		}
		return (t, c) => {
			let l = p("RouterLink");
			return u(), n(S, {
				eyebrow: h(R)("auth.loginEyebrow"),
				title: h(R)("auth.loginTitle"),
				subtitle: h(R)("auth.loginSubtitle")
			}, {
				footer: _(() => [
					o(m(h(R)("auth.loginFooterPrompt")) + " ", 1),
					s(l, {
						to: V.value,
						class: "login__link"
					}, {
						default: _(() => [o(m(h(R)("auth.signupLink")), 1)]),
						_: 1
					}, 8, ["to"]),
					a("p", N, m(h(R)("auth.passwordRecoveryHint")), 1)
				]),
				default: _(() => [q.value ? (u(), i("p", A, [s(T, {
					name: "alert",
					class: "login__banner-icon"
				}), a("span", null, m(H.value), 1)])) : r("", !0), a("form", {
					class: "login__form",
					novalidate: "",
					onSubmit: v($, ["prevent"])
				}, [
					s(x, {
						ref_key: "identifierField",
						ref: Z,
						modelValue: U.value,
						"onUpdate:modelValue": c[0] ||= (e) => U.value = e,
						name: "identifier",
						label: h(R)("auth.usernameOrEmail"),
						type: "text",
						autocomplete: "username",
						placeholder: h(R)("auth.usernameOrEmailPlaceholder"),
						error: G.value,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					s(x, {
						ref_key: "passwordField",
						ref: Q,
						modelValue: W.value,
						"onUpdate:modelValue": c[1] ||= (e) => W.value = e,
						label: h(R)("auth.password"),
						type: "password",
						autocomplete: "current-password",
						placeholder: h(R)("auth.passwordPlaceholder"),
						error: K.value,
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
						loading: J.value
					}, {
						default: _(() => [o(m(J.value ? h(R)("auth.signingIn") : h(R)("auth.signIn")), 1)]),
						_: 1
					}, 8, ["loading"]),
					t.$slots.oauth ? (u(), i(e, { key: 0 }, [a("div", j, m(h(R)("auth.orContinueWith")), 1), a("div", M, [f(t.$slots, "oauth", {}, void 0, !0)])], 64)) : r("", !0)
				], 32)]),
				_: 3
			}, 8, [
				"eyebrow",
				"title",
				"subtitle"
			]);
		};
	}
}), [["__scopeId", "data-v-e0c1fb60"]]);
export { P as t };

//# sourceMappingURL=LoginForm-BO-B4icp.js.map