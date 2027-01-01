import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onBeforeUnmount as ee, onMounted as te, openBlock as u, ref as d, renderList as ne, toDisplayString as f, unref as re, vModelDynamic as ie, vModelText as p, withCtx as m, withDirectives as h, withModifiers as ae } from "vue";
import { t as oe } from "./client-8Rvw_Gil.js";
import { t as se } from "./integrations-DczV7XGs.js";
import { t as ce } from "./useToastStore-C-q9iRWV.js";
import { r as g } from "./wireErrors-5kOR09Rr.js";
import { t as _ } from "./Badge-CU4oiu5A.js";
import { t as le } from "./PageHint-BbbBoHH9.js";
import { t as ue } from "./helpLinks-CN9XVFOD.js";
import { t as v } from "./Button-CvISsL1K.js";
import { t as de } from "./Modal-BLKec4Vt.js";
import { t as y } from "./Switch-VowvPqLp.js";
import { t as et } from "./Skeleton-BYvmo4Wh.js";
import { t as tt } from "./EmptyState-C0b6xKuh.js";
import { t as b } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/IntegrationsPage.vue?vue&type=script&setup=true&lang.ts
var nt = {
	class: "admin-integrations",
	"aria-labelledby": "integrations-heading"
}, rt = {
	class: "admin-integrations__section",
	"aria-labelledby": "arr-sync-heading"
}, it = { class: "admin-integrations__section-head" }, at = { class: "admin-integrations__card" }, ot = {
	key: 0,
	class: "admin-integrations__skel"
}, st = {
	key: 2,
	class: "admin-integrations__empty",
	role: "status"
}, ct = { class: "admin-integrations__dl" }, lt = { class: "admin-integrations__dd" }, ut = { class: "admin-integrations__dd" }, dt = { class: "admin-integrations__card-actions" }, en = {
	class: "admin-integrations__section",
	"aria-labelledby": "auth-providers-heading"
}, tn = {
	key: 0,
	class: "admin-integrations__skel"
}, nn = {
	key: 2,
	class: "admin-integrations__providers"
}, rn = { class: "admin-integrations__provider-info" }, an = { class: "admin-integrations__provider-name" }, on = { class: "admin-integrations__provider-actions" }, sn = { class: "admin-integrations__field" }, cn = { class: "admin-integrations__field" }, ln = { class: "admin-integrations__field" }, un = { class: "admin-integrations__hint" }, dn = { class: "admin-integrations__password-row" }, er = ["type", "placeholder"], tr = { class: "admin-integrations__field" }, nr = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, rr = { class: "admin-integrations__field" }, ir = { class: "admin-integrations__field" }, ar = ["value"], or = { class: "admin-integrations__field" }, sr = { class: "admin-integrations__field" }, cr = { class: "admin-integrations__field" }, lr = { class: "admin-integrations__hint" }, ur = { class: "admin-integrations__password-row" }, dr = ["type", "placeholder"], ei = { class: "admin-integrations__field" }, ti = { class: "admin-integrations__field" }, ni = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, ri = 3e4, x = "Couldn’t load sync status", S = "Couldn’t load auth providers", ii = /*#__PURE__*/ b(/* @__PURE__ */ c({
	__name: "IntegrationsPage",
	props: { client: {} },
	setup(c) {
		let b = {
			oidc: "OIDC",
			ldap: "LDAP"
		}, ii = ["oidc", "ldap"], ai = c, C = l("apiBase", ""), w = l("phlixConfig", null), oi = t(() => typeof C == "string" ? C : C?.value ?? ""), T = new se(ai.client ?? new oe({ baseUrl: oi.value })), E = ce(), D = d(null), O = d(!0), k = d(null), A = d(!1), j = null;
		function M() {
			j !== null && (clearTimeout(j), j = null);
		}
		async function N() {
			O.value = !0, k.value = null;
			try {
				D.value = await T.getSyncStatus();
			} catch (e) {
				k.value = g(e, x, w?.locale), E.error(k.value);
			} finally {
				O.value = !1;
			}
		}
		async function si() {
			if (A.value) return;
			A.value = !0;
			let e = !1;
			M(), j = setTimeout(() => {
				e = !0, A.value = !1, E.error("Sync timed out after 30 seconds. Check the server logs.");
			}, ri);
			try {
				let t = await T.triggerSync();
				if (M(), e) return;
				t.success ? (E.success(t.message || "Sync complete."), await N()) : E.error(t.message || "Sync failed.");
			} catch (t) {
				if (M(), e) return;
				E.error(g(t, "Sync request failed.", w?.locale));
			} finally {
				e || (A.value = !1);
			}
		}
		let P = d(null);
		async function ci(e) {
			if (P.value === null) {
				P.value = "sync";
				try {
					await T.setSyncEnabled(e), E.success(e ? "Auto-sync enabled." : "Auto-sync disabled."), await N();
				} catch (e) {
					E.error(g(e, "Couldn’t update sync setting.", w?.locale));
				} finally {
					P.value = null;
				}
			}
		}
		let li = d([]), F = d(!0), I = d(null), L = d(null), R = d(null);
		async function z() {
			F.value = !0, I.value = null;
			try {
				li.value = await T.listProviders();
			} catch (e) {
				I.value = g(e, S, w?.locale), E.error(I.value);
			} finally {
				F.value = !1;
			}
		}
		function B(e) {
			return li.value.find((t) => t.name === e)?.live === !0;
		}
		async function ui(e, t) {
			if (P.value === null) {
				P.value = e;
				try {
					t ? (await T.disableProvider(e), E.success(`${b[e]} disabled.`)) : (await T.enableProvider(e), E.success(`${b[e]} enabled.`)), await z();
				} catch (t) {
					E.error(g(t, `Couldn’t update ${b[e]}.`, w?.locale));
				} finally {
					P.value = null;
				}
			}
		}
		let V = d(!1), H = d({
			provider_url: "",
			client_id: "",
			client_secret: "",
			scopes: ""
		}), U = d(!1), W = d(""), G = d(!1);
		async function di() {
			W.value = "", G.value = !1;
			try {
				let e = await T.getOidcSettings();
				L.value = e, H.value = {
					provider_url: e.provider_url ?? "",
					client_id: e.client_id ?? "",
					client_secret: "",
					scopes: e.scopes ?? ""
				}, V.value = !0;
			} catch (e) {
				E.error(g(e, "Couldn’t load OIDC settings.", w?.locale));
			}
		}
		function K() {
			V.value = !1, W.value = "", L.value = null;
		}
		function ea() {
			let e = L.value, t = {
				provider_url: H.value.provider_url.trim(),
				client_id: H.value.client_id.trim()
			}, n = H.value.scopes.trim();
			return e && n === (e.scopes ?? "") || (t.scopes = n), H.value.client_secret.trim() && (t.client_secret = H.value.client_secret), t;
		}
		async function ta() {
			if (W.value = "", !H.value.provider_url.trim()) W.value = "Provider URL is required.";
			else if (!H.value.client_id.trim()) W.value = "Client ID is required.";
			else {
				U.value = !0;
				try {
					await T.saveOidcSettings(ea()), E.success("OIDC settings saved."), V.value = !1, L.value = await T.getOidcSettings(), await z();
				} catch (e) {
					W.value = g(e, "Couldn’t save OIDC settings.", w?.locale);
				} finally {
					U.value = !1;
				}
			}
		}
		let q = d(!1), J = d({
			host: "",
			port: 389,
			ssl: !1,
			base_dn: "",
			bind_dn: "",
			bind_pw: "",
			user_filter: "",
			admin_group: ""
		}), Y = d(!1), X = d(!1), Z = d(""), Q = d(!1);
		async function na() {
			Z.value = "", Q.value = !1;
			try {
				let e = await T.getLdapSettings();
				R.value = e, J.value = {
					host: e.host ?? "",
					port: e.port ?? 389,
					ssl: e.ssl ?? !1,
					base_dn: e.base_dn ?? "",
					bind_dn: e.bind_dn ?? "",
					bind_pw: "",
					user_filter: e.user_filter ?? "",
					admin_group: e.admin_group ?? ""
				}, q.value = !0;
			} catch (e) {
				E.error(g(e, "Couldn’t load LDAP settings.", w?.locale));
			}
		}
		function ra() {
			q.value = !1, Z.value = "", R.value = null;
		}
		function ia() {
			let e = R.value, t = J.value, n = {
				host: t.host.trim(),
				base_dn: t.base_dn.trim()
			};
			return e && t.port === (e.port ?? 389) || (n.port = t.port), e && t.ssl === (e.ssl ?? !1) || (n.ssl = t.ssl), e && t.bind_dn.trim() === (e.bind_dn ?? "") || (n.bind_dn = t.bind_dn.trim()), t.bind_pw.trim() && (n.bind_pw = t.bind_pw), e && t.user_filter.trim() === (e.user_filter ?? "") || (n.user_filter = t.user_filter.trim()), e && t.admin_group.trim() === (e.admin_group ?? "") || (n.admin_group = t.admin_group.trim()), n;
		}
		function aa() {
			let e = J.value, t = {
				host: e.host.trim(),
				port: e.port,
				ssl: e.ssl,
				base_dn: e.base_dn.trim(),
				bind_dn: e.bind_dn.trim(),
				user_filter: e.user_filter.trim(),
				admin_group: e.admin_group.trim()
			};
			return e.bind_pw.trim() && (t.bind_pw = e.bind_pw), t;
		}
		async function $() {
			if (Z.value = "", !J.value.host.trim()) Z.value = "Host is required.";
			else if (!J.value.base_dn.trim()) Z.value = "Base DN is required.";
			else {
				Y.value = !0;
				try {
					await T.saveLdapSettings(ia()), E.success("LDAP settings saved."), q.value = !1, R.value = await T.getLdapSettings(), await z();
				} catch (e) {
					Z.value = g(e, "Couldn’t save LDAP settings.", w?.locale);
				} finally {
					Y.value = !1;
				}
			}
		}
		async function oa() {
			X.value = !0;
			try {
				let e = await T.testLdapConnection(aa());
				e.success ? E.success(e.message || "Connection OK.") : E.error(e.message || "Connection failed.");
			} catch (e) {
				E.error(g(e, "LDAP connection test failed.", w?.locale));
			} finally {
				X.value = !1;
			}
		}
		return te(() => {
			N(), z();
		}), ee(M), (t, c) => (u(), i("section", nt, [
			c[40] ||= a("header", { class: "admin-integrations__head" }, [a("h1", {
				id: "integrations-heading",
				class: "admin-integrations__title"
			}, "Integrations")], -1),
			s(le, {
				links: re(ue).integrations.links,
				details: re(ue).integrations.details,
				title: "What’s on this page"
			}, {
				default: m(() => [...c[16] ||= [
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
			a("section", rt, [a("div", it, [c[17] ||= a("h2", {
				id: "arr-sync-heading",
				class: "admin-integrations__section-title"
			}, "Arr sync (TRaSH-Guides)", -1), D.value ? (u(), n(_, {
				key: 0,
				tone: D.value.enabled ? "success" : "neutral"
			}, {
				default: m(() => [o(f(D.value.enabled ? "Enabled" : "Disabled"), 1)]),
				_: 1
			}, 8, ["tone"])) : r("", !0)]), a("div", at, [O.value ? (u(), i("div", ot, [s(et, {
				variant: "text",
				lines: 3
			})])) : k.value ? (u(), n(tt, {
				key: 1,
				icon: "alert",
				title: x,
				description: k.value && k.value !== x ? k.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: N
				}, {
					default: m(() => [...c[18] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : D.value === null ? (u(), i("p", st, " No sync status available. ")) : (u(), i(e, { key: 3 }, [a("dl", ct, [
				c[19] ||= a("dt", { class: "admin-integrations__dt" }, "Last sync", -1),
				a("dd", lt, f(D.value.last_sync_at ?? "Never synced"), 1),
				c[20] ||= a("dt", { class: "admin-integrations__dt" }, "Auto-sync", -1),
				a("dd", ut, [s(y, {
					"model-value": D.value.enabled,
					label: D.value.enabled ? "Enabled" : "Disabled",
					disabled: P.value === "sync",
					"onUpdate:modelValue": ci
				}, null, 8, [
					"model-value",
					"label",
					"disabled"
				])])
			]), a("div", dt, [s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				loading: A.value,
				onClick: si
			}, {
				default: m(() => [o(f(A.value ? "Syncing" : "Sync now"), 1)]),
				_: 1
			}, 8, ["loading"])])], 64))])]),
			a("section", en, [c[23] ||= a("div", { class: "admin-integrations__section-head" }, [a("h2", {
				id: "auth-providers-heading",
				class: "admin-integrations__section-title"
			}, " Authentication providers ")], -1), F.value ? (u(), i("div", tn, [s(et, {
				variant: "text",
				lines: 4
			})])) : I.value ? (u(), n(tt, {
				key: 1,
				icon: "alert",
				title: S,
				description: I.value && I.value !== S ? I.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: z
				}, {
					default: m(() => [...c[21] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (u(), i("div", nn, [(u(), i(e, null, ne(ii, (e) => a("div", {
				key: e,
				class: "admin-integrations__provider"
			}, [a("div", rn, [a("span", an, f(b[e]), 1), s(_, { tone: B(e) ? "success" : "neutral" }, {
				default: m(() => [o(f(B(e) ? "Enabled" : "Disabled"), 1)]),
				_: 2
			}, 1032, ["tone"])]), a("div", on, [s(y, {
				"model-value": B(e),
				label: `Enable ${b[e]}`,
				disabled: P.value === e,
				"onUpdate:modelValue": () => ui(e, B(e))
			}, null, 8, [
				"model-value",
				"label",
				"disabled",
				"onUpdate:modelValue"
			]), s(v, {
				variant: "outline",
				size: "sm",
				"left-icon": "settings",
				"aria-label": `Configure ${b[e]}`,
				onClick: (t) => (e === "oidc" ? di() : na(), void 0)
			}, {
				default: m(() => [...c[22] ||= [o(" Configure ", -1)]]),
				_: 1
			}, 8, ["aria-label", "onClick"])])])), 64))]))]),
			s(de, {
				modelValue: V.value,
				"onUpdate:modelValue": c[5] ||= (e) => V.value = e,
				title: "Configure OIDC",
				onClose: K
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: K
				}, {
					default: m(() => [...c[28] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: U.value,
					onClick: ta
				}, {
					default: m(() => [...c[29] ||= [o("Save OIDC", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("form", {
					class: "admin-integrations__form",
					onSubmit: ae(ta, ["prevent"])
				}, [
					a("label", sn, [c[24] ||= a("span", { class: "admin-integrations__label" }, "Provider URL", -1), h(a("input", {
						"onUpdate:modelValue": c[0] ||= (e) => H.value.provider_url = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "https://idp.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[p, H.value.provider_url]])]),
					a("label", cn, [c[25] ||= a("span", { class: "admin-integrations__label" }, "Client ID", -1), h(a("input", {
						"onUpdate:modelValue": c[1] ||= (e) => H.value.client_id = e,
						type: "text",
						class: "admin-integrations__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[p, H.value.client_id]])]),
					a("label", ln, [
						c[26] ||= a("span", { class: "admin-integrations__label" }, "Client secret", -1),
						a("span", un, f(L.value?.configured ? "Leave blank to keep the current secret." : "Required when configuring for the first time."), 1),
						a("div", dn, [h(a("input", {
							"onUpdate:modelValue": c[2] ||= (e) => H.value.client_secret = e,
							type: G.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: L.value?.configured ? "(unchanged)" : "Client secret",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, er), [[ie, H.value.client_secret]]), s(v, {
							variant: "ghost",
							size: "sm",
							"left-icon": G.value ? "eye-off" : "eye",
							"aria-label": G.value ? "Hide secret" : "Show secret",
							onClick: c[3] ||= (e) => G.value = !G.value
						}, {
							default: m(() => [o(f(G.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					a("label", tr, [c[27] ||= a("span", { class: "admin-integrations__label" }, "Scopes", -1), h(a("input", {
						"onUpdate:modelValue": c[4] ||= (e) => H.value.scopes = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "openid profile email",
						autocomplete: "off"
					}, null, 512), [[p, H.value.scopes]])]),
					W.value ? (u(), i("p", nr, f(W.value), 1)) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(de, {
				modelValue: q.value,
				"onUpdate:modelValue": c[15] ||= (e) => q.value = e,
				title: "Configure LDAP",
				size: "lg",
				onClose: ra
			}, {
				footer: m(() => [
					s(v, {
						variant: "ghost",
						size: "sm",
						onClick: ra
					}, {
						default: m(() => [...c[37] ||= [o("Cancel", -1)]]),
						_: 1
					}),
					s(v, {
						variant: "outline",
						size: "sm",
						"left-icon": "settings",
						loading: X.value,
						disabled: Y.value,
						onClick: oa
					}, {
						default: m(() => [...c[38] ||= [o(" Test connection ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"]),
					s(v, {
						variant: "solid",
						size: "sm",
						loading: Y.value,
						disabled: X.value,
						onClick: $
					}, {
						default: m(() => [...c[39] ||= [o(" Save LDAP ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])
				]),
				default: m(() => [a("form", {
					class: "admin-integrations__form",
					onSubmit: ae($, ["prevent"])
				}, [
					a("label", rr, [c[30] ||= a("span", { class: "admin-integrations__label" }, "Host", -1), h(a("input", {
						"onUpdate:modelValue": c[6] ||= (e) => J.value.host = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "ldap.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[p, J.value.host]])]),
					a("label", ir, [c[31] ||= a("span", { class: "admin-integrations__label" }, "Port", -1), a("input", {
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
					}, null, 40, ar)]),
					s(y, {
						modelValue: J.value.ssl,
						"onUpdate:modelValue": c[8] ||= (e) => J.value.ssl = e,
						label: "Use SSL"
					}, null, 8, ["modelValue"]),
					a("label", or, [c[32] ||= a("span", { class: "admin-integrations__label" }, "Base DN", -1), h(a("input", {
						"onUpdate:modelValue": c[9] ||= (e) => J.value.base_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "dc=example,dc=com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[p, J.value.base_dn]])]),
					a("label", sr, [c[33] ||= a("span", { class: "admin-integrations__label" }, "Bind DN", -1), h(a("input", {
						"onUpdate:modelValue": c[10] ||= (e) => J.value.bind_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admin,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[p, J.value.bind_dn]])]),
					a("label", cr, [
						c[34] ||= a("span", { class: "admin-integrations__label" }, "Bind password", -1),
						a("span", lr, f(R.value?.configured ? "Leave blank to keep the current password." : "Required when configuring for the first time."), 1),
						a("div", ur, [h(a("input", {
							"onUpdate:modelValue": c[11] ||= (e) => J.value.bind_pw = e,
							type: Q.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: R.value?.configured ? "(unchanged)" : "Bind password",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, dr), [[ie, J.value.bind_pw]]), s(v, {
							variant: "ghost",
							size: "sm",
							"left-icon": Q.value ? "eye-off" : "eye",
							"aria-label": Q.value ? "Hide password" : "Show password",
							onClick: c[12] ||= (e) => Q.value = !Q.value
						}, {
							default: m(() => [o(f(Q.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					a("label", ei, [c[35] ||= a("span", { class: "admin-integrations__label" }, "User filter", -1), h(a("input", {
						"onUpdate:modelValue": c[13] ||= (e) => J.value.user_filter = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "(uid=%s)",
						autocomplete: "off"
					}, null, 512), [[p, J.value.user_filter]])]),
					a("label", ti, [c[36] ||= a("span", { class: "admin-integrations__label" }, "Admin group DN", -1), h(a("input", {
						"onUpdate:modelValue": c[14] ||= (e) => J.value.admin_group = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admins,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[p, J.value.admin_group]])]),
					Z.value ? (u(), i("p", ni, f(Z.value), 1)) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-2d5f3444"]]);
export { ii as default };

//# sourceMappingURL=IntegrationsPage-VEqHP3el.js.map