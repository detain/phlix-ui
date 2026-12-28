import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onBeforeUnmount as ee, onMounted as te, openBlock as u, ref as d, renderList as ne, toDisplayString as f, unref as re, vModelDynamic as p, vModelText as m, withCtx as h, withDirectives as g, withModifiers as ie } from "vue";
import { t as ae } from "./client-rwzPLkyt.js";
import { t as oe } from "./integrations-DkEs79uD.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-45dNZS2d.js";
import { t as ce } from "./Badge-u0QdzKlo.js";
import { t as le } from "./PageHint-DL2folj6.js";
import { t as ue } from "./helpLinks-CN9XVFOD.js";
import { t as v } from "./Button-n-RtX8oL.js";
import { t as de } from "./Modal-SGE3zlRf.js";
import { t as y } from "./Switch-Bgy2FZNh.js";
import { t as et } from "./Skeleton-C0omMph1.js";
import { t as b } from "./EmptyState-DV5LJXhi.js";
import { f as x } from "./messages-CGC3Uf5_.js";
// src/pages/admin/IntegrationsPage.vue?vue&type=script&setup=true&lang.ts
var tt = {
	class: "admin-integrations",
	"aria-labelledby": "integrations-heading"
}, nt = {
	class: "admin-integrations__section",
	"aria-labelledby": "arr-sync-heading"
}, rt = { class: "admin-integrations__section-head" }, it = { class: "admin-integrations__card" }, at = {
	key: 0,
	class: "admin-integrations__skel"
}, ot = {
	key: 2,
	class: "admin-integrations__empty",
	role: "status"
}, st = { class: "admin-integrations__dl" }, ct = { class: "admin-integrations__dd" }, lt = { class: "admin-integrations__dd" }, ut = { class: "admin-integrations__card-actions" }, dt = {
	class: "admin-integrations__section",
	"aria-labelledby": "auth-providers-heading"
}, en = {
	key: 0,
	class: "admin-integrations__skel"
}, tn = {
	key: 2,
	class: "admin-integrations__providers"
}, nn = { class: "admin-integrations__provider-info" }, rn = { class: "admin-integrations__provider-name" }, an = { class: "admin-integrations__provider-actions" }, on = { class: "admin-integrations__field" }, sn = { class: "admin-integrations__field" }, cn = { class: "admin-integrations__field" }, ln = { class: "admin-integrations__hint" }, un = { class: "admin-integrations__password-row" }, dn = ["type", "placeholder"], er = { class: "admin-integrations__field" }, tr = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, nr = { class: "admin-integrations__field" }, rr = { class: "admin-integrations__field" }, ir = ["value"], ar = { class: "admin-integrations__field" }, or = { class: "admin-integrations__field" }, sr = { class: "admin-integrations__field" }, cr = { class: "admin-integrations__hint" }, lr = { class: "admin-integrations__password-row" }, ur = ["type", "placeholder"], dr = { class: "admin-integrations__field" }, ei = { class: "admin-integrations__field" }, ti = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, ni = 3e4, S = "Couldn’t load sync status", C = "Couldn’t load auth providers", w = /*#__PURE__*/ x(/* @__PURE__ */ c({
	__name: "IntegrationsPage",
	props: { client: {} },
	setup(c) {
		let x = {
			oidc: "OIDC",
			ldap: "LDAP"
		}, w = ["oidc", "ldap"], ri = c, T = l("apiBase", ""), E = l("phlixConfig", null), ii = t(() => typeof T == "string" ? T : T?.value ?? ""), D = new oe(ri.client ?? new ae({ baseUrl: ii.value })), O = se(), k = d(null), A = d(!0), j = d(null), M = d(!1), N = null;
		function P() {
			N !== null && (clearTimeout(N), N = null);
		}
		async function F() {
			A.value = !0, j.value = null;
			try {
				k.value = await D.getSyncStatus();
			} catch (e) {
				j.value = _(e, S, E?.locale), O.error(j.value);
			} finally {
				A.value = !1;
			}
		}
		async function ai() {
			if (M.value) return;
			M.value = !0;
			let e = !1;
			P(), N = setTimeout(() => {
				e = !0, M.value = !1, O.error("Sync timed out after 30 seconds. Check the server logs.");
			}, ni);
			try {
				let t = await D.triggerSync();
				if (P(), e) return;
				t.success ? (O.success(t.message || "Sync complete."), await F()) : O.error(t.message || "Sync failed.");
			} catch (t) {
				if (P(), e) return;
				O.error(_(t, "Sync request failed.", E?.locale));
			} finally {
				e || (M.value = !1);
			}
		}
		async function oi(e) {
			try {
				await D.setSyncEnabled(e), O.success(e ? "Auto-sync enabled." : "Auto-sync disabled."), await F();
			} catch (e) {
				O.error(_(e, "Couldn’t update sync setting.", E?.locale));
			}
		}
		let si = d([]), I = d(!0), L = d(null), R = d(null), z = d(null);
		async function B() {
			I.value = !0, L.value = null;
			try {
				si.value = await D.listProviders();
			} catch (e) {
				L.value = _(e, C, E?.locale), O.error(L.value);
			} finally {
				I.value = !1;
			}
		}
		function V(e) {
			return si.value.find((t) => t.name === e)?.live === !0;
		}
		async function ci(e, t) {
			try {
				t ? (await D.disableProvider(e), O.success(`${x[e]} disabled.`)) : (await D.enableProvider(e), O.success(`${x[e]} enabled.`)), await B();
			} catch (t) {
				O.error(_(t, `Couldn’t update ${x[e]}.`, E?.locale));
			}
		}
		let H = d(!1), U = d({
			provider_url: "",
			client_id: "",
			client_secret: "",
			scopes: ""
		}), W = d(!1), G = d(""), K = d(!1);
		async function li() {
			G.value = "", K.value = !1;
			try {
				let e = await D.getOidcSettings();
				R.value = e, U.value = {
					provider_url: e.provider_url ?? "",
					client_id: e.client_id ?? "",
					client_secret: "",
					scopes: e.scopes ?? ""
				}, H.value = !0;
			} catch (e) {
				O.error(_(e, "Couldn’t load OIDC settings.", E?.locale));
			}
		}
		function ui() {
			H.value = !1, G.value = "", R.value = null;
		}
		function di() {
			let e = R.value, t = {
				provider_url: U.value.provider_url.trim(),
				client_id: U.value.client_id.trim()
			}, n = U.value.scopes.trim();
			return e && n === (e.scopes ?? "") || (t.scopes = n), U.value.client_secret.trim() && (t.client_secret = U.value.client_secret), t;
		}
		async function ea() {
			if (G.value = "", !U.value.provider_url.trim()) G.value = "Provider URL is required.";
			else if (!U.value.client_id.trim()) G.value = "Client ID is required.";
			else {
				W.value = !0;
				try {
					await D.saveOidcSettings(di()), O.success("OIDC settings saved."), H.value = !1, R.value = await D.getOidcSettings(), await B();
				} catch (e) {
					G.value = _(e, "Couldn’t save OIDC settings.", E?.locale);
				} finally {
					W.value = !1;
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
		async function ta() {
			Z.value = "", Q.value = !1;
			try {
				let e = await D.getLdapSettings();
				z.value = e, J.value = {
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
				O.error(_(e, "Couldn’t load LDAP settings.", E?.locale));
			}
		}
		function na() {
			q.value = !1, Z.value = "", z.value = null;
		}
		function ra() {
			let e = z.value, t = J.value, n = {
				host: t.host.trim(),
				base_dn: t.base_dn.trim()
			};
			return e && t.port === (e.port ?? 389) || (n.port = t.port), e && t.ssl === (e.ssl ?? !1) || (n.ssl = t.ssl), e && t.bind_dn.trim() === (e.bind_dn ?? "") || (n.bind_dn = t.bind_dn.trim()), t.bind_pw.trim() && (n.bind_pw = t.bind_pw), e && t.user_filter.trim() === (e.user_filter ?? "") || (n.user_filter = t.user_filter.trim()), e && t.admin_group.trim() === (e.admin_group ?? "") || (n.admin_group = t.admin_group.trim()), n;
		}
		function ia() {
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
					await D.saveLdapSettings(ra()), O.success("LDAP settings saved."), q.value = !1, z.value = await D.getLdapSettings(), await B();
				} catch (e) {
					Z.value = _(e, "Couldn’t save LDAP settings.", E?.locale);
				} finally {
					Y.value = !1;
				}
			}
		}
		async function aa() {
			X.value = !0;
			try {
				let e = await D.testLdapConnection(ia());
				e.success ? O.success(e.message || "Connection OK.") : O.error(e.message || "Connection failed.");
			} catch (e) {
				O.error(_(e, "LDAP connection test failed.", E?.locale));
			} finally {
				X.value = !1;
			}
		}
		return te(() => {
			F(), B();
		}), ee(P), (t, c) => (u(), i("section", tt, [
			c[40] ||= a("header", { class: "admin-integrations__head" }, [a("h1", {
				id: "integrations-heading",
				class: "admin-integrations__title"
			}, "Integrations")], -1),
			s(le, {
				links: re(ue).integrations.links,
				details: re(ue).integrations.details,
				title: "What’s on this page"
			}, {
				default: h(() => [...c[16] ||= [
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
			a("section", nt, [a("div", rt, [c[17] ||= a("h2", {
				id: "arr-sync-heading",
				class: "admin-integrations__section-title"
			}, "Arr sync (TRaSH-Guides)", -1), k.value ? (u(), n(ce, {
				key: 0,
				tone: k.value.enabled ? "success" : "neutral"
			}, {
				default: h(() => [o(f(k.value.enabled ? "Enabled" : "Disabled"), 1)]),
				_: 1
			}, 8, ["tone"])) : r("", !0)]), a("div", it, [A.value ? (u(), i("div", at, [s(et, {
				variant: "text",
				lines: 3
			})])) : j.value ? (u(), n(b, {
				key: 1,
				icon: "alert",
				title: S,
				description: j.value && j.value !== S ? j.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: F
				}, {
					default: h(() => [...c[18] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : k.value === null ? (u(), i("p", ot, " No sync status available. ")) : (u(), i(e, { key: 3 }, [a("dl", st, [
				c[19] ||= a("dt", { class: "admin-integrations__dt" }, "Last sync", -1),
				a("dd", ct, f(k.value.last_sync_at ?? "Never synced"), 1),
				c[20] ||= a("dt", { class: "admin-integrations__dt" }, "Auto-sync", -1),
				a("dd", lt, [s(y, {
					"model-value": k.value.enabled,
					label: k.value.enabled ? "Enabled" : "Disabled",
					"onUpdate:modelValue": oi
				}, null, 8, ["model-value", "label"])])
			]), a("div", ut, [s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				loading: M.value,
				onClick: ai
			}, {
				default: h(() => [o(f(M.value ? "Syncing" : "Sync now"), 1)]),
				_: 1
			}, 8, ["loading"])])], 64))])]),
			a("section", dt, [c[23] ||= a("div", { class: "admin-integrations__section-head" }, [a("h2", {
				id: "auth-providers-heading",
				class: "admin-integrations__section-title"
			}, " Authentication providers ")], -1), I.value ? (u(), i("div", en, [s(et, {
				variant: "text",
				lines: 4
			})])) : L.value ? (u(), n(b, {
				key: 1,
				icon: "alert",
				title: C,
				description: L.value && L.value !== C ? L.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: B
				}, {
					default: h(() => [...c[21] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (u(), i("div", tn, [(u(), i(e, null, ne(w, (e) => a("div", {
				key: e,
				class: "admin-integrations__provider"
			}, [a("div", nn, [a("span", rn, f(x[e]), 1), s(ce, { tone: V(e) ? "success" : "neutral" }, {
				default: h(() => [o(f(V(e) ? "Enabled" : "Disabled"), 1)]),
				_: 2
			}, 1032, ["tone"])]), a("div", an, [s(y, {
				"model-value": V(e),
				label: `Enable ${x[e]}`,
				"onUpdate:modelValue": () => ci(e, V(e))
			}, null, 8, [
				"model-value",
				"label",
				"onUpdate:modelValue"
			]), s(v, {
				variant: "outline",
				size: "sm",
				"left-icon": "settings",
				"aria-label": `Configure ${x[e]}`,
				onClick: (t) => (e === "oidc" ? li() : ta(), void 0)
			}, {
				default: h(() => [...c[22] ||= [o(" Configure ", -1)]]),
				_: 1
			}, 8, ["aria-label", "onClick"])])])), 64))]))]),
			s(de, {
				modelValue: H.value,
				"onUpdate:modelValue": c[5] ||= (e) => H.value = e,
				title: "Configure OIDC",
				onClose: ui
			}, {
				footer: h(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: ui
				}, {
					default: h(() => [...c[28] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: W.value,
					onClick: ea
				}, {
					default: h(() => [...c[29] ||= [o("Save OIDC", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "admin-integrations__form",
					onSubmit: ie(ea, ["prevent"])
				}, [
					a("label", on, [c[24] ||= a("span", { class: "admin-integrations__label" }, "Provider URL", -1), g(a("input", {
						"onUpdate:modelValue": c[0] ||= (e) => U.value.provider_url = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "https://idp.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[m, U.value.provider_url]])]),
					a("label", sn, [c[25] ||= a("span", { class: "admin-integrations__label" }, "Client ID", -1), g(a("input", {
						"onUpdate:modelValue": c[1] ||= (e) => U.value.client_id = e,
						type: "text",
						class: "admin-integrations__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[m, U.value.client_id]])]),
					a("label", cn, [
						c[26] ||= a("span", { class: "admin-integrations__label" }, "Client secret", -1),
						a("span", ln, f(R.value?.configured ? "Leave blank to keep the current secret." : "Required when configuring for the first time."), 1),
						a("div", un, [g(a("input", {
							"onUpdate:modelValue": c[2] ||= (e) => U.value.client_secret = e,
							type: K.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: R.value?.configured ? "(unchanged)" : "Client secret",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, dn), [[p, U.value.client_secret]]), s(v, {
							variant: "ghost",
							size: "sm",
							"left-icon": K.value ? "eye-off" : "eye",
							"aria-label": K.value ? "Hide secret" : "Show secret",
							onClick: c[3] ||= (e) => K.value = !K.value
						}, {
							default: h(() => [o(f(K.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					a("label", er, [c[27] ||= a("span", { class: "admin-integrations__label" }, "Scopes", -1), g(a("input", {
						"onUpdate:modelValue": c[4] ||= (e) => U.value.scopes = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "openid profile email",
						autocomplete: "off"
					}, null, 512), [[m, U.value.scopes]])]),
					G.value ? (u(), i("p", tr, f(G.value), 1)) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(de, {
				modelValue: q.value,
				"onUpdate:modelValue": c[15] ||= (e) => q.value = e,
				title: "Configure LDAP",
				size: "lg",
				onClose: na
			}, {
				footer: h(() => [
					s(v, {
						variant: "ghost",
						size: "sm",
						onClick: na
					}, {
						default: h(() => [...c[37] ||= [o("Cancel", -1)]]),
						_: 1
					}),
					s(v, {
						variant: "outline",
						size: "sm",
						"left-icon": "settings",
						loading: X.value,
						disabled: Y.value,
						onClick: aa
					}, {
						default: h(() => [...c[38] ||= [o(" Test connection ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"]),
					s(v, {
						variant: "solid",
						size: "sm",
						loading: Y.value,
						disabled: X.value,
						onClick: $
					}, {
						default: h(() => [...c[39] ||= [o(" Save LDAP ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])
				]),
				default: h(() => [a("form", {
					class: "admin-integrations__form",
					onSubmit: ie($, ["prevent"])
				}, [
					a("label", nr, [c[30] ||= a("span", { class: "admin-integrations__label" }, "Host", -1), g(a("input", {
						"onUpdate:modelValue": c[6] ||= (e) => J.value.host = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "ldap.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[m, J.value.host]])]),
					a("label", rr, [c[31] ||= a("span", { class: "admin-integrations__label" }, "Port", -1), a("input", {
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
					}, null, 40, ir)]),
					s(y, {
						modelValue: J.value.ssl,
						"onUpdate:modelValue": c[8] ||= (e) => J.value.ssl = e,
						label: "Use SSL"
					}, null, 8, ["modelValue"]),
					a("label", ar, [c[32] ||= a("span", { class: "admin-integrations__label" }, "Base DN", -1), g(a("input", {
						"onUpdate:modelValue": c[9] ||= (e) => J.value.base_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "dc=example,dc=com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[m, J.value.base_dn]])]),
					a("label", or, [c[33] ||= a("span", { class: "admin-integrations__label" }, "Bind DN", -1), g(a("input", {
						"onUpdate:modelValue": c[10] ||= (e) => J.value.bind_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admin,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[m, J.value.bind_dn]])]),
					a("label", sr, [
						c[34] ||= a("span", { class: "admin-integrations__label" }, "Bind password", -1),
						a("span", cr, f(z.value?.configured ? "Leave blank to keep the current password." : "Required when configuring for the first time."), 1),
						a("div", lr, [g(a("input", {
							"onUpdate:modelValue": c[11] ||= (e) => J.value.bind_pw = e,
							type: Q.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: z.value?.configured ? "(unchanged)" : "Bind password",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, ur), [[p, J.value.bind_pw]]), s(v, {
							variant: "ghost",
							size: "sm",
							"left-icon": Q.value ? "eye-off" : "eye",
							"aria-label": Q.value ? "Hide password" : "Show password",
							onClick: c[12] ||= (e) => Q.value = !Q.value
						}, {
							default: h(() => [o(f(Q.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					a("label", dr, [c[35] ||= a("span", { class: "admin-integrations__label" }, "User filter", -1), g(a("input", {
						"onUpdate:modelValue": c[13] ||= (e) => J.value.user_filter = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "(uid=%s)",
						autocomplete: "off"
					}, null, 512), [[m, J.value.user_filter]])]),
					a("label", ei, [c[36] ||= a("span", { class: "admin-integrations__label" }, "Admin group DN", -1), g(a("input", {
						"onUpdate:modelValue": c[14] ||= (e) => J.value.admin_group = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admins,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[m, J.value.admin_group]])]),
					Z.value ? (u(), i("p", ti, f(Z.value), 1)) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-8ca4aeab"]]);
export { w as default };

//# sourceMappingURL=IntegrationsPage-Wi9STEoM.js.map