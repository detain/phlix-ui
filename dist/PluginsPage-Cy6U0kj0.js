import { C as e, E as t, t as n } from "./client-CYiLOVY3.js";
import { i as r, r as i, t as ee } from "./plugins-enPugpJW.js";
import { t as te } from "./useToastStore-C4gUSEOn.js";
import { n as ne, t as re } from "./Icon-55iG1rR7.js";
import { t as a } from "./Badge-D7vacFbh.js";
import { t as ie } from "./PageHint-BZu0EZxF.js";
import { t as ae } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { t as oe } from "./Modal-C5eM_Lpt.js";
import { t as se } from "./Switch-Bxk4M4c1.js";
import { t as ce } from "./Select-DraY4ODu.js";
import { t as le } from "./Skeleton-GS8NHLEh.js";
import { t as ue } from "./EmptyState-DjfWh3kt.js";
import { t as de } from "./HelpText-B3jlK4n_.js";
import { u as fe } from "./useMessages-Qs_FZ56k.js";
import { t as pe } from "./safeHref-Be5nFpx7.js";
import { t as me } from "./useSequencedFetch-0ec7MUMi.js";
import { Fragment as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as he, inject as ge, normalizeClass as _e, onMounted as ve, openBlock as h, ref as g, renderList as _, toDisplayString as v, unref as ye, vModelDynamic as be, vModelText as xe, watch as Se, withCtx as y, withDirectives as Ce, withModifiers as we } from "vue";
// src/pages/admin/PluginsPage.vue?vue&type=script&setup=true&lang.ts
var Te = {
	class: "admin-plugins",
	"aria-labelledby": "plugins-heading"
}, Ee = { class: "admin-plugins__head" }, De = { class: "admin-plugins__head-actions" }, Oe = {
	class: "admin-plugins__sources",
	"aria-label": "Catalog sources"
}, ke = ["href"], Ae = [
	"disabled",
	"aria-label",
	"onClick"
], je = {
	key: 0,
	class: "admin-plugins__channel",
	role: "group",
	"aria-label": "Catalog release channel"
}, Me = { class: "admin-plugins__channel-row" }, Ne = {
	key: 1,
	class: "admin-plugins__install-error",
	role: "alert"
}, Pe = { class: "admin-plugins__install-error-body" }, Fe = {
	key: 2,
	class: "admin-plugins__install-error",
	role: "alert"
}, Ie = { class: "admin-plugins__install-error-body" }, Le = {
	key: 3,
	class: "admin-plugins__skel"
}, Re = {
	key: 1,
	class: "admin-plugins__grid",
	"aria-label": "Catalog plugins"
}, ze = { class: "admin-plugins__card-head" }, Be = { class: "admin-plugins__card-title" }, Ve = { class: "admin-plugins__card-badges" }, He = {
	key: 0,
	class: "admin-plugins__card-summary"
}, Ue = {
	key: 1,
	class: "admin-plugins__card-theme-note"
}, We = {
	key: 2,
	class: "admin-plugins__card-tags"
}, Ge = { class: "admin-plugins__card-actions" }, Ke = ["href"], qe = {
	key: 5,
	class: "admin-plugins__orphans",
	"aria-labelledby": "orphans-heading"
}, Je = {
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
}, b = /*#__PURE__*/ ne(/* @__PURE__ */ he({
	__name: "PluginsPage",
	props: { client: {} },
	setup(ne) {
		let he = ne, b = ge("apiBase", ""), gt = c(() => typeof b == "string" ? b : b?.value ?? ""), x = new ee(he.client ?? new n({ baseUrl: gt.value })), S = te(), _t = g([]), vt = g(!0), C = g(null);
		async function yt() {
			vt.value = !0, C.value = null;
			try {
				_t.value = await x.list();
			} catch (e) {
				C.value = t(e, "Failed to load plugins."), S.error(C.value);
			} finally {
				vt.value = !1;
			}
		}
		let w = g({
			default_source: "",
			sources: [],
			catalogs: [],
			errors: []
		}), bt = g(!0);
		async function T() {
			bt.value = !0;
			try {
				w.value = await x.catalog();
			} catch (e) {
				S.error(t(e, "Failed to load the plugin catalog."));
			} finally {
				bt.value = !1;
			}
		}
		async function E() {
			await Promise.all([yt(), T()]);
		}
		let D = g("stable"), O = g([]), xt = g(!1), St = c(() => O.value.map((e) => ({
			value: e.value,
			label: e.label
		}))), k = c(() => O.value.find((e) => e.value === D.value) ?? null);
		async function Ct() {
			try {
				let e = await x.getChannel();
				D.value = e.channel, O.value = e.options;
			} catch {}
		}
		async function wt(e) {
			let n = String(e);
			if (n === D.value || xt.value) return;
			let r = D.value;
			D.value = n, xt.value = !0;
			try {
				let e = await x.setChannel(n);
				D.value = e.channel, e.options.length > 0 && (O.value = e.options);
				let t = k.value?.label;
				S.success(t ? `Catalog channel set to ${t}.` : "Catalog channel updated."), await T();
			} catch (e) {
				D.value = r, S.error(t(e, "Failed to change the catalog channel."));
			} finally {
				xt.value = !1;
			}
		}
		let Tt = c(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of w.value.catalogs) for (let r of n.plugins) e.has(r.name) || (e.add(r.name), t.push(r));
			return t;
		}), Et = c(() => new Set(Tt.value.map((e) => e.name))), Dt = c(() => _t.value.filter((e) => !Et.value.has(e.name)));
		function Ot(e) {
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
		let j = g(!1), M = g(""), kt = g(!1);
		function At(e) {
			switch (i(e)) {
				case "plugin.url.required": return "A plugin URL is required.";
				case "plugin.url.invalid_scheme": return "That does not look like a valid plugin URL (use https://…).";
				case "plugin.install.failed": return t(e, "Install failed — the plugin could not be downloaded or read.");
				default: return t(e, "Failed to install plugin.");
			}
		}
		function jt() {
			M.value = "", j.value = !0;
		}
		function Mt() {
			j.value = !1, M.value = "";
		}
		let N = g(null);
		function Nt(e) {
			let t = At(e);
			N.value = t, S.error(t);
		}
		async function Pt() {
			let e = M.value.trim();
			if (!e) S.error("A plugin URL is required.");
			else {
				kt.value = !0, N.value = null;
				try {
					await x.install(e), S.success("Plugin installed."), Mt(), await E();
				} catch (e) {
					Nt(e);
				} finally {
					kt.value = !1;
				}
			}
		}
		let P = g(null);
		async function Ft(e) {
			if (P.value === null) {
				P.value = e.repo, N.value = null;
				try {
					await x.install(e.repo), S.success(`${e.title} installed.`), await E();
				} catch (e) {
					Nt(e);
				} finally {
					P.value = null;
				}
			}
		}
		let It = g(!1), F = g(""), Lt = g(!1), Rt = g(null);
		function zt() {
			F.value = "", It.value = !0;
		}
		function Bt() {
			It.value = !1, F.value = "";
		}
		async function Vt() {
			let e = F.value.trim();
			if (!e) S.error("A catalog URL is required.");
			else {
				Lt.value = !0;
				try {
					await x.addCatalogSource(e), S.success("Catalog added."), Bt(), await T();
				} catch (e) {
					let n = i(e);
					S.error(n === "plugin.catalog.url.invalid" ? "That catalog URL is not valid (use an http(s):// URL)." : t(e, "Failed to add catalog."));
				} finally {
					Lt.value = !1;
				}
			}
		}
		async function Ht(e) {
			if (Rt.value === null) {
				Rt.value = e;
				try {
					await x.removeCatalogSource(e), S.success("Catalog removed."), await T();
				} catch (e) {
					S.error(t(e, "Failed to remove catalog."));
				} finally {
					Rt.value = null;
				}
			}
		}
		let I = g({}), Ut = g(!1), Wt = g(!1), L = g(null), R = g(!1), Gt = c(() => Object.values(I.value).filter((e) => e.update_available).length);
		function z(e) {
			let t = I.value[e];
			return t && t.update_available ? t : null;
		}
		function Kt(e) {
			let t = {};
			for (let n of e) n && typeof n.name == "string" && n.update_available && (t[n.name] = n);
			I.value = t;
		}
		function qt(e) {
			if (e in I.value) {
				let t = { ...I.value };
				delete t[e], I.value = t;
			}
		}
		async function Jt() {
			if (!Ut.value) {
				Ut.value = !0;
				try {
					let e = await x.checkUpdates();
					Kt(e.updates), R.value = e.auto_update;
					let t = Gt.value;
					S.success(t > 0 ? `${fe(t, "update", "updates")} available.` : "All plugins are up to date.");
				} catch (e) {
					S.error(t(e, "Failed to check for updates."));
				} finally {
					Ut.value = !1;
				}
			}
		}
		function Yt(e) {
			switch (i(e)) {
				case "plugin.update.no_source": return "This plugin has no update source — reinstall it from a URL to update.";
				case "plugin.update.failed": return t(e, "Update failed — the new version could not be downloaded or read.");
				default: return t(e, "Failed to update plugin.");
			}
		}
		async function Xt(e) {
			if (L.value === null) {
				L.value = e.name, B.value = null;
				try {
					await x.updatePlugin(e.name), S.success(`${e.name} updated.`), qt(e.name), await E();
				} catch (t) {
					B.value = {
						title: `Couldn’t update ${e.name}`,
						message: Yt(t)
					}, S.error(Yt(t));
				} finally {
					L.value = null;
				}
			}
		}
		async function Zt() {
			if (!Wt.value) {
				Wt.value = !0;
				try {
					let e = await x.updateAll();
					e.failed.length > 0 ? S.error(`${e.updated.length} updated, ${e.failed.length} failed.`) : S.success(`${fe(e.updated.length, "plugin", "plugins")} updated.`), await E();
					let t = await x.checkUpdates();
					Kt(t.updates), R.value = t.auto_update;
				} catch (e) {
					S.error(t(e, "Failed to apply updates."));
				} finally {
					Wt.value = !1;
				}
			}
		}
		async function Qt(e) {
			let n = R.value;
			R.value = e;
			try {
				R.value = await x.setAutoUpdate(e), S.success(e ? "Auto-update enabled." : "Auto-update disabled.");
			} catch (e) {
				R.value = n, S.error(t(e, "Failed to change auto-update."));
			}
		}
		let B = g(null);
		function $t(e, n, r) {
			let i = t(n, r);
			B.value = {
				title: e,
				message: i
			}, S.error(i);
		}
		let V = g(null);
		async function en(e, t) {
			if (V.value === null) {
				V.value = e.name, B.value = null;
				try {
					t ? (await x.enable(e.name), S.success(`${e.name} enabled.`)) : (await x.disable(e.name), S.success(`${e.name} disabled.`)), await E();
				} catch (n) {
					$t(t ? `Couldn’t enable ${e.name}` : `Couldn’t disable ${e.name}`, n, "Failed to update plugin.");
				} finally {
					V.value = null;
				}
			}
		}
		let H = g(null);
		async function tn() {
			let e = H.value;
			if (e) try {
				await x.uninstall(e.name), S.success(`${e.name} uninstalled.`), H.value = null, await E();
			} catch (t) {
				$t(`Couldn’t uninstall ${e.name}`, t, "Failed to uninstall plugin."), H.value = null;
			}
		}
		let U = g(null), W = g(null), nn = g(!1), rn = me(), an = g(!1), G = g({}), on = g({}), K = g({}), q = g(null), J = g(""), Y = g({}), X = g(null), Z = g(!1);
		function sn() {
			X.value = null;
		}
		Se([G, Y], sn, { deep: !0 });
		let cn = c(() => U.value ? `Configure — ${U.value.name}` : "Configure plugin"), ln = c(() => W.value ? Object.entries(W.value.settings_schema) : []), un = c(() => ln.value.length > 0), dn = c(() => W.value?.redirect_url ?? "");
		async function fn() {
			let e = dn.value;
			if (e) try {
				await navigator.clipboard.writeText(e), J.value = "Redirect URL copied to clipboard.", S.success("Redirect URL copied to clipboard.");
			} catch {
				J.value = "Could not copy the redirect URL. Copy it manually instead.", S.error("Failed to copy the redirect URL.");
			}
		}
		function pn(e) {
			return `plugin-secret-status-${e}`;
		}
		function mn(e) {
			return e.type === "array" || e.type === "object";
		}
		function hn(e) {
			return e.type === "int" || e.type === "integer" || e.type === "number" || e.type === "float" ? "number" : "text";
		}
		function gn(e) {
			return e.type === "bool" || e.type === "boolean";
		}
		function _n(e, t) {
			if (gn(e)) return t === !0 || t === 1 || t === "1" || t === "true";
			if (e.secret) return "";
			if (t == null) {
				let t = e.default === void 0 ? "" : e.default;
				return mn(e) && t !== "" ? JSON.stringify(t) : t;
			}
			return mn(e) && typeof t != "string" ? JSON.stringify(t) : t;
		}
		function Q(e) {
			return W.value?.secret_status?.[e] ?? null;
		}
		function vn(e) {
			return "•".repeat(Math.max(1, Math.min(e, 32)));
		}
		function $(e) {
			return Y.value[e] === !0;
		}
		function yn(e, t) {
			return t.secret && Q(e)?.set !== !1;
		}
		function bn(e) {
			Y.value[e] = !0, G.value[e] = "";
		}
		function xn(e) {
			delete Y.value[e];
		}
		function Sn(e) {
			if (e.secret || !("default" in e)) return null;
			let t = e.default;
			return t == null || t === "" ? null : typeof t == "boolean" ? t ? "on" : "off" : String(t);
		}
		function Cn(e) {
			return e.link_text && e.link_text.trim() !== "" ? e.link_text : "Where to get this";
		}
		function wn(e) {
			if (e.link) return [{
				text: Cn(e),
				url: e.link
			}];
		}
		async function Tn(e) {
			U.value = e, W.value = null, G.value = {}, on.value = {}, K.value = {}, q.value = null, J.value = "", Y.value = {}, sn(), nn.value = !0, await rn.run(async () => x.get(e.name), {
				apply: (e) => {
					W.value = e;
					let t = {};
					for (let [n, r] of Object.entries(e.settings_schema)) t[n] = _n(r, e.settings[n]);
					G.value = t, on.value = { ...t };
				},
				fail: (e) => {
					S.error(t(e, "Failed to load plugin settings.")), U.value = null;
				},
				settle: () => {
					nn.value = !1;
				}
			});
		}
		function En() {
			U.value = null, W.value = null, G.value = {}, on.value = {}, K.value = {}, q.value = null, J.value = "", Y.value = {}, sn();
		}
		function Dn() {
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
				} else r !== on.value[t] && (e[t] = On(n, r));
			}
			return e;
		}
		function On(e, t) {
			if (gn(e)) return t === !0;
			if (t === "" || t == null) return null;
			if (hn(e) === "number") return Number(t);
			if (mn(e)) try {
				return JSON.parse(String(t));
			} catch {
				return t;
			}
			return t;
		}
		async function kn() {
			let e = U.value;
			if (!e) return;
			K.value = {}, q.value = null;
			let n = Dn();
			if (Object.keys(n).length === 0) S.success("No changes to save."), En();
			else {
				an.value = !0;
				try {
					await x.updateSettings(e.name, n), S.success("Settings saved."), En(), await E();
				} catch (e) {
					let n = r(e);
					Object.keys(n).length > 0 ? (K.value = n, q.value = "Fix the errors below and try again.", S.error("Some settings could not be saved — check the highlighted fields.")) : (q.value = t(e, "Failed to save settings."), S.error(q.value));
				} finally {
					an.value = !1;
				}
			}
		}
		async function An() {
			let n = U.value;
			if (n && !Z.value) {
				sn(), Z.value = !0;
				try {
					let e = await x.testCredentials(n.name, Dn());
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
		async function jn() {
			try {
				R.value = await x.getAutoUpdate();
			} catch {}
		}
		return ve(() => {
			yt(), T(), jn(), Ct();
		}), (e, t) => (h(), d("section", Te, [
			f("header", Ee, [t[12] ||= f("h1", {
				id: "plugins-heading",
				class: "admin-plugins__title"
			}, "Plugins", -1), f("div", De, [
				m(se, {
					"model-value": R.value,
					label: "Auto-update",
					"aria-label": "Toggle automatic plugin updates",
					"onUpdate:modelValue": Qt
				}, null, 8, ["model-value"]),
				t[11] ||= f("span", { class: "admin-plugins__head-spacer" }, null, -1),
				m(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "rewind",
					loading: Ut.value,
					onClick: Jt
				}, {
					default: y(() => [...t[8] ||= [p(" Check for updates ", -1)]]),
					_: 1
				}, 8, ["loading"]),
				Gt.value > 0 ? (h(), l(o, {
					key: 0,
					variant: "solid",
					size: "sm",
					"left-icon": "forward",
					loading: Wt.value,
					onClick: Zt
				}, {
					default: y(() => [p(" Update all (" + v(Gt.value) + ") ", 1)]),
					_: 1
				}, 8, ["loading"])) : u("", !0),
				m(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "plus",
					onClick: zt
				}, {
					default: y(() => [...t[9] ||= [p("Add catalog", -1)]]),
					_: 1
				}),
				m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: jt
				}, {
					default: y(() => [...t[10] ||= [p("Install from URL", -1)]]),
					_: 1
				})
			])]),
			m(ie, {
				links: ye(ae).plugins.links,
				details: ye(ae).plugins.details
			}, {
				default: y(() => [...t[13] ||= [
					p(" Extend Phlix with add-ons from the plugin catalog. On each catalog plugin, toggle its switch to ", -1),
					f("strong", null, "enable/disable", -1),
					p(" it, ", -1),
					f("strong", null, "Install", -1),
					p(" or ", -1),
					f("strong", null, "Uninstall", -1),
					p(" it, ", -1),
					f("strong", null, "Configure", -1),
					p(" its settings, or ", -1),
					f("strong", null, "Update", -1),
					p(" when a new version is out. Up top, ", -1),
					f("strong", null, "Check for updates", -1),
					p(" refreshes availability, ", -1),
					f("strong", null, "Update all", -1),
					p(" upgrades everything at once, ", -1),
					f("strong", null, "Auto-update", -1),
					p(" keeps plugins current automatically, and ", -1),
					f("strong", null, "Add catalog", -1),
					p(" / ", -1),
					f("strong", null, "Install from URL", -1),
					p(" pull in sources or plugins from outside the default catalog. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			f("div", Oe, [t[14] ||= f("span", { class: "admin-plugins__sources-label" }, "Catalogs", -1), (h(!0), d(s, null, _(w.value.sources, (e) => (h(), l(a, {
				key: e,
				tone: "neutral"
			}, {
				default: y(() => [f("a", {
					class: "admin-plugins__source-link",
					href: ye(pe)(e),
					target: "_blank",
					rel: "noopener noreferrer"
				}, v(Ot(e)), 9, ke), e === w.value.default_source ? u("", !0) : (h(), d("button", {
					key: 0,
					type: "button",
					class: "admin-plugins__source-remove",
					disabled: Rt.value === e,
					"aria-label": `Remove catalog ${Ot(e)}`,
					onClick: (t) => Ht(e)
				}, " × ", 8, Ae))]),
				_: 2
			}, 1024))), 128))]),
			O.value.length > 0 ? (h(), d("div", je, [f("div", Me, [
				t[16] ||= f("span", { class: "admin-plugins__channel-label" }, "Catalog channel", -1),
				m(ce, {
					"model-value": D.value,
					options: St.value,
					disabled: xt.value,
					label: "Catalog channel",
					class: "admin-plugins__channel-select",
					"onUpdate:modelValue": wt
				}, null, 8, [
					"model-value",
					"options",
					"disabled"
				]),
				k.value?.advanced ? (h(), l(a, {
					key: 0,
					tone: "warning"
				}, {
					default: y(() => [...t[15] ||= [p("Opt-in · advanced", -1)]]),
					_: 1
				})) : u("", !0)
			]), k.value?.description ? (h(), d("p", {
				key: 0,
				class: _e(["admin-plugins__channel-desc", { "is-advanced": k.value.advanced }])
			}, [k.value.advanced ? (h(), l(re, {
				key: 0,
				name: "alert",
				class: "admin-plugins__channel-desc-icon"
			})) : u("", !0), f("span", null, v(k.value.description), 1)], 2)) : u("", !0)])) : u("", !0),
			N.value ? (h(), d("div", Ne, [
				m(re, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				f("div", Pe, [t[17] ||= f("strong", null, "Couldn’t install the plugin.", -1), f("span", null, v(N.value), 1)]),
				f("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: t[0] ||= (e) => N.value = null
				}, " × ")
			])) : u("", !0),
			B.value ? (h(), d("div", Fe, [
				m(re, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				f("div", Ie, [f("strong", null, v(B.value.title) + ".", 1), f("span", null, v(B.value.message), 1)]),
				f("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: t[1] ||= (e) => B.value = null
				}, " × ")
			])) : u("", !0),
			bt.value ? (h(), d("div", Le, [m(le, {
				variant: "text",
				lines: 5
			})])) : (h(), d(s, { key: 4 }, [(h(!0), d(s, null, _(w.value.errors, (e) => (h(), d("p", {
				key: e.source,
				class: "admin-plugins__catalog-error",
				role: "alert"
			}, [
				t[18] ||= p(" Couldn’t load catalog ", -1),
				f("strong", null, v(Ot(e.source)), 1),
				p(" — " + v(e.error), 1)
			]))), 128)), Tt.value.length === 0 && w.value.errors.length === 0 ? (h(), l(ue, {
				key: 0,
				icon: "settings",
				title: "No plugins in the catalog",
				description: "Add a catalog source or install a plugin directly from its URL."
			}, {
				actions: y(() => [m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: jt
				}, {
					default: y(() => [...t[19] ||= [p("Install from URL", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (h(), d("ul", Re, [(h(!0), d(s, null, _(Tt.value, (e) => (h(), d("li", {
				key: e.name,
				class: "admin-plugins__card"
			}, [
				f("div", ze, [f("h3", Be, v(e.title), 1), f("div", Ve, [
					e.type ? (h(), l(a, {
						key: 0,
						tone: "info"
					}, {
						default: y(() => [p(v(e.type), 1)]),
						_: 2
					}, 1024)) : u("", !0),
					e.installed ? (h(), l(a, {
						key: 1,
						tone: "success"
					}, {
						default: y(() => [...t[20] ||= [p("Installed", -1)]]),
						_: 1
					})) : u("", !0),
					z(e.name) ? (h(), l(a, {
						key: 2,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: y(() => [p(" Update → v" + v(z(e.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : u("", !0)
				])]),
				e.summary || e.description ? (h(), d("p", He, v(e.summary || e.description), 1)) : u("", !0),
				e.type === "ui-theme" && e.installed && e.enabled ? (h(), d("p", Ue, " Theme plugins appear under Settings → Appearance for each signed-in user — enabling one here does not change anyone's theme. ")) : u("", !0),
				e.tags.length ? (h(), d("div", We, [(h(!0), d(s, null, _(e.tags, (e) => (h(), d("span", {
					key: e,
					class: "admin-plugins__tag"
				}, v(e), 1))), 128))])) : u("", !0),
				f("div", Ge, [e.installed ? (h(), d(s, { key: 0 }, [
					m(se, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.title}`,
						disabled: V.value === e.name,
						"onUpdate:modelValue": (t) => en(A(e), t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					]),
					t[24] ||= f("span", { class: "admin-plugins__card-spacer" }, null, -1),
					z(e.name) ? (h(), l(o, {
						key: 0,
						variant: "solid",
						size: "sm",
						"left-icon": "forward",
						loading: L.value === e.name,
						"aria-label": `Update ${e.title}`,
						onClick: (t) => Xt(A(e))
					}, {
						default: y(() => [...t[21] ||= [p(" Update ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"aria-label",
						"onClick"
					])) : u("", !0),
					m(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Configure ${e.title}`,
						onClick: (t) => Tn(A(e))
					}, {
						default: y(() => [...t[22] ||= [p(" Configure ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					m(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Uninstall ${e.title}`,
						onClick: (t) => H.value = A(e)
					}, {
						default: y(() => [...t[23] ||= [p(" Uninstall ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				], 64)) : (h(), d(s, { key: 1 }, [
					m(o, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						loading: P.value === e.repo,
						"aria-label": `Install ${e.title}`,
						onClick: (t) => Ft(e)
					}, {
						default: y(() => [...t[25] ||= [p(" Install ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"aria-label",
						"onClick"
					]),
					t[26] ||= f("span", { class: "admin-plugins__card-spacer" }, null, -1),
					f("a", {
						class: "admin-plugins__repo-link",
						href: ye(pe)(e.repo),
						target: "_blank",
						rel: "noopener noreferrer"
					}, "Repo ↗", 8, Ke)
				], 64))])
			]))), 128))]))], 64)),
			Dt.value.length ? (h(), d("section", qe, [
				t[31] ||= f("h2", {
					id: "orphans-heading",
					class: "admin-plugins__subtitle"
				}, "Other installed plugins", -1),
				t[32] ||= f("p", { class: "admin-plugins__subnote" }, "Installed directly from a URL and not listed in any catalog.", -1),
				f("table", Je, [t[30] ||= f("thead", null, [f("tr", null, [
					f("th", { scope: "col" }, "Name"),
					f("th", { scope: "col" }, "Version"),
					f("th", { scope: "col" }, "Type"),
					f("th", { scope: "col" }, "Enabled"),
					f("th", {
						scope: "col",
						class: "admin-plugins__actions-col"
					}, "Actions")
				])], -1), f("tbody", null, [(h(!0), d(s, null, _(Dt.value, (e) => (h(), d("tr", { key: e.name }, [
					f("td", null, v(e.name), 1),
					f("td", Ye, [p(v(e.version) + " ", 1), z(e.name) ? (h(), l(a, {
						key: 0,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: y(() => [p(" → v" + v(z(e.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : u("", !0)]),
					f("td", null, [m(a, { tone: "info" }, {
						default: y(() => [p(v(e.type), 1)]),
						_: 2
					}, 1024)]),
					f("td", null, [m(se, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.name}`,
						disabled: V.value === e.name,
						"onUpdate:modelValue": (t) => en(e, t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					])]),
					f("td", null, [f("div", Xe, [
						z(e.name) ? (h(), l(o, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "forward",
							loading: L.value === e.name,
							"aria-label": `Update ${e.name}`,
							onClick: (t) => Xt(e)
						}, {
							default: y(() => [...t[27] ||= [p(" Update ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"aria-label",
							"onClick"
						])) : u("", !0),
						m(o, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Configure ${e.name}`,
							onClick: (t) => Tn(e)
						}, {
							default: y(() => [...t[28] ||= [p(" Configure ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						m(o, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Uninstall ${e.name}`,
							onClick: (t) => H.value = e
						}, {
							default: y(() => [...t[29] ||= [p(" Uninstall ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])
			])) : u("", !0),
			C.value && !vt.value ? (h(), l(ue, {
				key: 6,
				icon: "alert",
				title: "Couldn’t load installed plugins",
				description: C.value
			}, {
				actions: y(() => [m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: yt
				}, {
					default: y(() => [...t[33] ||= [p("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : u("", !0),
			m(oe, {
				modelValue: j.value,
				"onUpdate:modelValue": t[3] ||= (e) => j.value = e,
				title: "Install from URL",
				onClose: Mt
			}, {
				footer: y(() => [m(o, {
					variant: "ghost",
					size: "sm",
					onClick: Mt
				}, {
					default: y(() => [...t[36] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(o, {
					variant: "solid",
					size: "sm",
					loading: kt.value,
					onClick: Pt
				}, {
					default: y(() => [...t[37] ||= [p("Install", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [f("form", {
					class: "admin-plugins__form",
					onSubmit: we(Pt, ["prevent"])
				}, [f("label", Ze, [
					t[34] ||= f("span", { class: "admin-plugins__label" }, "Plugin URL", -1),
					Ce(f("input", {
						"onUpdate:modelValue": t[2] ||= (e) => M.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugin-name",
						required: ""
					}, null, 512), [[xe, M.value]]),
					t[35] ||= f("span", { class: "admin-plugins__hint" }, " A plugin archive or git repository URL to download and install. ", -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			m(oe, {
				modelValue: It.value,
				"onUpdate:modelValue": t[5] ||= (e) => It.value = e,
				title: "Add catalog",
				onClose: Bt
			}, {
				footer: y(() => [m(o, {
					variant: "ghost",
					size: "sm",
					onClick: Bt
				}, {
					default: y(() => [...t[40] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(o, {
					variant: "solid",
					size: "sm",
					loading: Lt.value,
					onClick: Vt
				}, {
					default: y(() => [...t[41] ||= [p("Add", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [f("form", {
					class: "admin-plugins__form",
					onSubmit: we(Vt, ["prevent"])
				}, [f("label", Qe, [
					t[38] ||= f("span", { class: "admin-plugins__label" }, "Catalog URL", -1),
					Ce(f("input", {
						"onUpdate:modelValue": t[4] ||= (e) => F.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugins",
						required: ""
					}, null, 512), [[xe, F.value]]),
					t[39] ||= f("span", { class: "admin-plugins__hint" }, [
						p(" A repository (or direct "),
						f("code", null, "plugins.json"),
						p(" URL) listing installable plugins. ")
					], -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			m(oe, {
				"model-value": H.value !== null,
				title: "Uninstall plugin",
				size: "sm",
				"onUpdate:modelValue": t[7] ||= (e) => H.value = null
			}, {
				footer: y(() => [m(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[6] ||= (e) => H.value = null
				}, {
					default: y(() => [...t[44] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(o, {
					variant: "danger",
					size: "sm",
					onClick: tn
				}, {
					default: y(() => [...t[45] ||= [p("Uninstall", -1)]]),
					_: 1
				})]),
				default: y(() => [f("p", null, [
					t[42] ||= p(" Uninstall ", -1),
					f("strong", null, v(H.value?.name), 1),
					t[43] ||= p("? This removes the plugin and its settings and cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			m(oe, {
				"model-value": U.value !== null,
				title: cn.value,
				size: "xl",
				"onUpdate:modelValue": En
			}, {
				footer: y(() => [
					m(o, {
						variant: "ghost",
						size: "sm",
						onClick: En
					}, {
						default: y(() => [...t[58] ||= [p("Cancel", -1)]]),
						_: 1
					}),
					un.value ? (h(), l(o, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: Z.value,
						disabled: Z.value || an.value,
						"aria-label": `Test the credentials for ${U.value?.name}`,
						onClick: An
					}, {
						default: y(() => [...t[59] ||= [p(" Test credentials ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"aria-label"
					])) : u("", !0),
					un.value ? (h(), l(o, {
						key: 1,
						variant: "solid",
						size: "sm",
						loading: an.value,
						onClick: kn
					}, {
						default: y(() => [...t[60] ||= [p(" Save ", -1)]]),
						_: 1
					}, 8, ["loading"])) : u("", !0)
				]),
				default: y(() => [nn.value ? (h(), d("div", $e, [m(le, {
					variant: "text",
					lines: 4
				})])) : (h(), d("div", et, [dn.value ? (h(), d("div", tt, [
					f("span", {
						id: `plugin-redirect-url-${U.value?.name}`,
						class: "admin-plugins__label"
					}, " Redirect URL ", 8, nt),
					f("div", rt, [f("code", it, v(dn.value), 1), m(o, {
						variant: "outline",
						size: "sm",
						"aria-label": `Copy the redirect URL for ${U.value?.name}`,
						onClick: fn
					}, {
						default: y(() => [...t[46] ||= [p(" Copy ", -1)]]),
						_: 1
					}, 8, ["aria-label"])]),
					t[47] ||= f("span", { class: "admin-plugins__hint" }, " Paste this into the provider's application settings to complete the connection. ", -1),
					f("span", at, v(J.value), 1)
				])) : u("", !0), un.value ? (h(), d("form", {
					key: 2,
					class: "admin-plugins__form",
					onSubmit: we(kn, ["prevent"])
				}, [
					q.value ? (h(), d("div", ot, v(q.value), 1)) : u("", !0),
					(h(!0), d(s, null, _(ln.value, ([e, n]) => (h(), d("div", {
						key: e,
						class: "admin-plugins__field"
					}, [
						n.type === "bool" || n.type === "boolean" ? (h(), l(se, {
							key: 0,
							"model-value": G.value[e] === !0,
							label: n.label || e,
							"onUpdate:modelValue": (t) => G.value[e] = t
						}, null, 8, [
							"model-value",
							"label",
							"onUpdate:modelValue"
						])) : (h(), d(s, { key: 1 }, [
							f("label", {
								for: `plugin-setting-${e}`,
								class: "admin-plugins__label"
							}, [p(v(n.label || e) + " ", 1), n.required ? (h(), d("span", ct, "*")) : (h(), d("span", lt, "optional"))], 8, st),
							f("div", ut, [Ce(f("input", {
								id: `plugin-setting-${e}`,
								"onUpdate:modelValue": (t) => G.value[e] = t,
								type: n.secret ? "password" : hn(n),
								class: _e(["admin-plugins__input", { "is-invalid": K.value[e] }]),
								autocomplete: n.secret ? "new-password" : "off",
								"data-lpignore": n.secret ? "true" : void 0,
								"data-1p-ignore": n.secret ? "" : void 0,
								"data-bwignore": n.secret ? "" : void 0,
								"data-form-type": n.secret ? "other" : void 0,
								placeholder: n.secret ? $(e) ? "Will be removed on save" : Q(e) === null ? "Leave blank to keep whatever is stored" : Q(e)?.set ? "Leave blank to keep the current value" : "Not set — enter a value" : void 0,
								disabled: n.secret && $(e),
								"aria-describedby": n.secret ? pn(e) : void 0,
								"aria-invalid": K.value[e] ? "true" : void 0
							}, null, 10, dt), [[be, G.value[e]]]), n.secret && $(e) ? (h(), l(o, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Keep the stored ${n.label || e}`,
								onClick: (t) => xn(e)
							}, {
								default: y(() => [...t[48] ||= [p(" Undo ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : yn(e, n) ? (h(), l(o, {
								key: 1,
								variant: "ghost",
								size: "sm",
								"aria-label": `Remove the stored ${n.label || e}`,
								onClick: (t) => bn(e)
							}, {
								default: y(() => [...t[49] ||= [p(" Remove ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : u("", !0)]),
							n.secret ? (h(), d("span", {
								key: 0,
								id: pn(e),
								class: _e(["admin-plugins__secret-status", { "is-set": Q(e)?.set }])
							}, [$(e) ? (h(), d(s, { key: 0 }, [m(a, {
								tone: "warning",
								class: "admin-plugins__secret-state"
							}, {
								default: y(() => [...t[50] ||= [p("Will be removed", -1)]]),
								_: 1
							}), t[51] ||= p(" The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : Q(e) === null ? (h(), d(s, { key: 1 }, [m(a, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: y(() => [...t[52] ||= [p("Unknown", -1)]]),
								_: 1
							}), t[53] ||= p(" This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ", -1)], 64)) : Q(e)?.set ? (h(), d(s, { key: 2 }, [
								m(a, {
									tone: "success",
									class: "admin-plugins__secret-state"
								}, {
									default: y(() => [...t[54] ||= [p("Configured", -1)]]),
									_: 1
								}),
								f("span", pt, v(vn(Q(e)?.length ?? 0)), 1),
								p(" Currently set (" + v(Q(e)?.length) + " characters) — leave blank to keep it. ", 1)
							], 64)) : (h(), d(s, { key: 3 }, [m(a, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: y(() => [...t[55] ||= [p("Not set", -1)]]),
								_: 1
							}), t[56] ||= p(" No value is stored yet. ", -1)], 64))], 10, ft)) : u("", !0)
						], 64)),
						n.description || n.link ? (h(), l(de, {
							key: 2,
							text: n.description,
							links: wn(n)
						}, null, 8, ["text", "links"])) : u("", !0),
						Sn(n) ? (h(), d("span", mt, [t[57] ||= p(" Default: ", -1), f("code", null, v(Sn(n)), 1)])) : u("", !0),
						K.value[e] ? (h(), d("span", ht, v(K.value[e]), 1)) : u("", !0)
					]))), 128)),
					X.value ? (h(), d("div", {
						key: 1,
						class: _e(["admin-plugins__test-result", `admin-plugins__test-result--${X.value.tone}`])
					}, [m(a, {
						tone: X.value.tone === "success" ? "success" : X.value.tone === "failure" ? "error" : "neutral",
						class: "admin-plugins__test-state"
					}, {
						default: y(() => [p(v(X.value.tone === "success" ? "Passed" : X.value.tone === "failure" ? "Failed" : "Not supported"), 1)]),
						_: 1
					}, 8, ["tone"]), p(" " + v(X.value.message), 1)], 2)) : u("", !0)
				], 32)) : (h(), l(ue, {
					key: 1,
					icon: "settings",
					title: "No configurable settings",
					description: "This plugin does not expose any settings."
				}))]))]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-29f32e6a"]]);
export { b as default };

//# sourceMappingURL=PluginsPage-Cy6U0kj0.js.map