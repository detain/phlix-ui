import { t as e } from "./client-CK5-Gw7N.js";
import { t } from "./integrations-ROA-fkXU.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-DheLYjp4.js";
import { t as r } from "./Badge-WI8cqfTf.js";
import { t as te } from "./PageHint-DW6JDPyw.js";
import { t as ne } from "./helpLinks-BiOTyPos.js";
import { t as i } from "./Button-vXcAhJq4.js";
import { t as re } from "./Modal-B8-acZLs.js";
import { t as a } from "./Switch-Fjrzr4Hv.js";
import { t as ie } from "./Skeleton-hadcC6aV.js";
import { t as ae } from "./EmptyState-BkTKUlNZ.js";
import { f as oe } from "./messages-CJrHtZON.js";
import { Fragment as se, computed as ce, createBlock as o, createCommentVNode as s, createElementBlock as c, createElementVNode as l, createTextVNode as u, createVNode as d, defineComponent as f, inject as le, onBeforeUnmount as ue, onMounted as de, openBlock as p, ref as m, renderList as fe, toDisplayString as h, unref as g, vModelDynamic as pe, vModelText as _, withCtx as v, withDirectives as y, withModifiers as b } from "vue";
// src/pages/admin/IntegrationsPage.vue?vue&type=script&setup=true&lang.ts
var me = {
	class: "admin-integrations",
	"aria-labelledby": "integrations-heading"
}, he = {
	class: "admin-integrations__section",
	"aria-labelledby": "arr-sync-heading"
}, ge = { class: "admin-integrations__section-head" }, _e = { class: "admin-integrations__card" }, ve = {
	key: 0,
	class: "admin-integrations__skel"
}, ye = {
	key: 2,
	class: "admin-integrations__empty",
	role: "status"
}, be = { class: "admin-integrations__dl" }, xe = { class: "admin-integrations__dd" }, Se = { class: "admin-integrations__dd" }, Ce = { class: "admin-integrations__card-actions" }, we = {
	class: "admin-integrations__section",
	"aria-labelledby": "auth-providers-heading"
}, Te = {
	key: 0,
	class: "admin-integrations__skel"
}, Ee = {
	key: 2,
	class: "admin-integrations__providers"
}, De = { class: "admin-integrations__provider-info" }, Oe = { class: "admin-integrations__provider-name" }, ke = { class: "admin-integrations__provider-actions" }, Ae = { class: "admin-integrations__field" }, je = { class: "admin-integrations__field" }, Me = { class: "admin-integrations__field" }, Ne = { class: "admin-integrations__hint" }, Pe = { class: "admin-integrations__password-row" }, Fe = ["type", "placeholder"], Ie = { class: "admin-integrations__field" }, Le = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, Re = { class: "admin-integrations__field" }, ze = { class: "admin-integrations__field" }, Be = ["value"], Ve = { class: "admin-integrations__field" }, He = { class: "admin-integrations__field" }, Ue = { class: "admin-integrations__field" }, We = { class: "admin-integrations__hint" }, Ge = { class: "admin-integrations__password-row" }, Ke = ["type", "placeholder"], qe = { class: "admin-integrations__field" }, Je = { class: "admin-integrations__field" }, Ye = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, Xe = 3e4, x = "openid profile email", S = "Couldn’t load sync status", C = "Couldn’t load auth providers", w = /*#__PURE__*/ oe(/* @__PURE__ */ f({
	__name: "IntegrationsPage",
	props: { client: {} },
	setup(oe) {
		let f = {
			oidc: "OIDC",
			ldap: "LDAP"
		}, w = ["oidc", "ldap"], Ze = oe, T = le("apiBase", ""), E = le("phlixConfig", null), Qe = ce(() => typeof T == "string" ? T : T?.value ?? ""), D = new t(Ze.client ?? new e({ baseUrl: Qe.value })), O = ee(), k = m(null), A = m(!0), j = m(null), M = m(!1), N = null;
		function P() {
			N !== null && (clearTimeout(N), N = null);
		}
		async function F() {
			A.value = !0, j.value = null;
			try {
				k.value = await D.getSyncStatus();
			} catch (e) {
				j.value = n(e, S, E?.locale), O.error(j.value);
			} finally {
				A.value = !1;
			}
		}
		async function $e() {
			if (M.value) return;
			M.value = !0;
			let e = !1;
			P(), N = setTimeout(() => {
				e = !0, M.value = !1, O.error("Sync timed out after 30 seconds. Check the server logs.");
			}, Xe);
			try {
				let t = await D.triggerSync();
				if (P(), e) return;
				t.success ? (O.success(t.message || "Sync complete."), await F()) : O.error(t.message || "Sync failed.");
			} catch (t) {
				if (P(), e) return;
				O.error(n(t, "Sync request failed.", E?.locale));
			} finally {
				e || (M.value = !1);
			}
		}
		async function et(e) {
			try {
				await D.setSyncEnabled(e), O.success(e ? "Auto-sync enabled." : "Auto-sync disabled."), await F();
			} catch (e) {
				O.error(n(e, "Couldn’t update sync setting.", E?.locale));
			}
		}
		let tt = m([]), I = m(!0), L = m(null), R = m(null), z = m(null);
		async function B() {
			I.value = !0, L.value = null;
			try {
				tt.value = await D.listProviders();
			} catch (e) {
				L.value = n(e, C, E?.locale), O.error(L.value);
			} finally {
				I.value = !1;
			}
		}
		function V(e) {
			return tt.value.find((t) => t.name === e)?.live === !0;
		}
		async function nt(e, t) {
			try {
				t ? (await D.disableProvider(e), O.success(`${f[e]} disabled.`)) : (await D.enableProvider(e), O.success(`${f[e]} enabled.`)), await B();
			} catch (t) {
				O.error(n(t, `Couldn’t update ${f[e]}.`, E?.locale));
			}
		}
		let H = m(!1), U = m({
			provider_url: "",
			client_id: "",
			client_secret: "",
			scopes: x
		}), W = m(!1), G = m(""), K = m(!1);
		async function rt() {
			G.value = "", K.value = !1;
			try {
				let e = await D.getOidcSettings();
				R.value = e, U.value = {
					provider_url: e.provider_url ?? "",
					client_id: e.client_id ?? "",
					client_secret: "",
					scopes: e.scopes ?? x
				};
			} catch (e) {
				O.error(n(e, "Couldn’t load OIDC settings.", E?.locale));
			}
			H.value = !0;
		}
		function it() {
			H.value = !1, G.value = "";
		}
		async function at() {
			if (G.value = "", !U.value.provider_url.trim()) G.value = "Provider URL is required.";
			else if (!U.value.client_id.trim()) G.value = "Client ID is required.";
			else {
				W.value = !0;
				try {
					let e = {
						provider_url: U.value.provider_url.trim(),
						client_id: U.value.client_id.trim(),
						scopes: U.value.scopes.trim() || x
					};
					U.value.client_secret.trim() && (e.client_secret = U.value.client_secret), await D.saveOidcSettings(e), O.success("OIDC settings saved."), H.value = !1, R.value = await D.getOidcSettings(), await B();
				} catch (e) {
					G.value = n(e, "Couldn’t save OIDC settings.", E?.locale);
				} finally {
					W.value = !1;
				}
			}
		}
		let q = m(!1), J = m({
			host: "",
			port: 389,
			ssl: !1,
			base_dn: "",
			bind_dn: "",
			bind_pw: "",
			user_filter: "",
			admin_group: ""
		}), Y = m(!1), X = m(!1), Z = m(""), Q = m(!1);
		async function ot() {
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
				};
			} catch (e) {
				O.error(n(e, "Couldn’t load LDAP settings.", E?.locale));
			}
			q.value = !0;
		}
		function st() {
			q.value = !1, Z.value = "";
		}
		function ct() {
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
					await D.saveLdapSettings(ct()), O.success("LDAP settings saved."), q.value = !1, z.value = await D.getLdapSettings(), await B();
				} catch (e) {
					Z.value = n(e, "Couldn’t save LDAP settings.", E?.locale);
				} finally {
					Y.value = !1;
				}
			}
		}
		async function lt() {
			X.value = !0;
			try {
				let e = await D.testLdapConnection(ct());
				e.success ? O.success(e.message || "Connection OK.") : O.error(e.message || "Connection failed.");
			} catch (e) {
				O.error(n(e, "LDAP connection test failed.", E?.locale));
			} finally {
				X.value = !1;
			}
		}
		function ut(e) {
			let t = parseInt(e, 10);
			J.value.port = Number.isNaN(t) ? 0 : t;
		}
		function dt(e) {
			e === "oidc" ? rt() : ot();
		}
		return de(() => {
			F(), B();
		}), ue(P), (e, t) => (p(), c("section", me, [
			t[40] ||= l("header", { class: "admin-integrations__head" }, [l("h1", {
				id: "integrations-heading",
				class: "admin-integrations__title"
			}, "Integrations")], -1),
			d(te, {
				links: g(ne).integrations.links,
				details: g(ne).integrations.details,
				title: "What’s on this page"
			}, {
				default: v(() => [...t[16] ||= [
					u(" Connect Phlix to outside tools. ", -1),
					l("strong", null, "Arr sync", -1),
					u(" pulls quality-profile settings from TRaSH-Guides for Radarr/Sonarr — ", -1),
					l("strong", null, "Sync now", -1),
					u(" runs it once, and ", -1),
					l("strong", null, "Auto-sync", -1),
					u(" keeps it updated on a schedule. The ", -1),
					l("strong", null, "OIDC", -1),
					u(" and ", -1),
					l("strong", null, "LDAP", -1),
					u(" sections let people sign in with your company's single-sign-on or directory: flip a section's switch to turn that login method on, then use ", -1),
					l("strong", null, "Configure", -1),
					u(" to enter the connection details (provider URL, client ID/secret for OIDC; host, port, base DN, and bind credentials for LDAP). ", -1),
					l("strong", null, "Test connection", -1),
					u(" in the LDAP dialog checks your settings before you ", -1),
					l("strong", null, "Save", -1),
					u(". ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			l("section", he, [l("div", ge, [t[17] ||= l("h2", {
				id: "arr-sync-heading",
				class: "admin-integrations__section-title"
			}, "Arr sync (TRaSH-Guides)", -1), k.value ? (p(), o(r, {
				key: 0,
				tone: k.value.enabled ? "success" : "neutral"
			}, {
				default: v(() => [u(h(k.value.enabled ? "Enabled" : "Disabled"), 1)]),
				_: 1
			}, 8, ["tone"])) : s("", !0)]), l("div", _e, [A.value ? (p(), c("div", ve, [d(ie, {
				variant: "text",
				lines: 3
			})])) : j.value ? (p(), o(ae, {
				key: 1,
				icon: "alert",
				title: S,
				description: j.value && j.value !== S ? j.value : void 0
			}, {
				actions: v(() => [d(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: F
				}, {
					default: v(() => [...t[18] ||= [u("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : k.value === null ? (p(), c("p", ye, " No sync status available. ")) : (p(), c(se, { key: 3 }, [l("dl", be, [
				t[19] ||= l("dt", { class: "admin-integrations__dt" }, "Last sync", -1),
				l("dd", xe, h(k.value.last_sync_at ?? "Never synced"), 1),
				t[20] ||= l("dt", { class: "admin-integrations__dt" }, "Auto-sync", -1),
				l("dd", Se, [d(a, {
					"model-value": k.value.enabled,
					label: k.value.enabled ? "Enabled" : "Disabled",
					"onUpdate:modelValue": et
				}, null, 8, ["model-value", "label"])])
			]), l("div", Ce, [d(i, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				loading: M.value,
				onClick: $e
			}, {
				default: v(() => [u(h(M.value ? "Syncing" : "Sync now"), 1)]),
				_: 1
			}, 8, ["loading"])])], 64))])]),
			l("section", we, [t[23] ||= l("div", { class: "admin-integrations__section-head" }, [l("h2", {
				id: "auth-providers-heading",
				class: "admin-integrations__section-title"
			}, " Authentication providers ")], -1), I.value ? (p(), c("div", Te, [d(ie, {
				variant: "text",
				lines: 4
			})])) : L.value ? (p(), o(ae, {
				key: 1,
				icon: "alert",
				title: C,
				description: L.value && L.value !== C ? L.value : void 0
			}, {
				actions: v(() => [d(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: B
				}, {
					default: v(() => [...t[21] ||= [u("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (p(), c("div", Ee, [(p(), c(se, null, fe(w, (e) => l("div", {
				key: e,
				class: "admin-integrations__provider"
			}, [l("div", De, [l("span", Oe, h(f[e]), 1), d(r, { tone: V(e) ? "success" : "neutral" }, {
				default: v(() => [u(h(V(e) ? "Enabled" : "Disabled"), 1)]),
				_: 2
			}, 1032, ["tone"])]), l("div", ke, [d(a, {
				"model-value": V(e),
				label: `Enable ${f[e]}`,
				"onUpdate:modelValue": () => nt(e, V(e))
			}, null, 8, [
				"model-value",
				"label",
				"onUpdate:modelValue"
			]), d(i, {
				variant: "outline",
				size: "sm",
				"left-icon": "settings",
				"aria-label": `Configure ${f[e]}`,
				onClick: (t) => dt(e)
			}, {
				default: v(() => [...t[22] ||= [u(" Configure ", -1)]]),
				_: 1
			}, 8, ["aria-label", "onClick"])])])), 64))]))]),
			d(re, {
				modelValue: H.value,
				"onUpdate:modelValue": t[5] ||= (e) => H.value = e,
				title: "Configure OIDC",
				onClose: it
			}, {
				footer: v(() => [d(i, {
					variant: "ghost",
					size: "sm",
					onClick: it
				}, {
					default: v(() => [...t[28] ||= [u("Cancel", -1)]]),
					_: 1
				}), d(i, {
					variant: "solid",
					size: "sm",
					loading: W.value,
					onClick: at
				}, {
					default: v(() => [...t[29] ||= [u("Save OIDC", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [l("form", {
					class: "admin-integrations__form",
					onSubmit: b(at, ["prevent"])
				}, [
					l("label", Ae, [t[24] ||= l("span", { class: "admin-integrations__label" }, "Provider URL", -1), y(l("input", {
						"onUpdate:modelValue": t[0] ||= (e) => U.value.provider_url = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "https://idp.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[_, U.value.provider_url]])]),
					l("label", je, [t[25] ||= l("span", { class: "admin-integrations__label" }, "Client ID", -1), y(l("input", {
						"onUpdate:modelValue": t[1] ||= (e) => U.value.client_id = e,
						type: "text",
						class: "admin-integrations__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[_, U.value.client_id]])]),
					l("label", Me, [
						t[26] ||= l("span", { class: "admin-integrations__label" }, "Client secret", -1),
						l("span", Ne, h(R.value?.configured ? "Leave blank to keep the current secret." : "Required when configuring for the first time."), 1),
						l("div", Pe, [y(l("input", {
							"onUpdate:modelValue": t[2] ||= (e) => U.value.client_secret = e,
							type: K.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: R.value?.configured ? "(unchanged)" : "Client secret",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, Fe), [[pe, U.value.client_secret]]), d(i, {
							variant: "ghost",
							size: "sm",
							"left-icon": K.value ? "eye-off" : "eye",
							"aria-label": K.value ? "Hide secret" : "Show secret",
							onClick: t[3] ||= (e) => K.value = !K.value
						}, {
							default: v(() => [u(h(K.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					l("label", Ie, [t[27] ||= l("span", { class: "admin-integrations__label" }, "Scopes", -1), y(l("input", {
						"onUpdate:modelValue": t[4] ||= (e) => U.value.scopes = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "openid profile email",
						autocomplete: "off"
					}, null, 512), [[_, U.value.scopes]])]),
					G.value ? (p(), c("p", Le, h(G.value), 1)) : s("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			d(re, {
				modelValue: q.value,
				"onUpdate:modelValue": t[15] ||= (e) => q.value = e,
				title: "Configure LDAP",
				size: "lg",
				onClose: st
			}, {
				footer: v(() => [
					d(i, {
						variant: "ghost",
						size: "sm",
						onClick: st
					}, {
						default: v(() => [...t[37] ||= [u("Cancel", -1)]]),
						_: 1
					}),
					d(i, {
						variant: "outline",
						size: "sm",
						"left-icon": "settings",
						loading: X.value,
						disabled: Y.value,
						onClick: lt
					}, {
						default: v(() => [...t[38] ||= [u(" Test connection ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"]),
					d(i, {
						variant: "solid",
						size: "sm",
						loading: Y.value,
						disabled: X.value,
						onClick: $
					}, {
						default: v(() => [...t[39] ||= [u(" Save LDAP ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])
				]),
				default: v(() => [l("form", {
					class: "admin-integrations__form",
					onSubmit: b($, ["prevent"])
				}, [
					l("label", Re, [t[30] ||= l("span", { class: "admin-integrations__label" }, "Host", -1), y(l("input", {
						"onUpdate:modelValue": t[6] ||= (e) => J.value.host = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "ldap.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[_, J.value.host]])]),
					l("label", ze, [t[31] ||= l("span", { class: "admin-integrations__label" }, "Port", -1), l("input", {
						value: J.value.port,
						type: "number",
						min: "1",
						max: "65535",
						class: "admin-integrations__input",
						autocomplete: "off",
						onInput: t[7] ||= (e) => ut(e.target.value)
					}, null, 40, Be)]),
					d(a, {
						modelValue: J.value.ssl,
						"onUpdate:modelValue": t[8] ||= (e) => J.value.ssl = e,
						label: "Use SSL"
					}, null, 8, ["modelValue"]),
					l("label", Ve, [t[32] ||= l("span", { class: "admin-integrations__label" }, "Base DN", -1), y(l("input", {
						"onUpdate:modelValue": t[9] ||= (e) => J.value.base_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "dc=example,dc=com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[_, J.value.base_dn]])]),
					l("label", He, [t[33] ||= l("span", { class: "admin-integrations__label" }, "Bind DN", -1), y(l("input", {
						"onUpdate:modelValue": t[10] ||= (e) => J.value.bind_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admin,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[_, J.value.bind_dn]])]),
					l("label", Ue, [
						t[34] ||= l("span", { class: "admin-integrations__label" }, "Bind password", -1),
						l("span", We, h(z.value?.configured ? "Leave blank to keep the current password." : "Required when configuring for the first time."), 1),
						l("div", Ge, [y(l("input", {
							"onUpdate:modelValue": t[11] ||= (e) => J.value.bind_pw = e,
							type: Q.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: z.value?.configured ? "(unchanged)" : "Bind password",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, Ke), [[pe, J.value.bind_pw]]), d(i, {
							variant: "ghost",
							size: "sm",
							"left-icon": Q.value ? "eye-off" : "eye",
							"aria-label": Q.value ? "Hide password" : "Show password",
							onClick: t[12] ||= (e) => Q.value = !Q.value
						}, {
							default: v(() => [u(h(Q.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					l("label", qe, [t[35] ||= l("span", { class: "admin-integrations__label" }, "User filter", -1), y(l("input", {
						"onUpdate:modelValue": t[13] ||= (e) => J.value.user_filter = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "(uid=%s)",
						autocomplete: "off"
					}, null, 512), [[_, J.value.user_filter]])]),
					l("label", Je, [t[36] ||= l("span", { class: "admin-integrations__label" }, "Admin group DN", -1), y(l("input", {
						"onUpdate:modelValue": t[14] ||= (e) => J.value.admin_group = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admins,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[_, J.value.admin_group]])]),
					Z.value ? (p(), c("p", Ye, h(Z.value), 1)) : s("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-ff82e673"]]);
export { w as default };

//# sourceMappingURL=IntegrationsPage-CuZ2_IQK.js.map