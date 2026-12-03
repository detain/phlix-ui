import { t as e } from "./client-CeOWigCl.js";
import { r as t, t as n } from "./webhooks-BjBHDs5P.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-D3U4fL0a.js";
import { t as ee } from "./Badge-Ig175Oq8.js";
import { t as te } from "./PageHint-C5JRxIfZ.js";
import { t as a } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-BL2R8l_1.js";
import { t as s } from "./Modal-riQDi8kI.js";
import { t as ne } from "./Skeleton-DZ88oZf2.js";
import { t as c } from "./EmptyState-Bb6NljWZ.js";
import { c as re, d as ie, f as l, l as ae } from "./messages-DJWXoUr6.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as y, normalizeClass as oe, onMounted as se, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, vModelDynamic as ce, vModelText as le, withCtx as T, withDirectives as E, withModifiers as ue } from "vue";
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
}, Ne = { class: "admin-webhooks__test-status" }, Pe = { class: "admin-webhooks__test-message" }, D = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "WebhooksPage",
	props: { client: {} },
	setup(l) {
		let v = l, D = y("apiBase", ""), O = y("phlixConfig", null), Fe = d(() => typeof D == "string" ? D : D?.value ?? ""), k = new n(v.client ?? new e({ baseUrl: Fe.value })), A = r();
		function Ie(e) {
			try {
				let t = new URL(e);
				return t.protocol === "http:" || t.protocol === "https:";
			} catch {
				return !1;
			}
		}
		let j = x([]), M = x(!0), N = x(null);
		async function P() {
			M.value = !0, N.value = null;
			try {
				j.value = await k.list();
			} catch (e) {
				N.value = i(e, "Failed to load webhooks.", O?.locale), A.error(N.value);
			} finally {
				M.value = !1;
			}
		}
		let F = x(!1), I = x(null), L = x(""), R = x(""), z = x(""), B = x(/* @__PURE__ */ new Set()), V = x(!1), H = x(!1), U = x(""), Le = d(() => I.value ? "Edit webhook" : "Add webhook");
		function W() {
			I.value = null, L.value = "", R.value = "", z.value = "", B.value = /* @__PURE__ */ new Set(), V.value = !1, U.value = "", F.value = !0;
		}
		function Re(e) {
			I.value = e, L.value = e.name, R.value = e.url, z.value = "", B.value = new Set(e.events), V.value = !1, U.value = "", F.value = !0;
		}
		function G() {
			F.value = !1, I.value = null;
		}
		function ze(e) {
			let t = new Set(B.value);
			t.has(e) ? t.delete(e) : t.add(e), B.value = t;
		}
		async function K() {
			U.value = "";
			let e = [];
			if (L.value.trim() || e.push("Name is required."), R.value.trim() ? Ie(R.value) || e.push("URL must be a valid http:// or https:// URL.") : e.push("URL is required."), !I.value && !z.value.trim() && e.push("Secret is required when creating a webhook."), B.value.size === 0 && e.push("Select at least one event."), e.length > 0) U.value = e.join(" ");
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
					U.value = i(e, "Failed to save webhook.", O?.locale);
				} finally {
					H.value = !1;
				}
			}
		}
		let q = x(null), J = x(!1);
		async function Be() {
			let e = q.value;
			if (e && !J.value) {
				J.value = !0;
				try {
					await k.remove(e.id), A.success("Webhook deleted."), q.value = null, await P();
				} catch (e) {
					A.error(i(e, "Failed to delete webhook.", O?.locale)), q.value = null;
				} finally {
					J.value = !1;
				}
			}
		}
		let Y = x(null), X = x(null), Z = x(!1), Ve = d(() => Y.value ? `Test — ${Y.value.name}` : "Test webhook"), Q = d({
			get: () => Y.value !== null,
			set: (e) => {
				e || $();
			}
		});
		async function He(e) {
			Y.value = e, X.value = null, Z.value = !0;
			try {
				let t = await k.test(e.id), n = t.success_count + t.failure_count, r = t.failure_count === 0 ? `Delivered successfully (${t.success_count}/${t.success_count} ${ae(t.success_count, "webhook", "webhooks")})` : `Delivery failed — ${t.failure_count} of ${re(n, "webhook", "webhooks")} failed`;
				X.value = {
					success: t.success,
					message: r
				};
			} catch (e) {
				X.value = {
					success: !1,
					message: i(e, "Failed to test webhook.", O?.locale)
				};
			} finally {
				Z.value = !1;
			}
		}
		function $() {
			Y.value = null, X.value = null;
		}
		return se(P), (e, n) => (b(), m("section", de, [
			h("header", fe, [n[9] ||= h("h1", {
				id: "webhooks-heading",
				class: "admin-webhooks__title"
			}, "Webhooks", -1), _(o, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: W
			}, {
				default: T(() => [...n[8] ||= [g("Add webhook", -1)]]),
				_: 1
			})]),
			_(te, {
				links: w(a).webhooks.links,
				details: w(a).webhooks.details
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
			M.value ? (b(), m("div", pe, [_(ne, {
				variant: "text",
				lines: 6
			})])) : N.value ? (b(), f(c, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load webhooks",
				description: N.value
			}, {
				actions: T(() => [_(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: P
				}, {
					default: T(() => [...n[11] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : j.value.length === 0 ? (b(), f(c, {
				key: 2,
				icon: "settings",
				title: "No webhooks configured",
				description: "Add one to get started."
			}, {
				actions: T(() => [_(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: W
				}, {
					default: T(() => [...n[12] ||= [g("Add webhook", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (b(), m("table", me, [n[16] ||= h("thead", null, [h("tr", null, [
				h("th", { scope: "col" }, "Name"),
				h("th", { scope: "col" }, "URL"),
				h("th", { scope: "col" }, "Events"),
				h("th", {
					scope: "col",
					class: "admin-webhooks__actions-col"
				}, "Actions")
			])], -1), h("tbody", null, [(b(!0), m(u, null, S(j.value, (e) => (b(), m("tr", { key: e.id }, [
				h("td", null, C(e.name), 1),
				h("td", he, C(e.url), 1),
				h("td", null, [_(ee, {
					tone: "info",
					mono: ""
				}, {
					default: T(() => [g(C(e.events.length), 1)]),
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
						onClick: (t) => He(e)
					}, {
						default: T(() => [...n[14] ||= [g(" Test ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					_(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Delete ${e.name}`,
						onClick: (t) => q.value = e
					}, {
						default: T(() => [...n[15] ||= [g(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])),
			_(s, {
				modelValue: F.value,
				"onUpdate:modelValue": n[4] ||= (e) => F.value = e,
				title: Le.value,
				size: "lg",
				onClose: G
			}, {
				footer: T(() => [_(o, {
					variant: "ghost",
					size: "sm",
					onClick: G
				}, {
					default: T(() => [...n[21] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(o, {
					variant: "solid",
					size: "sm",
					loading: H.value,
					onClick: K
				}, {
					default: T(() => [g(C(I.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: T(() => [h("form", {
					class: "admin-webhooks__form",
					onSubmit: ue(K, ["prevent"])
				}, [
					h("label", _e, [n[17] ||= h("span", { class: "admin-webhooks__label" }, "Name", -1), E(h("input", {
						"onUpdate:modelValue": n[0] ||= (e) => L.value = e,
						type: "text",
						class: "admin-webhooks__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[le, L.value]])]),
					h("label", ve, [n[18] ||= h("span", { class: "admin-webhooks__label" }, "URL", -1), E(h("input", {
						"onUpdate:modelValue": n[1] ||= (e) => R.value = e,
						type: "url",
						class: "admin-webhooks__input",
						autocomplete: "off",
						placeholder: "https://example.com/webhook",
						required: ""
					}, null, 512), [[le, R.value]])]),
					h("div", ye, [
						h("span", be, [n[19] ||= g(" Secret", -1), I.value ? p("", !0) : (b(), m("span", xe, " *"))]),
						I.value ? (b(), m("p", Se, "Leave blank to keep the current secret.")) : p("", !0),
						h("div", Ce, [E(h("input", {
							"onUpdate:modelValue": n[2] ||= (e) => z.value = e,
							type: V.value ? "text" : "password",
							class: "admin-webhooks__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: I.value ? "(unchanged)" : "Shared secret for HMAC signing"
						}, null, 8, we), [[ce, z.value]]), _(o, {
							variant: "outline",
							size: "sm",
							"left-icon": V.value ? "eye-off" : "eye",
							"aria-label": V.value ? "Hide secret" : "Show secret",
							onClick: n[3] ||= (e) => V.value = !V.value
						}, {
							default: T(() => [g(C(V.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					h("fieldset", Te, [n[20] ||= h("legend", { class: "admin-webhooks__label" }, [g("Events"), h("span", { "aria-hidden": "true" }, " *")], -1), (b(!0), m(u, null, S(w(t), (e) => (b(), m("div", {
						key: e.label,
						class: "admin-webhooks__events-category"
					}, [h("span", Ee, C(e.label), 1), (b(!0), m(u, null, S(e.events, (e) => (b(), m("label", {
						key: e.id,
						class: "admin-webhooks__checkbox"
					}, [
						h("input", {
							type: "checkbox",
							checked: B.value.has(e.id),
							onChange: (t) => ze(e.id)
						}, null, 40, De),
						h("span", Oe, C(e.label), 1),
						h("span", ke, C(e.id), 1)
					]))), 128))]))), 128))]),
					U.value ? (b(), m("p", Ae, C(U.value), 1)) : p("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			_(s, {
				"model-value": q.value !== null,
				title: "Delete webhook",
				size: "sm",
				"onUpdate:modelValue": n[6] ||= (e) => q.value = null
			}, {
				footer: T(() => [_(o, {
					variant: "ghost",
					size: "sm",
					onClick: n[5] ||= (e) => q.value = null
				}, {
					default: T(() => [...n[24] ||= [g("Cancel", -1)]]),
					_: 1
				}), _(o, {
					variant: "danger",
					size: "sm",
					loading: J.value,
					onClick: Be
				}, {
					default: T(() => [...n[25] ||= [g("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: T(() => [h("p", null, [
					n[22] ||= g(" Delete webhook ", -1),
					h("strong", null, C(q.value?.name), 1),
					n[23] ||= g("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			_(s, {
				modelValue: Q.value,
				"onUpdate:modelValue": n[7] ||= (e) => Q.value = e,
				title: Ve.value
			}, {
				footer: T(() => [_(o, {
					variant: "solid",
					size: "sm",
					disabled: Z.value,
					onClick: $
				}, {
					default: T(() => [...n[26] ||= [g("Close", -1)]]),
					_: 1
				}, 8, ["disabled"])]),
				default: T(() => [Z.value ? (b(), m("p", je, "Sending test payload…")) : X.value ? (b(), m("div", {
					key: 1,
					class: oe(["admin-webhooks__test-result", X.value.success ? "admin-webhooks__test-result--ok" : "admin-webhooks__test-result--fail"])
				}, [h("span", Me, [_(ie, { name: X.value.success ? "success" : "error" }, null, 8, ["name"])]), h("div", null, [h("p", Ne, C(X.value.success ? "Delivery succeeded" : "Delivery failed"), 1), h("p", Pe, C(X.value.message), 1)])], 2)) : p("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-d66d0302"]]);
export { D as default };

//# sourceMappingURL=WebhooksPage-DnZ8_xil.js.map