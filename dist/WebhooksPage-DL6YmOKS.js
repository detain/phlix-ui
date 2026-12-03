import { E as e, t } from "./client-B9-TpTBU.js";
import { r as n, t as r } from "./webhooks-N8GRBN3y.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { t as te } from "./Badge-DFbUExY4.js";
import { t as ne } from "./PageHint-7S_d7nxC.js";
import { t as i } from "./helpLinks-3xhEuW25.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./Modal-DLTjSKBY.js";
import { t as re } from "./Skeleton-D_aTkTGr.js";
import { t as s } from "./EmptyState-Cz57Fqfn.js";
import { c as ie, d as ae, f as c, l as oe } from "./messages-Ca6dwCDv.js";
import { Fragment as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as se, normalizeClass as ce, onMounted as le, openBlock as v, ref as y, renderList as b, toDisplayString as x, unref as S, vModelDynamic as ue, vModelText as C, withCtx as w, withDirectives as T, withModifiers as de } from "vue";
// src/pages/admin/WebhooksPage.vue?vue&type=script&setup=true&lang.ts
var fe = {
	class: "admin-webhooks",
	"aria-labelledby": "webhooks-heading"
}, pe = { class: "admin-webhooks__head" }, me = {
	key: 0,
	class: "admin-webhooks__skel"
}, he = {
	key: 3,
	class: "admin-webhooks__table",
	"aria-label": "Webhooks"
}, ge = { class: "admin-webhooks__url" }, _e = { class: "admin-webhooks__actions" }, ve = { class: "admin-webhooks__field" }, ye = { class: "admin-webhooks__field" }, be = { class: "admin-webhooks__field" }, xe = { class: "admin-webhooks__label" }, Se = {
	key: 0,
	"aria-hidden": "true"
}, Ce = {
	key: 0,
	class: "admin-webhooks__hint"
}, we = { class: "admin-webhooks__secret-row" }, Te = ["type", "placeholder"], Ee = { class: "admin-webhooks__events" }, De = { class: "admin-webhooks__events-category-label" }, E = ["checked", "onChange"], Oe = { class: "admin-webhooks__checkbox-label" }, ke = { class: "admin-webhooks__event-id" }, Ae = {
	key: 0,
	class: "admin-webhooks__error",
	role: "alert"
}, je = {
	key: 0,
	role: "status",
	"aria-live": "polite"
}, Me = {
	class: "admin-webhooks__test-icon",
	"aria-hidden": "true"
}, Ne = { class: "admin-webhooks__test-status" }, Pe = { class: "admin-webhooks__test-message" }, D = /*#__PURE__*/ c(/* @__PURE__ */ _({
	__name: "WebhooksPage",
	props: { client: {} },
	setup(c) {
		let _ = c, D = se("apiBase", ""), Fe = u(() => typeof D == "string" ? D : D?.value ?? ""), O = new r(_.client ?? new t({ baseUrl: Fe.value })), k = ee();
		function Ie(e) {
			try {
				let t = new URL(e);
				return t.protocol === "http:" || t.protocol === "https:";
			} catch {
				return !1;
			}
		}
		let A = y([]), j = y(!0), M = y(null);
		async function N() {
			j.value = !0, M.value = null;
			try {
				A.value = await O.list();
			} catch (t) {
				M.value = e(t, "Failed to load webhooks."), k.error(M.value);
			} finally {
				j.value = !1;
			}
		}
		let P = y(!1), F = y(null), I = y(""), L = y(""), R = y(""), z = y(/* @__PURE__ */ new Set()), B = y(!1), V = y(!1), H = y(""), Le = u(() => F.value ? "Edit webhook" : "Add webhook");
		function U() {
			F.value = null, I.value = "", L.value = "", R.value = "", z.value = /* @__PURE__ */ new Set(), B.value = !1, H.value = "", P.value = !0;
		}
		function Re(e) {
			F.value = e, I.value = e.name, L.value = e.url, R.value = "", z.value = new Set(e.events), B.value = !1, H.value = "", P.value = !0;
		}
		function W() {
			P.value = !1, F.value = null;
		}
		function ze(e) {
			let t = new Set(z.value);
			t.has(e) ? t.delete(e) : t.add(e), z.value = t;
		}
		async function G() {
			H.value = "";
			let t = [];
			if (I.value.trim() || t.push("Name is required."), L.value.trim() ? Ie(L.value) || t.push("URL must be a valid http:// or https:// URL.") : t.push("URL is required."), !F.value && !R.value.trim() && t.push("Secret is required when creating a webhook."), z.value.size === 0 && t.push("Select at least one event."), t.length > 0) H.value = t.join(" ");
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
				} catch (t) {
					H.value = e(t, "Failed to save webhook.");
				} finally {
					V.value = !1;
				}
			}
		}
		let K = y(null), q = y(!1);
		async function J() {
			let t = K.value;
			if (t && !q.value) {
				q.value = !0;
				try {
					await O.remove(t.id), k.success("Webhook deleted."), K.value = null, await N();
				} catch (t) {
					k.error(e(t, "Failed to delete webhook.")), K.value = null;
				} finally {
					q.value = !1;
				}
			}
		}
		let Y = y(null), X = y(null), Z = y(!1), Be = u(() => Y.value ? `Test — ${Y.value.name}` : "Test webhook"), Q = u({
			get: () => Y.value !== null,
			set: (e) => {
				e || $();
			}
		});
		async function Ve(t) {
			Y.value = t, X.value = null, Z.value = !0;
			try {
				let e = await O.test(t.id), n = e.success_count + e.failure_count, r = e.failure_count === 0 ? `Delivered successfully (${e.success_count}/${e.success_count} ${oe(e.success_count, "webhook", "webhooks")})` : `Delivery failed — ${e.failure_count} of ${ie(n, "webhook", "webhooks")} failed`;
				X.value = {
					success: e.success,
					message: r
				};
			} catch (t) {
				X.value = {
					success: !1,
					message: e(t, "Failed to test webhook.")
				};
			} finally {
				Z.value = !1;
			}
		}
		function $() {
			Y.value = null, X.value = null;
		}
		return le(N), (e, t) => (v(), p("section", fe, [
			m("header", pe, [t[9] ||= m("h1", {
				id: "webhooks-heading",
				class: "admin-webhooks__title"
			}, "Webhooks", -1), g(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: U
			}, {
				default: w(() => [...t[8] ||= [h("Add webhook", -1)]]),
				_: 1
			})]),
			g(ne, {
				links: S(i).webhooks.links,
				details: S(i).webhooks.details
			}, {
				default: w(() => [...t[10] ||= [
					h(" Send a POST to an external URL whenever chosen events happen on your server (for notifications or automations). ", -1),
					m("strong", null, "Add webhook", -1),
					h(" creates one — you give it a name, a URL, an optional signing secret, and tick the events to subscribe to. ", -1),
					m("strong", null, "Test", -1),
					h(" fires a sample payload so you can confirm it’s wired up correctly, and ", -1),
					m("strong", null, "Edit", -1),
					h(" / ", -1),
					m("strong", null, "Delete", -1),
					h(" update or remove an endpoint. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			j.value ? (v(), p("div", me, [g(re, {
				variant: "text",
				lines: 6
			})])) : M.value ? (v(), d(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load webhooks",
				description: M.value
			}, {
				actions: w(() => [g(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: N
				}, {
					default: w(() => [...t[11] ||= [h("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : A.value.length === 0 ? (v(), d(s, {
				key: 2,
				icon: "settings",
				title: "No webhooks configured",
				description: "Add one to get started."
			}, {
				actions: w(() => [g(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: U
				}, {
					default: w(() => [...t[12] ||= [h("Add webhook", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (v(), p("table", he, [t[16] ||= m("thead", null, [m("tr", null, [
				m("th", { scope: "col" }, "Name"),
				m("th", { scope: "col" }, "URL"),
				m("th", { scope: "col" }, "Events"),
				m("th", {
					scope: "col",
					class: "admin-webhooks__actions-col"
				}, "Actions")
			])], -1), m("tbody", null, [(v(!0), p(l, null, b(A.value, (e) => (v(), p("tr", { key: e.id }, [
				m("td", null, x(e.name), 1),
				m("td", ge, x(e.url), 1),
				m("td", null, [g(te, {
					tone: "info",
					mono: ""
				}, {
					default: w(() => [h(x(e.events.length), 1)]),
					_: 2
				}, 1024)]),
				m("td", null, [m("div", _e, [
					g(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => Re(e)
					}, {
						default: w(() => [...t[13] ||= [h(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					g(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Test ${e.name}`,
						onClick: (t) => Ve(e)
					}, {
						default: w(() => [...t[14] ||= [h(" Test ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					g(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Delete ${e.name}`,
						onClick: (t) => K.value = e
					}, {
						default: w(() => [...t[15] ||= [h(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			g(o, {
				modelValue: P.value,
				"onUpdate:modelValue": t[4] ||= (e) => P.value = e,
				title: Le.value,
				size: "lg",
				onClose: W
			}, {
				footer: w(() => [g(a, {
					variant: "ghost",
					size: "sm",
					onClick: W
				}, {
					default: w(() => [...t[21] ||= [h("Cancel", -1)]]),
					_: 1
				}), g(a, {
					variant: "solid",
					size: "sm",
					loading: V.value,
					onClick: G
				}, {
					default: w(() => [h(x(F.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: w(() => [m("form", {
					class: "admin-webhooks__form",
					onSubmit: de(G, ["prevent"])
				}, [
					m("label", ve, [t[17] ||= m("span", { class: "admin-webhooks__label" }, "Name", -1), T(m("input", {
						"onUpdate:modelValue": t[0] ||= (e) => I.value = e,
						type: "text",
						class: "admin-webhooks__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[C, I.value]])]),
					m("label", ye, [t[18] ||= m("span", { class: "admin-webhooks__label" }, "URL", -1), T(m("input", {
						"onUpdate:modelValue": t[1] ||= (e) => L.value = e,
						type: "url",
						class: "admin-webhooks__input",
						autocomplete: "off",
						placeholder: "https://example.com/webhook",
						required: ""
					}, null, 512), [[C, L.value]])]),
					m("div", be, [
						m("span", xe, [t[19] ||= h(" Secret", -1), F.value ? f("", !0) : (v(), p("span", Se, " *"))]),
						F.value ? (v(), p("p", Ce, "Leave blank to keep the current secret.")) : f("", !0),
						m("div", we, [T(m("input", {
							"onUpdate:modelValue": t[2] ||= (e) => R.value = e,
							type: B.value ? "text" : "password",
							class: "admin-webhooks__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: F.value ? "(unchanged)" : "Shared secret for HMAC signing"
						}, null, 8, Te), [[ue, R.value]]), g(a, {
							variant: "outline",
							size: "sm",
							"left-icon": B.value ? "eye-off" : "eye",
							"aria-label": B.value ? "Hide secret" : "Show secret",
							onClick: t[3] ||= (e) => B.value = !B.value
						}, {
							default: w(() => [h(x(B.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					m("fieldset", Ee, [t[20] ||= m("legend", { class: "admin-webhooks__label" }, [h("Events"), m("span", { "aria-hidden": "true" }, " *")], -1), (v(!0), p(l, null, b(S(n), (e) => (v(), p("div", {
						key: e.label,
						class: "admin-webhooks__events-category"
					}, [m("span", De, x(e.label), 1), (v(!0), p(l, null, b(e.events, (e) => (v(), p("label", {
						key: e.id,
						class: "admin-webhooks__checkbox"
					}, [
						m("input", {
							type: "checkbox",
							checked: z.value.has(e.id),
							onChange: (t) => ze(e.id)
						}, null, 40, E),
						m("span", Oe, x(e.label), 1),
						m("span", ke, x(e.id), 1)
					]))), 128))]))), 128))]),
					H.value ? (v(), p("p", Ae, x(H.value), 1)) : f("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			g(o, {
				"model-value": K.value !== null,
				title: "Delete webhook",
				size: "sm",
				"onUpdate:modelValue": t[6] ||= (e) => K.value = null
			}, {
				footer: w(() => [g(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[5] ||= (e) => K.value = null
				}, {
					default: w(() => [...t[24] ||= [h("Cancel", -1)]]),
					_: 1
				}), g(a, {
					variant: "danger",
					size: "sm",
					loading: q.value,
					onClick: J
				}, {
					default: w(() => [...t[25] ||= [h("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: w(() => [m("p", null, [
					t[22] ||= h(" Delete webhook ", -1),
					m("strong", null, x(K.value?.name), 1),
					t[23] ||= h("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			g(o, {
				modelValue: Q.value,
				"onUpdate:modelValue": t[7] ||= (e) => Q.value = e,
				title: Be.value
			}, {
				footer: w(() => [g(a, {
					variant: "solid",
					size: "sm",
					disabled: Z.value,
					onClick: $
				}, {
					default: w(() => [...t[26] ||= [h("Close", -1)]]),
					_: 1
				}, 8, ["disabled"])]),
				default: w(() => [Z.value ? (v(), p("p", je, "Sending test payload…")) : X.value ? (v(), p("div", {
					key: 1,
					class: ce(["admin-webhooks__test-result", X.value.success ? "admin-webhooks__test-result--ok" : "admin-webhooks__test-result--fail"])
				}, [m("span", Me, [g(ae, { name: X.value.success ? "success" : "error" }, null, 8, ["name"])]), m("div", null, [m("p", Ne, x(X.value.success ? "Delivery succeeded" : "Delivery failed"), 1), m("p", Pe, x(X.value.message), 1)])], 2)) : f("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-3453926a"]]);
export { D as default };

//# sourceMappingURL=WebhooksPage-DL6YmOKS.js.map