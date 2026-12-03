import { M as e, t } from "./client-CeOWigCl.js";
import { i as n, r, t as ee } from "./plugins-bDvbuT5j.js";
import { t as te } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-D3U4fL0a.js";
import { c as ne, d as re, f as ie } from "./messages-DJWXoUr6.js";
import { t as a } from "./Badge-Ig175Oq8.js";
import { t as ae } from "./PageHint-C5JRxIfZ.js";
import { t as oe } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-BL2R8l_1.js";
import { t as se } from "./Modal-riQDi8kI.js";
import { t as ce } from "./Switch-xzyOIQ1p.js";
import { t as le } from "./Select-BGUgQWBn.js";
import { t as ue } from "./Skeleton-DZ88oZf2.js";
import { t as de } from "./EmptyState-Bb6NljWZ.js";
import { t as fe } from "./HelpText-BonVV3fw.js";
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
}, Je = { class: "admin__table-wrap" }, Ye = {
	class: "admin-plugins__table",
	"aria-label": "Other installed plugins"
}, Xe = { class: "admin-plugins__mono" }, Ze = { class: "admin-plugins__actions" }, Qe = { class: "admin-plugins__field" }, $e = { class: "admin-plugins__field" }, et = {
	key: 0,
	class: "admin-plugins__skel"
}, tt = {
	key: 1,
	class: "admin-plugins__config-body",
	"aria-live": "polite"
}, nt = {
	key: 0,
	class: "admin-plugins__redirect"
}, rt = ["id"], it = { class: "admin-plugins__redirect-row" }, at = { class: "admin-plugins__redirect-value" }, ot = {
	class: "admin-plugins__visually-hidden",
	role: "status"
}, st = {
	key: 0,
	class: "admin-plugins__config-error",
	role: "alert"
}, ct = ["for"], lt = {
	key: 0,
	class: "admin-plugins__req",
	"aria-hidden": "true",
	title: "Required"
}, ut = {
	key: 1,
	class: "admin-plugins__optional"
}, dt = { class: "admin-plugins__secret-row" }, ft = [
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
], pt = ["id"], mt = {
	class: "admin-plugins__secret-dots",
	"aria-hidden": "true"
}, ht = {
	key: 3,
	class: "admin-plugins__hint admin-plugins__default-hint"
}, gt = {
	key: 4,
	class: "admin-plugins__error",
	role: "alert"
}, b = /*#__PURE__*/ ie(/* @__PURE__ */ he({
	__name: "PluginsPage",
	props: { client: {} },
	setup(ie) {
		let he = ie, b = ge("apiBase", ""), x = ge("phlixConfig", null), _t = c(() => typeof b == "string" ? b : b?.value ?? ""), S = new ee(he.client ?? new t({ baseUrl: _t.value })), C = te(), vt = g([]), yt = g(!0), w = g(null);
		async function bt() {
			yt.value = !0, w.value = null;
			try {
				vt.value = await S.list();
			} catch (e) {
				w.value = i(e, "Failed to load plugins.", x?.locale), C.error(w.value);
			} finally {
				yt.value = !1;
			}
		}
		let T = g({
			default_source: "",
			sources: [],
			catalogs: [],
			errors: []
		}), xt = g(!0);
		async function E() {
			xt.value = !0;
			try {
				T.value = await S.catalog();
			} catch (e) {
				C.error(i(e, "Failed to load the plugin catalog.", x?.locale));
			} finally {
				xt.value = !1;
			}
		}
		async function D() {
			await Promise.all([bt(), E()]);
		}
		let O = g("stable"), k = g([]), A = g(!1), St = c(() => k.value.map((e) => ({
			value: e.value,
			label: e.label
		}))), j = c(() => k.value.find((e) => e.value === O.value) ?? null);
		async function Ct() {
			try {
				let e = await S.getChannel();
				O.value = e.channel, k.value = e.options;
			} catch {}
		}
		async function wt(e) {
			let t = String(e);
			if (t === O.value || A.value) return;
			let n = O.value;
			O.value = t, A.value = !0;
			try {
				let e = await S.setChannel(t);
				O.value = e.channel, e.options.length > 0 && (k.value = e.options);
				let n = j.value?.label;
				C.success(n ? `Catalog channel set to ${n}.` : "Catalog channel updated."), await E();
			} catch (e) {
				O.value = n, C.error(i(e, "Failed to change the catalog channel.", x?.locale));
			} finally {
				A.value = !1;
			}
		}
		let Tt = c(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of T.value.catalogs) for (let r of n.plugins) e.has(r.name) || (e.add(r.name), t.push(r));
			return t;
		}), Et = c(() => new Set(Tt.value.map((e) => e.name))), Dt = c(() => vt.value.filter((e) => !Et.value.has(e.name)));
		function Ot(e) {
			let t = e.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/i);
			if (t) return t[1];
			try {
				return new URL(e).host;
			} catch {
				return e;
			}
		}
		function kt(e) {
			return {
				name: e.name,
				version: "",
				type: e.type,
				enabled: e.enabled
			};
		}
		let At = g(!1), M = g(""), jt = g(!1);
		function Mt(e) {
			switch (r(e)) {
				case "plugin.url.required": return "A plugin URL is required.";
				case "plugin.url.invalid_scheme": return "That does not look like a valid plugin URL (use https://…).";
				case "plugin.install.failed": return i(e, "Install failed — the plugin could not be downloaded or read.", x?.locale);
				default: return i(e, "Failed to install plugin.", x?.locale);
			}
		}
		function Nt() {
			M.value = "", At.value = !0;
		}
		function Pt() {
			At.value = !1, M.value = "";
		}
		let N = g(null);
		function Ft(e) {
			let t = Mt(e);
			N.value = t, C.error(t);
		}
		async function It() {
			let e = M.value.trim();
			if (!e) C.error("A plugin URL is required.");
			else {
				jt.value = !0, N.value = null;
				try {
					await S.install(e), C.success("Plugin installed."), Pt(), await D();
				} catch (e) {
					Ft(e);
				} finally {
					jt.value = !1;
				}
			}
		}
		let Lt = g(null);
		async function Rt(e) {
			if (Lt.value === null) {
				Lt.value = e.repo, N.value = null;
				try {
					await S.install(e.repo), C.success(`${e.title} installed.`), await D();
				} catch (e) {
					Ft(e);
				} finally {
					Lt.value = null;
				}
			}
		}
		let zt = g(!1), P = g(""), Bt = g(!1), Vt = g(null);
		function Ht() {
			P.value = "", zt.value = !0;
		}
		function Ut() {
			zt.value = !1, P.value = "";
		}
		async function Wt() {
			let e = P.value.trim();
			if (!e) C.error("A catalog URL is required.");
			else {
				Bt.value = !0;
				try {
					await S.addCatalogSource(e), C.success("Catalog added."), Ut(), await E();
				} catch (e) {
					let t = r(e);
					C.error(t === "plugin.catalog.url.invalid" ? "That catalog URL is not valid (use an http(s):// URL)." : i(e, "Failed to add catalog.", x?.locale));
				} finally {
					Bt.value = !1;
				}
			}
		}
		async function Gt(e) {
			if (Vt.value === null) {
				Vt.value = e;
				try {
					await S.removeCatalogSource(e), C.success("Catalog removed."), await E();
				} catch (e) {
					C.error(i(e, "Failed to remove catalog.", x?.locale));
				} finally {
					Vt.value = null;
				}
			}
		}
		let F = g({}), Kt = g(!1), qt = g(!1), I = g(null), L = g(!1), Jt = c(() => Object.values(F.value).filter((e) => e.update_available).length);
		function R(e) {
			let t = F.value[e];
			return t && t.update_available ? t : null;
		}
		function Yt(e) {
			let t = {};
			for (let n of e) n && typeof n.name == "string" && n.update_available && (t[n.name] = n);
			F.value = t;
		}
		function Xt(e) {
			if (e in F.value) {
				let t = { ...F.value };
				delete t[e], F.value = t;
			}
		}
		async function Zt() {
			if (!Kt.value) {
				Kt.value = !0;
				try {
					let e = await S.checkUpdates();
					Yt(e.updates), L.value = e.auto_update;
					let t = Jt.value;
					C.success(t > 0 ? `${ne(t, "update", "updates")} available.` : "All plugins are up to date.");
				} catch (e) {
					C.error(i(e, "Failed to check for updates.", x?.locale));
				} finally {
					Kt.value = !1;
				}
			}
		}
		function Qt(e) {
			switch (r(e)) {
				case "plugin.update.no_source": return "This plugin has no update source — reinstall it from a URL to update.";
				case "plugin.update.failed": return i(e, "Update failed — the new version could not be downloaded or read.", x?.locale);
				default: return i(e, "Failed to update plugin.", x?.locale);
			}
		}
		async function $t(e) {
			if (I.value === null) {
				I.value = e.name, z.value = null;
				try {
					await S.updatePlugin(e.name), C.success(`${e.name} updated.`), Xt(e.name), await D();
				} catch (t) {
					z.value = {
						title: `Couldn’t update ${e.name}`,
						message: Qt(t)
					}, C.error(Qt(t));
				} finally {
					I.value = null;
				}
			}
		}
		async function en() {
			if (!qt.value) {
				qt.value = !0;
				try {
					let e = await S.updateAll();
					e.failed.length > 0 ? C.error(`${e.updated.length} updated, ${e.failed.length} failed.`) : C.success(`${ne(e.updated.length, "plugin", "plugins")} updated.`), await D();
					let t = await S.checkUpdates();
					Yt(t.updates), L.value = t.auto_update;
				} catch (e) {
					C.error(i(e, "Failed to apply updates.", x?.locale));
				} finally {
					qt.value = !1;
				}
			}
		}
		async function tn(e) {
			let t = L.value;
			L.value = e;
			try {
				L.value = await S.setAutoUpdate(e), C.success(e ? "Auto-update enabled." : "Auto-update disabled.");
			} catch (e) {
				L.value = t, C.error(i(e, "Failed to change auto-update.", x?.locale));
			}
		}
		let z = g(null);
		function nn(e, t, n) {
			let r = i(t, n, x?.locale);
			z.value = {
				title: e,
				message: r
			}, C.error(r);
		}
		let B = g(null);
		async function rn(e, t) {
			if (B.value === null) {
				B.value = e.name, z.value = null;
				try {
					t ? (await S.enable(e.name), C.success(`${e.name} enabled.`)) : (await S.disable(e.name), C.success(`${e.name} disabled.`)), await D();
				} catch (n) {
					nn(t ? `Couldn’t enable ${e.name}` : `Couldn’t disable ${e.name}`, n, "Failed to update plugin.");
				} finally {
					B.value = null;
				}
			}
		}
		let V = g(null), an = g(!1);
		async function on() {
			let e = V.value;
			if (e && !an.value) {
				an.value = !0;
				try {
					await S.uninstall(e.name), C.success(`${e.name} uninstalled.`), V.value = null, await D();
				} catch (t) {
					nn(`Couldn’t uninstall ${e.name}`, t, "Failed to uninstall plugin."), V.value = null;
				} finally {
					an.value = !1;
				}
			}
		}
		let H = g(null), U = g(null), sn = g(!1), cn = me(), ln = g(!1), W = g({}), un = g({}), G = g({}), K = g(null), q = g(""), J = g({}), Y = g(null), X = g(!1);
		function dn() {
			Y.value = null;
		}
		Se([W, J], dn, { deep: !0 });
		let fn = c(() => H.value ? `Configure — ${H.value.name}` : "Configure plugin"), pn = c(() => U.value ? Object.entries(U.value.settings_schema) : []), mn = c(() => pn.value.length > 0), hn = c(() => U.value?.redirect_url ?? "");
		async function gn() {
			let e = hn.value;
			if (e) try {
				await navigator.clipboard.writeText(e), q.value = "Redirect URL copied to clipboard.", C.success("Redirect URL copied to clipboard.");
			} catch {
				q.value = "Could not copy the redirect URL. Copy it manually instead.", C.error("Failed to copy the redirect URL.");
			}
		}
		function _n(e) {
			return `plugin-secret-status-${e}`;
		}
		function vn(e) {
			return e.type === "array" || e.type === "object";
		}
		function yn(e) {
			return e.type === "int" || e.type === "integer" || e.type === "number" || e.type === "float" ? "number" : "text";
		}
		function bn(e) {
			return e.type === "bool" || e.type === "boolean";
		}
		function xn(e, t) {
			if (bn(e)) return t === !0 || t === 1 || t === "1" || t === "true";
			if (e.secret) return "";
			if (t == null) {
				let t = e.default === void 0 ? "" : e.default;
				return vn(e) && t !== "" ? JSON.stringify(t) : t;
			}
			return vn(e) && typeof t != "string" ? JSON.stringify(t) : t;
		}
		function Z(e) {
			return U.value?.secret_status?.[e] ?? null;
		}
		function Sn(e) {
			return "•".repeat(Math.max(1, Math.min(e, 32)));
		}
		function Q(e) {
			return J.value[e] === !0;
		}
		function Cn(e, t) {
			return t.secret && Z(e)?.set !== !1;
		}
		function wn(e) {
			J.value[e] = !0, W.value[e] = "";
		}
		function Tn(e) {
			delete J.value[e];
		}
		function En(e) {
			if (e.secret || !("default" in e)) return null;
			let t = e.default;
			return t == null || t === "" ? null : typeof t == "boolean" ? t ? "on" : "off" : String(t);
		}
		function Dn(e) {
			return e.link_text && e.link_text.trim() !== "" ? e.link_text : "Where to get this";
		}
		function On(e) {
			if (e.link) return [{
				text: Dn(e),
				url: e.link
			}];
		}
		async function kn(e) {
			H.value = e, U.value = null, W.value = {}, un.value = {}, G.value = {}, K.value = null, q.value = "", J.value = {}, dn(), sn.value = !0, await cn.run(async () => S.get(e.name), {
				apply: (e) => {
					U.value = e;
					let t = {};
					for (let [n, r] of Object.entries(e.settings_schema)) t[n] = xn(r, e.settings[n]);
					W.value = t, un.value = { ...t };
				},
				fail: (e) => {
					C.error(i(e, "Failed to load plugin settings.", x?.locale)), H.value = null;
				},
				settle: () => {
					sn.value = !1;
				}
			});
		}
		function $() {
			H.value = null, U.value = null, W.value = {}, un.value = {}, G.value = {}, K.value = null, q.value = "", J.value = {}, dn();
		}
		function An() {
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
				} else r !== un.value[t] && (e[t] = jn(n, r));
			}
			return e;
		}
		function jn(e, t) {
			if (bn(e)) return t === !0;
			if (t === "" || t == null) return null;
			if (yn(e) === "number") return Number(t);
			if (vn(e)) try {
				return JSON.parse(String(t));
			} catch {
				return t;
			}
			return t;
		}
		async function Mn() {
			let e = H.value;
			if (!e) return;
			G.value = {}, K.value = null;
			let t = An();
			if (Object.keys(t).length === 0) C.success("No changes to save."), $();
			else {
				ln.value = !0;
				try {
					await S.updateSettings(e.name, t), C.success("Settings saved."), $(), await D();
				} catch (e) {
					let t = n(e);
					Object.keys(t).length > 0 ? (G.value = t, K.value = "Fix the errors below and try again.", C.error("Some settings could not be saved — check the highlighted fields.")) : (K.value = i(e, "Failed to save settings.", x?.locale), C.error(K.value));
				} finally {
					ln.value = !1;
				}
			}
		}
		async function Nn() {
			let t = H.value;
			if (t && !X.value) {
				dn(), X.value = !0;
				try {
					let e = await S.testCredentials(t.name, An());
					Y.value = {
						tone: e.success ? "success" : "failure",
						message: e.message || (e.success ? "Credentials are valid." : "Credentials were rejected.")
					};
				} catch (t) {
					r(t) === "plugin.test_not_supported" || t instanceof e && t.status === 501 ? Y.value = {
						tone: "unsupported",
						message: "This plugin does not support testing credentials."
					} : Y.value = {
						tone: "failure",
						message: i(t, "Could not run the credential test.", x?.locale)
					};
				} finally {
					X.value = !1;
				}
			}
		}
		async function Pn() {
			try {
				L.value = await S.getAutoUpdate();
			} catch {}
		}
		return ve(() => {
			bt(), E(), Pn(), Ct();
		}), (e, t) => (h(), d("section", Te, [
			f("header", Ee, [t[12] ||= f("h1", {
				id: "plugins-heading",
				class: "admin-plugins__title"
			}, "Plugins", -1), f("div", De, [
				m(ce, {
					"model-value": L.value,
					label: "Auto-update",
					"aria-label": "Toggle automatic plugin updates",
					"onUpdate:modelValue": tn
				}, null, 8, ["model-value"]),
				t[11] ||= f("span", { class: "admin-plugins__head-spacer" }, null, -1),
				m(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "rewind",
					loading: Kt.value,
					onClick: Zt
				}, {
					default: y(() => [...t[8] ||= [p(" Check for updates ", -1)]]),
					_: 1
				}, 8, ["loading"]),
				Jt.value > 0 ? (h(), l(o, {
					key: 0,
					variant: "solid",
					size: "sm",
					"left-icon": "forward",
					loading: qt.value,
					onClick: en
				}, {
					default: y(() => [p(" Update all (" + v(Jt.value) + ") ", 1)]),
					_: 1
				}, 8, ["loading"])) : u("", !0),
				m(o, {
					variant: "ghost",
					size: "sm",
					"left-icon": "plus",
					onClick: Ht
				}, {
					default: y(() => [...t[9] ||= [p("Add catalog", -1)]]),
					_: 1
				}),
				m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Nt
				}, {
					default: y(() => [...t[10] ||= [p("Install from URL", -1)]]),
					_: 1
				})
			])]),
			m(ae, {
				links: ye(oe).plugins.links,
				details: ye(oe).plugins.details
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
			f("div", Oe, [t[14] ||= f("span", { class: "admin-plugins__sources-label" }, "Catalogs", -1), (h(!0), d(s, null, _(T.value.sources, (e) => (h(), l(a, {
				key: e,
				tone: "neutral"
			}, {
				default: y(() => [f("a", {
					class: "admin-plugins__source-link",
					href: ye(pe)(e),
					target: "_blank",
					rel: "noopener noreferrer"
				}, v(Ot(e)), 9, ke), e === T.value.default_source ? u("", !0) : (h(), d("button", {
					key: 0,
					type: "button",
					class: "admin-plugins__source-remove",
					disabled: Vt.value === e,
					"aria-label": `Remove catalog ${Ot(e)}`,
					onClick: (t) => Gt(e)
				}, " × ", 8, Ae))]),
				_: 2
			}, 1024))), 128))]),
			k.value.length > 0 ? (h(), d("div", je, [f("div", Me, [
				t[16] ||= f("span", { class: "admin-plugins__channel-label" }, "Catalog channel", -1),
				m(le, {
					"model-value": O.value,
					options: St.value,
					disabled: A.value,
					label: "Catalog channel",
					class: "admin-plugins__channel-select",
					"onUpdate:modelValue": wt
				}, null, 8, [
					"model-value",
					"options",
					"disabled"
				]),
				j.value?.advanced ? (h(), l(a, {
					key: 0,
					tone: "warning"
				}, {
					default: y(() => [...t[15] ||= [p("Opt-in · advanced", -1)]]),
					_: 1
				})) : u("", !0)
			]), j.value?.description ? (h(), d("p", {
				key: 0,
				class: _e(["admin-plugins__channel-desc", { "is-advanced": j.value.advanced }])
			}, [j.value.advanced ? (h(), l(re, {
				key: 0,
				name: "alert",
				class: "admin-plugins__channel-desc-icon"
			})) : u("", !0), f("span", null, v(j.value.description), 1)], 2)) : u("", !0)])) : u("", !0),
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
			z.value ? (h(), d("div", Fe, [
				m(re, {
					name: "alert",
					class: "admin-plugins__install-error-icon"
				}),
				f("div", Ie, [f("strong", null, v(z.value.title) + ".", 1), f("span", null, v(z.value.message), 1)]),
				f("button", {
					type: "button",
					class: "admin-plugins__install-error-dismiss",
					"aria-label": "Dismiss",
					onClick: t[1] ||= (e) => z.value = null
				}, " × ")
			])) : u("", !0),
			xt.value ? (h(), d("div", Le, [m(ue, {
				variant: "text",
				lines: 5
			})])) : (h(), d(s, { key: 4 }, [(h(!0), d(s, null, _(T.value.errors, (e) => (h(), d("p", {
				key: e.source,
				class: "admin-plugins__catalog-error",
				role: "alert"
			}, [
				t[18] ||= p(" Couldn’t load catalog ", -1),
				f("strong", null, v(Ot(e.source)), 1),
				p(" — " + v(e.error), 1)
			]))), 128)), Tt.value.length === 0 && T.value.errors.length === 0 ? (h(), l(de, {
				key: 0,
				icon: "settings",
				title: "No plugins in the catalog",
				description: "Add a catalog source or install a plugin directly from its URL."
			}, {
				actions: y(() => [m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Nt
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
					R(e.name) ? (h(), l(a, {
						key: 2,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: y(() => [p(" Update → v" + v(R(e.name)?.latest_version), 1)]),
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
					m(ce, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.title}`,
						disabled: B.value === e.name,
						"onUpdate:modelValue": (t) => rn(kt(e), t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					]),
					t[24] ||= f("span", { class: "admin-plugins__card-spacer" }, null, -1),
					R(e.name) ? (h(), l(o, {
						key: 0,
						variant: "solid",
						size: "sm",
						"left-icon": "forward",
						loading: I.value === e.name,
						"aria-label": `Update ${e.title}`,
						onClick: (t) => $t(kt(e))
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
						onClick: (t) => kn(kt(e))
					}, {
						default: y(() => [...t[22] ||= [p(" Configure ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					m(o, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Uninstall ${e.title}`,
						onClick: (t) => V.value = kt(e)
					}, {
						default: y(() => [...t[23] ||= [p(" Uninstall ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				], 64)) : (h(), d(s, { key: 1 }, [
					m(o, {
						variant: "solid",
						size: "sm",
						"left-icon": "plus",
						loading: Lt.value === e.repo,
						"aria-label": `Install ${e.title}`,
						onClick: (t) => Rt(e)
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
				f("div", Je, [f("table", Ye, [t[30] ||= f("thead", null, [f("tr", null, [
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
					f("td", Xe, [p(v(e.version) + " ", 1), R(e.name) ? (h(), l(a, {
						key: 0,
						tone: "warning",
						class: "admin-plugins__update-badge"
					}, {
						default: y(() => [p(" → v" + v(R(e.name)?.latest_version), 1)]),
						_: 2
					}, 1024)) : u("", !0)]),
					f("td", null, [m(a, { tone: "info" }, {
						default: y(() => [p(v(e.type), 1)]),
						_: 2
					}, 1024)]),
					f("td", null, [m(ce, {
						"model-value": e.enabled,
						label: e.enabled ? "Enabled" : "Disabled",
						"aria-label": `Toggle ${e.name}`,
						disabled: B.value === e.name,
						"onUpdate:modelValue": (t) => rn(e, t)
					}, null, 8, [
						"model-value",
						"label",
						"aria-label",
						"disabled",
						"onUpdate:modelValue"
					])]),
					f("td", null, [f("div", Ze, [
						R(e.name) ? (h(), l(o, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "forward",
							loading: I.value === e.name,
							"aria-label": `Update ${e.name}`,
							onClick: (t) => $t(e)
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
							onClick: (t) => kn(e)
						}, {
							default: y(() => [...t[28] ||= [p(" Configure ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						m(o, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Uninstall ${e.name}`,
							onClick: (t) => V.value = e
						}, {
							default: y(() => [...t[29] ||= [p(" Uninstall ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])])
			])) : u("", !0),
			w.value && !yt.value ? (h(), l(de, {
				key: 6,
				icon: "alert",
				title: "Couldn’t load installed plugins",
				description: w.value
			}, {
				actions: y(() => [m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: bt
				}, {
					default: y(() => [...t[33] ||= [p("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : u("", !0),
			m(se, {
				modelValue: At.value,
				"onUpdate:modelValue": t[3] ||= (e) => At.value = e,
				title: "Install from URL",
				onClose: Pt
			}, {
				footer: y(() => [m(o, {
					variant: "ghost",
					size: "sm",
					onClick: Pt
				}, {
					default: y(() => [...t[36] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(o, {
					variant: "solid",
					size: "sm",
					loading: jt.value,
					onClick: It
				}, {
					default: y(() => [...t[37] ||= [p("Install", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [f("form", {
					class: "admin-plugins__form",
					onSubmit: we(It, ["prevent"])
				}, [f("label", Qe, [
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
			m(se, {
				modelValue: zt.value,
				"onUpdate:modelValue": t[5] ||= (e) => zt.value = e,
				title: "Add catalog",
				onClose: Ut
			}, {
				footer: y(() => [m(o, {
					variant: "ghost",
					size: "sm",
					onClick: Ut
				}, {
					default: y(() => [...t[40] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(o, {
					variant: "solid",
					size: "sm",
					loading: Bt.value,
					onClick: Wt
				}, {
					default: y(() => [...t[41] ||= [p("Add", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [f("form", {
					class: "admin-plugins__form",
					onSubmit: we(Wt, ["prevent"])
				}, [f("label", $e, [
					t[38] ||= f("span", { class: "admin-plugins__label" }, "Catalog URL", -1),
					Ce(f("input", {
						"onUpdate:modelValue": t[4] ||= (e) => P.value = e,
						type: "url",
						class: "admin-plugins__input",
						autocomplete: "off",
						placeholder: "https://github.com/owner/phlix-plugins",
						required: ""
					}, null, 512), [[xe, P.value]]),
					t[39] ||= f("span", { class: "admin-plugins__hint" }, [
						p(" A repository (or direct "),
						f("code", null, "plugins.json"),
						p(" URL) listing installable plugins. ")
					], -1)
				])], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			m(se, {
				"model-value": V.value !== null,
				title: "Uninstall plugin",
				size: "sm",
				"onUpdate:modelValue": t[7] ||= (e) => V.value = null
			}, {
				footer: y(() => [m(o, {
					variant: "ghost",
					size: "sm",
					onClick: t[6] ||= (e) => V.value = null
				}, {
					default: y(() => [...t[44] ||= [p("Cancel", -1)]]),
					_: 1
				}), m(o, {
					variant: "danger",
					size: "sm",
					loading: an.value,
					onClick: on
				}, {
					default: y(() => [...t[45] ||= [p("Uninstall", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: y(() => [f("p", null, [
					t[42] ||= p(" Uninstall ", -1),
					f("strong", null, v(V.value?.name), 1),
					t[43] ||= p("? This removes the plugin and its settings and cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			m(se, {
				"model-value": H.value !== null,
				title: fn.value,
				size: "xl",
				"onUpdate:modelValue": $
			}, {
				footer: y(() => [
					m(o, {
						variant: "ghost",
						size: "sm",
						onClick: $
					}, {
						default: y(() => [...t[58] ||= [p("Cancel", -1)]]),
						_: 1
					}),
					mn.value ? (h(), l(o, {
						key: 0,
						variant: "outline",
						size: "sm",
						loading: X.value,
						disabled: X.value || ln.value,
						"aria-label": `Test the credentials for ${H.value?.name}`,
						onClick: Nn
					}, {
						default: y(() => [...t[59] ||= [p(" Test credentials ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"aria-label"
					])) : u("", !0),
					mn.value ? (h(), l(o, {
						key: 1,
						variant: "solid",
						size: "sm",
						loading: ln.value,
						onClick: Mn
					}, {
						default: y(() => [...t[60] ||= [p(" Save ", -1)]]),
						_: 1
					}, 8, ["loading"])) : u("", !0)
				]),
				default: y(() => [sn.value ? (h(), d("div", et, [m(ue, {
					variant: "text",
					lines: 4
				})])) : (h(), d("div", tt, [hn.value ? (h(), d("div", nt, [
					f("span", {
						id: `plugin-redirect-url-${H.value?.name}`,
						class: "admin-plugins__label"
					}, " Redirect URL ", 8, rt),
					f("div", it, [f("code", at, v(hn.value), 1), m(o, {
						variant: "outline",
						size: "sm",
						"aria-label": `Copy the redirect URL for ${H.value?.name}`,
						onClick: gn
					}, {
						default: y(() => [...t[46] ||= [p(" Copy ", -1)]]),
						_: 1
					}, 8, ["aria-label"])]),
					t[47] ||= f("span", { class: "admin-plugins__hint" }, " Paste this into the provider's application settings to complete the connection. ", -1),
					f("span", ot, v(q.value), 1)
				])) : u("", !0), mn.value ? (h(), d("form", {
					key: 2,
					class: "admin-plugins__form",
					onSubmit: we(Mn, ["prevent"])
				}, [
					K.value ? (h(), d("div", st, v(K.value), 1)) : u("", !0),
					(h(!0), d(s, null, _(pn.value, ([e, n]) => (h(), d("div", {
						key: e,
						class: "admin-plugins__field"
					}, [
						n.type === "bool" || n.type === "boolean" ? (h(), l(ce, {
							key: 0,
							"model-value": W.value[e] === !0,
							label: n.label || e,
							"onUpdate:modelValue": (t) => W.value[e] = t
						}, null, 8, [
							"model-value",
							"label",
							"onUpdate:modelValue"
						])) : (h(), d(s, { key: 1 }, [
							f("label", {
								for: `plugin-setting-${e}`,
								class: "admin-plugins__label"
							}, [p(v(n.label || e) + " ", 1), n.required ? (h(), d("span", lt, "*")) : (h(), d("span", ut, "optional"))], 8, ct),
							f("div", dt, [Ce(f("input", {
								id: `plugin-setting-${e}`,
								"onUpdate:modelValue": (t) => W.value[e] = t,
								type: n.secret ? "password" : yn(n),
								class: _e(["admin-plugins__input", { "is-invalid": G.value[e] }]),
								autocomplete: n.secret ? "new-password" : "off",
								"data-lpignore": n.secret ? "true" : void 0,
								"data-1p-ignore": n.secret ? "" : void 0,
								"data-bwignore": n.secret ? "" : void 0,
								"data-form-type": n.secret ? "other" : void 0,
								placeholder: n.secret ? Q(e) ? "Will be removed on save" : Z(e) === null ? "Leave blank to keep whatever is stored" : Z(e)?.set ? "Leave blank to keep the current value" : "Not set — enter a value" : void 0,
								disabled: n.secret && Q(e),
								"aria-describedby": n.secret ? _n(e) : void 0,
								"aria-invalid": G.value[e] ? "true" : void 0
							}, null, 10, ft), [[be, W.value[e]]]), n.secret && Q(e) ? (h(), l(o, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Keep the stored ${n.label || e}`,
								onClick: (t) => Tn(e)
							}, {
								default: y(() => [...t[48] ||= [p(" Undo ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : Cn(e, n) ? (h(), l(o, {
								key: 1,
								variant: "ghost",
								size: "sm",
								"aria-label": `Remove the stored ${n.label || e}`,
								onClick: (t) => wn(e)
							}, {
								default: y(() => [...t[49] ||= [p(" Remove ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : u("", !0)]),
							n.secret ? (h(), d("span", {
								key: 0,
								id: _n(e),
								class: _e(["admin-plugins__secret-status", { "is-set": Z(e)?.set }])
							}, [Q(e) ? (h(), d(s, { key: 0 }, [m(a, {
								tone: "warning",
								class: "admin-plugins__secret-state"
							}, {
								default: y(() => [...t[50] ||= [p("Will be removed", -1)]]),
								_: 1
							}), t[51] ||= p(" The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : Z(e) === null ? (h(), d(s, { key: 1 }, [m(a, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: y(() => [...t[52] ||= [p("Unknown", -1)]]),
								_: 1
							}), t[53] ||= p(" This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ", -1)], 64)) : Z(e)?.set ? (h(), d(s, { key: 2 }, [
								m(a, {
									tone: "success",
									class: "admin-plugins__secret-state"
								}, {
									default: y(() => [...t[54] ||= [p("Configured", -1)]]),
									_: 1
								}),
								f("span", mt, v(Sn(Z(e)?.length ?? 0)), 1),
								p(" Currently set (" + v(Z(e)?.length) + " characters) — leave blank to keep it. ", 1)
							], 64)) : (h(), d(s, { key: 3 }, [m(a, {
								tone: "neutral",
								class: "admin-plugins__secret-state"
							}, {
								default: y(() => [...t[55] ||= [p("Not set", -1)]]),
								_: 1
							}), t[56] ||= p(" No value is stored yet. ", -1)], 64))], 10, pt)) : u("", !0)
						], 64)),
						n.description || n.link ? (h(), l(fe, {
							key: 2,
							text: n.description,
							links: On(n)
						}, null, 8, ["text", "links"])) : u("", !0),
						En(n) ? (h(), d("span", ht, [t[57] ||= p(" Default: ", -1), f("code", null, v(En(n)), 1)])) : u("", !0),
						G.value[e] ? (h(), d("span", gt, v(G.value[e]), 1)) : u("", !0)
					]))), 128)),
					Y.value ? (h(), d("div", {
						key: 1,
						class: _e(["admin-plugins__test-result", `admin-plugins__test-result--${Y.value.tone}`])
					}, [m(a, {
						tone: Y.value.tone === "success" ? "success" : Y.value.tone === "failure" ? "error" : "neutral",
						class: "admin-plugins__test-state"
					}, {
						default: y(() => [p(v(Y.value.tone === "success" ? "Passed" : Y.value.tone === "failure" ? "Failed" : "Not supported"), 1)]),
						_: 1
					}, 8, ["tone"]), p(" " + v(Y.value.message), 1)], 2)) : u("", !0)
				], 32)) : (h(), l(de, {
					key: 1,
					icon: "settings",
					title: "No configurable settings",
					description: "This plugin does not expose any settings."
				}))]))]),
				_: 1
			}, 8, ["model-value", "title"])
		]));
	}
}), [["__scopeId", "data-v-48f79dc2"]]);
export { b as default };

//# sourceMappingURL=PluginsPage-ByV6KFpM.js.map