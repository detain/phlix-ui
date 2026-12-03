import { t as e } from "./client-CeOWigCl.js";
import { t } from "./integrations-DyvjogUp.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-D3U4fL0a.js";
import { t as te } from "./Badge-Ig175Oq8.js";
import { t as ne } from "./PageHint-C5JRxIfZ.js";
import { t as re } from "./helpLinks-Bdocw1Yg.js";
import { t as r } from "./Button-BL2R8l_1.js";
import { t as ie } from "./Modal-riQDi8kI.js";
import { t as i } from "./Switch-xzyOIQ1p.js";
import { t as ae } from "./Skeleton-DZ88oZf2.js";
import { t as oe } from "./EmptyState-Bb6NljWZ.js";
import { f as a } from "./messages-DJWXoUr6.js";
import { Fragment as o, computed as se, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineComponent as p, inject as ce, onBeforeUnmount as le, onMounted as ue, openBlock as m, ref as h, renderList as de, toDisplayString as g, unref as _, vModelDynamic as v, vModelText as y, withCtx as b, withDirectives as x, withModifiers as fe } from "vue";
// src/pages/admin/IntegrationsPage.vue?vue&type=script&setup=true&lang.ts
var pe = {
	class: "admin-integrations",
	"aria-labelledby": "integrations-heading"
}, me = {
	class: "admin-integrations__section",
	"aria-labelledby": "arr-sync-heading"
}, he = { class: "admin-integrations__section-head" }, ge = { class: "admin-integrations__card" }, _e = {
	key: 0,
	class: "admin-integrations__skel"
}, ve = {
	key: 2,
	class: "admin-integrations__empty",
	role: "status"
}, ye = { class: "admin-integrations__dl" }, be = { class: "admin-integrations__dd" }, xe = { class: "admin-integrations__dd" }, Se = { class: "admin-integrations__card-actions" }, Ce = {
	class: "admin-integrations__section",
	"aria-labelledby": "auth-providers-heading"
}, we = {
	key: 0,
	class: "admin-integrations__skel"
}, Te = {
	key: 2,
	class: "admin-integrations__providers"
}, Ee = { class: "admin-integrations__provider-info" }, De = { class: "admin-integrations__provider-name" }, Oe = { class: "admin-integrations__provider-actions" }, ke = { class: "admin-integrations__field" }, Ae = { class: "admin-integrations__field" }, je = { class: "admin-integrations__field" }, Me = { class: "admin-integrations__hint" }, Ne = { class: "admin-integrations__password-row" }, Pe = ["type", "placeholder"], Fe = { class: "admin-integrations__field" }, Ie = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, Le = { class: "admin-integrations__field" }, Re = { class: "admin-integrations__field" }, ze = ["value"], Be = { class: "admin-integrations__field" }, Ve = { class: "admin-integrations__field" }, He = { class: "admin-integrations__field" }, Ue = { class: "admin-integrations__hint" }, We = { class: "admin-integrations__password-row" }, Ge = ["type", "placeholder"], Ke = { class: "admin-integrations__field" }, qe = { class: "admin-integrations__field" }, Je = {
	key: 0,
	class: "admin-integrations__error",
	role: "alert"
}, Ye = 3e4, S = "openid profile email", C = /*#__PURE__*/ a(/* @__PURE__ */ p({
	__name: "IntegrationsPage",
	props: { client: {} },
	setup(a) {
		let p = {
			oidc: "OIDC",
			ldap: "LDAP"
		}, C = ["oidc", "ldap"], Xe = a, w = ce("apiBase", ""), T = ce("phlixConfig", null), Ze = se(() => typeof w == "string" ? w : w?.value ?? ""), E = new t(Xe.client ?? new e({ baseUrl: Ze.value })), D = ee(), O = h(null), k = h(!0), A = h(null), j = h(!1), M = null;
		function N() {
			M !== null && (clearTimeout(M), M = null);
		}
		async function P() {
			k.value = !0, A.value = null;
			try {
				O.value = await E.getSyncStatus();
			} catch (e) {
				A.value = n(e, "Failed to load sync status.", T?.locale), D.error(A.value);
			} finally {
				k.value = !1;
			}
		}
		async function Qe() {
			if (j.value) return;
			j.value = !0;
			let e = !1;
			N(), M = setTimeout(() => {
				e = !0, j.value = !1, D.error("Sync timed out after 30 seconds. Check the server logs.");
			}, Ye);
			try {
				let t = await E.triggerSync();
				if (N(), e) return;
				t.success ? (D.success(t.message || "Sync complete."), await P()) : D.error(t.message || "Sync failed.");
			} catch (t) {
				if (N(), e) return;
				D.error(n(t, "Sync request failed.", T?.locale));
			} finally {
				e || (j.value = !1);
			}
		}
		async function $e(e) {
			try {
				await E.setSyncEnabled(e), D.success(e ? "Auto-sync enabled." : "Auto-sync disabled."), await P();
			} catch (e) {
				D.error(n(e, "Failed to update sync setting.", T?.locale));
			}
		}
		let et = h([]), F = h(!0), I = h(null), L = h(null), R = h(null);
		async function z() {
			F.value = !0, I.value = null;
			try {
				et.value = await E.listProviders();
			} catch (e) {
				I.value = n(e, "Failed to load auth providers.", T?.locale), D.error(I.value);
			} finally {
				F.value = !1;
			}
		}
		function B(e) {
			return et.value.find((t) => t.name === e)?.live === !0;
		}
		async function tt(e, t) {
			try {
				t ? (await E.disableProvider(e), D.success(`${p[e]} disabled.`)) : (await E.enableProvider(e), D.success(`${p[e]} enabled.`)), await z();
			} catch (t) {
				D.error(n(t, `Failed to update ${p[e]}.`, T?.locale));
			}
		}
		let V = h(!1), H = h({
			provider_url: "",
			client_id: "",
			client_secret: "",
			scopes: S
		}), U = h(!1), W = h(""), G = h(!1);
		async function nt() {
			W.value = "", G.value = !1;
			try {
				let e = await E.getOidcSettings();
				L.value = e, H.value = {
					provider_url: e.provider_url ?? "",
					client_id: e.client_id ?? "",
					client_secret: "",
					scopes: e.scopes ?? S
				};
			} catch (e) {
				D.error(n(e, "Failed to load OIDC settings.", T?.locale));
			}
			V.value = !0;
		}
		function rt() {
			V.value = !1, W.value = "";
		}
		async function K() {
			if (W.value = "", !H.value.provider_url.trim()) W.value = "Provider URL is required.";
			else if (!H.value.client_id.trim()) W.value = "Client ID is required.";
			else {
				U.value = !0;
				try {
					let e = {
						provider_url: H.value.provider_url.trim(),
						client_id: H.value.client_id.trim(),
						scopes: H.value.scopes.trim() || S
					};
					H.value.client_secret.trim() && (e.client_secret = H.value.client_secret), await E.saveOidcSettings(e), D.success("OIDC settings saved."), V.value = !1, L.value = await E.getOidcSettings(), await z();
				} catch (e) {
					W.value = n(e, "Failed to save OIDC settings.", T?.locale);
				} finally {
					U.value = !1;
				}
			}
		}
		let q = h(!1), J = h({
			host: "",
			port: 389,
			ssl: !1,
			base_dn: "",
			bind_dn: "",
			bind_pw: "",
			user_filter: "",
			admin_group: ""
		}), Y = h(!1), X = h(!1), Z = h(""), Q = h(!1);
		async function it() {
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
				D.error(n(e, "Failed to load LDAP settings.", T?.locale));
			}
			q.value = !0;
		}
		function at() {
			q.value = !1, Z.value = "";
		}
		function ot() {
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
					await E.saveLdapSettings(ot()), D.success("LDAP settings saved."), q.value = !1, R.value = await E.getLdapSettings(), await z();
				} catch (e) {
					Z.value = n(e, "Failed to save LDAP settings.", T?.locale);
				} finally {
					Y.value = !1;
				}
			}
		}
		async function st() {
			X.value = !0;
			try {
				let e = await E.testLdapConnection(ot());
				e.success ? D.success(e.message || "Connection OK.") : D.error(e.message || "Connection failed.");
			} catch (e) {
				D.error(n(e, "LDAP connection test failed.", T?.locale));
			} finally {
				X.value = !1;
			}
		}
		function ct(e) {
			let t = parseInt(e, 10);
			J.value.port = Number.isNaN(t) ? 0 : t;
		}
		function lt(e) {
			e === "oidc" ? nt() : it();
		}
		return ue(() => {
			P(), z();
		}), le(N), (e, t) => (m(), l("section", pe, [
			t[40] ||= u("header", { class: "admin-integrations__head" }, [u("h1", {
				id: "integrations-heading",
				class: "admin-integrations__title"
			}, "Integrations")], -1),
			f(ne, {
				links: _(re).integrations.links,
				details: _(re).integrations.details,
				title: "What’s on this page"
			}, {
				default: b(() => [...t[16] ||= [
					d(" Connect Phlix to outside tools. ", -1),
					u("strong", null, "Arr sync", -1),
					d(" pulls quality-profile settings from TRaSH-Guides for Radarr/Sonarr — ", -1),
					u("strong", null, "Sync now", -1),
					d(" runs it once, and ", -1),
					u("strong", null, "Auto-sync", -1),
					d(" keeps it updated on a schedule. The ", -1),
					u("strong", null, "OIDC", -1),
					d(" and ", -1),
					u("strong", null, "LDAP", -1),
					d(" sections let people sign in with your company's single-sign-on or directory: flip a section's switch to turn that login method on, then use ", -1),
					u("strong", null, "Configure", -1),
					d(" to enter the connection details (provider URL, client ID/secret for OIDC; host, port, base DN, and bind credentials for LDAP). ", -1),
					u("strong", null, "Test connection", -1),
					d(" in the LDAP dialog checks your settings before you ", -1),
					u("strong", null, "Save", -1),
					d(". ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			u("section", me, [u("div", he, [t[17] ||= u("h2", {
				id: "arr-sync-heading",
				class: "admin-integrations__section-title"
			}, "Arr sync (TRaSH-Guides)", -1), O.value ? (m(), s(te, {
				key: 0,
				tone: O.value.enabled ? "success" : "neutral"
			}, {
				default: b(() => [d(g(O.value.enabled ? "Enabled" : "Disabled"), 1)]),
				_: 1
			}, 8, ["tone"])) : c("", !0)]), u("div", ge, [k.value ? (m(), l("div", _e, [f(ae, {
				variant: "text",
				lines: 3
			})])) : A.value ? (m(), s(oe, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load sync status",
				description: A.value
			}, {
				actions: b(() => [f(r, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: P
				}, {
					default: b(() => [...t[18] ||= [d("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : O.value === null ? (m(), l("p", ve, " No sync status available. ")) : (m(), l(o, { key: 3 }, [u("dl", ye, [
				t[19] ||= u("dt", { class: "admin-integrations__dt" }, "Last sync", -1),
				u("dd", be, g(O.value.last_sync_at ?? "Never synced"), 1),
				t[20] ||= u("dt", { class: "admin-integrations__dt" }, "Auto-sync", -1),
				u("dd", xe, [f(i, {
					"model-value": O.value.enabled,
					label: O.value.enabled ? "Enabled" : "Disabled",
					"onUpdate:modelValue": $e
				}, null, 8, ["model-value", "label"])])
			]), u("div", Se, [f(r, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				loading: j.value,
				onClick: Qe
			}, {
				default: b(() => [d(g(j.value ? "Syncing" : "Sync now"), 1)]),
				_: 1
			}, 8, ["loading"])])], 64))])]),
			u("section", Ce, [t[23] ||= u("div", { class: "admin-integrations__section-head" }, [u("h2", {
				id: "auth-providers-heading",
				class: "admin-integrations__section-title"
			}, " Authentication providers ")], -1), F.value ? (m(), l("div", we, [f(ae, {
				variant: "text",
				lines: 4
			})])) : I.value ? (m(), s(oe, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load auth providers",
				description: I.value
			}, {
				actions: b(() => [f(r, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: z
				}, {
					default: b(() => [...t[21] ||= [d("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (m(), l("div", Te, [(m(), l(o, null, de(C, (e) => u("div", {
				key: e,
				class: "admin-integrations__provider"
			}, [u("div", Ee, [u("span", De, g(p[e]), 1), f(te, { tone: B(e) ? "success" : "neutral" }, {
				default: b(() => [d(g(B(e) ? "Enabled" : "Disabled"), 1)]),
				_: 2
			}, 1032, ["tone"])]), u("div", Oe, [f(i, {
				"model-value": B(e),
				label: `Enable ${p[e]}`,
				"onUpdate:modelValue": () => tt(e, B(e))
			}, null, 8, [
				"model-value",
				"label",
				"onUpdate:modelValue"
			]), f(r, {
				variant: "outline",
				size: "sm",
				"left-icon": "settings",
				"aria-label": `Configure ${p[e]}`,
				onClick: (t) => lt(e)
			}, {
				default: b(() => [...t[22] ||= [d(" Configure ", -1)]]),
				_: 1
			}, 8, ["aria-label", "onClick"])])])), 64))]))]),
			f(ie, {
				modelValue: V.value,
				"onUpdate:modelValue": t[5] ||= (e) => V.value = e,
				title: "Configure OIDC",
				onClose: rt
			}, {
				footer: b(() => [f(r, {
					variant: "ghost",
					size: "sm",
					onClick: rt
				}, {
					default: b(() => [...t[28] ||= [d("Cancel", -1)]]),
					_: 1
				}), f(r, {
					variant: "solid",
					size: "sm",
					loading: U.value,
					onClick: K
				}, {
					default: b(() => [...t[29] ||= [d("Save OIDC", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: b(() => [u("form", {
					class: "admin-integrations__form",
					onSubmit: fe(K, ["prevent"])
				}, [
					u("label", ke, [t[24] ||= u("span", { class: "admin-integrations__label" }, "Provider URL", -1), x(u("input", {
						"onUpdate:modelValue": t[0] ||= (e) => H.value.provider_url = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "https://idp.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[y, H.value.provider_url]])]),
					u("label", Ae, [t[25] ||= u("span", { class: "admin-integrations__label" }, "Client ID", -1), x(u("input", {
						"onUpdate:modelValue": t[1] ||= (e) => H.value.client_id = e,
						type: "text",
						class: "admin-integrations__input",
						autocomplete: "off",
						required: ""
					}, null, 512), [[y, H.value.client_id]])]),
					u("label", je, [
						t[26] ||= u("span", { class: "admin-integrations__label" }, "Client secret", -1),
						u("span", Me, g(L.value?.configured ? "Leave blank to keep the current secret." : "Required when configuring for the first time."), 1),
						u("div", Ne, [x(u("input", {
							"onUpdate:modelValue": t[2] ||= (e) => H.value.client_secret = e,
							type: G.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: L.value?.configured ? "(unchanged)" : "Client secret",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, Pe), [[v, H.value.client_secret]]), f(r, {
							variant: "ghost",
							size: "sm",
							"left-icon": G.value ? "eye-off" : "eye",
							"aria-label": G.value ? "Hide secret" : "Show secret",
							onClick: t[3] ||= (e) => G.value = !G.value
						}, {
							default: b(() => [d(g(G.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					u("label", Fe, [t[27] ||= u("span", { class: "admin-integrations__label" }, "Scopes", -1), x(u("input", {
						"onUpdate:modelValue": t[4] ||= (e) => H.value.scopes = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "openid profile email",
						autocomplete: "off"
					}, null, 512), [[y, H.value.scopes]])]),
					W.value ? (m(), l("p", Ie, g(W.value), 1)) : c("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			f(ie, {
				modelValue: q.value,
				"onUpdate:modelValue": t[15] ||= (e) => q.value = e,
				title: "Configure LDAP",
				size: "lg",
				onClose: at
			}, {
				footer: b(() => [
					f(r, {
						variant: "ghost",
						size: "sm",
						onClick: at
					}, {
						default: b(() => [...t[37] ||= [d("Cancel", -1)]]),
						_: 1
					}),
					f(r, {
						variant: "outline",
						size: "sm",
						"left-icon": "settings",
						loading: X.value,
						disabled: Y.value,
						onClick: st
					}, {
						default: b(() => [...t[38] ||= [d(" Test connection ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"]),
					f(r, {
						variant: "solid",
						size: "sm",
						loading: Y.value,
						disabled: X.value,
						onClick: $
					}, {
						default: b(() => [...t[39] ||= [d(" Save LDAP ", -1)]]),
						_: 1
					}, 8, ["loading", "disabled"])
				]),
				default: b(() => [u("form", {
					class: "admin-integrations__form",
					onSubmit: fe($, ["prevent"])
				}, [
					u("label", Le, [t[30] ||= u("span", { class: "admin-integrations__label" }, "Host", -1), x(u("input", {
						"onUpdate:modelValue": t[6] ||= (e) => J.value.host = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "ldap.example.com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[y, J.value.host]])]),
					u("label", Re, [t[31] ||= u("span", { class: "admin-integrations__label" }, "Port", -1), u("input", {
						value: J.value.port,
						type: "number",
						min: "1",
						max: "65535",
						class: "admin-integrations__input",
						autocomplete: "off",
						onInput: t[7] ||= (e) => ct(e.target.value)
					}, null, 40, ze)]),
					f(i, {
						modelValue: J.value.ssl,
						"onUpdate:modelValue": t[8] ||= (e) => J.value.ssl = e,
						label: "Use SSL"
					}, null, 8, ["modelValue"]),
					u("label", Be, [t[32] ||= u("span", { class: "admin-integrations__label" }, "Base DN", -1), x(u("input", {
						"onUpdate:modelValue": t[9] ||= (e) => J.value.base_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "dc=example,dc=com",
						autocomplete: "off",
						required: ""
					}, null, 512), [[y, J.value.base_dn]])]),
					u("label", Ve, [t[33] ||= u("span", { class: "admin-integrations__label" }, "Bind DN", -1), x(u("input", {
						"onUpdate:modelValue": t[10] ||= (e) => J.value.bind_dn = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admin,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[y, J.value.bind_dn]])]),
					u("label", He, [
						t[34] ||= u("span", { class: "admin-integrations__label" }, "Bind password", -1),
						u("span", Ue, g(R.value?.configured ? "Leave blank to keep the current password." : "Required when configuring for the first time."), 1),
						u("div", We, [x(u("input", {
							"onUpdate:modelValue": t[11] ||= (e) => J.value.bind_pw = e,
							type: Q.value ? "text" : "password",
							class: "admin-integrations__input",
							placeholder: R.value?.configured ? "(unchanged)" : "Bind password",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other"
						}, null, 8, Ge), [[v, J.value.bind_pw]]), f(r, {
							variant: "ghost",
							size: "sm",
							"left-icon": Q.value ? "eye-off" : "eye",
							"aria-label": Q.value ? "Hide password" : "Show password",
							onClick: t[12] ||= (e) => Q.value = !Q.value
						}, {
							default: b(() => [d(g(Q.value ? "Hide" : "Show"), 1)]),
							_: 1
						}, 8, ["left-icon", "aria-label"])])
					]),
					u("label", Ke, [t[35] ||= u("span", { class: "admin-integrations__label" }, "User filter", -1), x(u("input", {
						"onUpdate:modelValue": t[13] ||= (e) => J.value.user_filter = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "(uid=%s)",
						autocomplete: "off"
					}, null, 512), [[y, J.value.user_filter]])]),
					u("label", qe, [t[36] ||= u("span", { class: "admin-integrations__label" }, "Admin group DN", -1), x(u("input", {
						"onUpdate:modelValue": t[14] ||= (e) => J.value.admin_group = e,
						type: "text",
						class: "admin-integrations__input",
						placeholder: "cn=admins,dc=example,dc=com",
						autocomplete: "off"
					}, null, 512), [[y, J.value.admin_group]])]),
					Z.value ? (m(), l("p", Je, g(Z.value), 1)) : c("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-c6f70988"]]);
export { C as default };

//# sourceMappingURL=IntegrationsPage-CBYZK_3L.js.map