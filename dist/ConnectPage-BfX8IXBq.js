import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as ee, nextTick as c, onBeforeUnmount as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, watch as h, withCtx as g, withModifiers as te } from "vue";
import { useRoute as ne, useRouter as re } from "vue-router";
import { i as ie, n as ae, r as oe, t as se } from "./safeRedirect-Hyly0sW5.js";
import { t as _ } from "./Button-D2q2A-Hr.js";
import { n as v, t as y } from "./Icon-CkPyiVbe.js";
import { a as ce } from "./usePreferencesStore-mpfVu2sR.js";
import { c as le, i as b, l as x, s as S, u as C } from "./useConnectionStore-Bp5S0PX_.js";
import { n as ue } from "./useMessages-CcIAZYvI.js";
// src/pages/ConnectPage.vue?vue&type=script&setup=true&lang.ts
var de = { class: "auth-page" }, et = {
	key: 0,
	class: "auth-page__glow",
	"aria-hidden": "true"
}, tt = { class: "auth-page__center" }, nt = { class: "connect__hint" }, rt = {
	key: 0,
	class: "connect__scan"
}, it = {
	key: 0,
	class: "connect__scan-note",
	role: "status"
}, at = {
	key: 1,
	class: "connect__scan-note",
	role: "status"
}, ot = ["aria-label"], w = ["onClick"], T = { class: "connect__scan-url" }, E = {
	key: 0,
	class: "connect__scan-label"
}, D = {
	key: 1,
	class: "connect__warning",
	role: "alert"
}, O = {
	key: 3,
	class: "connect__confirm",
	role: "alertdialog",
	"aria-labelledby": "connect-origin-confirm-text"
}, k = {
	id: "connect-origin-confirm-text",
	class: "connect__confirm-text"
}, A = { class: "connect__confirm-actions" }, j = /*#__PURE__*/ v(/* @__PURE__ */ s({
	__name: "ConnectPage",
	setup(s) {
		let v = ce(), j = x(), M = ne(), N = re(), { t: P } = ue(), F = ee("phlixConfig", null), st = t(() => F?.home ?? F?.routerBase ?? "/app"), I = d(""), L = d(null), R = d(!1), z = d(!1), B = d(null), V = t(() => B.value !== null && B.value === S(I.value)), H = d(null), U = d(null);
		h(I, () => {
			z.value = !1, H.value = null, U.value = null;
		});
		let W = d(null);
		h(H, async (e) => {
			e && (await c(), (W.value?.$el)?.focus?.());
		});
		let G = !1;
		l(() => {
			G = !0;
		});
		function K(e) {
			j.setApiBase(e), N.push(se(M.query.redirect, F?.routerBase ?? "/app") ?? st.value);
		}
		function q(e) {
			return G || C(I.value) !== e ? !1 : b(e) && !V.value ? (B.value = S(e), L.value = null, !1) : j.isNewOrigin(e) ? (U.value = e, H.value = S(e), !1) : (K(e), !0);
		}
		async function ct() {
			L.value = null, z.value = !1, H.value = null, U.value = null;
			let e = C(I.value);
			if (!e) L.value = I.value.trim() ? P("connect.invalidAddress") : P("connect.addressRequired");
			else if (b(e) && !V.value) B.value = S(e);
			else {
				R.value = !0;
				try {
					let t = await le(e);
					if (G || C(I.value) !== e) return;
					t ? q(e) : (z.value = !0, L.value = P("connect.unreachable"));
				} finally {
					R.value = !1;
				}
			}
		}
		function J() {
			let e = C(I.value);
			e && q(e);
		}
		function lt() {
			let e = U.value;
			H.value = null, U.value = null, e && K(e);
		}
		function ut() {
			H.value = null, U.value = null;
		}
		let Y = t(() => F?.connectScan ?? null), X = d(!1), Z = d(!1), Q = d(!1), $ = d([]);
		async function dt() {
			let e = Y.value;
			if (e) {
				X.value = !0, Q.value = !1, $.value = [];
				try {
					$.value = await e(), Z.value = !0;
				} catch {
					Q.value = !0;
				} finally {
					X.value = !1;
				}
			}
		}
		async function en(e) {
			I.value = e.url, await c(), L.value = null;
			let t = C(e.url);
			t ? q(t) : L.value = e.url.trim() ? P("connect.invalidAddress") : P("connect.addressRequired");
		}
		return (t, s) => (u(), r("div", de, [
			o(ie, {
				enabled: m(v).atmosphere,
				grain: !0,
				vignette: !0
			}, null, 8, ["enabled"]),
			m(v).atmosphere ? (u(), r("div", et)) : n("", !0),
			i("div", tt, [o(oe, {
				eyebrow: m(P)("connect.eyebrow"),
				title: m(P)("connect.title"),
				subtitle: m(P)("connect.subtitle")
			}, {
				default: g(() => [i("form", {
					class: "connect__form",
					novalidate: "",
					onSubmit: te(ct, ["prevent"])
				}, [
					o(ae, {
						modelValue: I.value,
						"onUpdate:modelValue": s[0] ||= (e) => I.value = e,
						name: "server-address",
						label: m(P)("connect.addressLabel"),
						type: "text",
						inputmode: "url",
						autocomplete: "url",
						placeholder: m(P)("connect.addressPlaceholder"),
						error: L.value,
						disabled: R.value,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error",
						"disabled"
					]),
					i("p", nt, p(m(P)("connect.hint")), 1),
					Y.value ? (u(), r("div", rt, [o(_, {
						type: "button",
						variant: "outline",
						size: "md",
						block: "",
						"left-icon": "search",
						loading: X.value,
						onClick: dt
					}, {
						default: g(() => [a(p(X.value ? m(P)("connect.scanning") : m(P)("connect.scan")), 1)]),
						_: 1
					}, 8, ["loading"]), Q.value ? (u(), r("p", it, p(m(P)("connect.scanFailed")), 1)) : Z.value && $.value.length === 0 ? (u(), r("p", at, p(m(P)("connect.scanEmpty")), 1)) : Z.value ? (u(), r("ul", {
						key: 2,
						class: "connect__scan-list",
						"aria-label": m(P)("connect.scanListLabel")
					}, [(u(!0), r(e, null, f($.value, (e, t) => (u(), r("li", { key: `${e.url}:${t}` }, [i("button", {
						type: "button",
						class: "connect__scan-row",
						onClick: (t) => en(e)
					}, [i("span", T, p(e.url), 1), e.label ? (u(), r("span", E, p(e.label), 1)) : n("", !0)], 8, w)]))), 128))], 8, ot)) : n("", !0)])) : n("", !0),
					V.value && !H.value ? (u(), r("p", D, [o(y, {
						name: "alert",
						class: "connect__warning-icon"
					}), i("span", null, p(m(P)("connect.plaintextWarning")), 1)])) : n("", !0),
					o(_, {
						type: "submit",
						variant: "solid",
						size: "lg",
						block: "",
						loading: R.value
					}, {
						default: g(() => [a(p(R.value ? m(P)("connect.connecting") : m(P)("connect.connect")), 1)]),
						_: 1
					}, 8, ["loading"]),
					z.value ? (u(), r("button", {
						key: 2,
						type: "button",
						class: "connect__anyway",
						onClick: J
					}, [o(y, {
						name: "alert",
						class: "connect__anyway-icon"
					}), i("span", null, p(m(P)("connect.connectAnyway")), 1)])) : n("", !0),
					H.value ? (u(), r("div", O, [i("p", k, p(m(P)("connect.originConfirm", { origin: H.value })), 1), i("div", A, [o(_, {
						ref_key: "continueBtnRef",
						ref: W,
						type: "button",
						variant: "solid",
						size: "md",
						onClick: lt
					}, {
						default: g(() => [a(p(m(P)("connect.confirmContinue")), 1)]),
						_: 1
					}, 512), o(_, {
						type: "button",
						variant: "ghost",
						size: "md",
						onClick: ut
					}, {
						default: g(() => [a(p(m(P)("connect.confirmCancel")), 1)]),
						_: 1
					})])])) : n("", !0)
				], 32)]),
				_: 1
			}, 8, [
				"eyebrow",
				"title",
				"subtitle"
			])])
		]));
	}
}), [["__scopeId", "data-v-fc39b15d"]]);
export { j as default };

//# sourceMappingURL=ConnectPage-BfX8IXBq.js.map