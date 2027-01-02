import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as ee, onMounted as te, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelDynamic as ne, vModelText as h, withCtx as g, withDirectives as _, withModifiers as re } from "vue";
import { t as ie } from "./client-Di6G7Ka3.js";
import { i as ae, n as oe } from "./webhooks-BJ92tCQa.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { r as v } from "./wireErrors-Dk2wZOLC.js";
import { t as ce } from "./Badge-CU4oiu5A.js";
import { t as le } from "./PageHint-r85R4vtG.js";
import { t as y } from "./helpLinks-CN9XVFOD.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as x } from "./Modal-EFT1dgk3.js";
import { t as ue } from "./Skeleton-BYvmo4Wh.js";
import { t as S } from "./EmptyState-C6OX1yXY.js";
import { t as de } from "./Icon-CW9FfPUX.js";
import { c as et, l as tt } from "./messages-BYktoii9.js";
import { t as nt } from "./useSequencedFetch-CL2OpUsD.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/WebhooksPage.vue?vue&type=script&setup=true&lang.ts
var rt = {
	class: "admin-webhooks",
	"aria-labelledby": "webhooks-heading"
}, it = { class: "admin-webhooks__head" }, at = {
	key: 0,
	class: "admin-webhooks__skel"
}, ot = {
	key: 3,
	class: "admin-webhooks__table",
	"aria-label": "Webhooks"
}, st = { class: "admin-webhooks__url" }, ct = { class: "admin-webhooks__actions" }, lt = { class: "admin-webhooks__field" }, ut = { class: "admin-webhooks__field" }, dt = { class: "admin-webhooks__field" }, en = { class: "admin-webhooks__label" }, tn = {
	key: 0,
	"aria-hidden": "true"
}, nn = {
	key: 0,
	class: "admin-webhooks__hint"
}, rn = { class: "admin-webhooks__secret-row" }, an = ["type", "placeholder"], on = { class: "admin-webhooks__events" }, sn = { class: "admin-webhooks__events-category-label" }, cn = ["checked", "onChange"], ln = { class: "admin-webhooks__checkbox-label" }, un = { class: "admin-webhooks__event-id" }, dn = {
	key: 0,
	class: "admin-webhooks__error",
	role: "alert"
}, er = {
	key: 0,
	role: "status",
	"aria-live": "polite"
}, tr = {
	class: "admin-webhooks__test-icon",
	"aria-hidden": "true"
}, nr = { class: "admin-webhooks__test-status" }, rr = { class: "admin-webhooks__test-message" }, w = "Couldn’t load webhooks", T = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "WebhooksPage",
	props: { client: {} },
	setup(c) {
		let C = c, T = l("apiBase", ""), E = l("phlixConfig", null), D = t(() => typeof T == "string" ? T : T?.value ?? ""), O = new oe(C.client ?? new ie({ baseUrl: D.value })), k = se();
		function ir(e) {
			try {
				let t = new URL(e);
				return t.protocol === "http:" || t.protocol === "https:";
			} catch {
				return !1;
			}
		}
		let A = d([]), j = d(!0), M = d(null);
		async function N() {
			j.value = !0, M.value = null;
			try {
				A.value = await O.list();
			} catch (e) {
				M.value = v(e, w, E?.locale), k.error(M.value);
			} finally {
				j.value = !1;
			}
		}
		let P = d(!1), F = d(null), I = d(""), L = d(""), R = d(""), z = d(/* @__PURE__ */ new Set()), B = d(!1), V = d(!1), H = d(""), ar = t(() => F.value ? "Edit webhook" : "Add webhook");
		function U() {
			F.value = null, I.value = "", L.value = "", R.value = "", z.value = /* @__PURE__ */ new Set(), B.value = !1, H.value = "", P.value = !0;
		}
		function W() {
			P.value = !1, F.value = null;
		}
		function or(e) {
			let t = new Set(z.value);
			t.has(e) ? t.delete(e) : t.add(e), z.value = t;
		}
		async function G() {
			H.value = "";
			let e = [];
			if (I.value.trim() || e.push("Name is required."), L.value.trim() ? ir(L.value) || e.push("URL must be a valid http:// or https:// URL.") : e.push("URL is required."), !F.value && !R.value.trim() && e.push("Secret is required when creating a webhook."), z.value.size === 0 && e.push("Select at least one event."), e.length > 0) H.value = e.join(" ");
			else {
				V.value = !0;
				try {
					let e = F.value;
					if (e) {
						let t = {
							name: I.value.trim(),
							url: L.value.trim(),
							events: Array.from(z.value)
						};
						R.value.trim() && (t.secret = R.value), await O.update(e.id, t), k.success("Webhook updated.");
					} else await O.create({
						name: I.value.trim(),
						url: L.value.trim(),
						secret: R.value,
						events: Array.from(z.value)
					}), k.success("Webhook created.");
					W(), await N();
				} catch (e) {
					H.value = v(e, "Couldn’t save webhook.", E?.locale);
				} finally {
					V.value = !1;
				}
			}
		}
		let K = d(null), q = d(!1);
		async function sr() {
			let e = K.value;
			if (e && !q.value) {
				q.value = !0;
				try {
					await O.remove(e.id), k.success("Webhook deleted."), K.value = null, await N();
				} catch (e) {
					k.error(v(e, "Couldn’t delete webhook.", E?.locale)), K.value = null;
				} finally {
					q.value = !1;
				}
			}
		}
		let J = d(null), Y = d(null), X = d(!1), Z = d(null), cr = nt(), lr = t(() => J.value ? `Test — ${J.value.name}` : "Test webhook"), Q = t({
			get: () => J.value !== null,
			set: (e) => {
				e || $();
			}
		});
		async function ur(e) {
			Z.value !== e.id && (Z.value = e.id, J.value = e, Y.value = null, X.value = !0, await cr.run(() => O.test(e.id), {
				apply: (e) => {
					let t = e.success_count + e.failure_count, n = e.failure_count === 0 ? `Delivered successfully (${e.success_count}/${e.success_count} ${tt(e.success_count, "webhook", "webhooks")})` : `Delivery failed — ${e.failure_count} of ${et(t, "webhook", "webhooks")} failed`;
					Y.value = {
						success: e.success,
						message: n
					};
				},
				fail: (e) => {
					Y.value = {
						success: !1,
						message: v(e, "Couldn’t test webhook.", E?.locale)
					};
				},
				settle: () => {
					X.value = !1, Z.value = null;
				}
			}));
		}
		function $() {
			J.value = null, Y.value = null;
		}
		return te(N), (t, c) => (u(), i("section", rt, [
			a("header", it, [c[9] ||= a("h1", {
				id: "webhooks-heading",
				class: "admin-webhooks__title"
			}, "Webhooks", -1), s(b, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: U
			}, {
				default: g(() => [...c[8] ||= [o("Add webhook", -1)]]),
				_: 1
			})]),
			s(le, {
				links: m(y).webhooks.links,
				details: m(y).webhooks.details
			}, {
				default: g(() => [...c[10] ||= [
					o(" Send a POST to an external URL whenever chosen events happen on your server (for notifications or automations). ", -1),
					a("strong", null, "Add webhook", -1),
					o(" creates one — you give it a name, a URL, an optional signing secret, and tick the events to subscribe to. ", -1),
					a("strong", null, "Test", -1),
					o(" fires a sample payload so you can confirm it’s wired up correctly, and ", -1),
					a("strong", null, "Edit", -1),
					o(" / ", -1),
					a("strong", null, "Delete", -1),
					o(" update or remove an endpoint. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			j.value ? (u(), i("div", at, [s(ue, {
				variant: "text",
				lines: 6
			})])) : M.value ? (u(), n(S, {
				key: 1,
				icon: "alert",
				title: w,
				description: M.value && M.value !== w ? M.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [s(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: N
				}, {
					default: g(() => [...c[11] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : A.value.length === 0 ? (u(), n(S, {
				key: 2,
				icon: "settings",
				title: "No webhooks configured",
				description: "Add one to get started."
			}, {
				actions: g(() => [s(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: U
				}, {
					default: g(() => [...c[12] ||= [o("Add webhook", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (u(), i("table", ot, [c[16] ||= a("thead", null, [a("tr", null, [
				a("th", { scope: "col" }, "Name"),
				a("th", { scope: "col" }, "URL"),
				a("th", { scope: "col" }, "Events"),
				a("th", {
					scope: "col",
					class: "admin-webhooks__actions-col"
				}, "Actions")
			])], -1), a("tbody", null, [(u(!0), i(e, null, f(A.value, (e) => (u(), i("tr", { key: e.id }, [
				a("td", null, p(e.name), 1),
				a("td", st, p(e.url), 1),
				a("td", null, [s(ce, {
					tone: "info",
					mono: ""
				}, {
					default: g(() => [o(p(e.events.length), 1)]),
					_: 2
				}, 1024)]),
				a("td", null, [a("div", ct, [
					s(b, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => function(e) {
							F.value = e, I.value = e.name, L.value = e.url, R.value = "", z.value = new Set(e.events), B.value = !1, H.value = "", P.value = !0;
						}(e)
					}, {
						default: g(() => [...c[13] ||= [o(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					s(b, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Test ${e.name}`,
						loading: Z.value === e.id,
						onClick: (t) => ur(e)
					}, {
						default: g(() => [...c[14] ||= [o(" Test ", -1)]]),
						_: 1
					}, 8, [
						"aria-label",
						"loading",
						"onClick"
					]),
					s(b, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Delete ${e.name}`,
						onClick: (t) => K.value = e
					}, {
						default: g(() => [...c[15] ||= [o(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			s(x, {
				modelValue: P.value,
				"onUpdate:modelValue": c[4] ||= (e) => P.value = e,
				title: ar.value,
				size: "lg",
				onClose: W
			}, {
				footer: g(() => [s(b, {
					variant: "ghost",
					size: "sm",
					onClick: W
				}, {
					default: g(() => [...c[21] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(b, {
					variant: "solid",
					size: "sm",
					loading: V.value,
					onClick: G
				}, {
					default: g(() => [o(p(F.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: g(() => [a("form", {
					class: "admin-webhooks__form",
					onSubmit: re(G, ["prevent"])
				}, [
					a("label", lt, [c[17] ||= a("span", { class: "admin-webhooks__label" }, "Name", -1), _(a("input", {
						"onUpdate:modelValue": c[0] ||= (e) => I.value = e,
						type: "text",
						class: "admin-webhooks__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[h, I.value]])]),
					a("label", ut, [c[18] ||= a("span", { class: "admin-webhooks__label" }, "URL", -1), _(a("input", {
						"onUpdate:modelValue": c[1] ||= (e) => L.value = e,
						type: "url",
						class: "admin-webhooks__input",
						autocomplete: "off",
						placeholder: "https://example.com/webhook",
						required: ""
					}, null, 512), [[h, L.value]])]),
					a("div", dt, [
						a("span", en, [c[19] ||= o(" Secret", -1), F.value ? r("", !0) : (u(), i("span", tn, " *"))]),
						F.value ? (u(), i("p", nn, "Leave blank to keep the current secret.")) : r("", !0),
						a("div", rn, [_(a("input", {
							"onUpdate:modelValue": c[2] ||= (e) => R.value = e,
							type: B.value ? "text" : "password",
							class: "admin-webhooks__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: F.value ? "(unchanged)" : "Shared secret for HMAC signing"
						}, null, 8, an), [[ne, R.value]]), s(b, {
							variant: "outline",
							size: "sm",
							"left-icon": B.value ? "eye-off" : "eye",
							"aria-label": B.value ? "Hide secret" : "Show secret",
							onClick: c[3] ||= (e) => B.value = !B.value
						}, {
							default: g(() => [o(p(B.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					a("fieldset", on, [c[20] ||= a("legend", { class: "admin-webhooks__label" }, [o("Events"), a("span", { "aria-hidden": "true" }, " *")], -1), (u(!0), i(e, null, f(m(ae), (t) => (u(), i("div", {
						key: t.label,
						class: "admin-webhooks__events-category"
					}, [a("span", sn, p(t.label), 1), (u(!0), i(e, null, f(t.events, (e) => (u(), i("label", {
						key: e.id,
						class: "admin-webhooks__checkbox"
					}, [
						a("input", {
							type: "checkbox",
							checked: z.value.has(e.id),
							onChange: (t) => or(e.id)
						}, null, 40, cn),
						a("span", ln, p(e.label), 1),
						a("span", un, p(e.id), 1)
					]))), 128))]))), 128))]),
					H.value ? (u(), i("p", dn, p(H.value), 1)) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(x, {
				"model-value": K.value !== null,
				title: "Delete webhook",
				size: "sm",
				"onUpdate:modelValue": c[6] ||= (e) => K.value = null
			}, {
				footer: g(() => [s(b, {
					variant: "ghost",
					size: "sm",
					onClick: c[5] ||= (e) => K.value = null
				}, {
					default: g(() => [...c[24] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(b, {
					variant: "danger",
					size: "sm",
					loading: q.value,
					onClick: sr
				}, {
					default: g(() => [...c[25] ||= [o("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: g(() => [a("p", null, [
					c[22] ||= o(" Delete webhook ", -1),
					a("strong", null, p(K.value?.name), 1),
					c[23] ||= o("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(x, {
				modelValue: Q.value,
				"onUpdate:modelValue": c[7] ||= (e) => Q.value = e,
				title: lr.value
			}, {
				footer: g(() => [s(b, {
					variant: "solid",
					size: "sm",
					disabled: X.value,
					onClick: $
				}, {
					default: g(() => [...c[26] ||= [o("Close", -1)]]),
					_: 1
				}, 8, ["disabled"])]),
				default: g(() => [X.value ? (u(), i("p", er, "Sending test payload…")) : Y.value ? (u(), i("div", {
					key: 1,
					class: ee(["admin-webhooks__test-result", Y.value.success ? "admin-webhooks__test-result--ok" : "admin-webhooks__test-result--fail"])
				}, [a("span", tr, [s(de, { name: Y.value.success ? "success" : "error" }, null, 8, ["name"])]), a("div", null, [a("p", nr, p(Y.value.success ? "Delivery succeeded" : "Delivery failed"), 1), a("p", rr, p(Y.value.message), 1)])], 2)) : r("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-52dece15"]]);
export { T as default };

//# sourceMappingURL=WebhooksPage-2b_LeoWF.js.map