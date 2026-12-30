import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onMounted as ee, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as te, vModelDynamic as ne, vModelText as re, watch as ie, withCtx as h, withDirectives as ae, withModifiers as oe } from "vue";
import { N as se, t as ce } from "./client-DlPEoRga.js";
import { i as le, r as ue, t as de } from "./plugins-BSNbF6Tw.js";
import { t as et } from "./useToastStore-C-q9iRWV.js";
import { r as g } from "./wireErrors-BPJrp8Hi.js";
import { n as tt, t as nt } from "./Icon-CkPyiVbe.js";
import { t as _ } from "./Badge-D8IkWnLr.js";
import { t as rt } from "./PageHint-MObEntOT.js";
import { t as it } from "./helpLinks-CN9XVFOD.js";
import { t as v } from "./Button-CuF_qgrT.js";
import { t as at } from "./Modal-27didfsW.js";
import { t as ot } from "./Switch-BeGr2qQG.js";
import { t as st } from "./Select-BYDp3BI8.js";
import { t as ct } from "./Skeleton-C0xAhLqP.js";
import { t as lt } from "./EmptyState-CWbF6ybR.js";
import { t as ut } from "./HelpText-8bUh1rWb.js";
import { c as dt } from "./messages-C8X72_Vt.js";
import { t as en } from "./safeHref-DBJvnC9v.js";
import { t as tn } from "./useSequencedFetch-CL2OpUsD.js";
import { n as nn } from "./useMessages-DlSv0oiA.js";
// src/pages/admin/PluginsPage.vue?vue&type=script&setup=true&lang.ts
var rn = {
	class: "admin-plugins",
	"aria-labelledby": "plugins-heading"
}, an = { class: "admin-plugins__head" }, on = { class: "admin-plugins__head-actions" }, sn = {
	class: "admin-plugins__sources",
	"aria-label": "Catalog sources"
}, cn = ["href"], ln = [
	"disabled",
	"aria-label",
	"onClick"
], un = {
	key: 0,
	class: "admin-plugins__channel",
	role: "group",
	"aria-label": "Catalog release channel"
}, dn = { class: "admin-plugins__channel-row" }, er = {
	key: 1,
	class: "admin-plugins__install-error",
	role: "alert"
}, tr = { class: "admin-plugins__install-error-body" }, nr = {
	key: 2,
	class: "admin-plugins__install-error",
	role: "alert"
}, rr = { class: "admin-plugins__install-error-body" }, ir = {
	key: 3,
	class: "admin-plugins__skel"
}, ar = {
	key: 1,
	class: "admin-plugins__grid",
	"aria-label": "Catalog plugins"
}, or = { class: "admin-plugins__card-head" }, sr = { class: "admin-plugins__card-title" }, cr = { class: "admin-plugins__card-badges" }, lr = {
	key: 0,
	class: "admin-plugins__card-summary"
}, ur = {
	key: 1,
	class: "admin-plugins__card-theme-note"
}, dr = {
	key: 2,
	class: "admin-plugins__card-tags"
}, ei = { class: "admin-plugins__card-actions" }, ti = ["href"], ni = {
	key: 5,
	class: "admin-plugins__orphans",
	"aria-labelledby": "orphans-heading"
}, ri = { class: "admin__table-wrap" }, ii = {
	class: "admin-plugins__table",
	"aria-label": "Other installed plugins"
}, ai = { class: "admin-plugins__mono" }, oi = { class: "admin-plugins__actions" }, si = { class: "admin-plugins__field" }, ci = { class: "admin-plugins__field" }, li = {
	key: 0,
	class: "admin-plugins__skel"
}, ui = {
	key: 1,
	class: "admin-plugins__config-body",
	"aria-live": "polite"
}, di = {
	key: 0,
	class: "admin-plugins__redirect"
}, ea = ["id"], ta = { class: "admin-plugins__redirect-row" }, na = { class: "admin-plugins__redirect-value" }, ra = {
	class: "admin-plugins__visually-hidden",
	role: "status"
}, ia = {
	key: 0,
	class: "admin-plugins__config-error",
	role: "alert"
}, aa = ["for"], oa = {
	key: 0,
	class: "admin-plugins__req",
	"aria-hidden": "true",
	title: "Required"
}, sa = {
	key: 1,
	class: "admin-plugins__optional"
}, ca = { class: "admin-plugins__secret-row" }, la = [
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
], ua = ["id"], da = {
	class: "admin-plugins__secret-dots",
	"aria-hidden": "true"
}, eo = {
	key: 3,
	class: "admin-plugins__hint admin-plugins__default-hint"
}, to = {
	key: 4,
	class: "admin-plugins__error",
	role: "alert"
}, no = /*#__PURE__*/ tt(/* @__PURE__ */ c({
	__name: "PluginsPage",
	props: { client: {} },
	setup(c) {
		let tt = c, no = l("apiBase", ""), y = l("phlixConfig", null), ro = t(() => typeof no == "string" ? no : no?.value ?? ""), b = new de(tt.client ?? new ce({ baseUrl: ro.value })), x = et(), { t: io } = nn(), ao = f([]), oo = f(!0), S = f(null);
		async function so() {
			oo.value = !0, S.value = null;
			try {
				ao.value = await b.list();
			} catch (e) {
				S.value = g(e, "Couldn’t load plugins.", y?.locale), x.error(S.value);
			} finally {
				oo.value = !1;
			}
		}
		let C = f({
			default_source: "",
			sources: [],
			catalogs: [],
			errors: []
		}), co = f(!0);
		async function w() {
			co.value = !0;
			try {
				C.value = await b.catalog();
			} catch (e) {
				x.error(g(e, "Couldn’t load the plugin catalog.", y?.locale));
			} finally {
				co.value = !1;
			}
		}
		async function T() {
			await Promise.all([so(), w()]);
		}
		let E = f("stable"), D = f([]), O = f(!1), lo = t(() => D.value.map((e) => ({
			value: e.value,
			label: e.label
		}))), k = t(() => D.value.find((e) => e.value === E.value) ?? null);
		async function uo() {
			try {
				let e = await b.getChannel();
				E.value = e.channel, D.value = e.options;
			} catch {}
		}
		async function es(e) {
			let t = String(e);
			if (t === E.value || O.value) return;
			let n = E.value;
			E.value = t, O.value = !0;
			try {
				let e = await b.setChannel(t);
				E.value = e.channel, e.options.length > 0 && (D.value = e.options);
				let n = k.value?.label;
				x.success(n ? `Catalog channel set to ${n}.` : "Catalog channel updated."), await w();
			} catch (e) {
				E.value = n, x.error(g(e, "Couldn’t change the catalog channel.", y?.locale));
			} finally {
				O.value = !1;
			}
		}
		let ts = t(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of C.value.catalogs) for (let r of n.plugins) e.has(r.name) || (e.add(r.name), t.push(r));
			return t;
		}), ns = t(() => new Set(ts.value.map((e) => e.name))), rs = t(() => ao.value.filter((e) => !ns.value.has(e.name)));
		function is(e) {
			let t = e.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/i);
			if (t) return t[1];
			try {
				return new URL(e).host;
			} catch {
				return e;
			}
		}
		function A(e) {
			return {
				name: e.name,
				version: "",
				type: e.type,
				enabled: e.enabled
			};
		}
		let j = f(!1), M = f(""), as = f(!1);
		function os(e) {
			switch (ue(e)) {
				case "plugin.url.required": return "A plugin URL is required.";
				case "plugin.url.invalid_scheme": return "That does not look like a valid plugin URL (use https://…).";
				case "plugin.install.failed": return g(e, "Install failed — the plugin could not be downloaded or read.", y?.locale);
				default: return g(e, "Couldn’t install plugin.", y?.locale);
			}
		}
		function ss() {
			M.value = "", j.value = !0;
		}
		function cs() {
			j.value = !1, M.value = "";
		}
		let N = f(null);
		function ls(e) {
			let t = os(e);
			N.value = t, x.error(t);
		}
		async function us() {
			let e = M.value.trim();
			if (!e) x.error("A plugin URL is required.");
			else {
				as.value = !0, N.value = null;
				try {
					await b.install(e), x.success("Plugin install queued — it appears in the list once the server finishes installing."), cs(), await T();
				} catch (e) {
					ls(e);
				} finally {
					as.value = !1;
				}
			}
		}
		let P = f(null);
		async function ds(e) {
			if (P.value === null) {
				P.value = e.repo, N.value = null;
				try {
					await b.install(e.repo), x.success(`${e.title} install queued — it appears in the list once the server finishes installing.`), await T();
				} catch (e) {
					ls(e);
				} finally {
					P.value = null;
				}
			}
		}
		let F = f(!1), I = f(""), ec = f(!1), tc = f(null);
		function nc() {
			I.value = "", F.value = !0;
		}
		function rc() {
			F.value = !1, I.value = "";
		}
		async function ic() {
			let e = I.value.trim();
			if (!e) x.error("A catalog URL is required.");
			else {
				ec.value = !0;
				try {
					await b.addCatalogSource(e), x.success("Catalog added."), rc(), await w();
				} catch (e) {
					let t = ue(e);
					x.error(t === "plugin.catalog.url.invalid" ? "That catalog URL is not valid (use an http(s):// URL)." : g(e, "Couldn’t add catalog.", y?.locale));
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
					x.error(g(e, "Couldn’t remove catalog.", y?.locale));
				} finally {
					tc.value = null;
				}
			}
		}
		let oc = f({}), sc = f(!1), cc = f(!1), L = f(null), R = f(!1), lc = f(!1), uc = t(() => Object.values(oc.value).filter((e) => e.update_available).length);
		function z(e) {
			let t = oc.value[e];
			return t && t.update_available ? t : null;
		}
		function dc(e) {
			let t = {};
			for (let n of e) n && typeof n.name == "string" && n.update_available && (t[n.name] = n);
			oc.value = t;
		}
		async function el() {
			if (!sc.value) {
				sc.value = !0;
				try {
					let e = await b.checkUpdates();
					dc(e.updates), R.value = e.auto_update;
					let t = uc.value;
					x.success(t > 0 ? `${dt(t, "update", "updates")} available.` : "All plugins are up to date.");
				} catch (e) {
					x.error(g(e, "Couldn’t check for updates.", y?.locale));
				} finally {
					sc.value = !1;
				}
			}
		}
		async function tl(e) {
			if (L.value === null) {
				L.value = e.name, B.value = null;
				try {
					await b.updatePlugin(e.name), x.success(`${e.name} update queued — re-check for updates once the server finishes.`), await T();
				} catch (t) {
					il(`Couldn’t update ${e.name}`, t, "Couldn’t update plugin.");
				} finally {
					L.value = null;
				}
			}
		}
		async function nl() {
			if (!cc.value) {
				cc.value = !0;
				try {
					await b.updateAll(), x.success("All available updates queued — re-check for updates once the server finishes."), await T();
				} catch (e) {
					x.error(g(e, "Couldn’t apply updates.", y?.locale));
				} finally {
					cc.value = !1;
				}
			}
		}
		async function rl(e) {
			if (lc.value) return;
			lc.value = !0;
			let t = R.value;
			R.value = e;
			try {
				R.value = await b.setAutoUpdate(e), x.success(e ? "Auto-update enabled." : "Auto-update disabled.");
			} catch (e) {
				R.value = t, x.error(g(e, "Couldn’t change auto-update.", y?.locale));
			} finally {
				lc.value = !1;
			}
		}
		let B = f(null);
		function il(e, t, n) {
			let r = g(t, n, y?.locale);
			B.value = {
				title: e,
				message: r
			}, x.error(r);
		}
		let V = f(null);
		async function al(e, t) {
			if (V.value === null) {
				V.value = e.name, B.value = null;
				try {
					t ? (await b.enable(e.name), x.success(`${e.name} enabled.`)) : (await b.disable(e.name), x.success(`${e.name} disabled.`)), await T();
				} catch (n) {
					il(t ? `Couldn’t enable ${e.name}` : `Couldn’t disable ${e.name}`, n, "Couldn’t update plugin.");
				} finally {
					V.value = null;
				}
			}
		}
		let H = f(null), ol = f(!1);
		async function sl() {
			let e = H.value;
			if (e && !ol.value) {
				ol.value = !0;
				try {
					await b.uninstall(e.name), x.success(`${e.name} uninstalled.`), H.value = null, await T();
				} catch (t) {
					il(`Couldn’t uninstall ${e.name}`, t, "Couldn’t uninstall plugin."), H.value = null;
				} finally {
					ol.value = !1;
				}
			}
		}
		let U = f(null), W = f(null), cl = f(!1), ll = tn(), ul = f(!1), G = f({}), dl = f({}), K = f({}), q = f(null), J = f(""), Y = f({}), X = f(null), Z = f(!1);
		function eu() {
			X.value = null;
		}
		ie([G, Y], eu, { deep: !0 });
		let tu = t(() => U.value ? `Configure — ${U.value.name}` : "Configure plugin"), nu = t(() => W.value ? Object.entries(W.value.settings_schema) : []), ru = t(() => nu.value.length > 0), iu = t(() => W.value?.redirect_url ?? "");
		async function au() {
			let e = iu.value;
			if (e) try {
				await navigator.clipboard.writeText(e), J.value = "Redirect URL copied to clipboard.", x.success("Redirect URL copied to clipboard.");
			} catch {
				J.value = "Couldn’t copy the redirect URL. Copy it manually instead.", x.error("Couldn’t copy the redirect URL.");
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
		function Q(e) {
			return W.value?.secret_status?.[e] ?? null;
		}
		function $(e) {
			return Y.value[e] === !0;
		}
		function du(e) {
			if (e.secret || !("default" in e)) return null;
			let t = e.default;
			return t == null || t === "" ? null : typeof t == "boolean" ? t ? "on" : "off" : String(t);
		}
		async function ed(e) {
			U.value = e, W.value = null, G.value = {}, dl.value = {}, K.value = {}, q.value = null, J.value = "", Y.value = {}, eu(), cl.value = !0, await ll.run(async () => b.get(e.name), {
				apply: (e) => {
					W.value = e;
					let t = {};
					for (let [n, r] of Object.entries(e.settings_schema)) t[n] = uu(r, e.settings[n]);
					G.value = t, dl.value = { ...t };
				},
				fail: (e) => {
					x.error(g(e, "Couldn’t load plugin settings.", y?.locale)), U.value = null;
				},
				settle: () => {
					cl.value = !1;
				}
			});
		}
		function td() {
			U.value = null, W.value = null, G.value = {}, dl.value = {}, K.value = {}, q.value = null, J.value = "", Y.value = {}, eu();
		}
		function nd() {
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
				} else r !== dl.value[t] && (e[t] = rd(n, r));
			}
			return e;
		}
		function rd(e, t) {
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
		async function id() {
			let e = U.value;
			if (!e) return;
			K.value = {}, q.value = null;
			let t = nd();
			if (Object.keys(t).length === 0) x.success("No changes to save."), td();
			else {
				ul.value = !0;
				try {
					await b.updateSettings(e.name, t), x.success("Settings saved."), td(), await T();
				} catch (e) {
					let t = le(e);
					if (Object.keys(t).length > 0) {
						K.value = t;
						let e = Object.keys(t).map((e) => W.value?.settings_schema[e]?.label || e).join(", ");
						q.value = io("admin.fixBeforeSaving", { keys: e }), x.error("Some settings could not be saved — check the highlighted fields.");
					} else q.value = g(e, "Couldn’t save settings.", y?.locale), x.error(q.value);
				} finally {
					ul.value = !1;
				}
			}
		}
		function ad() {
			return JSON.stringify([U.value?.name ?? null, nd()]);
		}
		async function od() {
			let e = U.value;
			if (!e || Z.value) return;
			eu(), Z.value = !0;
			let t = ad(), n = (e) => {
				ad() === t && (X.value = e);
			};
			try {
				let t = await b.testCredentials(e.name, nd());
				n({
					tone: t.success ? "success" : "failure",
					message: t.message || (t.success ? "Credentials are valid." : "Credentials were rejected.")
				});
			} catch (e) {
				ue(e) === "plugin.test_not_supported" || e instanceof se && e.status === 501 ? n({
					tone: "unsupported",
					message: "This plugin does not support testing credentials."
				}) : n({
					tone: "failure",
					message: g(e, "Couldn’t run the credential test.", y?.locale)
				});
			} finally {
				Z.value = !1;
			}
		}
		async function sd() {
			try {
				R.value = await b.getAutoUpdate();
			} catch {}
		}
		return ee(() => {
			so(), w(), sd(), uo();
		}), (t, c) => (d(), i("section", rn, [
			a("header", an, [c[12] ||= a("h1", {
				id: "plugins-heading",
				class: "admin-plugins__title"
			}, "Plugins", -1), a("div", on, [
				s(ot, {
					"model-value": R.value,
					disabled: lc.value,
					label: "Auto-update",
					"aria-label": "Toggle automatic plugin updates",
					"onUpdate:modelValue": rl
				}, null, 8, ["model-value", "disabled"]),
				c[11] ||= a("span", { class: "admin-plugins__head-spacer" }, null, -1),
				s(v, {
					variant: "ghost",
					size: "sm",
					"left-icon": "rewind",
					loading: sc.value,
					onClick: el
				}, {
					default: h(() => [...c[8] ||= [o(" Check for updates ", -1)]]),
					_: 1
				}, 8, ["loading"]),
				uc.value > 0 ? (d(), n(v, {
					key: 0,
					variant: "solid",
					size: "sm",
					"left-icon": "forward",
					loading: cc.value,
					onClick: nl
				}, {
					default: h(() => [o(" Update all (" + m(uc.value) + ") ", 1)]),
					_: 1
				}, 8, ["loading"])) : r("", !0),
				s(v, {
					variant: "ghost",
					size: "sm",
					"left-icon": "plus",
					onClick: nc
				}, {
					default: h(() => [...c[9] ||= [o("Add catalog", -1)]]),
					_: 1
				}),
				s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: ss
				}, {
					default: h(() => [...c[10] ||= [o("Install from URL", -1)]]),
					_: 1
				})
			])]),
			s(rt, {
				links: te(it).plugins.links,
				details: te(it).plugins.details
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
			a("div", sn, [c[14] ||= a("span", { class: "admin-plugins__sources-label" }, "Catalogs", -1), (d(!0), i(e, null, p(C.value.sources, (e) => (d(), n(_, {
				key: e,
				tone: "neutral"
			}, {
				default: h(() => [a("a", {
					class: "admin-plugins__source-link",
					href: te(en)(e),
					target: "_blank",
					rel: "noopener noreferrer"
				}, m(is(e)), 9, cn), e === C.value.default_source ? r("", !0) : (d(), i("button", {
					key: 0,
					type: "button",
					class: "admin-plugins__source-remove",
					disabled: tc.value === e,
					"aria-label": `Remove catalog ${is(e)}`,
					onClick: (t) => ac(e)
				}, " × ", 8, ln))]),
				_: 2
			}, 1024))), 128))]),
			D.value.length > 0 ? (d(), i("div", un, [a("div", dn, [
				c[16] ||= a("span", { class: "admin-plugins__channel-label" }, "Catalog channel", -1),
				s(st, {
					"model-value": E.value,
					options: lo.value,
					disabled: O.value,
					label: "Catalog channel",
					class: "admin-plugins__channel-select",
					"onUpdate:modelValue": es
				}, null, 8, [
					"model-value",
					"options",
					"disabled"
				]),
				k.value?.advanced ? (d(), n(_, {
					key: 0,
					tone: "warning"
				}, {
					default: h(() => [...c[15] ||= [o("Opt-in · advanced", -1)]]),
					_: 1
				})) : r("", !0)
			]), k.value?.description ? (d(), i("p", {
				key: 0,
				class: u(["admin-plugins__channel-desc", { "is-advanced": k.value.advanced }])
			}, [k.value.advanced ? (d(), n(nt, {
				key: 0,
				name: "alert",
				class: "admin-plugins__channel-desc-icon"
			})) : r("", !0), a("span", null, m(k.value.description), 1)], 2)) : r("", !0)])) : r("", !0),
			N.value ? (d(), i("div", er, [
				s(nt, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				a("div", tr, [c[17] ||= a("strong", null, "Couldn’t install the plugin.", -1), a("span", null, m(N.value), 1)]),
				a("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: c[0] ||= (e) => N.value = null
				}, " × ")
			])) : r("", !0),
			B.value ? (d(), i("div", nr, [
				s(nt, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				a("div", rr, [a("strong", null, m(B.value.title) + ".", 1), a("span", null, m(B.value.message), 1)]),
				a("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: c[1] ||= (e) => B.value = null
				}, " × ")
			])) : r("", !0),
			co.value ? (d(), i("div", ir, [s(ct, {
				variant: "text",
				lines: 5
			})])) : (d(), i(e, { key: 4 }, [(d(!0), i(e, null, p(C.value.errors, (e) => (d(), i("p", {
				key: e.source,
				class: "admin-plugins__catalog-error",
				role: "alert"
			}, [
				c[18] ||= o(" Couldn’t load catalog ", -1),
				a("strong", null, m(is(e.source)), 1),
				o(" — " + m(e.error), 1)
			]))), 128)), ts.value.length === 0 && C.value.errors.length === 0 ? (d(), n(lt, {
				key: 0,
				icon: "settings",
				title: "No plugins in the catalog",
				description: "Add a catalog source or install a plugin directly from its URL."
			}, {
				actions: h(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: ss
				}, {
					default: h(() => [...c[19] ||= [o("Install from URL", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (d(), i("ul", ar, [(d(!0), i(e, null, p(ts.value, (t) => (d(), i("li", {
				key: t.name,
				class: "admin-plugins__card"
			}, [
				a("div", or, [a("h3", sr, m(t.title), 1), a("div", cr, [
					t.type ? (d(), n(_, {
						key: 0,
						tone: "info"
					}, {
						default: h(() => [o(m(t.type), 1)]),
						_: 2
					}, 1024)) : r("", !0),
					t.installed ? (d(), n(_, {
						key: 1,
						tone: "success"
					}, {
						default: h(() => [...c[20] ||= [o("Installed", -1)]]),
						_: 1
					})) : r("", !0),
					z(t.name) ? (d(), n(_, {
						key: 2,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: h(() => [o(" Update → v" + m(z(t.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : r("", !0)
				])]),
				t.summary || t.description ? (d(), i("p", lr, m(t.summary || t.description), 1)) : r("", !0),
				t.type === "ui-theme" && t.installed && t.enabled ? (d(), i("p", ur, " Theme plugins appear under Settings → Appearance for each signed-in user — enabling one here does not change anyone's theme. ")) : r("", !0),
				t.tags.length ? (d(), i("div", dr, [(d(!0), i(e, null, p(t.tags, (e) => (d(), i("span", {
					key: e,
					class: "admin-plugins__tag"
				}, m(e), 1))), 128))])) : r("", !0),
				a("div", ei, [t.installed ? (d(), i(e, { key: 0 }, [
					s(ot, {
						"model-value": t.enabled,
						label: t.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${t.title}`,
						disabled: V.value === t.name,
						"onUpdate:modelValue": (e) => al(A(t), e)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					]),
					c[24] ||= a("span", { class: "admin-plugins__card-spacer" }, null, -1),
					z(t.name) ? (d(), n(v, {
						key: 0,
						variant: "solid",
						size: "sm",
						"left-icon": "forward",
						loading: L.value === t.name,
						"aria-label": `Update ${t.title}`,
						onClick: (e) => tl(A(t))
					}, {
						default: h(() => [...c[21] ||= [o(" Update ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"aria-label",
						"onClick"
					])) : r("", !0),
					s(v, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Configure ${t.title}`,
						onClick: (e) => ed(A(t))
					}, {
						default: h(() => [...c[22] ||= [o(" Configure ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					s(v, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Uninstall ${t.title}`,
						onClick: (e) => H.value = A(t)
					}, {
						default: h(() => [...c[23] ||= [o(" Uninstall ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				], 64)) : (d(), i(e, { key: 1 }, [
					s(v, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						loading: P.value === t.repo,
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
						href: te(en)(t.repo),
						target: "_blank",
						rel: "noopener noreferrer"
					}, "Repo ↗", 8, ti)
				], 64))])
			]))), 128))]))], 64)),
			rs.value.length ? (d(), i("section", ni, [
				c[31] ||= a("h2", {
					id: "orphans-heading",
					class: "admin-plugins__subtitle"
				}, "Other installed plugins", -1),
				c[32] ||= a("p", { class: "admin-plugins__subnote" }, "Installed directly from a URL and not listed in any catalog.", -1),
				a("div", ri, [a("table", ii, [c[30] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Name"),
					a("th", { scope: "col" }, "Version"),
					a("th", { scope: "col" }, "Type"),
					a("th", { scope: "col" }, "Enabled"),
					a("th", {
						scope: "col",
						class: "admin-plugins__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(d(!0), i(e, null, p(rs.value, (e) => (d(), i("tr", { key: e.name }, [
					a("td", null, m(e.name), 1),
					a("td", ai, [o(m(e.version) + " ", 1), z(e.name) ? (d(), n(_, {
						key: 0,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: h(() => [o(" → v" + m(z(e.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : r("", !0)]),
					a("td", null, [s(_, { tone: "info" }, {
						default: h(() => [o(m(e.type), 1)]),
						_: 2
					}, 1024)]),
					a("td", null, [s(ot, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.name}`,
						disabled: V.value === e.name,
						"onUpdate:modelValue": (t) => al(e, t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					])]),
					a("td", null, [a("div", oi, [
						z(e.name) ? (d(), n(v, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "forward",
							loading: L.value === e.name,
							"aria-label": `Update ${e.name}`,
							onClick: (t) => tl(e)
						}, {
							default: h(() => [...c[27] ||= [o(" Update ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"aria-label",
							"onClick"
						])) : r("", !0),
						s(v, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Configure ${e.name}`,
							onClick: (t) => ed(e)
						}, {
							default: h(() => [...c[28] ||= [o(" Configure ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(v, {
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
			S.value && !oo.value ? (d(), n(lt, {
				key: 6,
				icon: "alert",
				title: "Couldn’t load installed plugins",
				description: S.value,
				role: "alert"
			}, {
				actions: h(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: so
				}, {
					default: h(() => [...c[33] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : r("", !0),
			s(at, {
				modelValue: j.value,
				"onUpdate:modelValue": c[3] ||= (e) => j.value = e,
				title: "Install from URL",
				onClose: cs
			}, {
				footer: h(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: cs
				}, {
					default: h(() => [...c[36] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: as.value,
					onClick: us
				}, {
					default: h(() => [...c[37] ||= [o("Install", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "admin-plugins__form",
					onSubmit: oe(us, ["prevent"])
				}, [a("label", si, [
					c[34] ||= a("span", { class: "admin-plugins__label" }, "Plugin URL", -1),
					ae(a("input", {
						"onUpdate:modelValue": c[2] ||= (e) => M.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugin-name",
						required: ""
					}, null, 512), [[re, M.value]]),
					c[35] ||= a("span", { class: "admin-plugins__hint" }, " A plugin archive or git repository URL to download and install. ", -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(at, {
				modelValue: F.value,
				"onUpdate:modelValue": c[5] ||= (e) => F.value = e,
				title: "Add catalog",
				onClose: rc
			}, {
				footer: h(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: rc
				}, {
					default: h(() => [...c[40] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: ec.value,
					onClick: ic
				}, {
					default: h(() => [...c[41] ||= [o("Add", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "admin-plugins__form",
					onSubmit: oe(ic, ["prevent"])
				}, [a("label", ci, [
					c[38] ||= a("span", { class: "admin-plugins__label" }, "Catalog URL", -1),
					ae(a("input", {
						"onUpdate:modelValue": c[4] ||= (e) => I.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugins",
						required: ""
					}, null, 512), [[re, I.value]]),
					c[39] ||= a("span", { class: "admin-plugins__hint" }, [
						o(" A repository (or direct "),
						a("code", null, "plugins.json"),
						o(" URL) listing installable plugins. ")
					], -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(at, {
				"model-value": H.value !== null,
				title: "Uninstall plugin",
				size: "sm",
				"onUpdate:modelValue": c[7] ||= (e) => H.value = null
			}, {
				footer: h(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: c[6] ||= (e) => H.value = null
				}, {
					default: h(() => [...c[44] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "danger",
					size: "sm",
					loading: ol.value,
					onClick: sl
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
			s(at, {
				"model-value": U.value !== null,
				title: tu.value,
				size: "xl",
				"onUpdate:modelValue": td
			}, {
				footer: h(() => [
					s(v, {
						variant: "ghost",
						size: "sm",
						onClick: td
					}, {
						default: h(() => [...c[58] ||= [o("Cancel", -1)]]),
						_: 1
					}),
					ru.value ? (d(), n(v, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: Z.value,
						disabled: Z.value || ul.value,
						"aria-label": `Test the credentials for ${U.value?.name}`,
						onClick: od
					}, {
						default: h(() => [...c[59] ||= [o(" Test credentials ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"aria-label"
					])) : r("", !0),
					ru.value ? (d(), n(v, {
						key: 1,
						variant: "solid",
						size: "sm",
						loading: ul.value,
						onClick: id
					}, {
						default: h(() => [...c[60] ||= [o(" Save ", -1)]]),
						_: 1
					}, 8, ["loading"])) : r("", !0)
				]),
				default: h(() => [cl.value ? (d(), i("div", li, [s(ct, {
					variant: "text",
					lines: 4
				})])) : (d(), i("div", ui, [iu.value ? (d(), i("div", di, [
					a("span", {
						id: `plugin-redirect-url-${U.value?.name}`,
						class: "admin-plugins__label"
					}, " Redirect URL ", 8, ea),
					a("div", ta, [a("code", na, m(iu.value), 1), s(v, {
						variant: "outline",
						size: "sm",
						"aria-label": `Copy the redirect URL for ${U.value?.name}`,
						onClick: au
					}, {
						default: h(() => [...c[46] ||= [o(" Copy ", -1)]]),
						_: 1
					}, 8, ["aria-label"])]),
					c[47] ||= a("span", { class: "admin-plugins__hint" }, " Paste this into the provider's application settings to complete the connection. ", -1),
					a("span", ra, m(J.value), 1)
				])) : r("", !0), ru.value ? (d(), i("form", {
					key: 2,
					class: "admin-plugins__form",
					onSubmit: oe(id, ["prevent"])
				}, [
					q.value ? (d(), i("div", ia, m(q.value), 1)) : r("", !0),
					(d(!0), i(e, null, p(nu.value, ([t, l]) => (d(), i("div", {
						key: t,
						class: "admin-plugins__field"
					}, [
						l.type === "bool" || l.type === "boolean" ? (d(), n(ot, {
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
							}, [o(m(l.label || t) + " ", 1), l.required ? (d(), i("span", oa, "*")) : (d(), i("span", sa, "optional"))], 8, aa),
							a("div", ca, [ae(a("input", {
								id: `plugin-setting-${t}`,
								"onUpdate:modelValue": (e) => G.value[t] = e,
								type: l.secret ? "password" : cu(l),
								class: u(["admin-plugins__input", { "is-invalid": K.value[t] }]),
								autocomplete: l.secret ? "new-password" : "off",
								"data-lpignore": l.secret ? "true" : void 0,
								"data-1p-ignore": l.secret ? "" : void 0,
								"data-bwignore": l.secret ? "" : void 0,
								"data-form-type": l.secret ? "other" : void 0,
								placeholder: l.secret ? $(t) ? "Will be removed on save" : Q(t) === null ? "Leave blank to keep whatever is stored" : Q(t)?.set ? "Leave blank to keep the current value" : "Not set — enter a value" : void 0,
								disabled: l.secret && $(t),
								"aria-describedby": l.secret ? ou(t) : void 0,
								"aria-invalid": K.value[t] ? "true" : void 0
							}, null, 10, la), [[ne, G.value[t]]]), l.secret && $(t) ? (d(), n(v, {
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
							}(t, l) ? (d(), n(v, {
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
								id: ou(t),
								class: u(["admin-plugins__secret-status", { "is-set": Q(t)?.set }])
							}, [$(t) ? (d(), i(e, { key: 0 }, [s(_, {
								tone: "warning",
								class: "admin-plugins__secret-state"
							}, {
								default: h(() => [...c[50] ||= [o("Will be removed", -1)]]),
								_: 1
							}), c[51] ||= o(" The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : Q(t) === null ? (d(), i(e, { key: 1 }, [s(_, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: h(() => [...c[52] ||= [o("Unknown", -1)]]),
								_: 1
							}), c[53] ||= o(" This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ", -1)], 64)) : Q(t)?.set ? (d(), i(e, { key: 2 }, [
								s(_, {
									tone: "success",
									class: "admin-plugins__secret-state"
								}, {
									default: h(() => [...c[54] ||= [o("Configured", -1)]]),
									_: 1
								}),
								a("span", da, m(function(e) {
									return "•".repeat(Math.max(1, Math.min(e, 32)));
								}(Q(t)?.length ?? 0)), 1),
								o(" Currently set (" + m(Q(t)?.length) + " characters) — leave blank to keep it. ", 1)
							], 64)) : (d(), i(e, { key: 3 }, [s(_, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: h(() => [...c[55] ||= [o("Not set", -1)]]),
								_: 1
							}), c[56] ||= o(" No value is stored yet. ", -1)], 64))], 10, ua)) : r("", !0)
						], 64)),
						l.description || l.link ? (d(), n(ut, {
							key: 2,
							text: l.description,
							links: function(e) {
								if (e.link) return [{
									text: e.link_text && e.link_text.trim() !== "" ? e.link_text : "Where to get this",
									url: e.link
								}];
							}(l)
						}, null, 8, ["text", "links"])) : r("", !0),
						du(l) ? (d(), i("span", eo, [c[57] ||= o(" Default: ", -1), a("code", null, m(du(l)), 1)])) : r("", !0),
						K.value[t] ? (d(), i("span", to, m(K.value[t]), 1)) : r("", !0)
					]))), 128)),
					X.value ? (d(), i("div", {
						key: 1,
						class: u(["admin-plugins__test-result", `admin-plugins__test-result--${X.value.tone}`])
					}, [s(_, {
						tone: X.value.tone === "success" ? "success" : X.value.tone === "failure" ? "error" : "neutral",
						class: "admin-plugins__test-state"
					}, {
						default: h(() => [o(m(X.value.tone === "success" ? "Passed" : X.value.tone === "failure" ? "Failed" : "Not supported"), 1)]),
						_: 1
					}, 8, ["tone"]), o(" " + m(X.value.message), 1)], 2)) : r("", !0)
				], 32)) : (d(), n(lt, {
					key: 1,
					icon: "settings",
					title: "No configurable settings",
					description: "This plugin does not expose any settings."
				}))]))]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-42c96afd"]]);
export { no as default };

//# sourceMappingURL=PluginsPage-HY-ix7R9.js.map