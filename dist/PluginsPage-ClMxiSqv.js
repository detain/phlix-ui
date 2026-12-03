import { C as e, E as t, t as n } from "./client-B9-TpTBU.js";
import { i as r, r as i, t as ee } from "./plugins-D0775cKD.js";
import { t as te } from "./useToastStore-C4gUSEOn.js";
import { c as ne, d as re, f as ie } from "./messages-Ca6dwCDv.js";
import { t as a } from "./Badge-DFbUExY4.js";
import { t as ae } from "./PageHint-7S_d7nxC.js";
import { t as oe } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as se } from "./Modal-DLTjSKBY.js";
import { t as s } from "./Switch-BfBVqF_w.js";
import { t as ce } from "./Select-CP6rhuYs.js";
import { t as le } from "./Skeleton-D_aTkTGr.js";
import { t as ue } from "./EmptyState-Cz57Fqfn.js";
import { t as de } from "./HelpText-Dhl1FSFR.js";
import { t as fe } from "./safeHref-Be5nFpx7.js";
import { t as pe } from "./useSequencedFetch-0ec7MUMi.js";
import { Fragment as c, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as me, inject as he, normalizeClass as ge, onMounted as _e, openBlock as g, ref as _, renderList as v, toDisplayString as y, unref as ve, vModelDynamic as ye, vModelText as be, watch as xe, withCtx as b, withDirectives as Se, withModifiers as Ce } from "vue";
// src/pages/admin/PluginsPage.vue?vue&type=script&setup=true&lang.ts
var we = {
	class: "admin-plugins",
	"aria-labelledby": "plugins-heading"
}, Te = { class: "admin-plugins__head" }, Ee = { class: "admin-plugins__head-actions" }, De = {
	class: "admin-plugins__sources",
	"aria-label": "Catalog sources"
}, Oe = ["href"], ke = [
	"disabled",
	"aria-label",
	"onClick"
], Ae = {
	key: 0,
	class: "admin-plugins__channel",
	role: "group",
	"aria-label": "Catalog release channel"
}, je = { class: "admin-plugins__channel-row" }, Me = {
	key: 1,
	class: "admin-plugins__install-error",
	role: "alert"
}, Ne = { class: "admin-plugins__install-error-body" }, Pe = {
	key: 2,
	class: "admin-plugins__install-error",
	role: "alert"
}, Fe = { class: "admin-plugins__install-error-body" }, Ie = {
	key: 3,
	class: "admin-plugins__skel"
}, Le = {
	key: 1,
	class: "admin-plugins__grid",
	"aria-label": "Catalog plugins"
}, Re = { class: "admin-plugins__card-head" }, ze = { class: "admin-plugins__card-title" }, Be = { class: "admin-plugins__card-badges" }, Ve = {
	key: 0,
	class: "admin-plugins__card-summary"
}, He = {
	key: 1,
	class: "admin-plugins__card-theme-note"
}, Ue = {
	key: 2,
	class: "admin-plugins__card-tags"
}, We = { class: "admin-plugins__card-actions" }, Ge = ["href"], Ke = {
	key: 5,
	class: "admin-plugins__orphans",
	"aria-labelledby": "orphans-heading"
}, qe = { class: "admin__table-wrap" }, Je = {
	class: "admin-plugins__table",
	"aria-label": "Other installed plugins"
}, Ye = { class: "admin-plugins__mono" }, Xe = { class: "admin-plugins__actions" }, Ze = { class: "admin-plugins__field" }, Qe = { class: "admin-plugins__field" }, $e = {
	key: 0,
	class: "admin-plugins__skel"
}, et = {
	key: 1,
	class: "admin-plugins__config-body",
	"aria-live": "polite"
}, tt = {
	key: 0,
	class: "admin-plugins__redirect"
}, nt = ["id"], rt = { class: "admin-plugins__redirect-row" }, it = { class: "admin-plugins__redirect-value" }, at = {
	class: "admin-plugins__visually-hidden",
	role: "status"
}, ot = {
	key: 0,
	class: "admin-plugins__config-error",
	role: "alert"
}, st = ["for"], ct = {
	key: 0,
	class: "admin-plugins__req",
	"aria-hidden": "true",
	title: "Required"
}, lt = {
	key: 1,
	class: "admin-plugins__optional"
}, ut = { class: "admin-plugins__secret-row" }, dt = [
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
], ft = ["id"], pt = {
	class: "admin-plugins__secret-dots",
	"aria-hidden": "true"
}, mt = {
	key: 3,
	class: "admin-plugins__hint admin-plugins__default-hint"
}, ht = {
	key: 4,
	class: "admin-plugins__error",
	role: "alert"
}, gt = /*#__PURE__*/ ie(/* @__PURE__ */ me({
	__name: "PluginsPage",
	props: { client: {} },
	setup(ie) {
		let me = ie, gt = he("apiBase", ""), _t = l(() => typeof gt == "string" ? gt : gt?.value ?? ""), x = new ee(me.client ?? new n({ baseUrl: _t.value })), S = te(), vt = _([]), yt = _(!0), C = _(null);
		async function bt() {
			yt.value = !0, C.value = null;
			try {
				vt.value = await x.list();
			} catch (e) {
				C.value = t(e, "Failed to load plugins."), S.error(C.value);
			} finally {
				yt.value = !1;
			}
		}
		let w = _({
			default_source: "",
			sources: [],
			catalogs: [],
			errors: []
		}), xt = _(!0);
		async function T() {
			xt.value = !0;
			try {
				w.value = await x.catalog();
			} catch (e) {
				S.error(t(e, "Failed to load the plugin catalog."));
			} finally {
				xt.value = !1;
			}
		}
		async function E() {
			await Promise.all([bt(), T()]);
		}
		let D = _("stable"), O = _([]), St = _(!1), Ct = l(() => O.value.map((e) => ({
			value: e.value,
			label: e.label
		}))), k = l(() => O.value.find((e) => e.value === D.value) ?? null);
		async function wt() {
			try {
				let e = await x.getChannel();
				D.value = e.channel, O.value = e.options;
			} catch {}
		}
		async function Tt(e) {
			let n = String(e);
			if (n === D.value || St.value) return;
			let r = D.value;
			D.value = n, St.value = !0;
			try {
				let e = await x.setChannel(n);
				D.value = e.channel, e.options.length > 0 && (O.value = e.options);
				let t = k.value?.label;
				S.success(t ? `Catalog channel set to ${t}.` : "Catalog channel updated."), await T();
			} catch (e) {
				D.value = r, S.error(t(e, "Failed to change the catalog channel."));
			} finally {
				St.value = !1;
			}
		}
		let Et = l(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of w.value.catalogs) for (let r of n.plugins) e.has(r.name) || (e.add(r.name), t.push(r));
			return t;
		}), Dt = l(() => new Set(Et.value.map((e) => e.name))), Ot = l(() => vt.value.filter((e) => !Dt.value.has(e.name)));
		function kt(e) {
			let t = e.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/i);
			if (t) return t[1];
			try {
				return new URL(e).host;
			} catch {
				return e;
			}
		}
		function At(e) {
			return {
				name: e.name,
				version: "",
				type: e.type,
				enabled: e.enabled
			};
		}
		let jt = _(!1), A = _(""), Mt = _(!1);
		function Nt(e) {
			switch (i(e)) {
				case "plugin.url.required": return "A plugin URL is required.";
				case "plugin.url.invalid_scheme": return "That does not look like a valid plugin URL (use https://…).";
				case "plugin.install.failed": return t(e, "Install failed — the plugin could not be downloaded or read.");
				default: return t(e, "Failed to install plugin.");
			}
		}
		function Pt() {
			A.value = "", jt.value = !0;
		}
		function Ft() {
			jt.value = !1, A.value = "";
		}
		let j = _(null);
		function It(e) {
			let t = Nt(e);
			j.value = t, S.error(t);
		}
		async function Lt() {
			let e = A.value.trim();
			if (!e) S.error("A plugin URL is required.");
			else {
				Mt.value = !0, j.value = null;
				try {
					await x.install(e), S.success("Plugin installed."), Ft(), await E();
				} catch (e) {
					It(e);
				} finally {
					Mt.value = !1;
				}
			}
		}
		let Rt = _(null);
		async function zt(e) {
			if (Rt.value === null) {
				Rt.value = e.repo, j.value = null;
				try {
					await x.install(e.repo), S.success(`${e.title} installed.`), await E();
				} catch (e) {
					It(e);
				} finally {
					Rt.value = null;
				}
			}
		}
		let Bt = _(!1), M = _(""), Vt = _(!1), N = _(null);
		function Ht() {
			M.value = "", Bt.value = !0;
		}
		function Ut() {
			Bt.value = !1, M.value = "";
		}
		async function Wt() {
			let e = M.value.trim();
			if (!e) S.error("A catalog URL is required.");
			else {
				Vt.value = !0;
				try {
					await x.addCatalogSource(e), S.success("Catalog added."), Ut(), await T();
				} catch (e) {
					let n = i(e);
					S.error(n === "plugin.catalog.url.invalid" ? "That catalog URL is not valid (use an http(s):// URL)." : t(e, "Failed to add catalog."));
				} finally {
					Vt.value = !1;
				}
			}
		}
		async function Gt(e) {
			if (N.value === null) {
				N.value = e;
				try {
					await x.removeCatalogSource(e), S.success("Catalog removed."), await T();
				} catch (e) {
					S.error(t(e, "Failed to remove catalog."));
				} finally {
					N.value = null;
				}
			}
		}
		let P = _({}), F = _(!1), I = _(!1), L = _(null), R = _(!1), Kt = l(() => Object.values(P.value).filter((e) => e.update_available).length);
		function z(e) {
			let t = P.value[e];
			return t && t.update_available ? t : null;
		}
		function qt(e) {
			let t = {};
			for (let n of e) n && typeof n.name == "string" && n.update_available && (t[n.name] = n);
			P.value = t;
		}
		function Jt(e) {
			if (e in P.value) {
				let t = { ...P.value };
				delete t[e], P.value = t;
			}
		}
		async function Yt() {
			if (!F.value) {
				F.value = !0;
				try {
					let e = await x.checkUpdates();
					qt(e.updates), R.value = e.auto_update;
					let t = Kt.value;
					S.success(t > 0 ? `${ne(t, "update", "updates")} available.` : "All plugins are up to date.");
				} catch (e) {
					S.error(t(e, "Failed to check for updates."));
				} finally {
					F.value = !1;
				}
			}
		}
		function Xt(e) {
			switch (i(e)) {
				case "plugin.update.no_source": return "This plugin has no update source — reinstall it from a URL to update.";
				case "plugin.update.failed": return t(e, "Update failed — the new version could not be downloaded or read.");
				default: return t(e, "Failed to update plugin.");
			}
		}
		async function Zt(e) {
			if (L.value === null) {
				L.value = e.name, B.value = null;
				try {
					await x.updatePlugin(e.name), S.success(`${e.name} updated.`), Jt(e.name), await E();
				} catch (t) {
					B.value = {
						title: `Couldn’t update ${e.name}`,
						message: Xt(t)
					}, S.error(Xt(t));
				} finally {
					L.value = null;
				}
			}
		}
		async function Qt() {
			if (!I.value) {
				I.value = !0;
				try {
					let e = await x.updateAll();
					e.failed.length > 0 ? S.error(`${e.updated.length} updated, ${e.failed.length} failed.`) : S.success(`${ne(e.updated.length, "plugin", "plugins")} updated.`), await E();
					let t = await x.checkUpdates();
					qt(t.updates), R.value = t.auto_update;
				} catch (e) {
					S.error(t(e, "Failed to apply updates."));
				} finally {
					I.value = !1;
				}
			}
		}
		async function $t(e) {
			let n = R.value;
			R.value = e;
			try {
				R.value = await x.setAutoUpdate(e), S.success(e ? "Auto-update enabled." : "Auto-update disabled.");
			} catch (e) {
				R.value = n, S.error(t(e, "Failed to change auto-update."));
			}
		}
		let B = _(null);
		function en(e, n, r) {
			let i = t(n, r);
			B.value = {
				title: e,
				message: i
			}, S.error(i);
		}
		let V = _(null);
		async function tn(e, t) {
			if (V.value === null) {
				V.value = e.name, B.value = null;
				try {
					t ? (await x.enable(e.name), S.success(`${e.name} enabled.`)) : (await x.disable(e.name), S.success(`${e.name} disabled.`)), await E();
				} catch (n) {
					en(t ? `Couldn’t enable ${e.name}` : `Couldn’t disable ${e.name}`, n, "Failed to update plugin.");
				} finally {
					V.value = null;
				}
			}
		}
		let H = _(null), nn = _(!1);
		async function rn() {
			let e = H.value;
			if (e && !nn.value) {
				nn.value = !0;
				try {
					await x.uninstall(e.name), S.success(`${e.name} uninstalled.`), H.value = null, await E();
				} catch (t) {
					en(`Couldn’t uninstall ${e.name}`, t, "Failed to uninstall plugin."), H.value = null;
				} finally {
					nn.value = !1;
				}
			}
		}
		let U = _(null), W = _(null), an = _(!1), on = pe(), sn = _(!1), G = _({}), cn = _({}), K = _({}), q = _(null), J = _(""), Y = _({}), X = _(null), Z = _(!1);
		function ln() {
			X.value = null;
		}
		xe([G, Y], ln, { deep: !0 });
		let un = l(() => U.value ? `Configure — ${U.value.name}` : "Configure plugin"), dn = l(() => W.value ? Object.entries(W.value.settings_schema) : []), fn = l(() => dn.value.length > 0), pn = l(() => W.value?.redirect_url ?? "");
		async function mn() {
			let e = pn.value;
			if (e) try {
				await navigator.clipboard.writeText(e), J.value = "Redirect URL copied to clipboard.", S.success("Redirect URL copied to clipboard.");
			} catch {
				J.value = "Could not copy the redirect URL. Copy it manually instead.", S.error("Failed to copy the redirect URL.");
			}
		}
		function hn(e) {
			return `plugin-secret-status-${e}`;
		}
		function gn(e) {
			return e.type === "array" || e.type === "object";
		}
		function _n(e) {
			return e.type === "int" || e.type === "integer" || e.type === "number" || e.type === "float" ? "number" : "text";
		}
		function vn(e) {
			return e.type === "bool" || e.type === "boolean";
		}
		function yn(e, t) {
			if (vn(e)) return t === !0 || t === 1 || t === "1" || t === "true";
			if (e.secret) return "";
			if (t == null) {
				let t = e.default === void 0 ? "" : e.default;
				return gn(e) && t !== "" ? JSON.stringify(t) : t;
			}
			return gn(e) && typeof t != "string" ? JSON.stringify(t) : t;
		}
		function Q(e) {
			return W.value?.secret_status?.[e] ?? null;
		}
		function bn(e) {
			return "•".repeat(Math.max(1, Math.min(e, 32)));
		}
		function $(e) {
			return Y.value[e] === !0;
		}
		function xn(e, t) {
			return t.secret && Q(e)?.set !== !1;
		}
		function Sn(e) {
			Y.value[e] = !0, G.value[e] = "";
		}
		function Cn(e) {
			delete Y.value[e];
		}
		function wn(e) {
			if (e.secret || !("default" in e)) return null;
			let t = e.default;
			return t == null || t === "" ? null : typeof t == "boolean" ? t ? "on" : "off" : String(t);
		}
		function Tn(e) {
			return e.link_text && e.link_text.trim() !== "" ? e.link_text : "Where to get this";
		}
		function En(e) {
			if (e.link) return [{
				text: Tn(e),
				url: e.link
			}];
		}
		async function Dn(e) {
			U.value = e, W.value = null, G.value = {}, cn.value = {}, K.value = {}, q.value = null, J.value = "", Y.value = {}, ln(), an.value = !0, await on.run(async () => x.get(e.name), {
				apply: (e) => {
					W.value = e;
					let t = {};
					for (let [n, r] of Object.entries(e.settings_schema)) t[n] = yn(r, e.settings[n]);
					G.value = t, cn.value = { ...t };
				},
				fail: (e) => {
					S.error(t(e, "Failed to load plugin settings.")), U.value = null;
				},
				settle: () => {
					an.value = !1;
				}
			});
		}
		function On() {
			U.value = null, W.value = null, G.value = {}, cn.value = {}, K.value = {}, q.value = null, J.value = "", Y.value = {}, ln();
		}
		function kn() {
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
				} else r !== cn.value[t] && (e[t] = An(n, r));
			}
			return e;
		}
		function An(e, t) {
			if (vn(e)) return t === !0;
			if (t === "" || t == null) return null;
			if (_n(e) === "number") return Number(t);
			if (gn(e)) try {
				return JSON.parse(String(t));
			} catch {
				return t;
			}
			return t;
		}
		async function jn() {
			let e = U.value;
			if (!e) return;
			K.value = {}, q.value = null;
			let n = kn();
			if (Object.keys(n).length === 0) S.success("No changes to save."), On();
			else {
				sn.value = !0;
				try {
					await x.updateSettings(e.name, n), S.success("Settings saved."), On(), await E();
				} catch (e) {
					let n = r(e);
					Object.keys(n).length > 0 ? (K.value = n, q.value = "Fix the errors below and try again.", S.error("Some settings could not be saved — check the highlighted fields.")) : (q.value = t(e, "Failed to save settings."), S.error(q.value));
				} finally {
					sn.value = !1;
				}
			}
		}
		async function Mn() {
			let n = U.value;
			if (n && !Z.value) {
				ln(), Z.value = !0;
				try {
					let e = await x.testCredentials(n.name, kn());
					X.value = {
						tone: e.success ? "success" : "failure",
						message: e.message || (e.success ? "Credentials are valid." : "Credentials were rejected.")
					};
				} catch (n) {
					i(n) === "plugin.test_not_supported" || n instanceof e && n.status === 501 ? X.value = {
						tone: "unsupported",
						message: "This plugin does not support testing credentials."
					} : X.value = {
						tone: "failure",
						message: t(n, "Could not run the credential test.")
					};
				} finally {
					Z.value = !1;
				}
			}
		}
		async function Nn() {
			try {
				R.value = await x.getAutoUpdate();
			} catch {}
		}
		return _e(() => {
			bt(), T(), Nn(), wt();
		}), (e, t) => (g(), f("section", we, [
			p("header", Te, [t[12] ||= p("h1", {
				id: "plugins-heading",
				class: "admin-plugins__title"
			}, "Plugins", -1), p("div", Ee, [
				h(s, {
					"model-value": R.value,
					label: "Auto-update",
					"aria-label": "Toggle automatic plugin updates",
					"onUpdate:modelValue": $t
				}, null, 8, ["model-value"]),
				t[11] ||= p("span", { class: "admin-plugins__head-spacer" }, null, -1),
				h(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "rewind",
					loading: F.value,
					onClick: Yt
				}, {
					default: b(() => [...t[8] ||= [m(" Check for updates ", -1)]]),
					_: 1
				}, 8, ["loading"]),
				Kt.value > 0 ? (g(), u(o, {
					key: 0,
					variant: "solid",
					size: "sm",
					"left-icon": "forward",
					loading: I.value,
					onClick: Qt
				}, {
					default: b(() => [m(" Update all (" + y(Kt.value) + ") ", 1)]),
					_: 1
				}, 8, ["loading"])) : d("", !0),
				h(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "plus",
					onClick: Ht
				}, {
					default: b(() => [...t[9] ||= [m("Add catalog", -1)]]),
					_: 1
				}),
				h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Pt
				}, {
					default: b(() => [...t[10] ||= [m("Install from URL", -1)]]),
					_: 1
				})
			])]),
			h(ae, {
				links: ve(oe).plugins.links,
				details: ve(oe).plugins.details
			}, {
				default: b(() => [...t[13] ||= [
					m(" Extend Phlix with add-ons from the plugin catalog. On each catalog plugin, toggle its switch to ", -1),
					p("strong", null, "enable/disable", -1),
					m(" it, ", -1),
					p("strong", null, "Install", -1),
					m(" or ", -1),
					p("strong", null, "Uninstall", -1),
					m(" it, ", -1),
					p("strong", null, "Configure", -1),
					m(" its settings, or ", -1),
					p("strong", null, "Update", -1),
					m(" when a new version is out. Up top, ", -1),
					p("strong", null, "Check for updates", -1),
					m(" refreshes availability, ", -1),
					p("strong", null, "Update all", -1),
					m(" upgrades everything at once, ", -1),
					p("strong", null, "Auto-update", -1),
					m(" keeps plugins current automatically, and ", -1),
					p("strong", null, "Add catalog", -1),
					m(" / ", -1),
					p("strong", null, "Install from URL", -1),
					m(" pull in sources or plugins from outside the default catalog. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			p("div", De, [t[14] ||= p("span", { class: "admin-plugins__sources-label" }, "Catalogs", -1), (g(!0), f(c, null, v(w.value.sources, (e) => (g(), u(a, {
				key: e,
				tone: "neutral"
			}, {
				default: b(() => [p("a", {
					class: "admin-plugins__source-link",
					href: ve(fe)(e),
					target: "_blank",
					rel: "noopener noreferrer"
				}, y(kt(e)), 9, Oe), e === w.value.default_source ? d("", !0) : (g(), f("button", {
					key: 0,
					type: "button",
					class: "admin-plugins__source-remove",
					disabled: N.value === e,
					"aria-label": `Remove catalog ${kt(e)}`,
					onClick: (t) => Gt(e)
				}, " × ", 8, ke))]),
				_: 2
			}, 1024))), 128))]),
			O.value.length > 0 ? (g(), f("div", Ae, [p("div", je, [
				t[16] ||= p("span", { class: "admin-plugins__channel-label" }, "Catalog channel", -1),
				h(ce, {
					"model-value": D.value,
					options: Ct.value,
					disabled: St.value,
					label: "Catalog channel",
					class: "admin-plugins__channel-select",
					"onUpdate:modelValue": Tt
				}, null, 8, [
					"model-value",
					"options",
					"disabled"
				]),
				k.value?.advanced ? (g(), u(a, {
					key: 0,
					tone: "warning"
				}, {
					default: b(() => [...t[15] ||= [m("Opt-in · advanced", -1)]]),
					_: 1
				})) : d("", !0)
			]), k.value?.description ? (g(), f("p", {
				key: 0,
				class: ge(["admin-plugins__channel-desc", { "is-advanced": k.value.advanced }])
			}, [k.value.advanced ? (g(), u(re, {
				key: 0,
				name: "alert",
				class: "admin-plugins__channel-desc-icon"
			})) : d("", !0), p("span", null, y(k.value.description), 1)], 2)) : d("", !0)])) : d("", !0),
			j.value ? (g(), f("div", Me, [
				h(re, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				p("div", Ne, [t[17] ||= p("strong", null, "Couldn’t install the plugin.", -1), p("span", null, y(j.value), 1)]),
				p("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: t[0] ||= (e) => j.value = null
				}, " × ")
			])) : d("", !0),
			B.value ? (g(), f("div", Pe, [
				h(re, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				p("div", Fe, [p("strong", null, y(B.value.title) + ".", 1), p("span", null, y(B.value.message), 1)]),
				p("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: t[1] ||= (e) => B.value = null
				}, " × ")
			])) : d("", !0),
			xt.value ? (g(), f("div", Ie, [h(le, {
				variant: "text",
				lines: 5
			})])) : (g(), f(c, { key: 4 }, [(g(!0), f(c, null, v(w.value.errors, (e) => (g(), f("p", {
				key: e.source,
				class: "admin-plugins__catalog-error",
				role: "alert"
			}, [
				t[18] ||= m(" Couldn’t load catalog ", -1),
				p("strong", null, y(kt(e.source)), 1),
				m(" — " + y(e.error), 1)
			]))), 128)), Et.value.length === 0 && w.value.errors.length === 0 ? (g(), u(ue, {
				key: 0,
				icon: "settings",
				title: "No plugins in the catalog",
				description: "Add a catalog source or install a plugin directly from its URL."
			}, {
				actions: b(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Pt
				}, {
					default: b(() => [...t[19] ||= [m("Install from URL", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (g(), f("ul", Le, [(g(!0), f(c, null, v(Et.value, (e) => (g(), f("li", {
				key: e.name,
				class: "admin-plugins__card"
			}, [
				p("div", Re, [p("h3", ze, y(e.title), 1), p("div", Be, [
					e.type ? (g(), u(a, {
						key: 0,
						tone: "info"
					}, {
						default: b(() => [m(y(e.type), 1)]),
						_: 2
					}, 1024)) : d("", !0),
					e.installed ? (g(), u(a, {
						key: 1,
						tone: "success"
					}, {
						default: b(() => [...t[20] ||= [m("Installed", -1)]]),
						_: 1
					})) : d("", !0),
					z(e.name) ? (g(), u(a, {
						key: 2,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: b(() => [m(" Update → v" + y(z(e.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : d("", !0)
				])]),
				e.summary || e.description ? (g(), f("p", Ve, y(e.summary || e.description), 1)) : d("", !0),
				e.type === "ui-theme" && e.installed && e.enabled ? (g(), f("p", He, " Theme plugins appear under Settings → Appearance for each signed-in user — enabling one here does not change anyone's theme. ")) : d("", !0),
				e.tags.length ? (g(), f("div", Ue, [(g(!0), f(c, null, v(e.tags, (e) => (g(), f("span", {
					key: e,
					class: "admin-plugins__tag"
				}, y(e), 1))), 128))])) : d("", !0),
				p("div", We, [e.installed ? (g(), f(c, { key: 0 }, [
					h(s, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.title}`,
						disabled: V.value === e.name,
						"onUpdate:modelValue": (t) => tn(At(e), t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					]),
					t[24] ||= p("span", { class: "admin-plugins__card-spacer" }, null, -1),
					z(e.name) ? (g(), u(o, {
						key: 0,
						variant: "solid",
						size: "sm",
						"left-icon": "forward",
						loading: L.value === e.name,
						"aria-label": `Update ${e.title}`,
						onClick: (t) => Zt(At(e))
					}, {
						default: b(() => [...t[21] ||= [m(" Update ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"aria-label",
						"onClick"
					])) : d("", !0),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Configure ${e.title}`,
						onClick: (t) => Dn(At(e))
					}, {
						default: b(() => [...t[22] ||= [m(" Configure ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					h(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Uninstall ${e.title}`,
						onClick: (t) => H.value = At(e)
					}, {
						default: b(() => [...t[23] ||= [m(" Uninstall ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				], 64)) : (g(), f(c, { key: 1 }, [
					h(o, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						loading: Rt.value === e.repo,
						"aria-label": `Install ${e.title}`,
						onClick: (t) => zt(e)
					}, {
						default: b(() => [...t[25] ||= [m(" Install ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"aria-label",
						"onClick"
					]),
					t[26] ||= p("span", { class: "admin-plugins__card-spacer" }, null, -1),
					p("a", {
						class: "admin-plugins__repo-link",
						href: ve(fe)(e.repo),
						target: "_blank",
						rel: "noopener noreferrer"
					}, "Repo ↗", 8, Ge)
				], 64))])
			]))), 128))]))], 64)),
			Ot.value.length ? (g(), f("section", Ke, [
				t[31] ||= p("h2", {
					id: "orphans-heading",
					class: "admin-plugins__subtitle"
				}, "Other installed plugins", -1),
				t[32] ||= p("p", { class: "admin-plugins__subnote" }, "Installed directly from a URL and not listed in any catalog.", -1),
				p("div", qe, [p("table", Je, [t[30] ||= p("thead", null, [p("tr", null, [
					p("th", { scope: "col" }, "Name"),
					p("th", { scope: "col" }, "Version"),
					p("th", { scope: "col" }, "Type"),
					p("th", { scope: "col" }, "Enabled"),
					p("th", {
						scope: "col",
						class: "admin-plugins__actions-col"
					}, "Actions")
				])], -1), p("tbody", null, [(g(!0), f(c, null, v(Ot.value, (e) => (g(), f("tr", { key: e.name }, [
					p("td", null, y(e.name), 1),
					p("td", Ye, [m(y(e.version) + " ", 1), z(e.name) ? (g(), u(a, {
						key: 0,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: b(() => [m(" → v" + y(z(e.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : d("", !0)]),
					p("td", null, [h(a, { tone: "info" }, {
						default: b(() => [m(y(e.type), 1)]),
						_: 2
					}, 1024)]),
					p("td", null, [h(s, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.name}`,
						disabled: V.value === e.name,
						"onUpdate:modelValue": (t) => tn(e, t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					])]),
					p("td", null, [p("div", Xe, [
						z(e.name) ? (g(), u(o, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "forward",
							loading: L.value === e.name,
							"aria-label": `Update ${e.name}`,
							onClick: (t) => Zt(e)
						}, {
							default: b(() => [...t[27] ||= [m(" Update ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"aria-label",
							"onClick"
						])) : d("", !0),
						h(o, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Configure ${e.name}`,
							onClick: (t) => Dn(e)
						}, {
							default: b(() => [...t[28] ||= [m(" Configure ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						h(o, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Uninstall ${e.name}`,
							onClick: (t) => H.value = e
						}, {
							default: b(() => [...t[29] ||= [m(" Uninstall ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])])
			])) : d("", !0),
			C.value && !yt.value ? (g(), u(ue, {
				key: 6,
				icon: "alert",
				title: "Couldn’t load installed plugins",
				description: C.value
			}, {
				actions: b(() => [h(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: bt
				}, {
					default: b(() => [...t[33] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : d("", !0),
			h(se, {
				modelValue: jt.value,
				"onUpdate:modelValue": t[3] ||= (e) => jt.value = e,
				title: "Install from URL",
				onClose: Ft
			}, {
				footer: b(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: Ft
				}, {
					default: b(() => [...t[36] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "solid",
					size: "sm",
					loading: Mt.value,
					onClick: Lt
				}, {
					default: b(() => [...t[37] ||= [m("Install", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: b(() => [p("form", {
					class: "admin-plugins__form",
					onSubmit: Ce(Lt, ["prevent"])
				}, [p("label", Ze, [
					t[34] ||= p("span", { class: "admin-plugins__label" }, "Plugin URL", -1),
					Se(p("input", {
						"onUpdate:modelValue": t[2] ||= (e) => A.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugin-name",
						required: ""
					}, null, 512), [[be, A.value]]),
					t[35] ||= p("span", { class: "admin-plugins__hint" }, " A plugin archive or git repository URL to download and install. ", -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			h(se, {
				modelValue: Bt.value,
				"onUpdate:modelValue": t[5] ||= (e) => Bt.value = e,
				title: "Add catalog",
				onClose: Ut
			}, {
				footer: b(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: Ut
				}, {
					default: b(() => [...t[40] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "solid",
					size: "sm",
					loading: Vt.value,
					onClick: Wt
				}, {
					default: b(() => [...t[41] ||= [m("Add", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: b(() => [p("form", {
					class: "admin-plugins__form",
					onSubmit: Ce(Wt, ["prevent"])
				}, [p("label", Qe, [
					t[38] ||= p("span", { class: "admin-plugins__label" }, "Catalog URL", -1),
					Se(p("input", {
						"onUpdate:modelValue": t[4] ||= (e) => M.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugins",
						required: ""
					}, null, 512), [[be, M.value]]),
					t[39] ||= p("span", { class: "admin-plugins__hint" }, [
						m(" A repository (or direct "),
						p("code", null, "plugins.json"),
						m(" URL) listing installable plugins. ")
					], -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			h(se, {
				"model-value": H.value !== null,
				title: "Uninstall plugin",
				size: "sm",
				"onUpdate:modelValue": t[7] ||= (e) => H.value = null
			}, {
				footer: b(() => [h(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[6] ||= (e) => H.value = null
				}, {
					default: b(() => [...t[44] ||= [m("Cancel", -1)]]),
					_: 1
				}), h(o, {
					variant: "danger",
					size: "sm",
					loading: nn.value,
					onClick: rn
				}, {
					default: b(() => [...t[45] ||= [m("Uninstall", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: b(() => [p("p", null, [
					t[42] ||= m(" Uninstall ", -1),
					p("strong", null, y(H.value?.name), 1),
					t[43] ||= m("? This removes the plugin and its settings and cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			h(se, {
				"model-value": U.value !== null,
				title: un.value,
				size: "xl",
				"onUpdate:modelValue": On
			}, {
				footer: b(() => [
					h(o, {
						variant: "ghost",
						size: "sm",
						onClick: On
					}, {
						default: b(() => [...t[58] ||= [m("Cancel", -1)]]),
						_: 1
					}),
					fn.value ? (g(), u(o, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: Z.value,
						disabled: Z.value || sn.value,
						"aria-label": `Test the credentials for ${U.value?.name}`,
						onClick: Mn
					}, {
						default: b(() => [...t[59] ||= [m(" Test credentials ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"aria-label"
					])) : d("", !0),
					fn.value ? (g(), u(o, {
						key: 1,
						variant: "solid",
						size: "sm",
						loading: sn.value,
						onClick: jn
					}, {
						default: b(() => [...t[60] ||= [m(" Save ", -1)]]),
						_: 1
					}, 8, ["loading"])) : d("", !0)
				]),
				default: b(() => [an.value ? (g(), f("div", $e, [h(le, {
					variant: "text",
					lines: 4
				})])) : (g(), f("div", et, [pn.value ? (g(), f("div", tt, [
					p("span", {
						id: `plugin-redirect-url-${U.value?.name}`,
						class: "admin-plugins__label"
					}, " Redirect URL ", 8, nt),
					p("div", rt, [p("code", it, y(pn.value), 1), h(o, {
						variant: "outline",
						size: "sm",
						"aria-label": `Copy the redirect URL for ${U.value?.name}`,
						onClick: mn
					}, {
						default: b(() => [...t[46] ||= [m(" Copy ", -1)]]),
						_: 1
					}, 8, ["aria-label"])]),
					t[47] ||= p("span", { class: "admin-plugins__hint" }, " Paste this into the provider's application settings to complete the connection. ", -1),
					p("span", at, y(J.value), 1)
				])) : d("", !0), fn.value ? (g(), f("form", {
					key: 2,
					class: "admin-plugins__form",
					onSubmit: Ce(jn, ["prevent"])
				}, [
					q.value ? (g(), f("div", ot, y(q.value), 1)) : d("", !0),
					(g(!0), f(c, null, v(dn.value, ([e, n]) => (g(), f("div", {
						key: e,
						class: "admin-plugins__field"
					}, [
						n.type === "bool" || n.type === "boolean" ? (g(), u(s, {
							key: 0,
							"model-value": G.value[e] === !0,
							label: n.label || e,
							"onUpdate:modelValue": (t) => G.value[e] = t
						}, null, 8, [
							"model-value",
							"label",
							"onUpdate:modelValue"
						])) : (g(), f(c, { key: 1 }, [
							p("label", {
								for: `plugin-setting-${e}`,
								class: "admin-plugins__label"
							}, [m(y(n.label || e) + " ", 1), n.required ? (g(), f("span", ct, "*")) : (g(), f("span", lt, "optional"))], 8, st),
							p("div", ut, [Se(p("input", {
								id: `plugin-setting-${e}`,
								"onUpdate:modelValue": (t) => G.value[e] = t,
								type: n.secret ? "password" : _n(n),
								class: ge(["admin-plugins__input", { "is-invalid": K.value[e] }]),
								autocomplete: n.secret ? "new-password" : "off",
								"data-lpignore": n.secret ? "true" : void 0,
								"data-1p-ignore": n.secret ? "" : void 0,
								"data-bwignore": n.secret ? "" : void 0,
								"data-form-type": n.secret ? "other" : void 0,
								placeholder: n.secret ? $(e) ? "Will be removed on save" : Q(e) === null ? "Leave blank to keep whatever is stored" : Q(e)?.set ? "Leave blank to keep the current value" : "Not set — enter a value" : void 0,
								disabled: n.secret && $(e),
								"aria-describedby": n.secret ? hn(e) : void 0,
								"aria-invalid": K.value[e] ? "true" : void 0
							}, null, 10, dt), [[ye, G.value[e]]]), n.secret && $(e) ? (g(), u(o, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Keep the stored ${n.label || e}`,
								onClick: (t) => Cn(e)
							}, {
								default: b(() => [...t[48] ||= [m(" Undo ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : xn(e, n) ? (g(), u(o, {
								key: 1,
								variant: "ghost",
								size: "sm",
								"aria-label": `Remove the stored ${n.label || e}`,
								onClick: (t) => Sn(e)
							}, {
								default: b(() => [...t[49] ||= [m(" Remove ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : d("", !0)]),
							n.secret ? (g(), f("span", {
								key: 0,
								id: hn(e),
								class: ge(["admin-plugins__secret-status", { "is-set": Q(e)?.set }])
							}, [$(e) ? (g(), f(c, { key: 0 }, [h(a, {
								tone: "warning",
								class: "admin-plugins__secret-state"
							}, {
								default: b(() => [...t[50] ||= [m("Will be removed", -1)]]),
								_: 1
							}), t[51] ||= m(" The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : Q(e) === null ? (g(), f(c, { key: 1 }, [h(a, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: b(() => [...t[52] ||= [m("Unknown", -1)]]),
								_: 1
							}), t[53] ||= m(" This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ", -1)], 64)) : Q(e)?.set ? (g(), f(c, { key: 2 }, [
								h(a, {
									tone: "success",
									class: "admin-plugins__secret-state"
								}, {
									default: b(() => [...t[54] ||= [m("Configured", -1)]]),
									_: 1
								}),
								p("span", pt, y(bn(Q(e)?.length ?? 0)), 1),
								m(" Currently set (" + y(Q(e)?.length) + " characters) — leave blank to keep it. ", 1)
							], 64)) : (g(), f(c, { key: 3 }, [h(a, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: b(() => [...t[55] ||= [m("Not set", -1)]]),
								_: 1
							}), t[56] ||= m(" No value is stored yet. ", -1)], 64))], 10, ft)) : d("", !0)
						], 64)),
						n.description || n.link ? (g(), u(de, {
							key: 2,
							text: n.description,
							links: En(n)
						}, null, 8, ["text", "links"])) : d("", !0),
						wn(n) ? (g(), f("span", mt, [t[57] ||= m(" Default: ", -1), p("code", null, y(wn(n)), 1)])) : d("", !0),
						K.value[e] ? (g(), f("span", ht, y(K.value[e]), 1)) : d("", !0)
					]))), 128)),
					X.value ? (g(), f("div", {
						key: 1,
						class: ge(["admin-plugins__test-result", `admin-plugins__test-result--${X.value.tone}`])
					}, [h(a, {
						tone: X.value.tone === "success" ? "success" : X.value.tone === "failure" ? "error" : "neutral",
						class: "admin-plugins__test-state"
					}, {
						default: b(() => [m(y(X.value.tone === "success" ? "Passed" : X.value.tone === "failure" ? "Failed" : "Not supported"), 1)]),
						_: 1
					}, 8, ["tone"]), m(" " + y(X.value.message), 1)], 2)) : d("", !0)
				], 32)) : (g(), u(ue, {
					key: 1,
					icon: "settings",
					title: "No configurable settings",
					description: "This plugin does not expose any settings."
				}))]))]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-47443c68"]]);
export { gt as default };

//# sourceMappingURL=PluginsPage-ClMxiSqv.js.map