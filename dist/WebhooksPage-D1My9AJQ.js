import { t as e } from "./client-DL2E_ucP.js";
import { r as t, t as n } from "./webhooks-B74VOWSk.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-D0_rwBI2.js";
import { t as ee } from "./Badge-DRRm3QkH.js";
import { t as te } from "./PageHint-BSOH9HyF.js";
import { t as a } from "./helpLinks-Bdocw1Yg.js";
import { t as o } from "./Button-DMfACk-K.js";
import { t as s } from "./Modal-CE1cABoW.js";
import { t as ne } from "./Skeleton-BPq_27c4.js";
import { t as c } from "./EmptyState-CIhLkd7d.js";
import { c as re, d as ie, f as l, l as ae } from "./messages-BXx_KK2R.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as oe, normalizeClass as se, onMounted as ce, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, vModelDynamic as le, vModelText as w, withCtx as T, withDirectives as E, withModifiers as ue } from "vue";
// src/pages/admin/WebhooksPage.vue?vue&type=script&setup=true&lang.ts
var de = {
	class: "admin-webhooks",
	"aria-labelledby": "webhooks-heading"
}, fe = { class: "admin-webhooks__head" }, pe = {
	key: 0,
	class: "admin-webhooks__skel"
}, me = {
	key: 3,
	class: "admin-webhooks__table",
	"aria-label": "Webhooks"
}, he = { class: "admin-webhooks__url" }, ge = { class: "admin-webhooks__actions" }, _e = { class: "admin-webhooks__field" }, ve = { class: "admin-webhooks__field" }, ye = { class: "admin-webhooks__field" }, be = { class: "admin-webhooks__label" }, xe = {
	key: 0,
	"aria-hidden": "true"
}, Se = {
	key: 0,
	class: "admin-webhooks__hint"
}, Ce = { class: "admin-webhooks__secret-row" }, we = ["type", "placeholder"], Te = { class: "admin-webhooks__events" }, Ee = { class: "admin-webhooks__events-category-label" }, De = ["checked", "onChange"], Oe = { class: "admin-webhooks__checkbox-label" }, ke = { class: "admin-webhooks__event-id" }, Ae = {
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
}, Ne = { class: "admin-webhooks__test-status" }, Pe = { class: "admin-webhooks__test-message" }, D = "Couldn’t load webhooks", O = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "WebhooksPage",
	props: { client: {} },
	setup(l) {
		let v = l, O = oe("apiBase", ""), k = oe("phlixConfig", null), Fe = d(() => typeof O == "string" ? O : O?.value ?? ""), A = new n(v.client ?? new e({ baseUrl: Fe.value })), j = r();
		function Ie(e) {
			try {
				let t = new URL(e);
				return t.protocol === "http:" || t.protocol === "https:";
			} catch {
				return !1;
			}
		}
		let M = b([]), N = b(!0), P = b(null);
		async function F() {
			N.value = !0, P.value = null;
			try {
				M.value = await A.list();
			} catch (e) {
				P.value = i(e, D, k?.locale), j.error(P.value);
			} finally {
				N.value = !1;
			}
		}
		let I = b(!1), L = b(null), R = b(""), z = b(""), B = b(""), V = b(/* @__PURE__ */ new Set()), H = b(!1), U = b(!1), W = b(""), Le = d(() => L.value ? "Edit webhook" : "Add webhook");
		function G() {
			L.value = null, R.value = "", z.value = "", B.value = "", V.value = /* @__PURE__ */ new Set(), H.value = !1, W.value = "", I.value = !0;
		}
		function Re(e) {
			L.value = e, R.value = e.name, z.value = e.url, B.value = "", V.value = new Set(e.events), H.value = !1, W.value = "", I.value = !0;
		}
		function K() {
			I.value = !1, L.value = null;
		}
		function ze(e) {
			let t = new Set(V.value);
			t.has(e) ? t.delete(e) : t.add(e), V.value = t;
		}
		async function q() {
			W.value = "";
			let e = [];
			if (R.value.trim() || e.push("Name is required."), z.value.trim() ? Ie(z.value) || e.push("URL must be a valid http:// or https:// URL.") : e.push("URL is required."), !L.value && !B.value.trim() && e.push("Secret is required when creating a webhook."), V.value.size === 0 && e.push("Select at least one event."), e.length > 0) W.value = e.join(" ");
			else {
				U.value = !0;
				try {
					let e = L.value;
					if (e) {
						let t = {
							name: R.value.trim(),
							url: z.value.trim(),
							events: Array.from(V.value)
						};
						B.value.trim() && (t.secret = B.value), await A.update(e.id, t), j.success("Webhook updated.");
					} else await A.create({
						name: R.value.trim(),
						url: z.value.trim(),
						secret: B.value,
						events: Array.from(V.value)
					}), j.success("Webhook created.");
					K(), await F();
				} catch (e) {
					W.value = i(e, "Couldn’t save webhook.", k?.locale);
				} finally {
					U.value = !1;
				}
			}
		}
		let J = b(null), Y = b(!1);
		async function Be() {
			let e = J.value;
			if (e && !Y.value) {
				Y.value = !0;
				try {
					await A.remove(e.id), j.success("Webhook deleted."), J.value = null, await F();
				} catch (e) {
					j.error(i(e, "Couldn’t delete webhook.", k?.locale)), J.value = null;
				} finally {
					Y.value = !1;
				}
			}
		}
		let X = b(null), Z = b(null), Q = b(!1), Ve = d(() => X.value ? `Test — ${X.value.name}` : "Test webhook"), He = d({
			get: () => X.value !== null,
			set: (e) => {
				e || $();
			}
		});
		async function Ue(e) {
			X.value = e, Z.value = null, Q.value = !0;
			try {
				let t = await A.test(e.id), n = t.success_count + t.failure_count, r = t.failure_count === 0 ? `Delivered successfully (${t.success_count}/${t.success_count} ${ae(t.success_count, "webhook", "webhooks")})` : `Delivery failed — ${t.failure_count} of ${re(n, "webhook", "webhooks")} failed`;
				Z.value = {
					success: t.success,
					message: r
				};
			} catch (e) {
				Z.value = {
					success: !1,
					message: i(e, "Couldn’t test webhook.", k?.locale)
				};
			} finally {
				Q.value = !1;
			}
		}
		function $() {
			X.value = null, Z.value = null;
		}
		return ce(F), (e, n) => (y(), m("section", de, [
			h("header", fe, [n[9] ||= h("h1", {
				id: "webhooks-heading",
				class: "admin-webhooks__title"
			}, "Webhooks", -1), _(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: G
			}, {
				default: T(() => [...n[8] ||= [g("Add webhook", -1)]]),
				_: 1
			})]),
			_(te, {
				links: C(a).webhooks.links,
				details: C(a).webhooks.details
			}, {
				default: T(() => [...n[10] ||= [
					g(" Send a POST to an external URL whenever chosen events happen on your server (for notifications or automations). ", -1),
					h("strong", null, "Add webhook", -1),
					g(" creates one — you give it a name, a URL, an optional signing secret, and tick the events to subscribe to. ", -1),
					h("strong", null, "Test", -1),
					g(" fires a sample payload so you can confirm it’s wired up correctly, and ", -1),
					h("strong", null, "Edit", -1),
					g(" / ", -1),
					h("strong", null, "Delete", -1),
					g(" update or remove an endpoint. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			N.value ? (y(), m("div", pe, [_(ne, {
				variant: "text",
				lines: 6
			})])) : P.value ? (y(), f(c, {
				key: 1,
				icon: "alert",
				title: D,
				description: P.value && P.value !== D ? P.value : void 0
			}, {
				actions: T(() => [_(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: F
				}, {
					default: T(() => [...n[11] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value.length === 0 ? (y(), f(c, {
				key: 2,
				icon: "settings",
				title: "No webhooks configured",
				description: "Add one to get started."
			}, {
				actions: T(() => [_(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: G
				}, {
					default: T(() => [...n[12] ||= [g("Add webhook", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (y(), m("table", me, [n[16] ||= h("thead", null, [h("tr", null, [
				h("th", { scope: "col" }, "Name"),
				h("th", { scope: "col" }, "URL"),
				h("th", { scope: "col" }, "Events"),
				h("th", {
					scope: "col",
					class: "admin-webhooks__actions-col"
				}, "Actions")
			])], -1), h("tbody", null, [(y(!0), m(u, null, x(M.value, (e) => (y(), m("tr", { key: e.id }, [
				h("td", null, S(e.name), 1),
				h("td", he, S(e.url), 1),
				h("td", null, [_(ee, {
					tone: "info",
					mono: ""
				}, {
					default: T(() => [g(S(e.events.length), 1)]),
					_: 2
				}, 1024)]),
				h("td", null, [h("div", ge, [
					_(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.name}`,
						onClick: (t) => Re(e)
					}, {
						default: T(() => [...n[13] ||= [g(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					_(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Test ${e.name}`,
						onClick: (t) => Ue(e)
					}, {
						default: T(() => [...n[14] ||= [g(" Test ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					_(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Delete ${e.name}`,
						onClick: (t) => J.value = e
					}, {
						default: T(() => [...n[15] ||= [g(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			_(s, {
				modelValue: I.value,
				"onUpdate:modelValue": n[4] ||= (e) => I.value = e,
				title: Le.value,
				size: "lg",
				onClose: K
			}, {
				footer: T(() => [_(o, {
					variant: "ghost",
					size: "sm",
					onClick: K
				}, {
					default: T(() => [...n[21] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(o, {
					variant: "solid",
					size: "sm",
					loading: U.value,
					onClick: q
				}, {
					default: T(() => [g(S(L.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: T(() => [h("form", {
					class: "admin-webhooks__form",
					onSubmit: ue(q, ["prevent"])
				}, [
					h("label", _e, [n[17] ||= h("span", { class: "admin-webhooks__label" }, "Name", -1), E(h("input", {
						"onUpdate:modelValue": n[0] ||= (e) => R.value = e,
						type: "text",
						class: "admin-webhooks__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[w, R.value]])]),
					h("label", ve, [n[18] ||= h("span", { class: "admin-webhooks__label" }, "URL", -1), E(h("input", {
						"onUpdate:modelValue": n[1] ||= (e) => z.value = e,
						type: "url",
						class: "admin-webhooks__input",
						autocomplete: "off",
						placeholder: "https://example.com/webhook",
						required: ""
					}, null, 512), [[w, z.value]])]),
					h("div", ye, [
						h("span", be, [n[19] ||= g(" Secret", -1), L.value ? p("", !0) : (y(), m("span", xe, " *"))]),
						L.value ? (y(), m("p", Se, "Leave blank to keep the current secret.")) : p("", !0),
						h("div", Ce, [E(h("input", {
							"onUpdate:modelValue": n[2] ||= (e) => B.value = e,
							type: H.value ? "text" : "password",
							class: "admin-webhooks__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: L.value ? "(unchanged)" : "Shared secret for HMAC signing"
						}, null, 8, we), [[le, B.value]]), _(o, {
							variant: "outline",
							size: "sm",
							"left-icon": H.value ? "eye-off" : "eye",
							"aria-label": H.value ? "Hide secret" : "Show secret",
							onClick: n[3] ||= (e) => H.value = !H.value
						}, {
							default: T(() => [g(S(H.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					h("fieldset", Te, [n[20] ||= h("legend", { class: "admin-webhooks__label" }, [g("Events"), h("span", { "aria-hidden": "true" }, " *")], -1), (y(!0), m(u, null, x(C(t), (e) => (y(), m("div", {
						key: e.label,
						class: "admin-webhooks__events-category"
					}, [h("span", Ee, S(e.label), 1), (y(!0), m(u, null, x(e.events, (e) => (y(), m("label", {
						key: e.id,
						class: "admin-webhooks__checkbox"
					}, [
						h("input", {
							type: "checkbox",
							checked: V.value.has(e.id),
							onChange: (t) => ze(e.id)
						}, null, 40, De),
						h("span", Oe, S(e.label), 1),
						h("span", ke, S(e.id), 1)
					]))), 128))]))), 128))]),
					W.value ? (y(), m("p", Ae, S(W.value), 1)) : p("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			_(s, {
				"model-value": J.value !== null,
				title: "Delete webhook",
				size: "sm",
				"onUpdate:modelValue": n[6] ||= (e) => J.value = null
			}, {
				footer: T(() => [_(o, {
					variant: "ghost",
					size: "sm",
					onClick: n[5] ||= (e) => J.value = null
				}, {
					default: T(() => [...n[24] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(o, {
					variant: "danger",
					size: "sm",
					loading: Y.value,
					onClick: Be
				}, {
					default: T(() => [...n[25] ||= [g("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: T(() => [h("p", null, [
					n[22] ||= g(" Delete webhook ", -1),
					h("strong", null, S(J.value?.name), 1),
					n[23] ||= g("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			_(s, {
				modelValue: He.value,
				"onUpdate:modelValue": n[7] ||= (e) => He.value = e,
				title: Ve.value
			}, {
				footer: T(() => [_(o, {
					variant: "solid",
					size: "sm",
					disabled: Q.value,
					onClick: $
				}, {
					default: T(() => [...n[26] ||= [g("Close", -1)]]),
					_: 1
				}, 8, ["disabled"])]),
				default: T(() => [Q.value ? (y(), m("p", je, "Sending test payload…")) : Z.value ? (y(), m("div", {
					key: 1,
					class: se(["admin-webhooks__test-result", Z.value.success ? "admin-webhooks__test-result--ok" : "admin-webhooks__test-result--fail"])
				}, [h("span", Me, [_(ie, { name: Z.value.success ? "success" : "error" }, null, 8, ["name"])]), h("div", null, [h("p", Ne, S(Z.value.success ? "Delivery succeeded" : "Delivery failed"), 1), h("p", Pe, S(Z.value.message), 1)])], 2)) : p("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-5cd50393"]]);
export { O as default };

//# sourceMappingURL=WebhooksPage-D1My9AJQ.js.map