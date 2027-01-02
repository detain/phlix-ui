import { Fragment as e, computed as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as ee, nextTick as c, onBeforeUnmount as l, openBlock as u, ref as d, renderList as te, toDisplayString as f, unref as p, watch as m, withCtx as h, withModifiers as ne } from "vue";
import { useRoute as re, useRouter as ie } from "vue-router";
import { i as ae, n as oe, r as se, t as ce } from "./safeRedirect-BdnZcOZu.js";
import { t as g } from "./Button-CvISsL1K.js";
import { t as _ } from "./Icon-CW9FfPUX.js";
import { a as v } from "./usePreferencesStore-C7JiIWty.js";
import { c as le, i as y, l as b, s as x, u as S } from "./useConnectionStore-Bp5S0PX_.js";
import { n as C } from "./useMessages-DsjD9pAf.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/ConnectPage.vue?vue&type=script&setup=true&lang.ts
var ue = { class: "auth-page" }, de = {
	key: 0,
	class: "auth-page__glow",
	"aria-hidden": "true"
}, et = { class: "auth-page__center" }, tt = { class: "connect__hint" }, nt = {
	key: 0,
	class: "connect__scan"
}, rt = {
	key: 0,
	class: "connect__scan-note",
	role: "status"
}, it = {
	key: 1,
	class: "connect__scan-note",
	role: "status"
}, at = ["aria-label"], T = ["onClick"], E = { class: "connect__scan-url" }, D = {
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
}, j = { class: "connect__confirm-actions" }, M = /*#__PURE__*/ w(/* @__PURE__ */ s({
	__name: "ConnectPage",
	setup(s) {
		let w = v(), M = b(), N = re(), P = ie(), { t: F } = C(), I = ee("phlixConfig", null), ot = t(() => I?.home ?? I?.routerBase ?? "/app"), L = d(""), R = d(null), z = d(!1), B = d(!1), V = d(null), H = t(() => V.value !== null && V.value === x(L.value)), U = d(null), W = d(null);
		m(L, () => {
			B.value = !1, U.value = null, W.value = null;
		});
		let G = d(null);
		m(U, async (e) => {
			e && (await c(), (G.value?.$el)?.focus?.());
		});
		let K = !1;
		l(() => {
			K = !0;
		});
		function q(e) {
			M.setApiBase(e), P.push(ce(N.query.redirect, I?.routerBase ?? "/app") ?? ot.value);
		}
		function J(e) {
			return K || S(L.value) !== e ? !1 : y(e) && !H.value ? (V.value = x(e), R.value = null, !1) : M.isNewOrigin(e) ? (W.value = e, U.value = x(e), !1) : (q(e), !0);
		}
		async function st() {
			R.value = null, B.value = !1, U.value = null, W.value = null;
			let e = S(L.value);
			if (!e) R.value = L.value.trim() ? F("connect.invalidAddress") : F("connect.addressRequired");
			else if (y(e) && !H.value) V.value = x(e);
			else {
				z.value = !0;
				try {
					let t = await le(e);
					if (K || S(L.value) !== e) return;
					t ? J(e) : (B.value = !0, R.value = F("connect.unreachable"));
				} finally {
					z.value = !1;
				}
			}
		}
		function ct() {
			let e = S(L.value);
			e && J(e);
		}
		function lt() {
			let e = W.value;
			U.value = null, W.value = null, e && q(e);
		}
		function ut() {
			U.value = null, W.value = null;
		}
		let Y = t(() => I?.connectScan ?? null), X = d(!1), Z = d(!1), Q = d(!1), $ = d([]);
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
			L.value = e.url, await c(), R.value = null;
			let t = S(e.url);
			t ? J(t) : R.value = e.url.trim() ? F("connect.invalidAddress") : F("connect.addressRequired");
		}
		return (t, s) => (u(), r("div", ue, [
			o(ae, {
				enabled: p(w).atmosphere,
				grain: !0,
				vignette: !0
			}, null, 8, ["enabled"]),
			p(w).atmosphere ? (u(), r("div", de)) : n("", !0),
			i("div", et, [o(se, {
				eyebrow: p(F)("connect.eyebrow"),
				title: p(F)("connect.title"),
				subtitle: p(F)("connect.subtitle")
			}, {
				default: h(() => [i("form", {
					class: "connect__form",
					novalidate: "",
					onSubmit: ne(st, ["prevent"])
				}, [
					o(oe, {
						modelValue: L.value,
						"onUpdate:modelValue": s[0] ||= (e) => L.value = e,
						name: "server-address",
						label: p(F)("connect.addressLabel"),
						type: "text",
						inputmode: "url",
						autocomplete: "url",
						placeholder: p(F)("connect.addressPlaceholder"),
						error: R.value,
						disabled: z.value,
						required: ""
					}, null, 8, [
						"modelValue",
						"label",
						"placeholder",
						"error",
						"disabled"
					]),
					i("p", tt, f(p(F)("connect.hint")), 1),
					Y.value ? (u(), r("div", nt, [o(g, {
						type: "button",
						variant: "outline",
						size: "md",
						block: "",
						"left-icon": "search",
						loading: X.value,
						onClick: dt
					}, {
						default: h(() => [a(f(X.value ? p(F)("connect.scanning") : p(F)("connect.scan")), 1)]),
						_: 1
					}, 8, ["loading"]), Q.value ? (u(), r("p", rt, f(p(F)("connect.scanFailed")), 1)) : Z.value && $.value.length === 0 ? (u(), r("p", it, f(p(F)("connect.scanEmpty")), 1)) : Z.value ? (u(), r("ul", {
						key: 2,
						class: "connect__scan-list",
						"aria-label": p(F)("connect.scanListLabel")
					}, [(u(!0), r(e, null, te($.value, (e, t) => (u(), r("li", { key: `${e.url}:${t}` }, [i("button", {
						type: "button",
						class: "connect__scan-row",
						onClick: (t) => en(e)
					}, [i("span", E, f(e.url), 1), e.label ? (u(), r("span", D, f(e.label), 1)) : n("", !0)], 8, T)]))), 128))], 8, at)) : n("", !0)])) : n("", !0),
					H.value && !U.value ? (u(), r("p", O, [o(_, {
						name: "alert",
						class: "connect__warning-icon"
					}), i("span", null, f(p(F)("connect.plaintextWarning")), 1)])) : n("", !0),
					o(g, {
						type: "submit",
						variant: "solid",
						size: "lg",
						block: "",
						loading: z.value
					}, {
						default: h(() => [a(f(z.value ? p(F)("connect.connecting") : p(F)("connect.connect")), 1)]),
						_: 1
					}, 8, ["loading"]),
					B.value ? (u(), r("button", {
						key: 2,
						type: "button",
						class: "connect__anyway",
						onClick: ct
					}, [o(_, {
						name: "alert",
						class: "connect__anyway-icon"
					}), i("span", null, f(p(F)("connect.connectAnyway")), 1)])) : n("", !0),
					U.value ? (u(), r("div", k, [i("p", A, f(p(F)("connect.originConfirm", { origin: U.value })), 1), i("div", j, [o(g, {
						ref_key: "continueBtnRef",
						ref: G,
						type: "button",
						variant: "solid",
						size: "md",
						onClick: lt
					}, {
						default: h(() => [a(f(p(F)("connect.confirmContinue")), 1)]),
						_: 1
					}, 512), o(g, {
						type: "button",
						variant: "ghost",
						size: "md",
						onClick: ut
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
}), [["__scopeId", "data-v-fc39b15d"]]);
export { M as default };

//# sourceMappingURL=ConnectPage-DUBM6BBs.js.map