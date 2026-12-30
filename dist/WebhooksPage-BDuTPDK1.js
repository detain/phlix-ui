import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as ee, onMounted as te, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelDynamic as ne, vModelText as h, withCtx as g, withDirectives as _, withModifiers as re } from "vue";
import { t as ie } from "./client-DzNtvmbD.js";
import { i as ae, n as oe } from "./webhooks-kihmbkUu.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { r as v } from "./wireErrors-Bu4C4Luw.js";
import { t as y } from "./Badge-D8IkWnLr.js";
import { t as ce } from "./PageHint-DyG9V8ge.js";
import { t as b } from "./helpLinks-CN9XVFOD.js";
import { t as x } from "./Button-CuF_qgrT.js";
import { t as S } from "./Modal-BEhzaVDn.js";
import { t as le } from "./Skeleton-C0xAhLqP.js";
import { t as C } from "./EmptyState-CWbF6ybR.js";
import { n as w, t as ue } from "./Icon-CkPyiVbe.js";
import { c as de, l as et } from "./messages-DQrRDcx4.js";
// src/pages/admin/WebhooksPage.vue?vue&type=script&setup=true&lang.ts
var tt = {
	class: "admin-webhooks",
	"aria-labelledby": "webhooks-heading"
}, nt = { class: "admin-webhooks__head" }, rt = {
	key: 0,
	class: "admin-webhooks__skel"
}, it = {
	key: 3,
	class: "admin-webhooks__table",
	"aria-label": "Webhooks"
}, at = { class: "admin-webhooks__url" }, ot = { class: "admin-webhooks__actions" }, st = { class: "admin-webhooks__field" }, ct = { class: "admin-webhooks__field" }, lt = { class: "admin-webhooks__field" }, ut = { class: "admin-webhooks__label" }, dt = {
	key: 0,
	"aria-hidden": "true"
}, en = {
	key: 0,
	class: "admin-webhooks__hint"
}, tn = { class: "admin-webhooks__secret-row" }, nn = ["type", "placeholder"], rn = { class: "admin-webhooks__events" }, an = { class: "admin-webhooks__events-category-label" }, T = ["checked", "onChange"], on = { class: "admin-webhooks__checkbox-label" }, sn = { class: "admin-webhooks__event-id" }, cn = {
	key: 0,
	class: "admin-webhooks__error",
	role: "alert"
}, ln = {
	key: 0,
	role: "status",
	"aria-live": "polite"
}, un = {
	class: "admin-webhooks__test-icon",
	"aria-hidden": "true"
}, dn = { class: "admin-webhooks__test-status" }, er = { class: "admin-webhooks__test-message" }, E = "Couldn’t load webhooks", D = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "WebhooksPage",
	props: { client: {} },
	setup(c) {
		let w = c, D = l("apiBase", ""), O = l("phlixConfig", null), tr = t(() => typeof D == "string" ? D : D?.value ?? ""), k = new oe(w.client ?? new ie({ baseUrl: tr.value })), A = se();
		function nr(e) {
			try {
				let t = new URL(e);
				return t.protocol === "http:" || t.protocol === "https:";
			} catch {
				return !1;
			}
		}
		let j = d([]), M = d(!0), N = d(null);
		async function P() {
			M.value = !0, N.value = null;
			try {
				j.value = await k.list();
			} catch (e) {
				N.value = v(e, E, O?.locale), A.error(N.value);
			} finally {
				M.value = !1;
			}
		}
		let F = d(!1), I = d(null), L = d(""), R = d(""), z = d(""), B = d(/* @__PURE__ */ new Set()), V = d(!1), H = d(!1), U = d(""), rr = t(() => I.value ? "Edit webhook" : "Add webhook");
		function W() {
			I.value = null, L.value = "", R.value = "", z.value = "", B.value = /* @__PURE__ */ new Set(), V.value = !1, U.value = "", F.value = !0;
		}
		function G() {
			F.value = !1, I.value = null;
		}
		function ir(e) {
			let t = new Set(B.value);
			t.has(e) ? t.delete(e) : t.add(e), B.value = t;
		}
		async function K() {
			U.value = "";
			let e = [];
			if (L.value.trim() || e.push("Name is required."), R.value.trim() ? nr(R.value) || e.push("URL must be a valid http:// or https:// URL.") : e.push("URL is required."), !I.value && !z.value.trim() && e.push("Secret is required when creating a webhook."), B.value.size === 0 && e.push("Select at least one event."), e.length > 0) U.value = e.join(" ");
			else {
				H.value = !0;
				try {
					let e = I.value;
					if (e) {
						let t = {
							name: L.value.trim(),
							url: R.value.trim(),
							events: Array.from(B.value)
						};
						z.value.trim() && (t.secret = z.value), await k.update(e.id, t), A.success("Webhook updated.");
					} else await k.create({
						name: L.value.trim(),
						url: R.value.trim(),
						secret: z.value,
						events: Array.from(B.value)
					}), A.success("Webhook created.");
					G(), await P();
				} catch (e) {
					U.value = v(e, "Couldn’t save webhook.", O?.locale);
				} finally {
					H.value = !1;
				}
			}
		}
		let q = d(null), J = d(!1);
		async function ar() {
			let e = q.value;
			if (e && !J.value) {
				J.value = !0;
				try {
					await k.remove(e.id), A.success("Webhook deleted."), q.value = null, await P();
				} catch (e) {
					A.error(v(e, "Couldn’t delete webhook.", O?.locale)), q.value = null;
				} finally {
					J.value = !1;
				}
			}
		}
		let Y = d(null), X = d(null), Z = d(!1), or = t(() => Y.value ? `Test — ${Y.value.name}` : "Test webhook"), Q = t({
			get: () => Y.value !== null,
			set: (e) => {
				e || $();
			}
		});
		async function sr(e) {
			Y.value = e, X.value = null, Z.value = !0;
			try {
				let t = await k.test(e.id), n = t.success_count + t.failure_count, r = t.failure_count === 0 ? `Delivered successfully (${t.success_count}/${t.success_count} ${et(t.success_count, "webhook", "webhooks")})` : `Delivery failed — ${t.failure_count} of ${de(n, "webhook", "webhooks")} failed`;
				X.value = {
					success: t.success,
					message: r
				};
			} catch (e) {
				X.value = {
					success: !1,
					message: v(e, "Couldn’t test webhook.", O?.locale)
				};
			} finally {
				Z.value = !1;
			}
		}
		function $() {
			Y.value = null, X.value = null;
		}
		return te(P), (t, c) => (u(), i("section", tt, [
			a("header", nt, [c[9] ||= a("h1", {
				id: "webhooks-heading",
				class: "admin-webhooks__title"
			}, "Webhooks", -1), s(x, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: W
			}, {
				default: g(() => [...c[8] ||= [o("Add webhook", -1)]]),
				_: 1
			})]),
			s(ce, {
				links: m(b).webhooks.links,
				details: m(b).webhooks.details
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
			M.value ? (u(), i("div", rt, [s(le, {
				variant: "text",
				lines: 6
			})])) : N.value ? (u(), n(C, {
				key: 1,
				icon: "alert",
				title: E,
				description: N.value && N.value !== E ? N.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [s(x, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: P
				}, {
					default: g(() => [...c[11] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : j.value.length === 0 ? (u(), n(C, {
				key: 2,
				icon: "settings",
				title: "No webhooks configured",
				description: "Add one to get started."
			}, {
				actions: g(() => [s(x, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: W
				}, {
					default: g(() => [...c[12] ||= [o("Add webhook", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (u(), i("table", it, [c[16] ||= a("thead", null, [a("tr", null, [
				a("th", { scope: "col" }, "Name"),
				a("th", { scope: "col" }, "URL"),
				a("th", { scope: "col" }, "Events"),
				a("th", {
					scope: "col",
					class: "admin-webhooks__actions-col"
				}, "Actions")
			])], -1), a("tbody", null, [(u(!0), i(e, null, f(j.value, (e) => (u(), i("tr", { key: e.id }, [
				a("td", null, p(e.name), 1),
				a("td", at, p(e.url), 1),
				a("td", null, [s(y, {
					tone: "info",
					mono: ""
				}, {
					default: g(() => [o(p(e.events.length), 1)]),
					_: 2
				}, 1024)]),
				a("td", null, [a("div", ot, [
					s(x, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => function(e) {
							I.value = e, L.value = e.name, R.value = e.url, z.value = "", B.value = new Set(e.events), V.value = !1, U.value = "", F.value = !0;
						}(e)
					}, {
						default: g(() => [...c[13] ||= [o(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					s(x, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Test ${e.name}`,
						onClick: (t) => sr(e)
					}, {
						default: g(() => [...c[14] ||= [o(" Test ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					s(x, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Delete ${e.name}`,
						onClick: (t) => q.value = e
					}, {
						default: g(() => [...c[15] ||= [o(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			s(S, {
				modelValue: F.value,
				"onUpdate:modelValue": c[4] ||= (e) => F.value = e,
				title: rr.value,
				size: "lg",
				onClose: G
			}, {
				footer: g(() => [s(x, {
					variant: "ghost",
					size: "sm",
					onClick: G
				}, {
					default: g(() => [...c[21] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(x, {
					variant: "solid",
					size: "sm",
					loading: H.value,
					onClick: K
				}, {
					default: g(() => [o(p(I.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: g(() => [a("form", {
					class: "admin-webhooks__form",
					onSubmit: re(K, ["prevent"])
				}, [
					a("label", st, [c[17] ||= a("span", { class: "admin-webhooks__label" }, "Name", -1), _(a("input", {
						"onUpdate:modelValue": c[0] ||= (e) => L.value = e,
						type: "text",
						class: "admin-webhooks__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[h, L.value]])]),
					a("label", ct, [c[18] ||= a("span", { class: "admin-webhooks__label" }, "URL", -1), _(a("input", {
						"onUpdate:modelValue": c[1] ||= (e) => R.value = e,
						type: "url",
						class: "admin-webhooks__input",
						autocomplete: "off",
						placeholder: "https://example.com/webhook",
						required: ""
					}, null, 512), [[h, R.value]])]),
					a("div", lt, [
						a("span", ut, [c[19] ||= o(" Secret", -1), I.value ? r("", !0) : (u(), i("span", dt, " *"))]),
						I.value ? (u(), i("p", en, "Leave blank to keep the current secret.")) : r("", !0),
						a("div", tn, [_(a("input", {
							"onUpdate:modelValue": c[2] ||= (e) => z.value = e,
							type: V.value ? "text" : "password",
							class: "admin-webhooks__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: I.value ? "(unchanged)" : "Shared secret for HMAC signing"
						}, null, 8, nn), [[ne, z.value]]), s(x, {
							variant: "outline",
							size: "sm",
							"left-icon": V.value ? "eye-off" : "eye",
							"aria-label": V.value ? "Hide secret" : "Show secret",
							onClick: c[3] ||= (e) => V.value = !V.value
						}, {
							default: g(() => [o(p(V.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					a("fieldset", rn, [c[20] ||= a("legend", { class: "admin-webhooks__label" }, [o("Events"), a("span", { "aria-hidden": "true" }, " *")], -1), (u(!0), i(e, null, f(m(ae), (t) => (u(), i("div", {
						key: t.label,
						class: "admin-webhooks__events-category"
					}, [a("span", an, p(t.label), 1), (u(!0), i(e, null, f(t.events, (e) => (u(), i("label", {
						key: e.id,
						class: "admin-webhooks__checkbox"
					}, [
						a("input", {
							type: "checkbox",
							checked: B.value.has(e.id),
							onChange: (t) => ir(e.id)
						}, null, 40, T),
						a("span", on, p(e.label), 1),
						a("span", sn, p(e.id), 1)
					]))), 128))]))), 128))]),
					U.value ? (u(), i("p", cn, p(U.value), 1)) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(S, {
				"model-value": q.value !== null,
				title: "Delete webhook",
				size: "sm",
				"onUpdate:modelValue": c[6] ||= (e) => q.value = null
			}, {
				footer: g(() => [s(x, {
					variant: "ghost",
					size: "sm",
					onClick: c[5] ||= (e) => q.value = null
				}, {
					default: g(() => [...c[24] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(x, {
					variant: "danger",
					size: "sm",
					loading: J.value,
					onClick: ar
				}, {
					default: g(() => [...c[25] ||= [o("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: g(() => [a("p", null, [
					c[22] ||= o(" Delete webhook ", -1),
					a("strong", null, p(q.value?.name), 1),
					c[23] ||= o("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(S, {
				modelValue: Q.value,
				"onUpdate:modelValue": c[7] ||= (e) => Q.value = e,
				title: or.value
			}, {
				footer: g(() => [s(x, {
					variant: "solid",
					size: "sm",
					disabled: Z.value,
					onClick: $
				}, {
					default: g(() => [...c[26] ||= [o("Close", -1)]]),
					_: 1
				}, 8, ["disabled"])]),
				default: g(() => [Z.value ? (u(), i("p", ln, "Sending test payload…")) : X.value ? (u(), i("div", {
					key: 1,
					class: ee(["admin-webhooks__test-result", X.value.success ? "admin-webhooks__test-result--ok" : "admin-webhooks__test-result--fail"])
				}, [a("span", un, [s(ue, { name: X.value.success ? "success" : "error" }, null, 8, ["name"])]), a("div", null, [a("p", dn, p(X.value.success ? "Delivery succeeded" : "Delivery failed"), 1), a("p", er, p(X.value.message), 1)])], 2)) : r("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-b3d31e4f"]]);
export { D as default };

//# sourceMappingURL=WebhooksPage-BDuTPDK1.js.map