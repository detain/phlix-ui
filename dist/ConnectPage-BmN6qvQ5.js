import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, nextTick as l, openBlock as u, ref as d, renderList as ee, toDisplayString as f, unref as p, watch as m, withCtx as h, withModifiers as g } from "vue";
import { useRoute as _, useRouter as te } from "vue-router";
import { i as ne, n as re, r as ie, t as ae } from "./safeRedirect-Dz7XqYbC.js";
import { t as v } from "./Button-BPdIqb1d.js";
import { d as y, f as b } from "./messages-DNOvS52D.js";
import { a as oe } from "./usePreferencesStore-DCF7U7J6.js";
import { c as se, i as x, l as ce, s as S, u as C } from "./useConnectionStore-Bp5S0PX_.js";
import { n as w } from "./useMessages-CyjUQgsH.js";
// src/pages/ConnectPage.vue?vue&type=script&setup=true&lang.ts
var le = { class: "auth-page" }, ue = {
	key: 0,
	class: "auth-page__glow",
	"aria-hidden": "true"
}, de = { class: "auth-page__center" }, et = { class: "connect__hint" }, tt = {
	key: 0,
	class: "connect__scan"
}, nt = {
	key: 0,
	class: "connect__scan-note",
	role: "status"
}, rt = {
	key: 1,
	class: "connect__scan-note",
	role: "status"
}, it = ["aria-label"], T = ["onClick"], E = { class: "connect__scan-url" }, D = {
	key: 0,
	class: "connect__scan-label"
}, O = {
	key: 1,
	class: "connect__warning",
	role: "alert"
}, k = {
	key: 3,
	class: "connect__confirm",
	role: "alertdialog",
	"aria-labelledby": "connect-origin-confirm-text"
}, A = {
	id: "connect-origin-confirm-text",
	class: "connect__confirm-text"
}, j = { class: "connect__confirm-actions" }, M = /*#__PURE__*/ b(/* @__PURE__ */ s({
	__name: "ConnectPage",
	setup(s) {
		let b = oe(), M = ce(), N = _(), P = te(), { t: F } = w(), I = c("phlixConfig", null), L = t(() => I?.home ?? I?.routerBase ?? "/app"), R = d(""), z = d(null), B = d(!1), V = d(!1), H = d(null), U = t(() => H.value !== null && H.value === S(R.value)), W = d(null), G = d(null);
		m(R, () => {
			V.value = !1, W.value = null, G.value = null;
		});
		let K = d(null);
		m(W, async (e) => {
			e && (await l(), (K.value?.$el)?.focus?.());
		});
		function q(e) {
			M.setApiBase(e), P.push(ae(N.query.redirect, I?.routerBase ?? "/app") ?? L.value);
		}
		function J(e) {
			return x(e) && !U.value ? (H.value = S(e), z.value = null, !1) : M.isNewOrigin(e) ? (G.value = e, W.value = S(e), !1) : (q(e), !0);
		}
		async function at() {
			z.value = null, V.value = !1, W.value = null, G.value = null;
			let e = C(R.value);
			if (!e) z.value = R.value.trim() ? F("connect.invalidAddress") : F("connect.addressRequired");
			else if (x(e) && !U.value) H.value = S(e);
			else {
				B.value = !0;
				try {
					await se(e) ? J(e) : (V.value = !0, z.value = F("connect.unreachable"));
				} finally {
					B.value = !1;
				}
			}
		}
		function ot() {
			let e = C(R.value);
			e && J(e);
		}
		function st() {
			let e = G.value;
			W.value = null, G.value = null, e && q(e);
		}
		function ct() {
			W.value = null, G.value = null;
		}
		let Y = t(() => I?.connectScan ?? null), X = d(!1), Z = d(!1), Q = d(!1), $ = d([]);
		async function lt() {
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
		async function ut(e) {
			R.value = e.url, await l(), z.value = null;
			let t = C(e.url);
			t ? J(t) : z.value = e.url.trim() ? F("connect.invalidAddress") : F("connect.addressRequired");
		}
		return (t, s) => (u(), r("div", le, [
			o(ne, {
				enabled: p(b).atmosphere,
				grain: !0,
				vignette: !0
			}, null, 8, ["enabled"]),
			p(b).atmosphere ? (u(), r("div", ue)) : n("", !0),
			i("div", de, [o(ie, {
				eyebrow: p(F)("connect.eyebrow"),
				title: p(F)("connect.title"),
				subtitle: p(F)("connect.subtitle")
			}, {
				default: h(() => [i("form", {
					class: "connect__form",
					novalidate: "",
					onSubmit: g(at, ["prevent"])
				}, [
					o(re, {
						modelValue: R.value,
						"onUpdate:modelValue": s[0] ||= (e) => R.value = e,
						name: "server-address",
						label: p(F)("connect.addressLabel"),
						type: "text",
						inputmode: "url",
						autocomplete: "url",
						placeholder: p(F)("connect.addressPlaceholder"),
						error: z.value,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error"
					]),
					i("p", et, f(p(F)("connect.hint")), 1),
					Y.value ? (u(), r("div", tt, [o(v, {
						type: "button",
						variant: "outline",
						size: "md",
						block: "",
						"left-icon": "search",
						loading: X.value,
						onClick: lt
					}, {
						default: h(() => [a(f(X.value ? p(F)("connect.scanning") : p(F)("connect.scan")), 1)]),
						_: 1
					}, 8, ["loading"]), Q.value ? (u(), r("p", nt, f(p(F)("connect.scanFailed")), 1)) : Z.value && $.value.length === 0 ? (u(), r("p", rt, f(p(F)("connect.scanEmpty")), 1)) : Z.value ? (u(), r("ul", {
						key: 2,
						class: "connect__scan-list",
						"aria-label": p(F)("connect.scanListLabel")
					}, [(u(!0), r(e, null, ee($.value, (e, t) => (u(), r("li", { key: `${e.url}:${t}` }, [i("button", {
						type: "button",
						class: "connect__scan-row",
						onClick: (t) => ut(e)
					}, [i("span", E, f(e.url), 1), e.label ? (u(), r("span", D, f(e.label), 1)) : n("", !0)], 8, T)]))), 128))], 8, it)) : n("", !0)])) : n("", !0),
					U.value && !W.value ? (u(), r("p", O, [o(y, {
						name: "alert",
						class: "connect__warning-icon"
					}), i("span", null, f(p(F)("connect.plaintextWarning")), 1)])) : n("", !0),
					o(v, {
						type: "submit",
						variant: "solid",
						size: "lg",
						block: "",
						loading: B.value
					}, {
						default: h(() => [a(f(B.value ? p(F)("connect.connecting") : p(F)("connect.connect")), 1)]),
						_: 1
					}, 8, ["loading"]),
					V.value ? (u(), r("button", {
						key: 2,
						type: "button",
						class: "connect__anyway",
						onClick: ot
					}, [o(y, {
						name: "alert",
						class: "connect__anyway-icon"
					}), i("span", null, f(p(F)("connect.connectAnyway")), 1)])) : n("", !0),
					W.value ? (u(), r("div", k, [i("p", A, f(p(F)("connect.originConfirm", { origin: W.value })), 1), i("div", j, [o(v, {
						ref_key: "continueBtnRef",
						ref: K,
						type: "button",
						variant: "solid",
						size: "md",
						onClick: st
					}, {
						default: h(() => [a(f(p(F)("connect.confirmContinue")), 1)]),
						_: 1
					}, 512), o(v, {
						type: "button",
						variant: "ghost",
						size: "md",
						onClick: ct
					}, {
						default: h(() => [a(f(p(F)("connect.confirmCancel")), 1)]),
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
}), [["__scopeId", "data-v-622f1128"]]);
export { M as default };

//# sourceMappingURL=ConnectPage-BmN6qvQ5.js.map