import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as ee, onMounted as te, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vModelDynamic as ne, vModelText as re, watch as ie, withCtx as h, withDirectives as ae, withModifiers as oe } from "vue";
import { N as se, t as ce } from "./client-56H697Xo.js";
import { i as le, r as ue, t as de } from "./plugins-CfSsFrco.js";
import { t as et } from "./useToastStore-C-q9iRWV.js";
import { r as g } from "./wireErrors-spflSUqr.js";
import { t as tt } from "./Icon-CW9FfPUX.js";
import { t as _ } from "./Badge-CU4oiu5A.js";
import { t as nt } from "./PageHint-CR_NSel3.js";
import { t as rt } from "./helpLinks-CN9XVFOD.js";
import { t as v } from "./Button-CvISsL1K.js";
import { t as it } from "./Modal-DC1pWQ7U.js";
import { t as at } from "./Switch-BajyKOuj.js";
import { t as ot } from "./Select-CCCPy7Dv.js";
import { t as st } from "./Skeleton-BYvmo4Wh.js";
import { t as ct } from "./EmptyState-C6OX1yXY.js";
import { t as lt } from "./HelpText-B9nGcGQs.js";
import { c as ut } from "./messages-Dtgd3x30.js";
import { t as dt } from "./safeHref-DBJvnC9v.js";
import { t as en } from "./useSequencedFetch-CL2OpUsD.js";
import { n as tn } from "./useMessages-DsjD9pAf.js";
import { t as nn } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
	key: 0,
	class: "admin-plugins__field admin-plugins__search"
}, or = {
	key: 3,
	class: "admin-plugins__grid",
	"aria-label": "Catalog plugins"
}, sr = { class: "admin-plugins__card-head" }, cr = { class: "admin-plugins__card-title" }, lr = { class: "admin-plugins__card-badges" }, ur = {
	key: 0,
	class: "admin-plugins__card-summary"
}, dr = {
	key: 1,
	class: "admin-plugins__card-theme-note"
}, ei = {
	key: 2,
	class: "admin-plugins__card-tags"
}, ti = { class: "admin-plugins__card-actions" }, ni = ["href"], ri = {
	key: 5,
	class: "admin-plugins__orphans",
	"aria-labelledby": "orphans-heading"
}, ii = { class: "admin__table-wrap" }, ai = {
	class: "admin-plugins__table",
	"aria-label": "Other installed plugins"
}, oi = { class: "admin-plugins__mono" }, si = { class: "admin-plugins__actions" }, ci = { class: "admin-plugins__field" }, li = {
	key: 0,
	class: "admin-plugins__error",
	role: "alert"
}, ui = { class: "admin-plugins__field" }, di = {
	key: 0,
	class: "admin-plugins__error",
	role: "alert"
}, ea = {
	key: 0,
	class: "admin-plugins__skel"
}, ta = {
	key: 1,
	class: "admin-plugins__config-body",
	"aria-live": "polite"
}, na = {
	key: 0,
	class: "admin-plugins__redirect"
}, ra = ["id"], ia = { class: "admin-plugins__redirect-row" }, aa = { class: "admin-plugins__redirect-value" }, oa = {
	class: "admin-plugins__visually-hidden",
	role: "status"
}, sa = {
	key: 0,
	class: "admin-plugins__config-error",
	role: "alert"
}, ca = ["for"], la = {
	key: 0,
	class: "admin-plugins__req",
	"aria-hidden": "true",
	title: "Required"
}, ua = {
	key: 1,
	class: "admin-plugins__optional"
}, da = { class: "admin-plugins__secret-row" }, eo = [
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
], to = ["id"], no = {
	class: "admin-plugins__secret-dots",
	"aria-hidden": "true"
}, ro = {
	key: 3,
	class: "admin-plugins__hint admin-plugins__default-hint"
}, io = {
	key: 4,
	class: "admin-plugins__error",
	role: "alert"
}, ao = /*#__PURE__*/ nn(/* @__PURE__ */ c({
	__name: "PluginsPage",
	props: { client: {} },
	setup(c) {
		let nn = c, ao = l("apiBase", ""), y = l("phlixConfig", null), oo = t(() => typeof ao == "string" ? ao : ao?.value ?? ""), b = new de(nn.client ?? new ce({ baseUrl: oo.value })), x = et(), { t: so } = tn(), co = d([]), lo = d(!0), S = d(null);
		async function uo() {
			lo.value = !0, S.value = null;
			try {
				co.value = await b.list();
			} catch (e) {
				S.value = g(e, "Couldn’t load plugins.", y?.locale), x.error(S.value);
			} finally {
				lo.value = !1;
			}
		}
		let C = d({
			default_source: "",
			sources: [],
			catalogs: [],
			errors: []
		}), es = d(!0);
		async function w() {
			es.value = !0;
			try {
				C.value = await b.catalog();
			} catch (e) {
				x.error(g(e, "Couldn’t load the plugin catalog.", y?.locale));
			} finally {
				es.value = !1;
			}
		}
		async function T() {
			await Promise.all([uo(), w()]);
		}
		let E = d("stable"), D = d([]), ts = d(!1), ns = t(() => D.value.map((e) => ({
			value: e.value,
			label: e.label
		}))), O = t(() => D.value.find((e) => e.value === E.value) ?? null);
		async function rs() {
			try {
				let e = await b.getChannel();
				E.value = e.channel, D.value = e.options;
			} catch {}
		}
		async function is(e) {
			let t = String(e);
			if (t === E.value || ts.value) return;
			let n = E.value;
			E.value = t, ts.value = !0;
			try {
				let e = await b.setChannel(t);
				E.value = e.channel, e.options.length > 0 && (D.value = e.options);
				let n = O.value?.label;
				x.success(n ? `Catalog channel set to ${n}.` : "Catalog channel updated."), await w();
			} catch (e) {
				E.value = n, x.error(g(e, "Couldn’t change the catalog channel.", y?.locale));
			} finally {
				ts.value = !1;
			}
		}
		let k = t(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of C.value.catalogs) for (let r of n.plugins) e.has(r.name) || (e.add(r.name), t.push(r));
			return t;
		}), as = d(""), os = t(() => as.value.trim().toLowerCase()), ss = t(() => {
			let e = os.value, t = k.value;
			return e === "" ? t : t.filter((t) => t.title.toLowerCase().includes(e) || t.name.toLowerCase().includes(e) || t.summary.toLowerCase().includes(e) || t.description.toLowerCase().includes(e) || t.tags.some((t) => t.toLowerCase().includes(e)));
		}), cs = t(() => new Set(k.value.map((e) => e.name))), ls = t(() => co.value.filter((e) => !cs.value.has(e.name)));
		function us(e) {
			let t = e.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/i);
			if (t) return t[1];
			try {
				return new URL(e).host;
			} catch {
				return e;
			}
		}
		function ds(e) {
			return {
				name: e.name,
				version: "",
				type: e.type,
				enabled: e.enabled
			};
		}
		function ec(e) {
			try {
				let t = new URL(e);
				return t.protocol === "http:" || t.protocol === "https:";
			} catch {
				return !1;
			}
		}
		let tc = d(!1), A = d(""), nc = d(!1), j = d("");
		function rc(e) {
			switch (ue(e)) {
				case "plugin.url.required": return "A plugin URL is required.";
				case "plugin.url.invalid_scheme": return "That does not look like a valid plugin URL (use https://…).";
				case "plugin.install.failed": return g(e, "Install failed — the plugin could not be downloaded or read.", y?.locale);
				default: return g(e, "Couldn’t install plugin.", y?.locale);
			}
		}
		function ic() {
			A.value = "", j.value = "", tc.value = !0;
		}
		function ac() {
			tc.value = !1, A.value = "", j.value = "";
		}
		let M = d(null);
		function oc(e) {
			let t = rc(e);
			M.value = t, x.error(t);
		}
		async function sc() {
			j.value = "";
			let e = A.value.trim();
			if (!e) j.value = "A plugin URL is required.";
			else if (!ec(e)) j.value = "That does not look like a valid plugin URL (use https://…).";
			else {
				nc.value = !0, M.value = null;
				try {
					await b.install(e), x.success("Plugin install queued — it appears in the list once the server finishes installing."), ac(), await T();
				} catch (e) {
					let t = rc(e);
					j.value = t, x.error(t);
				} finally {
					nc.value = !1;
				}
			}
		}
		let cc = d(null);
		async function lc(e) {
			if (cc.value === null) {
				cc.value = e.repo, M.value = null;
				try {
					await b.install(e.repo), x.success(`${e.title} install queued — it appears in the list once the server finishes installing.`), await T();
				} catch (e) {
					oc(e);
				} finally {
					cc.value = null;
				}
			}
		}
		let N = d(!1), P = d(""), uc = d(!1), F = d(""), dc = d(null);
		function el() {
			P.value = "", F.value = "", N.value = !0;
		}
		function tl() {
			N.value = !1, P.value = "", F.value = "";
		}
		async function nl() {
			F.value = "";
			let e = P.value.trim();
			if (!e) F.value = "A catalog URL is required.";
			else if (!ec(e)) F.value = "That catalog URL is not valid (use an http(s):// URL).";
			else {
				uc.value = !0;
				try {
					await b.addCatalogSource(e), x.success("Catalog added."), tl(), await w();
				} catch (e) {
					let t = ue(e) === "plugin.catalog.url.invalid" ? "That catalog URL is not valid (use an http(s):// URL)." : g(e, "Couldn’t add catalog.", y?.locale);
					F.value = t, x.error(t);
				} finally {
					uc.value = !1;
				}
			}
		}
		async function rl(e) {
			if (dc.value === null) {
				dc.value = e;
				try {
					await b.removeCatalogSource(e), x.success("Catalog removed."), await w();
				} catch (e) {
					x.error(g(e, "Couldn’t remove catalog.", y?.locale));
				} finally {
					dc.value = null;
				}
			}
		}
		let il = d({}), al = d(!1), ol = d(!1), I = d(null), L = d(!1), sl = d(!1), cl = t(() => Object.values(il.value).filter((e) => e.update_available).length);
		function R(e) {
			let t = il.value[e];
			return t && t.update_available ? t : null;
		}
		function ll(e) {
			let t = {};
			for (let n of e) n && typeof n.name == "string" && n.update_available && (t[n.name] = n);
			il.value = t;
		}
		async function ul() {
			if (!al.value) {
				al.value = !0;
				try {
					let e = await b.checkUpdates();
					ll(e.updates), L.value = e.auto_update;
					let t = cl.value;
					x.success(t > 0 ? `${ut(t, "update", "updates")} available.` : "All plugins are up to date.");
				} catch (e) {
					x.error(g(e, "Couldn’t check for updates.", y?.locale));
				} finally {
					al.value = !1;
				}
			}
		}
		async function dl(e) {
			if (I.value === null) {
				I.value = e.name, z.value = null;
				try {
					await b.updatePlugin(e.name), x.success(`${e.name} update queued — re-check for updates once the server finishes.`), await T();
				} catch (t) {
					nu(`Couldn’t update ${e.name}`, t, "Couldn’t update plugin.");
				} finally {
					I.value = null;
				}
			}
		}
		async function eu() {
			if (!ol.value) {
				ol.value = !0;
				try {
					await b.updateAll(), x.success("All available updates queued — re-check for updates once the server finishes."), await T();
				} catch (e) {
					x.error(g(e, "Couldn’t apply updates.", y?.locale));
				} finally {
					ol.value = !1;
				}
			}
		}
		async function tu(e) {
			if (sl.value) return;
			sl.value = !0;
			let t = L.value;
			L.value = e;
			try {
				L.value = await b.setAutoUpdate(e), x.success(e ? "Auto-update enabled." : "Auto-update disabled.");
			} catch (e) {
				L.value = t, x.error(g(e, "Couldn’t change auto-update.", y?.locale));
			} finally {
				sl.value = !1;
			}
		}
		let z = d(null);
		function nu(e, t, n) {
			let r = g(t, n, y?.locale);
			z.value = {
				title: e,
				message: r
			}, x.error(r);
		}
		let B = d(null);
		async function ru(e, t) {
			if (B.value === null) {
				B.value = e.name, z.value = null;
				try {
					t ? (await b.enable(e.name), x.success(`${e.name} enabled.`)) : (await b.disable(e.name), x.success(`${e.name} disabled.`)), await T();
				} catch (n) {
					nu(t ? `Couldn’t enable ${e.name}` : `Couldn’t disable ${e.name}`, n, "Couldn’t update plugin.");
				} finally {
					B.value = null;
				}
			}
		}
		let V = d(null), iu = d(!1);
		async function au() {
			let e = V.value;
			if (e && !iu.value) {
				iu.value = !0;
				try {
					await b.uninstall(e.name), x.success(`${e.name} uninstalled.`), V.value = null, await T();
				} catch (t) {
					nu(`Couldn’t uninstall ${e.name}`, t, "Couldn’t uninstall plugin."), V.value = null;
				} finally {
					iu.value = !1;
				}
			}
		}
		let H = d(null), U = d(null), ou = d(!1), su = en(), cu = d(!1), W = d({}), lu = d({}), G = d({}), K = d(null), q = d(""), J = d({}), Y = d(null), X = d(!1);
		function Z() {
			Y.value = null;
		}
		ie([W, J], Z, { deep: !0 });
		let uu = t(() => H.value ? `Configure — ${H.value.name}` : "Configure plugin"), du = t(() => U.value ? Object.entries(U.value.settings_schema) : []), ed = t(() => du.value.length > 0), td = t(() => U.value?.redirect_url ?? "");
		async function nd() {
			let e = td.value;
			if (e) try {
				await navigator.clipboard.writeText(e), q.value = "Redirect URL copied to clipboard.", x.success("Redirect URL copied to clipboard.");
			} catch {
				q.value = "Couldn’t copy the redirect URL. Copy it manually instead.", x.error("Couldn’t copy the redirect URL.");
			}
		}
		function rd(e) {
			return `plugin-secret-status-${e}`;
		}
		function id(e) {
			return e.type === "array" || e.type === "object";
		}
		function ad(e) {
			return e.type === "int" || e.type === "integer" || e.type === "number" || e.type === "float" ? "number" : "text";
		}
		function od(e) {
			return e.type === "bool" || e.type === "boolean";
		}
		function sd(e, t) {
			if (od(e)) return t === !0 || t === 1 || t === "1" || t === "true";
			if (e.secret) return "";
			if (t == null) {
				let t = e.default === void 0 ? "" : e.default;
				return id(e) && t !== "" ? JSON.stringify(t) : t;
			}
			return id(e) && typeof t != "string" ? JSON.stringify(t) : t;
		}
		function Q(e) {
			return U.value?.secret_status?.[e] ?? null;
		}
		function $(e) {
			return J.value[e] === !0;
		}
		function cd(e) {
			if (e.secret || !("default" in e)) return null;
			let t = e.default;
			return t == null || t === "" ? null : typeof t == "boolean" ? t ? "on" : "off" : String(t);
		}
		async function ld(e) {
			H.value = e, U.value = null, W.value = {}, lu.value = {}, G.value = {}, K.value = null, q.value = "", J.value = {}, Z(), ou.value = !0, await su.run(async () => b.get(e.name), {
				apply: (e) => {
					U.value = e;
					let t = {};
					for (let [n, r] of Object.entries(e.settings_schema)) t[n] = sd(r, e.settings[n]);
					W.value = t, lu.value = { ...t };
				},
				fail: (e) => {
					x.error(g(e, "Couldn’t load plugin settings.", y?.locale)), H.value = null;
				},
				settle: () => {
					ou.value = !1;
				}
			});
		}
		function ud() {
			H.value = null, U.value = null, W.value = {}, lu.value = {}, G.value = {}, K.value = null, q.value = "", J.value = {}, Z();
		}
		function dd() {
			let e = {};
			if (!U.value) return e;
			for (let [t, n] of Object.entries(U.value.settings_schema)) {
				let r = W.value[t];
				if (n.secret) {
					if ($(t)) {
						e[t] = "";
						continue;
					}
					if (r === "" || r == null) continue;
					e[t] = r;
				} else r !== lu.value[t] && (e[t] = ef(n, r));
			}
			return e;
		}
		function ef(e, t) {
			if (od(e)) return t === !0;
			if (t === "" || t == null) return null;
			if (ad(e) === "number") return Number(t);
			if (id(e)) try {
				return JSON.parse(String(t));
			} catch {
				return t;
			}
			return t;
		}
		async function tf() {
			let e = H.value;
			if (!e) return;
			G.value = {}, K.value = null;
			let t = dd();
			if (Object.keys(t).length === 0) x.success("No changes to save."), ud();
			else {
				cu.value = !0;
				try {
					await b.updateSettings(e.name, t), x.success("Settings saved."), ud(), await T();
				} catch (e) {
					let t = le(e);
					if (Object.keys(t).length > 0) {
						G.value = t;
						let e = Object.keys(t).map((e) => U.value?.settings_schema[e]?.label || e).join(", ");
						K.value = so("admin.fixBeforeSaving", { keys: e }), x.error("Some settings could not be saved — check the highlighted fields.");
					} else K.value = g(e, "Couldn’t save settings.", y?.locale), x.error(K.value);
				} finally {
					cu.value = !1;
				}
			}
		}
		function nf() {
			return JSON.stringify([H.value?.name ?? null, dd()]);
		}
		async function rf() {
			let e = H.value;
			if (!e || X.value) return;
			Z(), X.value = !0;
			let t = nf(), n = (e) => {
				nf() === t && (Y.value = e);
			};
			try {
				let t = await b.testCredentials(e.name, dd());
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
				X.value = !1;
			}
		}
		async function af() {
			try {
				L.value = await b.getAutoUpdate();
			} catch {}
		}
		return te(() => {
			uo(), w(), af(), rs();
		}), (t, c) => (u(), i("section", rn, [
			a("header", an, [c[14] ||= a("h1", {
				id: "plugins-heading",
				class: "admin-plugins__title"
			}, "Plugins", -1), a("div", on, [
				s(at, {
					"model-value": L.value,
					disabled: sl.value,
					label: "Auto-update",
					"aria-label": "Toggle automatic plugin updates",
					"onUpdate:modelValue": tu
				}, null, 8, ["model-value", "disabled"]),
				c[13] ||= a("span", { class: "admin-plugins__head-spacer" }, null, -1),
				s(v, {
					variant: "ghost",
					size: "sm",
					"left-icon": "rewind",
					loading: al.value,
					onClick: ul
				}, {
					default: h(() => [...c[10] ||= [o(" Check for updates ", -1)]]),
					_: 1
				}, 8, ["loading"]),
				cl.value > 0 ? (u(), n(v, {
					key: 0,
					variant: "solid",
					size: "sm",
					"left-icon": "forward",
					loading: ol.value,
					onClick: eu
				}, {
					default: h(() => [o(" Update all (" + p(cl.value) + ") ", 1)]),
					_: 1
				}, 8, ["loading"])) : r("", !0),
				s(v, {
					variant: "ghost",
					size: "sm",
					"left-icon": "plus",
					onClick: el
				}, {
					default: h(() => [...c[11] ||= [o("Add catalog", -1)]]),
					_: 1
				}),
				s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: ic
				}, {
					default: h(() => [...c[12] ||= [o("Install from URL", -1)]]),
					_: 1
				})
			])]),
			s(nt, {
				links: m(rt).plugins.links,
				details: m(rt).plugins.details
			}, {
				default: h(() => [...c[15] ||= [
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
			a("div", sn, [c[16] ||= a("span", { class: "admin-plugins__sources-label" }, "Catalogs", -1), (u(!0), i(e, null, f(C.value.sources, (e) => (u(), n(_, {
				key: e,
				tone: "neutral"
			}, {
				default: h(() => [a("a", {
					class: "admin-plugins__source-link",
					href: m(dt)(e),
					target: "_blank",
					rel: "noopener noreferrer"
				}, p(us(e)), 9, cn), e === C.value.default_source ? r("", !0) : (u(), i("button", {
					key: 0,
					type: "button",
					class: "admin-plugins__source-remove",
					disabled: dc.value === e,
					"aria-label": `Remove catalog ${us(e)}`,
					onClick: (t) => rl(e)
				}, " × ", 8, ln))]),
				_: 2
			}, 1024))), 128))]),
			D.value.length > 0 ? (u(), i("div", un, [a("div", dn, [
				c[18] ||= a("span", { class: "admin-plugins__channel-label" }, "Catalog channel", -1),
				s(ot, {
					"model-value": E.value,
					options: ns.value,
					disabled: ts.value,
					label: "Catalog channel",
					class: "admin-plugins__channel-select",
					"onUpdate:modelValue": is
				}, null, 8, [
					"model-value",
					"options",
					"disabled"
				]),
				O.value?.advanced ? (u(), n(_, {
					key: 0,
					tone: "warning"
				}, {
					default: h(() => [...c[17] ||= [o("Opt-in · advanced", -1)]]),
					_: 1
				})) : r("", !0)
			]), O.value?.description ? (u(), i("p", {
				key: 0,
				class: ee(["admin-plugins__channel-desc", { "is-advanced": O.value.advanced }])
			}, [O.value.advanced ? (u(), n(tt, {
				key: 0,
				name: "alert",
				class: "admin-plugins__channel-desc-icon"
			})) : r("", !0), a("span", null, p(O.value.description), 1)], 2)) : r("", !0)])) : r("", !0),
			M.value ? (u(), i("div", er, [
				s(tt, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				a("div", tr, [c[19] ||= a("strong", null, "Couldn’t install the plugin.", -1), a("span", null, p(M.value), 1)]),
				a("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: c[0] ||= (e) => M.value = null
				}, " × ")
			])) : r("", !0),
			z.value ? (u(), i("div", nr, [
				s(tt, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				a("div", rr, [a("strong", null, p(z.value.title) + ".", 1), a("span", null, p(z.value.message), 1)]),
				a("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: c[1] ||= (e) => z.value = null
				}, " × ")
			])) : r("", !0),
			es.value ? (u(), i("div", ir, [s(st, {
				variant: "text",
				lines: 5
			})])) : (u(), i(e, { key: 4 }, [
				(u(!0), i(e, null, f(C.value.errors, (e) => (u(), i("p", {
					key: e.source,
					class: "admin-plugins__catalog-error",
					role: "alert"
				}, [
					c[20] ||= o(" Couldn’t load catalog ", -1),
					a("strong", null, p(us(e.source)), 1),
					o(" — " + p(e.error), 1)
				]))), 128)),
				k.value.length > 0 ? (u(), i("label", ar, [c[21] ||= a("span", { class: "admin-plugins__label" }, "Search catalog", -1), ae(a("input", {
					"onUpdate:modelValue": c[2] ||= (e) => as.value = e,
					type: "search",
					class: "admin-plugins__input",
					"data-testid": "plugins-catalog-search",
					autocomplete: "off",
					placeholder: "Filter by title, name, description or tag…"
				}, null, 512), [[re, as.value]])])) : r("", !0),
				k.value.length === 0 && C.value.errors.length === 0 ? (u(), n(ct, {
					key: 1,
					icon: "settings",
					title: "No plugins in the catalog",
					description: "Add a catalog source or install a plugin directly from its URL."
				}, {
					actions: h(() => [s(v, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						onClick: ic
					}, {
						default: h(() => [...c[22] ||= [o("Install from URL", -1)]]),
						_: 1
					})]),
					_: 1
				})) : k.value.length > 0 && ss.value.length === 0 ? (u(), n(ct, {
					key: 2,
					icon: "search",
					title: "No plugins match your search",
					description: "Nothing in the loaded catalogs matches that filter."
				}, {
					actions: h(() => [s(v, {
						variant: "solid",
						size: "sm",
						onClick: c[3] ||= (e) => as.value = ""
					}, {
						default: h(() => [...c[23] ||= [o("Clear search", -1)]]),
						_: 1
					})]),
					_: 1
				})) : (u(), i("ul", or, [(u(!0), i(e, null, f(ss.value, (t) => (u(), i("li", {
					key: t.name,
					class: "admin-plugins__card"
				}, [
					a("div", sr, [a("h3", cr, p(t.title), 1), a("div", lr, [
						t.type ? (u(), n(_, {
							key: 0,
							tone: "info"
						}, {
							default: h(() => [o(p(t.type), 1)]),
							_: 2
						}, 1024)) : r("", !0),
						t.installed ? (u(), n(_, {
							key: 1,
							tone: "success"
						}, {
							default: h(() => [...c[24] ||= [o("Installed", -1)]]),
							_: 1
						})) : r("", !0),
						R(t.name) ? (u(), n(_, {
							key: 2,
							tone: "warning",
							class: "admin-plugins__update-badge"
						}, {
							default: h(() => [o(" Update → v" + p(R(t.name)?.latest_version), 1)]),
							_: 2
						}, 1024)) : r("", !0)
					])]),
					t.summary || t.description ? (u(), i("p", ur, p(t.summary || t.description), 1)) : r("", !0),
					t.type === "ui-theme" && t.installed && t.enabled ? (u(), i("p", dr, " Theme plugins appear under Settings → Appearance for each signed-in user — enabling one here does not change anyone's theme. ")) : r("", !0),
					t.tags.length ? (u(), i("div", ei, [(u(!0), i(e, null, f(t.tags, (e) => (u(), i("span", {
						key: e,
						class: "admin-plugins__tag"
					}, p(e), 1))), 128))])) : r("", !0),
					a("div", ti, [t.installed ? (u(), i(e, { key: 0 }, [
						s(at, {
							"model-value": t.enabled,
							label: t.enabled ? "Enabled" : "Disabled",
							"aria-label": `Toggle ${t.title}`,
							disabled: B.value === t.name,
							"onUpdate:modelValue": (e) => ru(ds(t), e)
						}, null, 8, [
							"model-value",
							"label",
							"aria-label",
							"disabled",
							"onUpdate:modelValue"
						]),
						c[28] ||= a("span", { class: "admin-plugins__card-spacer" }, null, -1),
						R(t.name) ? (u(), n(v, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "forward",
							loading: I.value === t.name,
							"aria-label": `Update ${t.title}`,
							onClick: (e) => dl(ds(t))
						}, {
							default: h(() => [...c[25] ||= [o(" Update ", -1)]]),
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
							onClick: (e) => ld(ds(t))
						}, {
							default: h(() => [...c[26] ||= [o(" Configure ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(v, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Uninstall ${t.title}`,
							onClick: (e) => V.value = ds(t)
						}, {
							default: h(() => [...c[27] ||= [o(" Uninstall ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					], 64)) : (u(), i(e, { key: 1 }, [
						s(v, {
							variant: "solid",
							size: "sm",
							"left-icon": "plus",
							loading: cc.value === t.repo,
							"aria-label": `Install ${t.title}`,
							onClick: (e) => lc(t)
						}, {
							default: h(() => [...c[29] ||= [o(" Install ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"aria-label",
							"onClick"
						]),
						c[30] ||= a("span", { class: "admin-plugins__card-spacer" }, null, -1),
						a("a", {
							class: "admin-plugins__repo-link",
							href: m(dt)(t.repo),
							target: "_blank",
							rel: "noopener noreferrer"
						}, "Repo ↗", 8, ni)
					], 64))])
				]))), 128))]))
			], 64)),
			ls.value.length ? (u(), i("section", ri, [
				c[35] ||= a("h2", {
					id: "orphans-heading",
					class: "admin-plugins__subtitle"
				}, "Other installed plugins", -1),
				c[36] ||= a("p", { class: "admin-plugins__subnote" }, "Installed directly from a URL and not listed in any catalog.", -1),
				a("div", ii, [a("table", ai, [c[34] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Name"),
					a("th", { scope: "col" }, "Version"),
					a("th", { scope: "col" }, "Type"),
					a("th", { scope: "col" }, "Enabled"),
					a("th", {
						scope: "col",
						class: "admin-plugins__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(u(!0), i(e, null, f(ls.value, (e) => (u(), i("tr", { key: e.name }, [
					a("td", null, p(e.name), 1),
					a("td", oi, [o(p(e.version) + " ", 1), R(e.name) ? (u(), n(_, {
						key: 0,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: h(() => [o(" → v" + p(R(e.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : r("", !0)]),
					a("td", null, [s(_, { tone: "info" }, {
						default: h(() => [o(p(e.type), 1)]),
						_: 2
					}, 1024)]),
					a("td", null, [s(at, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.name}`,
						disabled: B.value === e.name,
						"onUpdate:modelValue": (t) => ru(e, t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					])]),
					a("td", null, [a("div", si, [
						R(e.name) ? (u(), n(v, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "forward",
							loading: I.value === e.name,
							"aria-label": `Update ${e.name}`,
							onClick: (t) => dl(e)
						}, {
							default: h(() => [...c[31] ||= [o(" Update ", -1)]]),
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
							onClick: (t) => ld(e)
						}, {
							default: h(() => [...c[32] ||= [o(" Configure ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(v, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Uninstall ${e.name}`,
							onClick: (t) => V.value = e
						}, {
							default: h(() => [...c[33] ||= [o(" Uninstall ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])])
			])) : r("", !0),
			S.value && !lo.value ? (u(), n(ct, {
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
					onClick: uo
				}, {
					default: h(() => [...c[37] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : r("", !0),
			s(it, {
				modelValue: tc.value,
				"onUpdate:modelValue": c[5] ||= (e) => tc.value = e,
				title: "Install from URL",
				onClose: ac
			}, {
				footer: h(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: ac
				}, {
					default: h(() => [...c[40] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: nc.value,
					onClick: sc
				}, {
					default: h(() => [...c[41] ||= [o("Install", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "admin-plugins__form",
					onSubmit: oe(sc, ["prevent"])
				}, [a("label", ci, [
					c[38] ||= a("span", { class: "admin-plugins__label" }, "Plugin URL", -1),
					ae(a("input", {
						"onUpdate:modelValue": c[4] ||= (e) => A.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugin-name",
						required: ""
					}, null, 512), [[re, A.value]]),
					c[39] ||= a("span", { class: "admin-plugins__hint" }, " A plugin archive or git repository URL to download and install. ", -1)
				]), j.value ? (u(), i("p", li, p(j.value), 1)) : r("", !0)], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(it, {
				modelValue: N.value,
				"onUpdate:modelValue": c[7] ||= (e) => N.value = e,
				title: "Add catalog",
				onClose: tl
			}, {
				footer: h(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: tl
				}, {
					default: h(() => [...c[44] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					loading: uc.value,
					onClick: nl
				}, {
					default: h(() => [...c[45] ||= [o("Add", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "admin-plugins__form",
					onSubmit: oe(nl, ["prevent"])
				}, [a("label", ui, [
					c[42] ||= a("span", { class: "admin-plugins__label" }, "Catalog URL", -1),
					ae(a("input", {
						"onUpdate:modelValue": c[6] ||= (e) => P.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugins",
						required: ""
					}, null, 512), [[re, P.value]]),
					c[43] ||= a("span", { class: "admin-plugins__hint" }, [
						o(" A repository (or direct "),
						a("code", null, "plugins.json"),
						o(" URL) listing installable plugins. ")
					], -1)
				]), F.value ? (u(), i("p", di, p(F.value), 1)) : r("", !0)], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(it, {
				"model-value": V.value !== null,
				title: "Uninstall plugin",
				size: "sm",
				"onUpdate:modelValue": c[9] ||= (e) => V.value = null
			}, {
				footer: h(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: c[8] ||= (e) => V.value = null
				}, {
					default: h(() => [...c[48] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(v, {
					variant: "danger",
					size: "sm",
					loading: iu.value,
					onClick: au
				}, {
					default: h(() => [...c[49] ||= [o("Uninstall", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("p", null, [
					c[46] ||= o(" Uninstall ", -1),
					a("strong", null, p(V.value?.name), 1),
					c[47] ||= o("? This removes the plugin and its settings and cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(it, {
				"model-value": H.value !== null,
				title: uu.value,
				size: "xl",
				"onUpdate:modelValue": ud
			}, {
				footer: h(() => [
					s(v, {
						variant: "ghost",
						size: "sm",
						onClick: ud
					}, {
						default: h(() => [...c[62] ||= [o("Cancel", -1)]]),
						_: 1
					}),
					ed.value ? (u(), n(v, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: X.value,
						disabled: X.value || cu.value,
						"aria-label": `Test the credentials for ${H.value?.name}`,
						onClick: rf
					}, {
						default: h(() => [...c[63] ||= [o(" Test credentials ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"aria-label"
					])) : r("", !0),
					ed.value ? (u(), n(v, {
						key: 1,
						variant: "solid",
						size: "sm",
						loading: cu.value,
						onClick: tf
					}, {
						default: h(() => [...c[64] ||= [o(" Save ", -1)]]),
						_: 1
					}, 8, ["loading"])) : r("", !0)
				]),
				default: h(() => [ou.value ? (u(), i("div", ea, [s(st, {
					variant: "text",
					lines: 4
				})])) : (u(), i("div", ta, [td.value ? (u(), i("div", na, [
					a("span", {
						id: `plugin-redirect-url-${H.value?.name}`,
						class: "admin-plugins__label"
					}, " Redirect URL ", 8, ra),
					a("div", ia, [a("code", aa, p(td.value), 1), s(v, {
						variant: "outline",
						size: "sm",
						"aria-label": `Copy the redirect URL for ${H.value?.name}`,
						onClick: nd
					}, {
						default: h(() => [...c[50] ||= [o(" Copy ", -1)]]),
						_: 1
					}, 8, ["aria-label"])]),
					c[51] ||= a("span", { class: "admin-plugins__hint" }, " Paste this into the provider's application settings to complete the connection. ", -1),
					a("span", oa, p(q.value), 1)
				])) : r("", !0), ed.value ? (u(), i("form", {
					key: 2,
					class: "admin-plugins__form",
					onSubmit: oe(tf, ["prevent"])
				}, [
					K.value ? (u(), i("div", sa, p(K.value), 1)) : r("", !0),
					(u(!0), i(e, null, f(du.value, ([t, l]) => (u(), i("div", {
						key: t,
						class: "admin-plugins__field"
					}, [
						l.type === "bool" || l.type === "boolean" ? (u(), n(at, {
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
							}, [o(p(l.label || t) + " ", 1), l.required ? (u(), i("span", la, "*")) : (u(), i("span", ua, "optional"))], 8, ca),
							a("div", da, [ae(a("input", {
								id: `plugin-setting-${t}`,
								"onUpdate:modelValue": (e) => W.value[t] = e,
								type: l.secret ? "password" : ad(l),
								class: ee(["admin-plugins__input", { "is-invalid": G.value[t] }]),
								autocomplete: l.secret ? "new-password" : "off",
								"data-lpignore": l.secret ? "true" : void 0,
								"data-1p-ignore": l.secret ? "" : void 0,
								"data-bwignore": l.secret ? "" : void 0,
								"data-form-type": l.secret ? "other" : void 0,
								placeholder: l.secret ? $(t) ? "Will be removed on save" : Q(t) === null ? "Leave blank to keep whatever is stored" : Q(t)?.set ? "Leave blank to keep the current value" : "Not set — enter a value" : void 0,
								disabled: l.secret && $(t),
								"aria-describedby": l.secret ? rd(t) : void 0,
								"aria-invalid": G.value[t] ? "true" : void 0
							}, null, 10, eo), [[ne, W.value[t]]]), l.secret && $(t) ? (u(), n(v, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Keep the stored ${l.label || t}`,
								onClick: (e) => function(e) {
									delete J.value[e];
								}(t)
							}, {
								default: h(() => [...c[52] ||= [o(" Undo ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : function(e, t) {
								return t.secret && Q(e)?.set !== !1;
							}(t, l) ? (u(), n(v, {
								key: 1,
								variant: "ghost",
								size: "sm",
								"aria-label": `Remove the stored ${l.label || t}`,
								onClick: (e) => function(e) {
									J.value[e] = !0, W.value[e] = "";
								}(t)
							}, {
								default: h(() => [...c[53] ||= [o(" Remove ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : r("", !0)]),
							l.secret ? (u(), i("span", {
								key: 0,
								id: rd(t),
								class: ee(["admin-plugins__secret-status", { "is-set": Q(t)?.set }])
							}, [$(t) ? (u(), i(e, { key: 0 }, [s(_, {
								tone: "warning",
								class: "admin-plugins__secret-state"
							}, {
								default: h(() => [...c[54] ||= [o("Will be removed", -1)]]),
								_: 1
							}), c[55] ||= o(" The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : Q(t) === null ? (u(), i(e, { key: 1 }, [s(_, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: h(() => [...c[56] ||= [o("Unknown", -1)]]),
								_: 1
							}), c[57] ||= o(" This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ", -1)], 64)) : Q(t)?.set ? (u(), i(e, { key: 2 }, [
								s(_, {
									tone: "success",
									class: "admin-plugins__secret-state"
								}, {
									default: h(() => [...c[58] ||= [o("Configured", -1)]]),
									_: 1
								}),
								a("span", no, p(function(e) {
									return "•".repeat(Math.max(1, Math.min(e, 32)));
								}(Q(t)?.length ?? 0)), 1),
								o(" Currently set (" + p(Q(t)?.length) + " characters) — leave blank to keep it. ", 1)
							], 64)) : (u(), i(e, { key: 3 }, [s(_, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: h(() => [...c[59] ||= [o("Not set", -1)]]),
								_: 1
							}), c[60] ||= o(" No value is stored yet. ", -1)], 64))], 10, to)) : r("", !0)
						], 64)),
						l.description || l.link ? (u(), n(lt, {
							key: 2,
							text: l.description,
							links: function(e) {
								if (e.link) return [{
									text: e.link_text && e.link_text.trim() !== "" ? e.link_text : "Where to get this",
									url: e.link
								}];
							}(l)
						}, null, 8, ["text", "links"])) : r("", !0),
						cd(l) ? (u(), i("span", ro, [c[61] ||= o(" Default: ", -1), a("code", null, p(cd(l)), 1)])) : r("", !0),
						G.value[t] ? (u(), i("span", io, p(G.value[t]), 1)) : r("", !0)
					]))), 128)),
					Y.value ? (u(), i("div", {
						key: 1,
						class: ee(["admin-plugins__test-result", `admin-plugins__test-result--${Y.value.tone}`])
					}, [s(_, {
						tone: Y.value.tone === "success" ? "success" : Y.value.tone === "failure" ? "error" : "neutral",
						class: "admin-plugins__test-state"
					}, {
						default: h(() => [o(p(Y.value.tone === "success" ? "Passed" : Y.value.tone === "failure" ? "Failed" : "Not supported"), 1)]),
						_: 1
					}, 8, ["tone"]), o(" " + p(Y.value.message), 1)], 2)) : r("", !0)
				], 32)) : (u(), n(ct, {
					key: 1,
					icon: "settings",
					title: "No configurable settings",
					description: "This plugin does not expose any settings."
				}))]))]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-b63a671b"]]);
export { ao as default };

//# sourceMappingURL=PluginsPage-D2Hd8CKK.js.map