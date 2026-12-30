import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as ee, onMounted as te, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as ne, vModelDynamic as re, vModelText as ie, watch as ae, withCtx as m, withDirectives as oe, withModifiers as se } from "vue";
import { N as ce, t as le } from "./client-C4QuD_p4.js";
import { i as ue, r as de, t as et } from "./plugins-NLiIarwg.js";
import { t as tt } from "./useToastStore-C-q9iRWV.js";
import { r as h } from "./wireErrors-DDd5aW8l.js";
import { n as nt, t as rt } from "./Icon-CkPyiVbe.js";
import { t as g } from "./Badge-D8IkWnLr.js";
import { t as it } from "./PageHint-D_n8wNcD.js";
import { t as at } from "./helpLinks-CN9XVFOD.js";
import { t as _ } from "./Button-CuF_qgrT.js";
import { t as v } from "./Modal-aTg1zwBx.js";
import { t as ot } from "./Switch-BLSeq7yU.js";
import { t as st } from "./Select-DfBH7ZJa.js";
import { t as ct } from "./Skeleton-C0xAhLqP.js";
import { t as lt } from "./EmptyState-CWbF6ybR.js";
import { t as ut } from "./HelpText-8bUh1rWb.js";
import { c as dt } from "./messages-rwAML7s7.js";
import { t as en } from "./safeHref-DBJvnC9v.js";
import { t as tn } from "./useSequencedFetch-CL2OpUsD.js";
// src/pages/admin/PluginsPage.vue?vue&type=script&setup=true&lang.ts
var nn = {
	class: "admin-plugins",
	"aria-labelledby": "plugins-heading"
}, rn = { class: "admin-plugins__head" }, an = { class: "admin-plugins__head-actions" }, on = {
	class: "admin-plugins__sources",
	"aria-label": "Catalog sources"
}, sn = ["href"], cn = [
	"disabled",
	"aria-label",
	"onClick"
], ln = {
	key: 0,
	class: "admin-plugins__channel",
	role: "group",
	"aria-label": "Catalog release channel"
}, un = { class: "admin-plugins__channel-row" }, dn = {
	key: 1,
	class: "admin-plugins__install-error",
	role: "alert"
}, er = { class: "admin-plugins__install-error-body" }, tr = {
	key: 2,
	class: "admin-plugins__install-error",
	role: "alert"
}, nr = { class: "admin-plugins__install-error-body" }, rr = {
	key: 3,
	class: "admin-plugins__skel"
}, ir = {
	key: 1,
	class: "admin-plugins__grid",
	"aria-label": "Catalog plugins"
}, ar = { class: "admin-plugins__card-head" }, or = { class: "admin-plugins__card-title" }, sr = { class: "admin-plugins__card-badges" }, cr = {
	key: 0,
	class: "admin-plugins__card-summary"
}, lr = {
	key: 1,
	class: "admin-plugins__card-theme-note"
}, ur = {
	key: 2,
	class: "admin-plugins__card-tags"
}, dr = { class: "admin-plugins__card-actions" }, ei = ["href"], ti = {
	key: 5,
	class: "admin-plugins__orphans",
	"aria-labelledby": "orphans-heading"
}, ni = { class: "admin__table-wrap" }, ri = {
	class: "admin-plugins__table",
	"aria-label": "Other installed plugins"
}, ii = { class: "admin-plugins__mono" }, ai = { class: "admin-plugins__actions" }, oi = { class: "admin-plugins__field" }, si = { class: "admin-plugins__field" }, ci = {
	key: 0,
	class: "admin-plugins__skel"
}, li = {
	key: 1,
	class: "admin-plugins__config-body",
	"aria-live": "polite"
}, ui = {
	key: 0,
	class: "admin-plugins__redirect"
}, di = ["id"], ea = { class: "admin-plugins__redirect-row" }, ta = { class: "admin-plugins__redirect-value" }, na = {
	class: "admin-plugins__visually-hidden",
	role: "status"
}, ra = {
	key: 0,
	class: "admin-plugins__config-error",
	role: "alert"
}, ia = ["for"], aa = {
	key: 0,
	class: "admin-plugins__req",
	"aria-hidden": "true",
	title: "Required"
}, oa = {
	key: 1,
	class: "admin-plugins__optional"
}, sa = { class: "admin-plugins__secret-row" }, ca = [
	"id",
	"onUpdate:modelValue",
	"type",
	"autocomplete",
	"data-lpignore",
	"data-1p-ignore",
	"data-bwignore",
	"data-form-type",
	"placeholder",
	"disabled",
	"aria-describedby",
	"aria-invalid"
], la = ["id"], ua = {
	class: "admin-plugins__secret-dots",
	"aria-hidden": "true"
}, da = {
	key: 3,
	class: "admin-plugins__hint admin-plugins__default-hint"
}, eo = {
	key: 4,
	class: "admin-plugins__error",
	role: "alert"
}, to = /*#__PURE__*/ nt(/* @__PURE__ */ c({
	__name: "PluginsPage",
	props: { client: {} },
	setup(c) {
		let nt = c, to = l("apiBase", ""), y = l("phlixConfig", null), no = t(() => typeof to == "string" ? to : to?.value ?? ""), b = new et(nt.client ?? new le({ baseUrl: no.value })), x = tt(), ro = d([]), io = d(!0), S = d(null);
		async function ao() {
			io.value = !0, S.value = null;
			try {
				ro.value = await b.list();
			} catch (e) {
				S.value = h(e, "Couldn’t load plugins.", y?.locale), x.error(S.value);
			} finally {
				io.value = !1;
			}
		}
		let C = d({
			default_source: "",
			sources: [],
			catalogs: [],
			errors: []
		}), oo = d(!0);
		async function w() {
			oo.value = !0;
			try {
				C.value = await b.catalog();
			} catch (e) {
				x.error(h(e, "Couldn’t load the plugin catalog.", y?.locale));
			} finally {
				oo.value = !1;
			}
		}
		async function T() {
			await Promise.all([ao(), w()]);
		}
		let E = d("stable"), D = d([]), so = d(!1), co = t(() => D.value.map((e) => ({
			value: e.value,
			label: e.label
		}))), O = t(() => D.value.find((e) => e.value === E.value) ?? null);
		async function lo() {
			try {
				let e = await b.getChannel();
				E.value = e.channel, D.value = e.options;
			} catch {}
		}
		async function uo(e) {
			let t = String(e);
			if (t === E.value || so.value) return;
			let n = E.value;
			E.value = t, so.value = !0;
			try {
				let e = await b.setChannel(t);
				E.value = e.channel, e.options.length > 0 && (D.value = e.options);
				let n = O.value?.label;
				x.success(n ? `Catalog channel set to ${n}.` : "Catalog channel updated."), await w();
			} catch (e) {
				E.value = n, x.error(h(e, "Couldn’t change the catalog channel.", y?.locale));
			} finally {
				so.value = !1;
			}
		}
		let es = t(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of C.value.catalogs) for (let r of n.plugins) e.has(r.name) || (e.add(r.name), t.push(r));
			return t;
		}), ts = t(() => new Set(es.value.map((e) => e.name))), ns = t(() => ro.value.filter((e) => !ts.value.has(e.name)));
		function rs(e) {
			let t = e.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/i);
			if (t) return t[1];
			try {
				return new URL(e).host;
			} catch {
				return e;
			}
		}
		function k(e) {
			return {
				name: e.name,
				version: "",
				type: e.type,
				enabled: e.enabled
			};
		}
		let A = d(!1), j = d(""), is = d(!1);
		function as(e) {
			switch (de(e)) {
				case "plugin.url.required": return "A plugin URL is required.";
				case "plugin.url.invalid_scheme": return "That does not look like a valid plugin URL (use https://…).";
				case "plugin.install.failed": return h(e, "Install failed — the plugin could not be downloaded or read.", y?.locale);
				default: return h(e, "Couldn’t install plugin.", y?.locale);
			}
		}
		function os() {
			j.value = "", A.value = !0;
		}
		function ss() {
			A.value = !1, j.value = "";
		}
		let M = d(null);
		function cs(e) {
			let t = as(e);
			M.value = t, x.error(t);
		}
		async function ls() {
			let e = j.value.trim();
			if (!e) x.error("A plugin URL is required.");
			else {
				is.value = !0, M.value = null;
				try {
					await b.install(e), x.success("Plugin installed."), ss(), await T();
				} catch (e) {
					cs(e);
				} finally {
					is.value = !1;
				}
			}
		}
		let N = d(null);
		async function us(e) {
			if (N.value === null) {
				N.value = e.repo, M.value = null;
				try {
					await b.install(e.repo), x.success(`${e.title} installed.`), await T();
				} catch (e) {
					cs(e);
				} finally {
					N.value = null;
				}
			}
		}
		let ds = d(!1), P = d(""), ec = d(!1), tc = d(null);
		function nc() {
			P.value = "", ds.value = !0;
		}
		function rc() {
			ds.value = !1, P.value = "";
		}
		async function ic() {
			let e = P.value.trim();
			if (!e) x.error("A catalog URL is required.");
			else {
				ec.value = !0;
				try {
					await b.addCatalogSource(e), x.success("Catalog added."), rc(), await w();
				} catch (e) {
					let t = de(e);
					x.error(t === "plugin.catalog.url.invalid" ? "That catalog URL is not valid (use an http(s):// URL)." : h(e, "Couldn’t add catalog.", y?.locale));
				} finally {
					ec.value = !1;
				}
			}
		}
		async function ac(e) {
			if (tc.value === null) {
				tc.value = e;
				try {
					await b.removeCatalogSource(e), x.success("Catalog removed."), await w();
				} catch (e) {
					x.error(h(e, "Couldn’t remove catalog.", y?.locale));
				} finally {
					tc.value = null;
				}
			}
		}
		let F = d({}), oc = d(!1), sc = d(!1), I = d(null), L = d(!1), cc = t(() => Object.values(F.value).filter((e) => e.update_available).length);
		function R(e) {
			let t = F.value[e];
			return t && t.update_available ? t : null;
		}
		function lc(e) {
			let t = {};
			for (let n of e) n && typeof n.name == "string" && n.update_available && (t[n.name] = n);
			F.value = t;
		}
		function uc(e) {
			if (e in F.value) {
				let t = { ...F.value };
				delete t[e], F.value = t;
			}
		}
		async function dc() {
			if (!oc.value) {
				oc.value = !0;
				try {
					let e = await b.checkUpdates();
					lc(e.updates), L.value = e.auto_update;
					let t = cc.value;
					x.success(t > 0 ? `${dt(t, "update", "updates")} available.` : "All plugins are up to date.");
				} catch (e) {
					x.error(h(e, "Couldn’t check for updates.", y?.locale));
				} finally {
					oc.value = !1;
				}
			}
		}
		function el(e) {
			switch (de(e)) {
				case "plugin.update.no_source": return "This plugin has no update source — reinstall it from a URL to update.";
				case "plugin.update.failed": return h(e, "Update failed — the new version could not be downloaded or read.", y?.locale);
				default: return h(e, "Couldn’t update plugin.", y?.locale);
			}
		}
		async function tl(e) {
			if (I.value === null) {
				I.value = e.name, z.value = null;
				try {
					await b.updatePlugin(e.name), x.success(`${e.name} updated.`), uc(e.name), await T();
				} catch (t) {
					z.value = {
						title: `Couldn’t update ${e.name}`,
						message: el(t)
					}, x.error(el(t));
				} finally {
					I.value = null;
				}
			}
		}
		async function nl() {
			if (!sc.value) {
				sc.value = !0;
				try {
					let e = await b.updateAll();
					e.failed.length > 0 ? x.error(`${e.updated.length} updated, ${e.failed.length} failed.`) : x.success(`${dt(e.updated.length, "plugin", "plugins")} updated.`), await T();
					let t = await b.checkUpdates();
					lc(t.updates), L.value = t.auto_update;
				} catch (e) {
					x.error(h(e, "Couldn’t apply updates.", y?.locale));
				} finally {
					sc.value = !1;
				}
			}
		}
		async function rl(e) {
			let t = L.value;
			L.value = e;
			try {
				L.value = await b.setAutoUpdate(e), x.success(e ? "Auto-update enabled." : "Auto-update disabled.");
			} catch (e) {
				L.value = t, x.error(h(e, "Couldn’t change auto-update.", y?.locale));
			}
		}
		let z = d(null);
		function il(e, t, n) {
			let r = h(t, n, y?.locale);
			z.value = {
				title: e,
				message: r
			}, x.error(r);
		}
		let B = d(null);
		async function al(e, t) {
			if (B.value === null) {
				B.value = e.name, z.value = null;
				try {
					t ? (await b.enable(e.name), x.success(`${e.name} enabled.`)) : (await b.disable(e.name), x.success(`${e.name} disabled.`)), await T();
				} catch (n) {
					il(t ? `Couldn’t enable ${e.name}` : `Couldn’t disable ${e.name}`, n, "Couldn’t update plugin.");
				} finally {
					B.value = null;
				}
			}
		}
		let V = d(null), ol = d(!1);
		async function sl() {
			let e = V.value;
			if (e && !ol.value) {
				ol.value = !0;
				try {
					await b.uninstall(e.name), x.success(`${e.name} uninstalled.`), V.value = null, await T();
				} catch (t) {
					il(`Couldn’t uninstall ${e.name}`, t, "Couldn’t uninstall plugin."), V.value = null;
				} finally {
					ol.value = !1;
				}
			}
		}
		let H = d(null), U = d(null), cl = d(!1), ll = tn(), ul = d(!1), W = d({}), dl = d({}), G = d({}), K = d(null), q = d(""), J = d({}), Y = d(null), X = d(!1);
		function eu() {
			Y.value = null;
		}
		ae([W, J], eu, { deep: !0 });
		let tu = t(() => H.value ? `Configure — ${H.value.name}` : "Configure plugin"), nu = t(() => U.value ? Object.entries(U.value.settings_schema) : []), ru = t(() => nu.value.length > 0), iu = t(() => U.value?.redirect_url ?? "");
		async function au() {
			let e = iu.value;
			if (e) try {
				await navigator.clipboard.writeText(e), q.value = "Redirect URL copied to clipboard.", x.success("Redirect URL copied to clipboard.");
			} catch {
				q.value = "Couldn’t copy the redirect URL. Copy it manually instead.", x.error("Couldn’t copy the redirect URL.");
			}
		}
		function ou(e) {
			return `plugin-secret-status-${e}`;
		}
		function su(e) {
			return e.type === "array" || e.type === "object";
		}
		function cu(e) {
			return e.type === "int" || e.type === "integer" || e.type === "number" || e.type === "float" ? "number" : "text";
		}
		function lu(e) {
			return e.type === "bool" || e.type === "boolean";
		}
		function uu(e, t) {
			if (lu(e)) return t === !0 || t === 1 || t === "1" || t === "true";
			if (e.secret) return "";
			if (t == null) {
				let t = e.default === void 0 ? "" : e.default;
				return su(e) && t !== "" ? JSON.stringify(t) : t;
			}
			return su(e) && typeof t != "string" ? JSON.stringify(t) : t;
		}
		function Z(e) {
			return U.value?.secret_status?.[e] ?? null;
		}
		function Q(e) {
			return J.value[e] === !0;
		}
		function du(e) {
			if (e.secret || !("default" in e)) return null;
			let t = e.default;
			return t == null || t === "" ? null : typeof t == "boolean" ? t ? "on" : "off" : String(t);
		}
		async function ed(e) {
			H.value = e, U.value = null, W.value = {}, dl.value = {}, G.value = {}, K.value = null, q.value = "", J.value = {}, eu(), cl.value = !0, await ll.run(async () => b.get(e.name), {
				apply: (e) => {
					U.value = e;
					let t = {};
					for (let [n, r] of Object.entries(e.settings_schema)) t[n] = uu(r, e.settings[n]);
					W.value = t, dl.value = { ...t };
				},
				fail: (e) => {
					x.error(h(e, "Couldn’t load plugin settings.", y?.locale)), H.value = null;
				},
				settle: () => {
					cl.value = !1;
				}
			});
		}
		function $() {
			H.value = null, U.value = null, W.value = {}, dl.value = {}, G.value = {}, K.value = null, q.value = "", J.value = {}, eu();
		}
		function td() {
			let e = {};
			if (!U.value) return e;
			for (let [t, n] of Object.entries(U.value.settings_schema)) {
				let r = W.value[t];
				if (n.secret) {
					if (Q(t)) {
						e[t] = "";
						continue;
					}
					if (r === "" || r == null) continue;
					e[t] = r;
				} else r !== dl.value[t] && (e[t] = nd(n, r));
			}
			return e;
		}
		function nd(e, t) {
			if (lu(e)) return t === !0;
			if (t === "" || t == null) return null;
			if (cu(e) === "number") return Number(t);
			if (su(e)) try {
				return JSON.parse(String(t));
			} catch {
				return t;
			}
			return t;
		}
		async function rd() {
			let e = H.value;
			if (!e) return;
			G.value = {}, K.value = null;
			let t = td();
			if (Object.keys(t).length === 0) x.success("No changes to save."), $();
			else {
				ul.value = !0;
				try {
					await b.updateSettings(e.name, t), x.success("Settings saved."), $(), await T();
				} catch (e) {
					let t = ue(e);
					Object.keys(t).length > 0 ? (G.value = t, K.value = "Fix the errors below and try again.", x.error("Some settings could not be saved — check the highlighted fields.")) : (K.value = h(e, "Couldn’t save settings.", y?.locale), x.error(K.value));
				} finally {
					ul.value = !1;
				}
			}
		}
		async function id() {
			let e = H.value;
			if (e && !X.value) {
				eu(), X.value = !0;
				try {
					let t = await b.testCredentials(e.name, td());
					Y.value = {
						tone: t.success ? "success" : "failure",
						message: t.message || (t.success ? "Credentials are valid." : "Credentials were rejected.")
					};
				} catch (e) {
					de(e) === "plugin.test_not_supported" || e instanceof ce && e.status === 501 ? Y.value = {
						tone: "unsupported",
						message: "This plugin does not support testing credentials."
					} : Y.value = {
						tone: "failure",
						message: h(e, "Couldn’t run the credential test.", y?.locale)
					};
				} finally {
					X.value = !1;
				}
			}
		}
		async function ad() {
			try {
				L.value = await b.getAutoUpdate();
			} catch {}
		}
		return te(() => {
			ao(), w(), ad(), lo();
		}), (t, c) => (u(), i("section", nn, [
			a("header", rn, [c[12] ||= a("h1", {
				id: "plugins-heading",
				class: "admin-plugins__title"
			}, "Plugins", -1), a("div", an, [
				s(ot, {
					"model-value": L.value,
					label: "Auto-update",
					"aria-label": "Toggle automatic plugin updates",
					"onUpdate:modelValue": rl
				}, null, 8, ["model-value"]),
				c[11] ||= a("span", { class: "admin-plugins__head-spacer" }, null, -1),
				s(_, {
					variant: "ghost",
					size: "sm",
					"left-icon": "rewind",
					loading: oc.value,
					onClick: dc
				}, {
					default: m(() => [...c[8] ||= [o(" Check for updates ", -1)]]),
					_: 1
				}, 8, ["loading"]),
				cc.value > 0 ? (u(), n(_, {
					key: 0,
					variant: "solid",
					size: "sm",
					"left-icon": "forward",
					loading: sc.value,
					onClick: nl
				}, {
					default: m(() => [o(" Update all (" + p(cc.value) + ") ", 1)]),
					_: 1
				}, 8, ["loading"])) : r("", !0),
				s(_, {
					variant: "ghost",
					size: "sm",
					"left-icon": "plus",
					onClick: nc
				}, {
					default: m(() => [...c[9] ||= [o("Add catalog", -1)]]),
					_: 1
				}),
				s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: os
				}, {
					default: m(() => [...c[10] ||= [o("Install from URL", -1)]]),
					_: 1
				})
			])]),
			s(it, {
				links: ne(at).plugins.links,
				details: ne(at).plugins.details
			}, {
				default: m(() => [...c[13] ||= [
					o(" Extend Phlix with add-ons from the plugin catalog. On each catalog plugin, toggle its switch to ", -1),
					a("strong", null, "enable/disable", -1),
					o(" it, ", -1),
					a("strong", null, "Install", -1),
					o(" or ", -1),
					a("strong", null, "Uninstall", -1),
					o(" it, ", -1),
					a("strong", null, "Configure", -1),
					o(" its settings, or ", -1),
					a("strong", null, "Update", -1),
					o(" when a new version is out. Up top, ", -1),
					a("strong", null, "Check for updates", -1),
					o(" refreshes availability, ", -1),
					a("strong", null, "Update all", -1),
					o(" upgrades everything at once, ", -1),
					a("strong", null, "Auto-update", -1),
					o(" keeps plugins current automatically, and ", -1),
					a("strong", null, "Add catalog", -1),
					o(" / ", -1),
					a("strong", null, "Install from URL", -1),
					o(" pull in sources or plugins from outside the default catalog. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("div", on, [c[14] ||= a("span", { class: "admin-plugins__sources-label" }, "Catalogs", -1), (u(!0), i(e, null, f(C.value.sources, (e) => (u(), n(g, {
				key: e,
				tone: "neutral"
			}, {
				default: m(() => [a("a", {
					class: "admin-plugins__source-link",
					href: ne(en)(e),
					target: "_blank",
					rel: "noopener noreferrer"
				}, p(rs(e)), 9, sn), e === C.value.default_source ? r("", !0) : (u(), i("button", {
					key: 0,
					type: "button",
					class: "admin-plugins__source-remove",
					disabled: tc.value === e,
					"aria-label": `Remove catalog ${rs(e)}`,
					onClick: (t) => ac(e)
				}, " × ", 8, cn))]),
				_: 2
			}, 1024))), 128))]),
			D.value.length > 0 ? (u(), i("div", ln, [a("div", un, [
				c[16] ||= a("span", { class: "admin-plugins__channel-label" }, "Catalog channel", -1),
				s(st, {
					"model-value": E.value,
					options: co.value,
					disabled: so.value,
					label: "Catalog channel",
					class: "admin-plugins__channel-select",
					"onUpdate:modelValue": uo
				}, null, 8, [
					"model-value",
					"options",
					"disabled"
				]),
				O.value?.advanced ? (u(), n(g, {
					key: 0,
					tone: "warning"
				}, {
					default: m(() => [...c[15] ||= [o("Opt-in · advanced", -1)]]),
					_: 1
				})) : r("", !0)
			]), O.value?.description ? (u(), i("p", {
				key: 0,
				class: ee(["admin-plugins__channel-desc", { "is-advanced": O.value.advanced }])
			}, [O.value.advanced ? (u(), n(rt, {
				key: 0,
				name: "alert",
				class: "admin-plugins__channel-desc-icon"
			})) : r("", !0), a("span", null, p(O.value.description), 1)], 2)) : r("", !0)])) : r("", !0),
			M.value ? (u(), i("div", dn, [
				s(rt, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				a("div", er, [c[17] ||= a("strong", null, "Couldn’t install the plugin.", -1), a("span", null, p(M.value), 1)]),
				a("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: c[0] ||= (e) => M.value = null
				}, " × ")
			])) : r("", !0),
			z.value ? (u(), i("div", tr, [
				s(rt, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				a("div", nr, [a("strong", null, p(z.value.title) + ".", 1), a("span", null, p(z.value.message), 1)]),
				a("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: c[1] ||= (e) => z.value = null
				}, " × ")
			])) : r("", !0),
			oo.value ? (u(), i("div", rr, [s(ct, {
				variant: "text",
				lines: 5
			})])) : (u(), i(e, { key: 4 }, [(u(!0), i(e, null, f(C.value.errors, (e) => (u(), i("p", {
				key: e.source,
				class: "admin-plugins__catalog-error",
				role: "alert"
			}, [
				c[18] ||= o(" Couldn’t load catalog ", -1),
				a("strong", null, p(rs(e.source)), 1),
				o(" — " + p(e.error), 1)
			]))), 128)), es.value.length === 0 && C.value.errors.length === 0 ? (u(), n(lt, {
				key: 0,
				icon: "settings",
				title: "No plugins in the catalog",
				description: "Add a catalog source or install a plugin directly from its URL."
			}, {
				actions: m(() => [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: os
				}, {
					default: m(() => [...c[19] ||= [o("Install from URL", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (u(), i("ul", ir, [(u(!0), i(e, null, f(es.value, (t) => (u(), i("li", {
				key: t.name,
				class: "admin-plugins__card"
			}, [
				a("div", ar, [a("h3", or, p(t.title), 1), a("div", sr, [
					t.type ? (u(), n(g, {
						key: 0,
						tone: "info"
					}, {
						default: m(() => [o(p(t.type), 1)]),
						_: 2
					}, 1024)) : r("", !0),
					t.installed ? (u(), n(g, {
						key: 1,
						tone: "success"
					}, {
						default: m(() => [...c[20] ||= [o("Installed", -1)]]),
						_: 1
					})) : r("", !0),
					R(t.name) ? (u(), n(g, {
						key: 2,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: m(() => [o(" Update → v" + p(R(t.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : r("", !0)
				])]),
				t.summary || t.description ? (u(), i("p", cr, p(t.summary || t.description), 1)) : r("", !0),
				t.type === "ui-theme" && t.installed && t.enabled ? (u(), i("p", lr, " Theme plugins appear under Settings → Appearance for each signed-in user — enabling one here does not change anyone's theme. ")) : r("", !0),
				t.tags.length ? (u(), i("div", ur, [(u(!0), i(e, null, f(t.tags, (e) => (u(), i("span", {
					key: e,
					class: "admin-plugins__tag"
				}, p(e), 1))), 128))])) : r("", !0),
				a("div", dr, [t.installed ? (u(), i(e, { key: 0 }, [
					s(ot, {
						"model-value": t.enabled,
						label: t.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${t.title}`,
						disabled: B.value === t.name,
						"onUpdate:modelValue": (e) => al(k(t), e)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					]),
					c[24] ||= a("span", { class: "admin-plugins__card-spacer" }, null, -1),
					R(t.name) ? (u(), n(_, {
						key: 0,
						variant: "solid",
						size: "sm",
						"left-icon": "forward",
						loading: I.value === t.name,
						"aria-label": `Update ${t.title}`,
						onClick: (e) => tl(k(t))
					}, {
						default: m(() => [...c[21] ||= [o(" Update ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"aria-label",
						"onClick"
					])) : r("", !0),
					s(_, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Configure ${t.title}`,
						onClick: (e) => ed(k(t))
					}, {
						default: m(() => [...c[22] ||= [o(" Configure ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					s(_, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Uninstall ${t.title}`,
						onClick: (e) => V.value = k(t)
					}, {
						default: m(() => [...c[23] ||= [o(" Uninstall ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				], 64)) : (u(), i(e, { key: 1 }, [
					s(_, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						loading: N.value === t.repo,
						"aria-label": `Install ${t.title}`,
						onClick: (e) => us(t)
					}, {
						default: m(() => [...c[25] ||= [o(" Install ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"aria-label",
						"onClick"
					]),
					c[26] ||= a("span", { class: "admin-plugins__card-spacer" }, null, -1),
					a("a", {
						class: "admin-plugins__repo-link",
						href: ne(en)(t.repo),
						target: "_blank",
						rel: "noopener noreferrer"
					}, "Repo ↗", 8, ei)
				], 64))])
			]))), 128))]))], 64)),
			ns.value.length ? (u(), i("section", ti, [
				c[31] ||= a("h2", {
					id: "orphans-heading",
					class: "admin-plugins__subtitle"
				}, "Other installed plugins", -1),
				c[32] ||= a("p", { class: "admin-plugins__subnote" }, "Installed directly from a URL and not listed in any catalog.", -1),
				a("div", ni, [a("table", ri, [c[30] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Name"),
					a("th", { scope: "col" }, "Version"),
					a("th", { scope: "col" }, "Type"),
					a("th", { scope: "col" }, "Enabled"),
					a("th", {
						scope: "col",
						class: "admin-plugins__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(u(!0), i(e, null, f(ns.value, (e) => (u(), i("tr", { key: e.name }, [
					a("td", null, p(e.name), 1),
					a("td", ii, [o(p(e.version) + " ", 1), R(e.name) ? (u(), n(g, {
						key: 0,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: m(() => [o(" → v" + p(R(e.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : r("", !0)]),
					a("td", null, [s(g, { tone: "info" }, {
						default: m(() => [o(p(e.type), 1)]),
						_: 2
					}, 1024)]),
					a("td", null, [s(ot, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.name}`,
						disabled: B.value === e.name,
						"onUpdate:modelValue": (t) => al(e, t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					])]),
					a("td", null, [a("div", ai, [
						R(e.name) ? (u(), n(_, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "forward",
							loading: I.value === e.name,
							"aria-label": `Update ${e.name}`,
							onClick: (t) => tl(e)
						}, {
							default: m(() => [...c[27] ||= [o(" Update ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"aria-label",
							"onClick"
						])) : r("", !0),
						s(_, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Configure ${e.name}`,
							onClick: (t) => ed(e)
						}, {
							default: m(() => [...c[28] ||= [o(" Configure ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(_, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Uninstall ${e.name}`,
							onClick: (t) => V.value = e
						}, {
							default: m(() => [...c[29] ||= [o(" Uninstall ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])])
			])) : r("", !0),
			S.value && !io.value ? (u(), n(lt, {
				key: 6,
				icon: "alert",
				title: "Couldn’t load installed plugins",
				description: S.value,
				role: "alert"
			}, {
				actions: m(() => [s(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: ao
				}, {
					default: m(() => [...c[33] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : r("", !0),
			s(v, {
				modelValue: A.value,
				"onUpdate:modelValue": c[3] ||= (e) => A.value = e,
				title: "Install from URL",
				onClose: ss
			}, {
				footer: m(() => [s(_, {
					variant: "ghost",
					size: "sm",
					onClick: ss
				}, {
					default: m(() => [...c[36] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(_, {
					variant: "solid",
					size: "sm",
					loading: is.value,
					onClick: ls
				}, {
					default: m(() => [...c[37] ||= [o("Install", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("form", {
					class: "admin-plugins__form",
					onSubmit: se(ls, ["prevent"])
				}, [a("label", oi, [
					c[34] ||= a("span", { class: "admin-plugins__label" }, "Plugin URL", -1),
					oe(a("input", {
						"onUpdate:modelValue": c[2] ||= (e) => j.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugin-name",
						required: ""
					}, null, 512), [[ie, j.value]]),
					c[35] ||= a("span", { class: "admin-plugins__hint" }, " A plugin archive or git repository URL to download and install. ", -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(v, {
				modelValue: ds.value,
				"onUpdate:modelValue": c[5] ||= (e) => ds.value = e,
				title: "Add catalog",
				onClose: rc
			}, {
				footer: m(() => [s(_, {
					variant: "ghost",
					size: "sm",
					onClick: rc
				}, {
					default: m(() => [...c[40] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(_, {
					variant: "solid",
					size: "sm",
					loading: ec.value,
					onClick: ic
				}, {
					default: m(() => [...c[41] ||= [o("Add", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("form", {
					class: "admin-plugins__form",
					onSubmit: se(ic, ["prevent"])
				}, [a("label", si, [
					c[38] ||= a("span", { class: "admin-plugins__label" }, "Catalog URL", -1),
					oe(a("input", {
						"onUpdate:modelValue": c[4] ||= (e) => P.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugins",
						required: ""
					}, null, 512), [[ie, P.value]]),
					c[39] ||= a("span", { class: "admin-plugins__hint" }, [
						o(" A repository (or direct "),
						a("code", null, "plugins.json"),
						o(" URL) listing installable plugins. ")
					], -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(v, {
				"model-value": V.value !== null,
				title: "Uninstall plugin",
				size: "sm",
				"onUpdate:modelValue": c[7] ||= (e) => V.value = null
			}, {
				footer: m(() => [s(_, {
					variant: "ghost",
					size: "sm",
					onClick: c[6] ||= (e) => V.value = null
				}, {
					default: m(() => [...c[44] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(_, {
					variant: "danger",
					size: "sm",
					loading: ol.value,
					onClick: sl
				}, {
					default: m(() => [...c[45] ||= [o("Uninstall", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: m(() => [a("p", null, [
					c[42] ||= o(" Uninstall ", -1),
					a("strong", null, p(V.value?.name), 1),
					c[43] ||= o("? This removes the plugin and its settings and cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(v, {
				"model-value": H.value !== null,
				title: tu.value,
				size: "xl",
				"onUpdate:modelValue": $
			}, {
				footer: m(() => [
					s(_, {
						variant: "ghost",
						size: "sm",
						onClick: $
					}, {
						default: m(() => [...c[58] ||= [o("Cancel", -1)]]),
						_: 1
					}),
					ru.value ? (u(), n(_, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: X.value,
						disabled: X.value || ul.value,
						"aria-label": `Test the credentials for ${H.value?.name}`,
						onClick: id
					}, {
						default: m(() => [...c[59] ||= [o(" Test credentials ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"aria-label"
					])) : r("", !0),
					ru.value ? (u(), n(_, {
						key: 1,
						variant: "solid",
						size: "sm",
						loading: ul.value,
						onClick: rd
					}, {
						default: m(() => [...c[60] ||= [o(" Save ", -1)]]),
						_: 1
					}, 8, ["loading"])) : r("", !0)
				]),
				default: m(() => [cl.value ? (u(), i("div", ci, [s(ct, {
					variant: "text",
					lines: 4
				})])) : (u(), i("div", li, [iu.value ? (u(), i("div", ui, [
					a("span", {
						id: `plugin-redirect-url-${H.value?.name}`,
						class: "admin-plugins__label"
					}, " Redirect URL ", 8, di),
					a("div", ea, [a("code", ta, p(iu.value), 1), s(_, {
						variant: "outline",
						size: "sm",
						"aria-label": `Copy the redirect URL for ${H.value?.name}`,
						onClick: au
					}, {
						default: m(() => [...c[46] ||= [o(" Copy ", -1)]]),
						_: 1
					}, 8, ["aria-label"])]),
					c[47] ||= a("span", { class: "admin-plugins__hint" }, " Paste this into the provider's application settings to complete the connection. ", -1),
					a("span", na, p(q.value), 1)
				])) : r("", !0), ru.value ? (u(), i("form", {
					key: 2,
					class: "admin-plugins__form",
					onSubmit: se(rd, ["prevent"])
				}, [
					K.value ? (u(), i("div", ra, p(K.value), 1)) : r("", !0),
					(u(!0), i(e, null, f(nu.value, ([t, l]) => (u(), i("div", {
						key: t,
						class: "admin-plugins__field"
					}, [
						l.type === "bool" || l.type === "boolean" ? (u(), n(ot, {
							key: 0,
							"model-value": W.value[t] === !0,
							label: l.label || t,
							"onUpdate:modelValue": (e) => W.value[t] = e
						}, null, 8, [
							"model-value",
							"label",
							"onUpdate:modelValue"
						])) : (u(), i(e, { key: 1 }, [
							a("label", {
								for: `plugin-setting-${t}`,
								class: "admin-plugins__label"
							}, [o(p(l.label || t) + " ", 1), l.required ? (u(), i("span", aa, "*")) : (u(), i("span", oa, "optional"))], 8, ia),
							a("div", sa, [oe(a("input", {
								id: `plugin-setting-${t}`,
								"onUpdate:modelValue": (e) => W.value[t] = e,
								type: l.secret ? "password" : cu(l),
								class: ee(["admin-plugins__input", { "is-invalid": G.value[t] }]),
								autocomplete: l.secret ? "new-password" : "off",
								"data-lpignore": l.secret ? "true" : void 0,
								"data-1p-ignore": l.secret ? "" : void 0,
								"data-bwignore": l.secret ? "" : void 0,
								"data-form-type": l.secret ? "other" : void 0,
								placeholder: l.secret ? Q(t) ? "Will be removed on save" : Z(t) === null ? "Leave blank to keep whatever is stored" : Z(t)?.set ? "Leave blank to keep the current value" : "Not set — enter a value" : void 0,
								disabled: l.secret && Q(t),
								"aria-describedby": l.secret ? ou(t) : void 0,
								"aria-invalid": G.value[t] ? "true" : void 0
							}, null, 10, ca), [[re, W.value[t]]]), l.secret && Q(t) ? (u(), n(_, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Keep the stored ${l.label || t}`,
								onClick: (e) => function(e) {
									delete J.value[e];
								}(t)
							}, {
								default: m(() => [...c[48] ||= [o(" Undo ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : function(e, t) {
								return t.secret && Z(e)?.set !== !1;
							}(t, l) ? (u(), n(_, {
								key: 1,
								variant: "ghost",
								size: "sm",
								"aria-label": `Remove the stored ${l.label || t}`,
								onClick: (e) => function(e) {
									J.value[e] = !0, W.value[e] = "";
								}(t)
							}, {
								default: m(() => [...c[49] ||= [o(" Remove ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : r("", !0)]),
							l.secret ? (u(), i("span", {
								key: 0,
								id: ou(t),
								class: ee(["admin-plugins__secret-status", { "is-set": Z(t)?.set }])
							}, [Q(t) ? (u(), i(e, { key: 0 }, [s(g, {
								tone: "warning",
								class: "admin-plugins__secret-state"
							}, {
								default: m(() => [...c[50] ||= [o("Will be removed", -1)]]),
								_: 1
							}), c[51] ||= o(" The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : Z(t) === null ? (u(), i(e, { key: 1 }, [s(g, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: m(() => [...c[52] ||= [o("Unknown", -1)]]),
								_: 1
							}), c[53] ||= o(" This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ", -1)], 64)) : Z(t)?.set ? (u(), i(e, { key: 2 }, [
								s(g, {
									tone: "success",
									class: "admin-plugins__secret-state"
								}, {
									default: m(() => [...c[54] ||= [o("Configured", -1)]]),
									_: 1
								}),
								a("span", ua, p(function(e) {
									return "•".repeat(Math.max(1, Math.min(e, 32)));
								}(Z(t)?.length ?? 0)), 1),
								o(" Currently set (" + p(Z(t)?.length) + " characters) — leave blank to keep it. ", 1)
							], 64)) : (u(), i(e, { key: 3 }, [s(g, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: m(() => [...c[55] ||= [o("Not set", -1)]]),
								_: 1
							}), c[56] ||= o(" No value is stored yet. ", -1)], 64))], 10, la)) : r("", !0)
						], 64)),
						l.description || l.link ? (u(), n(ut, {
							key: 2,
							text: l.description,
							links: function(e) {
								if (e.link) return [{
									text: e.link_text && e.link_text.trim() !== "" ? e.link_text : "Where to get this",
									url: e.link
								}];
							}(l)
						}, null, 8, ["text", "links"])) : r("", !0),
						du(l) ? (u(), i("span", da, [c[57] ||= o(" Default: ", -1), a("code", null, p(du(l)), 1)])) : r("", !0),
						G.value[t] ? (u(), i("span", eo, p(G.value[t]), 1)) : r("", !0)
					]))), 128)),
					Y.value ? (u(), i("div", {
						key: 1,
						class: ee(["admin-plugins__test-result", `admin-plugins__test-result--${Y.value.tone}`])
					}, [s(g, {
						tone: Y.value.tone === "success" ? "success" : Y.value.tone === "failure" ? "error" : "neutral",
						class: "admin-plugins__test-state"
					}, {
						default: m(() => [o(p(Y.value.tone === "success" ? "Passed" : Y.value.tone === "failure" ? "Failed" : "Not supported"), 1)]),
						_: 1
					}, 8, ["tone"]), o(" " + p(Y.value.message), 1)], 2)) : r("", !0)
				], 32)) : (u(), n(lt, {
					key: 1,
					icon: "settings",
					title: "No configurable settings",
					description: "This plugin does not expose any settings."
				}))]))]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-80e3f5e5"]]);
export { to as default };

//# sourceMappingURL=PluginsPage-DSv9r-mT.js.map