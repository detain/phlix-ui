import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onMounted as ee, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as te, vModelDynamic as ne, vModelText as re, watch as ie, withCtx as h, withDirectives as ae, withModifiers as oe } from "vue";
import { N as se, t as ce } from "./client-FzZfKW8a.js";
import { i as le, r as g, t as ue } from "./plugins-ConuuM-E.js";
import { t as de } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-rXOJl_vj.js";
import { n as et, t as tt } from "./Icon-CkPyiVbe.js";
import { t as v } from "./Badge-D8IkWnLr.js";
import { t as nt } from "./PageHint-CLtsCGKE.js";
import { t as rt } from "./helpLinks-CN9XVFOD.js";
import { t as y } from "./Button-CuF_qgrT.js";
import { t as it } from "./Modal-uhb8HzCs.js";
import { t as at } from "./Switch-B-EYt0eZ.js";
import { t as ot } from "./Select-CkVzPbuZ.js";
import { t as st } from "./Skeleton-C0xAhLqP.js";
import { t as ct } from "./EmptyState-CWbF6ybR.js";
import { t as lt } from "./HelpText-8bUh1rWb.js";
import { c as ut } from "./messages-BNyPDcPg.js";
import { t as dt } from "./safeHref-DBJvnC9v.js";
import { t as en } from "./useSequencedFetch-CL2OpUsD.js";
import { n as tn } from "./useMessages-Czz1alkl.js";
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
}, to = /*#__PURE__*/ et(/* @__PURE__ */ c({
	__name: "PluginsPage",
	props: { client: {} },
	setup(c) {
		let et = c, to = l("apiBase", ""), b = l("phlixConfig", null), no = t(() => typeof to == "string" ? to : to?.value ?? ""), x = new ue(et.client ?? new ce({ baseUrl: no.value })), S = de(), { t: ro } = tn(), io = f([]), ao = f(!0), C = f(null);
		async function oo() {
			ao.value = !0, C.value = null;
			try {
				io.value = await x.list();
			} catch (e) {
				C.value = _(e, "Couldn’t load plugins.", b?.locale), S.error(C.value);
			} finally {
				ao.value = !1;
			}
		}
		let w = f({
			default_source: "",
			sources: [],
			catalogs: [],
			errors: []
		}), so = f(!0);
		async function T() {
			so.value = !0;
			try {
				w.value = await x.catalog();
			} catch (e) {
				S.error(_(e, "Couldn’t load the plugin catalog.", b?.locale));
			} finally {
				so.value = !1;
			}
		}
		async function E() {
			await Promise.all([oo(), T()]);
		}
		let D = f("stable"), O = f([]), k = f(!1), co = t(() => O.value.map((e) => ({
			value: e.value,
			label: e.label
		}))), A = t(() => O.value.find((e) => e.value === D.value) ?? null);
		async function lo() {
			try {
				let e = await x.getChannel();
				D.value = e.channel, O.value = e.options;
			} catch {}
		}
		async function uo(e) {
			let t = String(e);
			if (t === D.value || k.value) return;
			let n = D.value;
			D.value = t, k.value = !0;
			try {
				let e = await x.setChannel(t);
				D.value = e.channel, e.options.length > 0 && (O.value = e.options);
				let n = A.value?.label;
				S.success(n ? `Catalog channel set to ${n}.` : "Catalog channel updated."), await T();
			} catch (e) {
				D.value = n, S.error(_(e, "Couldn’t change the catalog channel.", b?.locale));
			} finally {
				k.value = !1;
			}
		}
		let es = t(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of w.value.catalogs) for (let r of n.plugins) e.has(r.name) || (e.add(r.name), t.push(r));
			return t;
		}), ts = t(() => new Set(es.value.map((e) => e.name))), ns = t(() => io.value.filter((e) => !ts.value.has(e.name)));
		function rs(e) {
			let t = e.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/i);
			if (t) return t[1];
			try {
				return new URL(e).host;
			} catch {
				return e;
			}
		}
		function j(e) {
			return {
				name: e.name,
				version: "",
				type: e.type,
				enabled: e.enabled
			};
		}
		let M = f(!1), N = f(""), is = f(!1);
		function as(e) {
			switch (g(e)) {
				case "plugin.url.required": return "A plugin URL is required.";
				case "plugin.url.invalid_scheme": return "That does not look like a valid plugin URL (use https://…).";
				case "plugin.install.failed": return _(e, "Install failed — the plugin could not be downloaded or read.", b?.locale);
				default: return _(e, "Couldn’t install plugin.", b?.locale);
			}
		}
		function os() {
			N.value = "", M.value = !0;
		}
		function ss() {
			M.value = !1, N.value = "";
		}
		let P = f(null);
		function cs(e) {
			let t = as(e);
			P.value = t, S.error(t);
		}
		async function ls() {
			let e = N.value.trim();
			if (!e) S.error("A plugin URL is required.");
			else {
				is.value = !0, P.value = null;
				try {
					await x.install(e), S.success("Plugin installed."), ss(), await E();
				} catch (e) {
					cs(e);
				} finally {
					is.value = !1;
				}
			}
		}
		let us = f(null);
		async function ds(e) {
			if (us.value === null) {
				us.value = e.repo, P.value = null;
				try {
					await x.install(e.repo), S.success(`${e.title} installed.`), await E();
				} catch (e) {
					cs(e);
				} finally {
					us.value = null;
				}
			}
		}
		let ec = f(!1), F = f(""), tc = f(!1), nc = f(null);
		function rc() {
			F.value = "", ec.value = !0;
		}
		function ic() {
			ec.value = !1, F.value = "";
		}
		async function ac() {
			let e = F.value.trim();
			if (!e) S.error("A catalog URL is required.");
			else {
				tc.value = !0;
				try {
					await x.addCatalogSource(e), S.success("Catalog added."), ic(), await T();
				} catch (e) {
					let t = g(e);
					S.error(t === "plugin.catalog.url.invalid" ? "That catalog URL is not valid (use an http(s):// URL)." : _(e, "Couldn’t add catalog.", b?.locale));
				} finally {
					tc.value = !1;
				}
			}
		}
		async function oc(e) {
			if (nc.value === null) {
				nc.value = e;
				try {
					await x.removeCatalogSource(e), S.success("Catalog removed."), await T();
				} catch (e) {
					S.error(_(e, "Couldn’t remove catalog.", b?.locale));
				} finally {
					nc.value = null;
				}
			}
		}
		let I = f({}), sc = f(!1), cc = f(!1), L = f(null), R = f(!1), lc = f(!1), uc = t(() => Object.values(I.value).filter((e) => e.update_available).length);
		function z(e) {
			let t = I.value[e];
			return t && t.update_available ? t : null;
		}
		function dc(e) {
			let t = {};
			for (let n of e) n && typeof n.name == "string" && n.update_available && (t[n.name] = n);
			I.value = t;
		}
		function el(e) {
			if (e in I.value) {
				let t = { ...I.value };
				delete t[e], I.value = t;
			}
		}
		async function tl() {
			if (!sc.value) {
				sc.value = !0;
				try {
					let e = await x.checkUpdates();
					dc(e.updates), R.value = e.auto_update;
					let t = uc.value;
					S.success(t > 0 ? `${ut(t, "update", "updates")} available.` : "All plugins are up to date.");
				} catch (e) {
					S.error(_(e, "Couldn’t check for updates.", b?.locale));
				} finally {
					sc.value = !1;
				}
			}
		}
		function nl(e) {
			switch (g(e)) {
				case "plugin.update.no_source": return "This plugin has no update source — reinstall it from a URL to update.";
				case "plugin.update.failed": return _(e, "Update failed — the new version could not be downloaded or read.", b?.locale);
				default: return _(e, "Couldn’t update plugin.", b?.locale);
			}
		}
		async function rl(e) {
			if (L.value === null) {
				L.value = e.name, B.value = null;
				try {
					await x.updatePlugin(e.name), S.success(`${e.name} updated.`), el(e.name), await E();
				} catch (t) {
					B.value = {
						title: `Couldn’t update ${e.name}`,
						message: nl(t)
					}, S.error(nl(t));
				} finally {
					L.value = null;
				}
			}
		}
		async function il() {
			if (!cc.value) {
				cc.value = !0;
				try {
					let e = await x.updateAll();
					e.failed.length > 0 ? S.error(`${e.updated.length} updated, ${e.failed.length} failed.`) : S.success(`${ut(e.updated.length, "plugin", "plugins")} updated.`), await E();
					let t = await x.checkUpdates();
					dc(t.updates), R.value = t.auto_update;
				} catch (e) {
					S.error(_(e, "Couldn’t apply updates.", b?.locale));
				} finally {
					cc.value = !1;
				}
			}
		}
		async function al(e) {
			if (lc.value) return;
			lc.value = !0;
			let t = R.value;
			R.value = e;
			try {
				R.value = await x.setAutoUpdate(e), S.success(e ? "Auto-update enabled." : "Auto-update disabled.");
			} catch (e) {
				R.value = t, S.error(_(e, "Couldn’t change auto-update.", b?.locale));
			} finally {
				lc.value = !1;
			}
		}
		let B = f(null);
		function ol(e, t, n) {
			let r = _(t, n, b?.locale);
			B.value = {
				title: e,
				message: r
			}, S.error(r);
		}
		let V = f(null);
		async function sl(e, t) {
			if (V.value === null) {
				V.value = e.name, B.value = null;
				try {
					t ? (await x.enable(e.name), S.success(`${e.name} enabled.`)) : (await x.disable(e.name), S.success(`${e.name} disabled.`)), await E();
				} catch (n) {
					ol(t ? `Couldn’t enable ${e.name}` : `Couldn’t disable ${e.name}`, n, "Couldn’t update plugin.");
				} finally {
					V.value = null;
				}
			}
		}
		let H = f(null), cl = f(!1);
		async function ll() {
			let e = H.value;
			if (e && !cl.value) {
				cl.value = !0;
				try {
					await x.uninstall(e.name), S.success(`${e.name} uninstalled.`), H.value = null, await E();
				} catch (t) {
					ol(`Couldn’t uninstall ${e.name}`, t, "Couldn’t uninstall plugin."), H.value = null;
				} finally {
					cl.value = !1;
				}
			}
		}
		let U = f(null), W = f(null), ul = f(!1), dl = en(), eu = f(!1), G = f({}), tu = f({}), K = f({}), q = f(null), J = f(""), Y = f({}), X = f(null), Z = f(!1);
		function nu() {
			X.value = null;
		}
		ie([G, Y], nu, { deep: !0 });
		let ru = t(() => U.value ? `Configure — ${U.value.name}` : "Configure plugin"), iu = t(() => W.value ? Object.entries(W.value.settings_schema) : []), au = t(() => iu.value.length > 0), ou = t(() => W.value?.redirect_url ?? "");
		async function su() {
			let e = ou.value;
			if (e) try {
				await navigator.clipboard.writeText(e), J.value = "Redirect URL copied to clipboard.", S.success("Redirect URL copied to clipboard.");
			} catch {
				J.value = "Couldn’t copy the redirect URL. Copy it manually instead.", S.error("Couldn’t copy the redirect URL.");
			}
		}
		function cu(e) {
			return `plugin-secret-status-${e}`;
		}
		function lu(e) {
			return e.type === "array" || e.type === "object";
		}
		function uu(e) {
			return e.type === "int" || e.type === "integer" || e.type === "number" || e.type === "float" ? "number" : "text";
		}
		function du(e) {
			return e.type === "bool" || e.type === "boolean";
		}
		function ed(e, t) {
			if (du(e)) return t === !0 || t === 1 || t === "1" || t === "true";
			if (e.secret) return "";
			if (t == null) {
				let t = e.default === void 0 ? "" : e.default;
				return lu(e) && t !== "" ? JSON.stringify(t) : t;
			}
			return lu(e) && typeof t != "string" ? JSON.stringify(t) : t;
		}
		function Q(e) {
			return W.value?.secret_status?.[e] ?? null;
		}
		function $(e) {
			return Y.value[e] === !0;
		}
		function td(e) {
			if (e.secret || !("default" in e)) return null;
			let t = e.default;
			return t == null || t === "" ? null : typeof t == "boolean" ? t ? "on" : "off" : String(t);
		}
		async function nd(e) {
			U.value = e, W.value = null, G.value = {}, tu.value = {}, K.value = {}, q.value = null, J.value = "", Y.value = {}, nu(), ul.value = !0, await dl.run(async () => x.get(e.name), {
				apply: (e) => {
					W.value = e;
					let t = {};
					for (let [n, r] of Object.entries(e.settings_schema)) t[n] = ed(r, e.settings[n]);
					G.value = t, tu.value = { ...t };
				},
				fail: (e) => {
					S.error(_(e, "Couldn’t load plugin settings.", b?.locale)), U.value = null;
				},
				settle: () => {
					ul.value = !1;
				}
			});
		}
		function rd() {
			U.value = null, W.value = null, G.value = {}, tu.value = {}, K.value = {}, q.value = null, J.value = "", Y.value = {}, nu();
		}
		function id() {
			let e = {};
			if (!W.value) return e;
			for (let [t, n] of Object.entries(W.value.settings_schema)) {
				let r = G.value[t];
				if (n.secret) {
					if ($(t)) {
						e[t] = "";
						continue;
					}
					if (r === "" || r == null) continue;
					e[t] = r;
				} else r !== tu.value[t] && (e[t] = ad(n, r));
			}
			return e;
		}
		function ad(e, t) {
			if (du(e)) return t === !0;
			if (t === "" || t == null) return null;
			if (uu(e) === "number") return Number(t);
			if (lu(e)) try {
				return JSON.parse(String(t));
			} catch {
				return t;
			}
			return t;
		}
		async function od() {
			let e = U.value;
			if (!e) return;
			K.value = {}, q.value = null;
			let t = id();
			if (Object.keys(t).length === 0) S.success("No changes to save."), rd();
			else {
				eu.value = !0;
				try {
					await x.updateSettings(e.name, t), S.success("Settings saved."), rd(), await E();
				} catch (e) {
					let t = le(e);
					if (Object.keys(t).length > 0) {
						K.value = t;
						let e = Object.keys(t).map((e) => W.value?.settings_schema[e]?.label || e).join(", ");
						q.value = ro("admin.fixBeforeSaving", { keys: e }), S.error("Some settings could not be saved — check the highlighted fields.");
					} else q.value = _(e, "Couldn’t save settings.", b?.locale), S.error(q.value);
				} finally {
					eu.value = !1;
				}
			}
		}
		async function sd() {
			let e = U.value;
			if (e && !Z.value) {
				nu(), Z.value = !0;
				try {
					let t = await x.testCredentials(e.name, id());
					X.value = {
						tone: t.success ? "success" : "failure",
						message: t.message || (t.success ? "Credentials are valid." : "Credentials were rejected.")
					};
				} catch (e) {
					g(e) === "plugin.test_not_supported" || e instanceof se && e.status === 501 ? X.value = {
						tone: "unsupported",
						message: "This plugin does not support testing credentials."
					} : X.value = {
						tone: "failure",
						message: _(e, "Couldn’t run the credential test.", b?.locale)
					};
				} finally {
					Z.value = !1;
				}
			}
		}
		async function cd() {
			try {
				R.value = await x.getAutoUpdate();
			} catch {}
		}
		return ee(() => {
			oo(), T(), cd(), lo();
		}), (t, c) => (d(), i("section", nn, [
			a("header", rn, [c[12] ||= a("h1", {
				id: "plugins-heading",
				class: "admin-plugins__title"
			}, "Plugins", -1), a("div", an, [
				s(at, {
					"model-value": R.value,
					disabled: lc.value,
					label: "Auto-update",
					"aria-label": "Toggle automatic plugin updates",
					"onUpdate:modelValue": al
				}, null, 8, ["model-value", "disabled"]),
				c[11] ||= a("span", { class: "admin-plugins__head-spacer" }, null, -1),
				s(y, {
					variant: "ghost",
					size: "sm",
					"left-icon": "rewind",
					loading: sc.value,
					onClick: tl
				}, {
					default: h(() => [...c[8] ||= [o(" Check for updates ", -1)]]),
					_: 1
				}, 8, ["loading"]),
				uc.value > 0 ? (d(), n(y, {
					key: 0,
					variant: "solid",
					size: "sm",
					"left-icon": "forward",
					loading: cc.value,
					onClick: il
				}, {
					default: h(() => [o(" Update all (" + m(uc.value) + ") ", 1)]),
					_: 1
				}, 8, ["loading"])) : r("", !0),
				s(y, {
					variant: "ghost",
					size: "sm",
					"left-icon": "plus",
					onClick: rc
				}, {
					default: h(() => [...c[9] ||= [o("Add catalog", -1)]]),
					_: 1
				}),
				s(y, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: os
				}, {
					default: h(() => [...c[10] ||= [o("Install from URL", -1)]]),
					_: 1
				})
			])]),
			s(nt, {
				links: te(rt).plugins.links,
				details: te(rt).plugins.details
			}, {
				default: h(() => [...c[13] ||= [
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
			a("div", on, [c[14] ||= a("span", { class: "admin-plugins__sources-label" }, "Catalogs", -1), (d(!0), i(e, null, p(w.value.sources, (e) => (d(), n(v, {
				key: e,
				tone: "neutral"
			}, {
				default: h(() => [a("a", {
					class: "admin-plugins__source-link",
					href: te(dt)(e),
					target: "_blank",
					rel: "noopener noreferrer"
				}, m(rs(e)), 9, sn), e === w.value.default_source ? r("", !0) : (d(), i("button", {
					key: 0,
					type: "button",
					class: "admin-plugins__source-remove",
					disabled: nc.value === e,
					"aria-label": `Remove catalog ${rs(e)}`,
					onClick: (t) => oc(e)
				}, " × ", 8, cn))]),
				_: 2
			}, 1024))), 128))]),
			O.value.length > 0 ? (d(), i("div", ln, [a("div", un, [
				c[16] ||= a("span", { class: "admin-plugins__channel-label" }, "Catalog channel", -1),
				s(ot, {
					"model-value": D.value,
					options: co.value,
					disabled: k.value,
					label: "Catalog channel",
					class: "admin-plugins__channel-select",
					"onUpdate:modelValue": uo
				}, null, 8, [
					"model-value",
					"options",
					"disabled"
				]),
				A.value?.advanced ? (d(), n(v, {
					key: 0,
					tone: "warning"
				}, {
					default: h(() => [...c[15] ||= [o("Opt-in · advanced", -1)]]),
					_: 1
				})) : r("", !0)
			]), A.value?.description ? (d(), i("p", {
				key: 0,
				class: u(["admin-plugins__channel-desc", { "is-advanced": A.value.advanced }])
			}, [A.value.advanced ? (d(), n(tt, {
				key: 0,
				name: "alert",
				class: "admin-plugins__channel-desc-icon"
			})) : r("", !0), a("span", null, m(A.value.description), 1)], 2)) : r("", !0)])) : r("", !0),
			P.value ? (d(), i("div", dn, [
				s(tt, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				a("div", er, [c[17] ||= a("strong", null, "Couldn’t install the plugin.", -1), a("span", null, m(P.value), 1)]),
				a("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: c[0] ||= (e) => P.value = null
				}, " × ")
			])) : r("", !0),
			B.value ? (d(), i("div", tr, [
				s(tt, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				a("div", nr, [a("strong", null, m(B.value.title) + ".", 1), a("span", null, m(B.value.message), 1)]),
				a("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: c[1] ||= (e) => B.value = null
				}, " × ")
			])) : r("", !0),
			so.value ? (d(), i("div", rr, [s(st, {
				variant: "text",
				lines: 5
			})])) : (d(), i(e, { key: 4 }, [(d(!0), i(e, null, p(w.value.errors, (e) => (d(), i("p", {
				key: e.source,
				class: "admin-plugins__catalog-error",
				role: "alert"
			}, [
				c[18] ||= o(" Couldn’t load catalog ", -1),
				a("strong", null, m(rs(e.source)), 1),
				o(" — " + m(e.error), 1)
			]))), 128)), es.value.length === 0 && w.value.errors.length === 0 ? (d(), n(ct, {
				key: 0,
				icon: "settings",
				title: "No plugins in the catalog",
				description: "Add a catalog source or install a plugin directly from its URL."
			}, {
				actions: h(() => [s(y, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: os
				}, {
					default: h(() => [...c[19] ||= [o("Install from URL", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (d(), i("ul", ir, [(d(!0), i(e, null, p(es.value, (t) => (d(), i("li", {
				key: t.name,
				class: "admin-plugins__card"
			}, [
				a("div", ar, [a("h3", or, m(t.title), 1), a("div", sr, [
					t.type ? (d(), n(v, {
						key: 0,
						tone: "info"
					}, {
						default: h(() => [o(m(t.type), 1)]),
						_: 2
					}, 1024)) : r("", !0),
					t.installed ? (d(), n(v, {
						key: 1,
						tone: "success"
					}, {
						default: h(() => [...c[20] ||= [o("Installed", -1)]]),
						_: 1
					})) : r("", !0),
					z(t.name) ? (d(), n(v, {
						key: 2,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: h(() => [o(" Update → v" + m(z(t.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : r("", !0)
				])]),
				t.summary || t.description ? (d(), i("p", cr, m(t.summary || t.description), 1)) : r("", !0),
				t.type === "ui-theme" && t.installed && t.enabled ? (d(), i("p", lr, " Theme plugins appear under Settings → Appearance for each signed-in user — enabling one here does not change anyone's theme. ")) : r("", !0),
				t.tags.length ? (d(), i("div", ur, [(d(!0), i(e, null, p(t.tags, (e) => (d(), i("span", {
					key: e,
					class: "admin-plugins__tag"
				}, m(e), 1))), 128))])) : r("", !0),
				a("div", dr, [t.installed ? (d(), i(e, { key: 0 }, [
					s(at, {
						"model-value": t.enabled,
						label: t.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${t.title}`,
						disabled: V.value === t.name,
						"onUpdate:modelValue": (e) => sl(j(t), e)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					]),
					c[24] ||= a("span", { class: "admin-plugins__card-spacer" }, null, -1),
					z(t.name) ? (d(), n(y, {
						key: 0,
						variant: "solid",
						size: "sm",
						"left-icon": "forward",
						loading: L.value === t.name,
						"aria-label": `Update ${t.title}`,
						onClick: (e) => rl(j(t))
					}, {
						default: h(() => [...c[21] ||= [o(" Update ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"aria-label",
						"onClick"
					])) : r("", !0),
					s(y, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Configure ${t.title}`,
						onClick: (e) => nd(j(t))
					}, {
						default: h(() => [...c[22] ||= [o(" Configure ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					s(y, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Uninstall ${t.title}`,
						onClick: (e) => H.value = j(t)
					}, {
						default: h(() => [...c[23] ||= [o(" Uninstall ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				], 64)) : (d(), i(e, { key: 1 }, [
					s(y, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						loading: us.value === t.repo,
						"aria-label": `Install ${t.title}`,
						onClick: (e) => ds(t)
					}, {
						default: h(() => [...c[25] ||= [o(" Install ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"aria-label",
						"onClick"
					]),
					c[26] ||= a("span", { class: "admin-plugins__card-spacer" }, null, -1),
					a("a", {
						class: "admin-plugins__repo-link",
						href: te(dt)(t.repo),
						target: "_blank",
						rel: "noopener noreferrer"
					}, "Repo ↗", 8, ei)
				], 64))])
			]))), 128))]))], 64)),
			ns.value.length ? (d(), i("section", ti, [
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
				])], -1), a("tbody", null, [(d(!0), i(e, null, p(ns.value, (e) => (d(), i("tr", { key: e.name }, [
					a("td", null, m(e.name), 1),
					a("td", ii, [o(m(e.version) + " ", 1), z(e.name) ? (d(), n(v, {
						key: 0,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: h(() => [o(" → v" + m(z(e.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : r("", !0)]),
					a("td", null, [s(v, { tone: "info" }, {
						default: h(() => [o(m(e.type), 1)]),
						_: 2
					}, 1024)]),
					a("td", null, [s(at, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.name}`,
						disabled: V.value === e.name,
						"onUpdate:modelValue": (t) => sl(e, t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					])]),
					a("td", null, [a("div", ai, [
						z(e.name) ? (d(), n(y, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "forward",
							loading: L.value === e.name,
							"aria-label": `Update ${e.name}`,
							onClick: (t) => rl(e)
						}, {
							default: h(() => [...c[27] ||= [o(" Update ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"aria-label",
							"onClick"
						])) : r("", !0),
						s(y, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Configure ${e.name}`,
							onClick: (t) => nd(e)
						}, {
							default: h(() => [...c[28] ||= [o(" Configure ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(y, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Uninstall ${e.name}`,
							onClick: (t) => H.value = e
						}, {
							default: h(() => [...c[29] ||= [o(" Uninstall ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])])
			])) : r("", !0),
			C.value && !ao.value ? (d(), n(ct, {
				key: 6,
				icon: "alert",
				title: "Couldn’t load installed plugins",
				description: C.value,
				role: "alert"
			}, {
				actions: h(() => [s(y, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: oo
				}, {
					default: h(() => [...c[33] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : r("", !0),
			s(it, {
				modelValue: M.value,
				"onUpdate:modelValue": c[3] ||= (e) => M.value = e,
				title: "Install from URL",
				onClose: ss
			}, {
				footer: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: ss
				}, {
					default: h(() => [...c[36] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(y, {
					variant: "solid",
					size: "sm",
					loading: is.value,
					onClick: ls
				}, {
					default: h(() => [...c[37] ||= [o("Install", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "admin-plugins__form",
					onSubmit: oe(ls, ["prevent"])
				}, [a("label", oi, [
					c[34] ||= a("span", { class: "admin-plugins__label" }, "Plugin URL", -1),
					ae(a("input", {
						"onUpdate:modelValue": c[2] ||= (e) => N.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugin-name",
						required: ""
					}, null, 512), [[re, N.value]]),
					c[35] ||= a("span", { class: "admin-plugins__hint" }, " A plugin archive or git repository URL to download and install. ", -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(it, {
				modelValue: ec.value,
				"onUpdate:modelValue": c[5] ||= (e) => ec.value = e,
				title: "Add catalog",
				onClose: ic
			}, {
				footer: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: ic
				}, {
					default: h(() => [...c[40] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(y, {
					variant: "solid",
					size: "sm",
					loading: tc.value,
					onClick: ac
				}, {
					default: h(() => [...c[41] ||= [o("Add", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "admin-plugins__form",
					onSubmit: oe(ac, ["prevent"])
				}, [a("label", si, [
					c[38] ||= a("span", { class: "admin-plugins__label" }, "Catalog URL", -1),
					ae(a("input", {
						"onUpdate:modelValue": c[4] ||= (e) => F.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugins",
						required: ""
					}, null, 512), [[re, F.value]]),
					c[39] ||= a("span", { class: "admin-plugins__hint" }, [
						o(" A repository (or direct "),
						a("code", null, "plugins.json"),
						o(" URL) listing installable plugins. ")
					], -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(it, {
				"model-value": H.value !== null,
				title: "Uninstall plugin",
				size: "sm",
				"onUpdate:modelValue": c[7] ||= (e) => H.value = null
			}, {
				footer: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: c[6] ||= (e) => H.value = null
				}, {
					default: h(() => [...c[44] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(y, {
					variant: "danger",
					size: "sm",
					loading: cl.value,
					onClick: ll
				}, {
					default: h(() => [...c[45] ||= [o("Uninstall", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("p", null, [
					c[42] ||= o(" Uninstall ", -1),
					a("strong", null, m(H.value?.name), 1),
					c[43] ||= o("? This removes the plugin and its settings and cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(it, {
				"model-value": U.value !== null,
				title: ru.value,
				size: "xl",
				"onUpdate:modelValue": rd
			}, {
				footer: h(() => [
					s(y, {
						variant: "ghost",
						size: "sm",
						onClick: rd
					}, {
						default: h(() => [...c[58] ||= [o("Cancel", -1)]]),
						_: 1
					}),
					au.value ? (d(), n(y, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: Z.value,
						disabled: Z.value || eu.value,
						"aria-label": `Test the credentials for ${U.value?.name}`,
						onClick: sd
					}, {
						default: h(() => [...c[59] ||= [o(" Test credentials ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"aria-label"
					])) : r("", !0),
					au.value ? (d(), n(y, {
						key: 1,
						variant: "solid",
						size: "sm",
						loading: eu.value,
						onClick: od
					}, {
						default: h(() => [...c[60] ||= [o(" Save ", -1)]]),
						_: 1
					}, 8, ["loading"])) : r("", !0)
				]),
				default: h(() => [ul.value ? (d(), i("div", ci, [s(st, {
					variant: "text",
					lines: 4
				})])) : (d(), i("div", li, [ou.value ? (d(), i("div", ui, [
					a("span", {
						id: `plugin-redirect-url-${U.value?.name}`,
						class: "admin-plugins__label"
					}, " Redirect URL ", 8, di),
					a("div", ea, [a("code", ta, m(ou.value), 1), s(y, {
						variant: "outline",
						size: "sm",
						"aria-label": `Copy the redirect URL for ${U.value?.name}`,
						onClick: su
					}, {
						default: h(() => [...c[46] ||= [o(" Copy ", -1)]]),
						_: 1
					}, 8, ["aria-label"])]),
					c[47] ||= a("span", { class: "admin-plugins__hint" }, " Paste this into the provider's application settings to complete the connection. ", -1),
					a("span", na, m(J.value), 1)
				])) : r("", !0), au.value ? (d(), i("form", {
					key: 2,
					class: "admin-plugins__form",
					onSubmit: oe(od, ["prevent"])
				}, [
					q.value ? (d(), i("div", ra, m(q.value), 1)) : r("", !0),
					(d(!0), i(e, null, p(iu.value, ([t, l]) => (d(), i("div", {
						key: t,
						class: "admin-plugins__field"
					}, [
						l.type === "bool" || l.type === "boolean" ? (d(), n(at, {
							key: 0,
							"model-value": G.value[t] === !0,
							label: l.label || t,
							"onUpdate:modelValue": (e) => G.value[t] = e
						}, null, 8, [
							"model-value",
							"label",
							"onUpdate:modelValue"
						])) : (d(), i(e, { key: 1 }, [
							a("label", {
								for: `plugin-setting-${t}`,
								class: "admin-plugins__label"
							}, [o(m(l.label || t) + " ", 1), l.required ? (d(), i("span", aa, "*")) : (d(), i("span", oa, "optional"))], 8, ia),
							a("div", sa, [ae(a("input", {
								id: `plugin-setting-${t}`,
								"onUpdate:modelValue": (e) => G.value[t] = e,
								type: l.secret ? "password" : uu(l),
								class: u(["admin-plugins__input", { "is-invalid": K.value[t] }]),
								autocomplete: l.secret ? "new-password" : "off",
								"data-lpignore": l.secret ? "true" : void 0,
								"data-1p-ignore": l.secret ? "" : void 0,
								"data-bwignore": l.secret ? "" : void 0,
								"data-form-type": l.secret ? "other" : void 0,
								placeholder: l.secret ? $(t) ? "Will be removed on save" : Q(t) === null ? "Leave blank to keep whatever is stored" : Q(t)?.set ? "Leave blank to keep the current value" : "Not set — enter a value" : void 0,
								disabled: l.secret && $(t),
								"aria-describedby": l.secret ? cu(t) : void 0,
								"aria-invalid": K.value[t] ? "true" : void 0
							}, null, 10, ca), [[ne, G.value[t]]]), l.secret && $(t) ? (d(), n(y, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Keep the stored ${l.label || t}`,
								onClick: (e) => function(e) {
									delete Y.value[e];
								}(t)
							}, {
								default: h(() => [...c[48] ||= [o(" Undo ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : function(e, t) {
								return t.secret && Q(e)?.set !== !1;
							}(t, l) ? (d(), n(y, {
								key: 1,
								variant: "ghost",
								size: "sm",
								"aria-label": `Remove the stored ${l.label || t}`,
								onClick: (e) => function(e) {
									Y.value[e] = !0, G.value[e] = "";
								}(t)
							}, {
								default: h(() => [...c[49] ||= [o(" Remove ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : r("", !0)]),
							l.secret ? (d(), i("span", {
								key: 0,
								id: cu(t),
								class: u(["admin-plugins__secret-status", { "is-set": Q(t)?.set }])
							}, [$(t) ? (d(), i(e, { key: 0 }, [s(v, {
								tone: "warning",
								class: "admin-plugins__secret-state"
							}, {
								default: h(() => [...c[50] ||= [o("Will be removed", -1)]]),
								_: 1
							}), c[51] ||= o(" The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : Q(t) === null ? (d(), i(e, { key: 1 }, [s(v, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: h(() => [...c[52] ||= [o("Unknown", -1)]]),
								_: 1
							}), c[53] ||= o(" This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ", -1)], 64)) : Q(t)?.set ? (d(), i(e, { key: 2 }, [
								s(v, {
									tone: "success",
									class: "admin-plugins__secret-state"
								}, {
									default: h(() => [...c[54] ||= [o("Configured", -1)]]),
									_: 1
								}),
								a("span", ua, m(function(e) {
									return "•".repeat(Math.max(1, Math.min(e, 32)));
								}(Q(t)?.length ?? 0)), 1),
								o(" Currently set (" + m(Q(t)?.length) + " characters) — leave blank to keep it. ", 1)
							], 64)) : (d(), i(e, { key: 3 }, [s(v, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: h(() => [...c[55] ||= [o("Not set", -1)]]),
								_: 1
							}), c[56] ||= o(" No value is stored yet. ", -1)], 64))], 10, la)) : r("", !0)
						], 64)),
						l.description || l.link ? (d(), n(lt, {
							key: 2,
							text: l.description,
							links: function(e) {
								if (e.link) return [{
									text: e.link_text && e.link_text.trim() !== "" ? e.link_text : "Where to get this",
									url: e.link
								}];
							}(l)
						}, null, 8, ["text", "links"])) : r("", !0),
						td(l) ? (d(), i("span", da, [c[57] ||= o(" Default: ", -1), a("code", null, m(td(l)), 1)])) : r("", !0),
						K.value[t] ? (d(), i("span", eo, m(K.value[t]), 1)) : r("", !0)
					]))), 128)),
					X.value ? (d(), i("div", {
						key: 1,
						class: u(["admin-plugins__test-result", `admin-plugins__test-result--${X.value.tone}`])
					}, [s(v, {
						tone: X.value.tone === "success" ? "success" : X.value.tone === "failure" ? "error" : "neutral",
						class: "admin-plugins__test-state"
					}, {
						default: h(() => [o(m(X.value.tone === "success" ? "Passed" : X.value.tone === "failure" ? "Failed" : "Not supported"), 1)]),
						_: 1
					}, 8, ["tone"]), o(" " + m(X.value.message), 1)], 2)) : r("", !0)
				], 32)) : (d(), n(ct, {
					key: 1,
					icon: "settings",
					title: "No configurable settings",
					description: "This plugin does not expose any settings."
				}))]))]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-2b7b9b0e"]]);
export { to as default };

//# sourceMappingURL=PluginsPage-DGWftwcU.js.map