import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, onBeforeUnmount as te, onMounted as ne, openBlock as l, ref as u, renderList as re, toDisplayString as d, unref as ie, vModelDynamic as ae, vModelText as f, withCtx as p, withDirectives as m, withModifiers as h } from "vue";
import { t as oe } from "./client-29N8GYin.js";
import { t as se } from "./integrations-CpJhnbv7.js";
import { t as ce } from "./useToastStore-C-q9iRWV.js";
import { r as g } from "./wireErrors-CuTNNGNM.js";
import { t as le } from "./Badge-CJI7UOFW.js";
import { t as ue } from "./PageHint-B1P_DlT5.js";
import { t as de } from "./helpLinks-CN9XVFOD.js";
import { t as _ } from "./Button-CVU3keNo.js";
import { t as et } from "./Modal-Blxt00KZ.js";
import { t as v } from "./Switch-CxomUvdq.js";
import { t as tt } from "./Skeleton-DYrd5-QR.js";
import { t as nt } from "./EmptyState-CfjhD5Pn.js";
import { f as y } from "./messages-CB1FMGCV.js";
// src/pages/admin/IntegrationsPage.vue?vue&type=script&setup=true&lang.ts
var rt = {
	class: "admin-integrations",
	"aria-labelledby": "integrations-heading"
}, it = {
	class: "admin-integrations__section",
	"aria-labelledby": "arr-sync-heading"
}, at = { class: "admin-integrations__section-head" }, ot = { class: "admin-integrations__card" }, st = {
	key: 0,
	class: "admin-integrations__skel"
}, ct = {
	key: 2,
	class: "admin-integrations__empty",
	role: "status"
}, lt = { class: "admin-integrations__dl" }, ut = { class: "admin-integrations__dd" }, dt = { class: "admin-integrations__dd" }, en = { class: "admin-integrations__card-actions" }, tn = {
	class: "admin-integrations__section",
	"aria-labelledby": "auth-providers-heading"
}, nn = {
	key: 0,
	class: "admin-integrations__skel"
}, rn = {
	key: 2,
	class: "admin-integrations__providers"
}, an = { class: "admin-integrations__provider-info" }, on = { class: "admin-integrations__provider-name" }, sn = { class: "admin-integrations__provider-actions" }, cn = { class: "admin-integrations__field" }, ln = { class: "admin-integrations__field" }, un = { class: "admin-integrations__field" }, dn = { class: "admin-integrations__hint" }, er = { class: "admin-integrations__password-row" }, tr = ["type", "placeholder"], nr = { class: "admin-integrations__field" }, rr = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, ir = { class: "admin-integrations__field" }, ar = { class: "admin-integrations__field" }, or = ["value"], sr = { class: "admin-integrations__field" }, cr = { class: "admin-integrations__field" }, lr = { class: "admin-integrations__field" }, ur = { class: "admin-integrations__hint" }, dr = { class: "admin-integrations__password-row" }, ei = ["type", "placeholder"], ti = { class: "admin-integrations__field" }, ni = { class: "admin-integrations__field" }, ri = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, ii = 3e4, b = "openid profile email", x = "Couldn’t load sync status", S = "Couldn’t load auth providers", C = /*#__PURE__*/ y(/* @__PURE__ */ c({
	__name: "IntegrationsPage",
	props: { client: {} },
	setup(c) {
		let y = {
			oidc: "OIDC",
			ldap: "LDAP"
		}, C = ["oidc", "ldap"], ai = c, w = ee("apiBase", ""), T = ee("phlixConfig", null), oi = t(() => typeof w == "string" ? w : w?.value ?? ""), E = new se(ai.client ?? new oe({ baseUrl: oi.value })), D = ce(), O = u(null), k = u(!0), A = u(null), j = u(!1), M = null;
		function N() {
			M !== null && (clearTimeout(M), M = null);
		}
		async function P() {
			k.value = !0, A.value = null;
			try {
				O.value = await E.getSyncStatus();
			} catch (e) {
				A.value = g(e, x, T?.locale), D.error(A.value);
			} finally {
				k.value = !1;
			}
		}
		async function si() {
			if (j.value) return;
			j.value = !0;
			let e = !1;
			N(), M = setTimeout(() => {
				e = !0, j.value = !1, D.error("Sync timed out after 30 seconds. Check the server logs.");
			}, ii);
			try {
				let t = await E.triggerSync();
				if (N(), e) return;
				t.success ? (D.success(t.message || "Sync complete."), await P()) : D.error(t.message || "Sync failed.");
			} catch (t) {
				if (N(), e) return;
				D.error(g(t, "Sync request failed.", T?.locale));
			} finally {
				e || (j.value = !1);
			}
		}
		async function ci(e) {
			try {
				await E.setSyncEnabled(e), D.success(e ? "Auto-sync enabled." : "Auto-sync disabled."), await P();
			} catch (e) {
				D.error(g(e, "Couldn’t update sync setting.", T?.locale));
			}
		}
		let li = u([]), F = u(!0), I = u(null), L = u(null), R = u(null);
		async function z() {
			F.value = !0, I.value = null;
			try {
				li.value = await E.listProviders();
			} catch (e) {
				I.value = g(e, S, T?.locale), D.error(I.value);
			} finally {
				F.value = !1;
			}
		}
		function B(e) {
			return li.value.find((t) => t.name === e)?.live === !0;
		}
		async function ui(e, t) {
			try {
				t ? (await E.disableProvider(e), D.success(`${y[e]} disabled.`)) : (await E.enableProvider(e), D.success(`${y[e]} enabled.`)), await z();
			} catch (t) {
				D.error(g(t, `Couldn’t update ${y[e]}.`, T?.locale));
			}
		}
		let V = u(!1), H = u({
			provider_url: "",
			client_id: "",
			client_secret: "",
			scopes: b
		}), U = u(!1), W = u(""), G = u(!1);
		async function di() {
			W.value = "", G.value = !1;
			try {
				let e = await E.getOidcSettings();
				L.value = e, H.value = {
					provider_url: e.provider_url ?? "",
					client_id: e.client_id ?? "",
					client_secret: "",
					scopes: e.scopes ?? b
				};
			} catch (e) {
				D.error(g(e, "Couldn’t load OIDC settings.", T?.locale));
			}
			V.value = !0;
		}
		function K() {
			V.value = !1, W.value = "";
		}
		async function ea() {
			if (W.value = "", !H.value.provider_url.trim()) W.value = "Provider URL is required.";
			else if (!H.value.client_id.trim()) W.value = "Client ID is required.";
			else {
				U.value = !0;
				try {
					let e = {
						provider_url: H.value.provider_url.trim(),
						client_id: H.value.client_id.trim(),
						scopes: H.value.scopes.trim() || b
					};
					H.value.client_secret.trim() && (e.client_secret = H.value.client_secret), await E.saveOidcSettings(e), D.success("OIDC settings saved."), V.value = !1, L.value = await E.getOidcSettings(), await z();
				} catch (e) {
					W.value = g(e, "Couldn’t save OIDC settings.", T?.locale);
				} finally {
					U.value = !1;
				}
			}
		}
		let q = u(!1), J = u({
			host: "",
			port: 389,
			ssl: !1,
			base_dn: "",
			bind_dn: "",
			bind_pw: "",
			user_filter: "",
			admin_group: ""
		}), Y = u(!1), X = u(!1), Z = u(""), Q = u(!1);
		async function ta() {
			Z.value = "", Q.value = !1;
			try {
				let e = await E.getLdapSettings();
				R.value = e, J.value = {
					host: e.host ?? "",
					port: e.port ?? 389,
					ssl: e.ssl ?? !1,
					base_dn: e.base_dn ?? "",
					bind_dn: e.bind_dn ?? "",
					bind_pw: "",
					user_filter: e.user_filter ?? "",
					admin_group: e.admin_group ?? ""
				};
			} catch (e) {
				D.error(g(e, "Couldn’t load LDAP settings.", T?.locale));
			}
			q.value = !0;
		}
		function na() {
			q.value = !1, Z.value = "";
		}
		function ra() {
			let e = {
				host: J.value.host.trim(),
				port: J.value.port,
				ssl: J.value.ssl,
				base_dn: J.value.base_dn.trim(),
				bind_dn: J.value.bind_dn.trim(),
				user_filter: J.value.user_filter.trim(),
				admin_group: J.value.admin_group.trim()
			};
			return J.value.bind_pw.trim() && (e.bind_pw = J.value.bind_pw), e;
		}
		async function $() {
			if (Z.value = "", !J.value.host.trim()) Z.value = "Host is required.";
			else if (!J.value.base_dn.trim()) Z.value = "Base DN is required.";
			else {
				Y.value = !0;
				try {
					await E.saveLdapSettings(ra()), D.success("LDAP settings saved."), q.value = !1, R.value = await E.getLdapSettings(), await z();
				} catch (e) {
					Z.value = g(e, "Couldn’t save LDAP settings.", T?.locale);
				} finally {
					Y.value = !1;
				}
			}
		}
		async function ia() {
			X.value = !0;
			try {
				let e = await E.testLdapConnection(ra());
				e.success ? D.success(e.message || "Connection OK.") : D.error(e.message || "Connection failed.");
			} catch (e) {
				D.error(g(e, "LDAP connection test failed.", T?.locale));
			} finally {
				X.value = !1;
			}
		}
		return ne(() => {
			P(), z();
		}), te(N), (t, c) => (l(), i("section", rt, [
			c[40] ||= a("header", { class: "admin-integrations__head" }, [a("h1", {
				id: "integrations-heading",
				class: "admin-integrations__title"
			}, "Integrations")], -1),
			s(ue, {
				links: ie(de).integrations.links,
				details: ie(de).integrations.details,
				title: "What’s on this page"
			}, {
				default: p(() => [...c[16] ||= [
					o(" Connect Phlix to outside tools. ", -1),
					a("strong", null, "Arr sync", -1),
					o(" pulls quality-profile settings from TRaSH-Guides for Radarr/Sonarr — ", -1),
					a("strong", null, "Sync now", -1),
					o(" runs it once, and ", -1),
					a("strong", null, "Auto-sync", -1),
					o(" keeps it updated on a schedule. The ", -1),
					a("strong", null, "OIDC", -1),
					o(" and ", -1),
					a("strong", null, "LDAP", -1),
					o(" sections let people sign in with your company’s single sign-on or directory: flip a section’s switch to turn that login method on, then use ", -1),
					a("strong", null, "Configure", -1),
					o(" to enter the connection details (provider URL, client ID/secret for OIDC; host, port, base DN, and bind credentials for LDAP). ", -1),
					a("strong", null, "Test connection", -1),
					o(" in the LDAP dialog checks your settings before you ", -1),
					a("strong", null, "Save", -1),
					o(". ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("section", it, [a("div", at, [c[17] ||= a("h2", {
				id: "arr-sync-heading",
				class: "admin-integrations__section-title"
			}, "Arr sync (TRaSH-Guides)", -1), O.value ? (l(), n(le, {
				key: 0,
				tone: O.value.enabled ? "success" : "neutral"
			}, {
				default: p(() => [o(d(O.value.enabled ? "Enabled" : "Disabled"), 1)]),
				_: 1
			}, 8, ["tone"])) : r("", !0)]), a("div", ot, [k.value ? (l(), i("div", st, [s(tt, {
				variant: "text",
				lines: 3
			})])) : A.value ? (l(), n(nt, {
				key: 1,
				icon: "alert",
				title: x,
				description: A.value && A.value !== x ? A.value : void 0,
				role: "alert"
			}, {
				actions: p(() => [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: P
				}, {
					default: p(() => [...c[18] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : O.value === null ? (l(), i("p", ct, " No sync status available. ")) : (l(), i(e, { key: 3 }, [a("dl", lt, [
				c[19] ||= a("dt", { class: "admin-integrations__dt" }, "Last sync", -1),
				a("dd", ut, d(O.value.last_sync_at ?? "Never synced"), 1),
				c[20] ||= a("dt", { class: "admin-integrations__dt" }, "Auto-sync", -1),
				a("dd", dt, [s(v, {
					"model-value": O.value.enabled,
					label: O.value.enabled ? "Enabled" : "Disabled",
					"onUpdate:modelValue": ci
				}, null, 8, ["model-value", "label"])])
			]), a("div", en, [s(_, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				loading: j.value,
				onClick: si
			}, {
				default: p(() => [o(d(j.value ? "Syncing" : "Sync now"), 1)]),
				_: 1
			}, 8, ["loading"])])], 64))])]),
			a("section", tn, [c[23] ||= a("div", { class: "admin-integrations__section-head" }, [a("h2", {
				id: "auth-providers-heading",
				class: "admin-integrations__section-title"
			}, " Authentication providers ")], -1), F.value ? (l(), i("div", nn, [s(tt, {
				variant: "text",
				lines: 4
			})])) : I.value ? (l(), n(nt, {
				key: 1,
				icon: "alert",
				title: S,
				description: I.value && I.value !== S ? I.value : void 0,
				role: "alert"
			}, {
				actions: p(() => [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: z
				}, {
					default: p(() => [...c[21] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (l(), i("div", rn, [(l(), i(e, null, re(C, (e) => a("div", {
				key: e,
				class: "admin-integrations__provider"
			}, [a("div", an, [a("span", on, d(y[e]), 1), s(le, { tone: B(e) ? "success" : "neutral" }, {
				default: p(() => [o(d(B(e) ? "Enabled" : "Disabled"), 1)]),
				_: 2
			}, 1032, ["tone"])]), a("div", sn, [s(v, {
				"model-value": B(e),
				label: `Enable ${y[e]}`,
				"onUpdate:modelValue": () => ui(e, B(e))
			}, null, 8, [
				"model-value",
				"label",
				"onUpdate:modelValue"
			]), s(_, {
				variant: "outline",
				size: "sm",
				"left-icon": "settings",
				"aria-label": `Configure ${y[e]}`,
				onClick: (t) => (e === "oidc" ? di() : ta(), void 0)
			}, {
				default: p(() => [...c[22] ||= [o(" Configure ", -1)]]),
				_: 1
			}, 8, ["aria-label", "onClick"])])])), 64))]))]),
			s(et, {
				modelValue: V.value,
				"onUpdate:modelValue": c[5] ||= (e) => V.value = e,
				title: "Configure OIDC",
				onClose: K
			}, {
				footer: p(() => [s(_, {
					variant: "ghost",
					size: "sm",
					onClick: K
				}, {
					default: p(() => [...c[28] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(_, {
					variant: "solid",
					size: "sm",
					loading: U.value,
					onClick: ea
				}, {
					default: p(() => [...c[29] ||= [o("Save OIDC", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: p(() => [a("form", {
					class: "admin-integrations__form",
					onSubmit: h(ea, ["prevent"])
				}, [
					a("label", cn, [c[24] ||= a("span", { class: "admin-integrations__label" }, "Provider URL", -1), m(a("input", {
						"onUpdate:modelValue": c[0] ||= (e) => H.value.provider_url = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "https://idp.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[f, H.value.provider_url]])]),
					a("label", ln, [c[25] ||= a("span", { class: "admin-integrations__label" }, "Client ID", -1), m(a("input", {
						"onUpdate:modelValue": c[1] ||= (e) => H.value.client_id = e,
						type: "text",
						class: "admin-integrations__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[f, H.value.client_id]])]),
					a("label", un, [
						c[26] ||= a("span", { class: "admin-integrations__label" }, "Client secret", -1),
						a("span", dn, d(L.value?.configured ? "Leave blank to keep the current secret." : "Required when configuring for the first time."), 1),
						a("div", er, [m(a("input", {
							"onUpdate:modelValue": c[2] ||= (e) => H.value.client_secret = e,
							type: G.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: L.value?.configured ? "(unchanged)" : "Client secret",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, tr), [[ae, H.value.client_secret]]), s(_, {
							variant: "ghost",
							size: "sm",
							"left-icon": G.value ? "eye-off" : "eye",
							"aria-label": G.value ? "Hide secret" : "Show secret",
							onClick: c[3] ||= (e) => G.value = !G.value
						}, {
							default: p(() => [o(d(G.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					a("label", nr, [c[27] ||= a("span", { class: "admin-integrations__label" }, "Scopes", -1), m(a("input", {
						"onUpdate:modelValue": c[4] ||= (e) => H.value.scopes = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "openid profile email",
						autocomplete: "off"
					}, null, 512), [[f, H.value.scopes]])]),
					W.value ? (l(), i("p", rr, d(W.value), 1)) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(et, {
				modelValue: q.value,
				"onUpdate:modelValue": c[15] ||= (e) => q.value = e,
				title: "Configure LDAP",
				size: "lg",
				onClose: na
			}, {
				footer: p(() => [
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: na
					}, {
						default: p(() => [...c[37] ||= [o("Cancel", -1)]]),
						_: 1
					}),
					s(_, {
						variant: "outline",
						size: "sm",
						"left-icon": "settings",
						loading: X.value,
						disabled: Y.value,
						onClick: ia
					}, {
						default: p(() => [...c[38] ||= [o(" Test connection ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"]),
					s(_, {
						variant: "solid",
						size: "sm",
						loading: Y.value,
						disabled: X.value,
						onClick: $
					}, {
						default: p(() => [...c[39] ||= [o(" Save LDAP ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])
				]),
				default: p(() => [a("form", {
					class: "admin-integrations__form",
					onSubmit: h($, ["prevent"])
				}, [
					a("label", ir, [c[30] ||= a("span", { class: "admin-integrations__label" }, "Host", -1), m(a("input", {
						"onUpdate:modelValue": c[6] ||= (e) => J.value.host = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "ldap.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[f, J.value.host]])]),
					a("label", ar, [c[31] ||= a("span", { class: "admin-integrations__label" }, "Port", -1), a("input", {
						value: J.value.port,
						type: "number",
						min: "1",
						max: "65535",
						class: "admin-integrations__input",
						autocomplete: "off",
						onInput: c[7] ||= (e) => function(e) {
							let t = parseInt(e, 10);
							J.value.port = Number.isNaN(t) ? 0 : t;
						}(e.target.value)
					}, null, 40, or)]),
					s(v, {
						modelValue: J.value.ssl,
						"onUpdate:modelValue": c[8] ||= (e) => J.value.ssl = e,
						label: "Use SSL"
					}, null, 8, ["modelValue"]),
					a("label", sr, [c[32] ||= a("span", { class: "admin-integrations__label" }, "Base DN", -1), m(a("input", {
						"onUpdate:modelValue": c[9] ||= (e) => J.value.base_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "dc=example,dc=com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[f, J.value.base_dn]])]),
					a("label", cr, [c[33] ||= a("span", { class: "admin-integrations__label" }, "Bind DN", -1), m(a("input", {
						"onUpdate:modelValue": c[10] ||= (e) => J.value.bind_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admin,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[f, J.value.bind_dn]])]),
					a("label", lr, [
						c[34] ||= a("span", { class: "admin-integrations__label" }, "Bind password", -1),
						a("span", ur, d(R.value?.configured ? "Leave blank to keep the current password." : "Required when configuring for the first time."), 1),
						a("div", dr, [m(a("input", {
							"onUpdate:modelValue": c[11] ||= (e) => J.value.bind_pw = e,
							type: Q.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: R.value?.configured ? "(unchanged)" : "Bind password",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, ei), [[ae, J.value.bind_pw]]), s(_, {
							variant: "ghost",
							size: "sm",
							"left-icon": Q.value ? "eye-off" : "eye",
							"aria-label": Q.value ? "Hide password" : "Show password",
							onClick: c[12] ||= (e) => Q.value = !Q.value
						}, {
							default: p(() => [o(d(Q.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					a("label", ti, [c[35] ||= a("span", { class: "admin-integrations__label" }, "User filter", -1), m(a("input", {
						"onUpdate:modelValue": c[13] ||= (e) => J.value.user_filter = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "(uid=%s)",
						autocomplete: "off"
					}, null, 512), [[f, J.value.user_filter]])]),
					a("label", ni, [c[36] ||= a("span", { class: "admin-integrations__label" }, "Admin group DN", -1), m(a("input", {
						"onUpdate:modelValue": c[14] ||= (e) => J.value.admin_group = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admins,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[f, J.value.admin_group]])]),
					Z.value ? (l(), i("p", ri, d(Z.value), 1)) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-a811aa99"]]);
export { C as default };

//# sourceMappingURL=IntegrationsPage-DFIv2Sw6.js.map