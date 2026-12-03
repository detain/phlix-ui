import { M as e, S as t, t as n } from "./client-BWfrGOLT.js";
import { n as r, t as i } from "./useSettingsPrefs-DovXN1x7.js";
import { t as a } from "./useToastStore-C4gUSEOn.js";
import { r as o, t as ee } from "./wireErrors-DvtBiFAE.js";
import { t as s } from "./Badge-DFbUExY4.js";
import { t as te } from "./PageHint-7S_d7nxC.js";
import { t as ne } from "./helpLinks-3xhEuW25.js";
import { t as c } from "./Button-Cw7aBDq5.js";
import { t as re } from "./Select-DOecifi6.js";
import { t as ie } from "./Switch-BfBVqF_w.js";
import { t as ae } from "./Tabs-DrH6CPXh.js";
import { t as oe } from "./Skeleton-D_aTkTGr.js";
import { t as se } from "./EmptyState-Cz57Fqfn.js";
import { t as l } from "./HelpText-Dhl1FSFR.js";
import { c as ce, f as le, l as ue } from "./messages-Ca6dwCDv.js";
import { n as de } from "./useMessages-ToYaSjFX.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as fe, normalizeClass as pe, onBeforeUnmount as me, onMounted as he, openBlock as y, reactive as b, ref as x, renderList as ge, toDisplayString as S, unref as C, withCtx as w, withModifiers as _e } from "vue";
import { matchedRouteKey as ve, onBeforeRouteLeave as ye } from "vue-router";
// src/pages/admin/SettingsPage.vue?vue&type=script&setup=true&lang.ts
var be = {
	class: "admin-settings",
	"aria-labelledby": "settings-heading"
}, xe = {
	key: 0,
	class: "admin-settings__skel"
}, Se = {
	key: 0,
	class: "settings-meta-notice",
	role: "status"
}, Ce = { class: "admin-settings__header-row" }, we = { class: "settings-advanced-toggle" }, Te = {
	key: 1,
	class: "settings-restart-banner",
	role: "alert"
}, Ee = { class: "settings-restart-banner__actions" }, De = ["disabled"], Oe = ["disabled"], ke = { class: "admin-settings__panel" }, Ae = {
	key: 0,
	class: "admin-settings__empty",
	role: "status"
}, je = { class: "admin-settings__row" }, Me = ["for"], Ne = [
	"id",
	"value",
	"min",
	"max",
	"step",
	"placeholder",
	"aria-invalid",
	"disabled",
	"onInput"
], Pe = ["for"], Fe = {
	key: 1,
	class: "admin-settings__option-help"
}, Ie = { class: "admin-settings__option-help-term" }, Le = { class: "admin-settings__option-help-desc" }, Re = ["for"], ze = [
	"id",
	"value",
	"aria-invalid",
	"disabled",
	"onInput"
], Be = {
	key: 1,
	class: "admin-settings__error",
	role: "alert"
}, Ve = ["for"], He = ["id"], Ue = {
	key: 1,
	class: "admin-settings__secret-hint"
}, We = { class: "admin-settings__secret-hint" }, Ge = { class: "admin-settings__row" }, Ke = [
	"id",
	"type",
	"aria-describedby",
	"placeholder",
	"value",
	"aria-invalid",
	"disabled",
	"onInput"
], qe = ["for"], Je = [
	"id",
	"value",
	"aria-invalid",
	"disabled",
	"onInput"
], Ye = {
	key: 6,
	class: "field-restart-note"
}, Xe = {
	key: 7,
	class: "admin-settings__error",
	role: "alert"
}, Ze = { class: "admin-settings__actions" }, Qe = {
	key: 0,
	class: "admin-settings__pending",
	role: "status"
}, $e = "other", et = "phlix-restart-pending", tt = 200, T = /*#__PURE__*/ le(/* @__PURE__ */ v({
	__name: "SettingsPage",
	props: {
		client: { default: void 0 },
		restartPollIntervalMs: { default: 1e3 },
		restartPollTimeoutMs: { default: 6e4 }
	},
	setup(le) {
		let v = le, T = fe("apiBase", ""), nt = d(() => typeof T == "string" ? T : T?.value ?? ""), rt = v.client ?? new n({ baseUrl: nt.value }), E = new r(rt), D = a(), it = i(), { t: O } = de(), at = fe("phlixConfig", null), ot = x({}), st = x([]), k = x({}), ct = x({}), lt = x({}), ut = d(() => Object.keys(lt.value).length === 0 && Object.keys(k.value).length > 0);
		function dt(e) {
			return e.split(".").pop()?.replace(/[_-]+/g, " ").replace(/\b[a-z]/g, (e) => e.toUpperCase()) ?? e;
		}
		function ft(e) {
			return e.replace(/[_-]+/g, " ").replace(/\b[a-z]/g, (e) => e.toUpperCase());
		}
		function pt(e) {
			return e.replace(/[._-]+/g, " ").replace(/\b[a-z]/g, (e) => e.toUpperCase());
		}
		function mt(e) {
			return {
				label: pt(e),
				helpText: "",
				helpLinks: [],
				tier: "standard",
				group: $e,
				enum: null,
				enumLabels: null,
				optionHelp: null,
				minimum: null,
				maximum: null,
				default: void 0,
				secret: !1,
				restart: !1
			};
		}
		let A = d(() => {
			if (!ut.value) return lt.value;
			let e = {};
			for (let t of Object.keys(k.value)) e[t] = mt(t);
			return e;
		});
		function j(e) {
			return e?.group || $e;
		}
		let ht = d(() => {
			let e = new Set(Object.values(A.value).map((e) => j(e)));
			return Array.from(e).sort().map((e) => ({
				value: e,
				label: gt(e),
				muted: !it.advancedMode && qt(e),
				badge: St.value[e] || void 0
			}));
		});
		function gt(e) {
			for (let t of Object.values(A.value)) if (j(t) === e && typeof t.groupLabel == "string" && t.groupLabel !== "") return t.groupLabel;
			return ft(e);
		}
		let M = x(""), _t = x(!0), N = x(null), vt = x(!1), P = x(!1), F = x({}), I = b({}), L = b({}), R = b({}), z = b({}), B = b({}), yt = d(() => Object.values(z).some(Boolean) || Object.values(L).some(Boolean)), bt = d(() => {
			let e = Object.keys(z).filter((e) => z[e] && !q(e));
			for (let t of Object.keys(L)) L[t] && !q(t) && !e.includes(t) && e.push(t);
			return e;
		}), xt = d(() => bt.value.map(J)), St = d(() => {
			let e = {};
			for (let t of bt.value) {
				let n = j(A.value[t]);
				e[n] = (e[n] ?? 0) + 1;
			}
			return e;
		}), Ct = d(() => Object.entries(A.value).filter(([, e]) => j(e) === M.value).map(([e]) => e)), wt = d(() => Object.entries(A.value).filter(([, e]) => e.restart === !0).map(([e]) => e));
		function Tt(e) {
			return A.value[e]?.restart === !0;
		}
		let V = x([]), Et = d(() => V.value.length > 0), Dt = d(() => `${et}:${nt.value || "default"}`), Ot = d(() => V.value.map((e) => J(e)));
		function kt() {
			if (typeof localStorage < "u") try {
				let e = localStorage.getItem(Dt.value);
				if (!e) return;
				let t = JSON.parse(e);
				Array.isArray(t) && (V.value = t.filter((e) => typeof e == "string"));
			} catch {}
		}
		function At() {
			if (typeof localStorage < "u") try {
				V.value.length === 0 ? localStorage.removeItem(Dt.value) : localStorage.setItem(Dt.value, JSON.stringify(V.value));
			} catch {}
		}
		function jt(e) {
			let t = /* @__PURE__ */ new Set([...V.value, ...e]);
			V.value = Array.from(t), At();
		}
		function Mt() {
			V.value = [], At();
		}
		let H = !1;
		function U(e) {
			return st.value.includes(e);
		}
		function Nt(e) {
			return W(e) === "json";
		}
		function Pt(e) {
			return A.value[e]?.secret === !0;
		}
		function Ft(e) {
			return ct.value[e] ?? null;
		}
		function It(e) {
			return Ft(e)?.set === !0;
		}
		function Lt(e) {
			let t = Ft(e);
			return t?.set === !0 ? t.length : 0;
		}
		function Rt(e) {
			return `secret-status-${e}`;
		}
		function zt(e, t) {
			if (Pt(e)) return "";
			if (Nt(e) || typeof t == "object" && t) try {
				return JSON.stringify(t ?? null, null, 2);
			} catch {
				return "";
			}
			return String(t ?? "");
		}
		function Bt(e) {
			for (let e of Object.keys(R)) delete R[e];
			for (let e of Object.keys(B)) delete B[e];
			for (let [t, n] of Object.entries(e)) R[t] = zt(t, n);
		}
		function Vt() {
			for (let e of Object.keys(z)) delete z[e];
			for (let e of Object.keys(I)) delete I[e];
			for (let e of Object.keys(L)) delete L[e];
		}
		function Ht(e) {
			ot.value = e.settings, st.value = e.overridden, e.secretStatus && (ct.value = e.secretStatus), Bt(e.settings), Vt();
		}
		async function Ut() {
			_t.value = !0, N.value = null;
			try {
				let e = await E.get();
				k.value = e.types, lt.value = e.meta, Ht(e), F.value = {}, (!M.value || !ht.value.some((e) => e.value === M.value)) && ht.value.length > 0 && (M.value = ht.value[0].value);
			} catch (e) {
				N.value = o(e, O("settings.loadFailed"), at?.locale), D.error(N.value);
			} finally {
				_t.value = !1;
			}
		}
		function W(e) {
			return k.value[e] ?? "string";
		}
		function Wt(e) {
			let t = A.value[e];
			return t != null && Array.isArray(t.enum) && t.enum.length > 0;
		}
		function Gt(e) {
			let t = A.value[e];
			if (!t || !Array.isArray(t.enum)) return [];
			let n = t.enumLabels;
			return t.enum.map((e) => ({
				value: e,
				label: n?.[e] ?? (e === "" ? "Auto" : e)
			}));
		}
		function Kt(e) {
			let t = A.value[e];
			if (!t || !Array.isArray(t.enum) || !t.optionHelp) return [];
			let n = t.optionHelp;
			return t.enum.filter((e) => typeof n[e] == "string" && n[e] !== "").map((e) => ({
				value: e,
				label: t.enumLabels?.[e] ?? (e === "" ? "Auto" : e),
				help: n[e]
			}));
		}
		function G(e) {
			let t = A.value[e];
			return t ? {
				min: typeof t.minimum == "number" ? t.minimum : void 0,
				max: typeof t.maximum == "number" ? t.maximum : void 0
			} : {};
		}
		function K(e) {
			return A.value[e]?.tier === "advanced";
		}
		function qt(e) {
			let t = Object.keys(A.value).filter((t) => j(A.value[t]) === e);
			return t.length > 0 && t.every((e) => K(e));
		}
		function q(e) {
			return K(e) && !it.advancedMode;
		}
		function J(e) {
			return A.value[e]?.label || dt(e);
		}
		function Y(e) {
			return A.value[e]?.helpText;
		}
		function X(e) {
			return A.value[e]?.helpLinks;
		}
		function Z(e) {
			return !!Y(e) || (X(e)?.length ?? 0) > 0;
		}
		function Q(e, t) {
			R[e] = t, z[e] = t !== zt(e, ot.value[e]);
		}
		function Jt(e) {
			try {
				return JSON.stringify(ot.value[e] ?? null);
			} catch {
				return "";
			}
		}
		function Yt(e, t) {
			R[e] = t;
			try {
				let n = JSON.parse(t);
				delete B[e], z[e] = JSON.stringify(n) !== Jt(e);
			} catch (t) {
				B[e] = `Invalid JSON: ${t instanceof Error ? t.message : "could not be parsed"}`, z[e] = !0;
			}
		}
		let Xt = d(() => Object.keys(B).filter((e) => z[e] && !q(e)));
		function Zt(e) {
			I[e] = !I[e];
		}
		function Qt(e) {
			return z[e] === !0 && !q(e) && !$(e);
		}
		function $(e) {
			return L[e] === !0;
		}
		function $t(e) {
			return Pt(e) && !q(e) && Ft(e)?.set !== !1;
		}
		function en(e) {
			L[e] = !0, Q(e, ""), I[e] = !1;
		}
		function tn(e) {
			delete L[e];
		}
		function nn(e) {
			return new Promise((t) => setTimeout(t, e));
		}
		async function rn() {
			let e = Date.now(), t = v.restartPollIntervalMs, n = !1;
			for (; Date.now() - e < v.restartPollTimeoutMs;) {
				if (await nn(t), H) return "disposed";
				t = Math.min(t + v.restartPollIntervalMs / 2, v.restartPollIntervalMs * 3);
				try {
					let e = await E.get();
					if (H) return "disposed";
					if (k.value = e.types, lt.value = e.meta, Ht(e), F.value = {}, n) return "recovered";
				} catch {
					n = !0;
				}
			}
			return n ? "timeout" : "no-dip";
		}
		async function an() {
			if (!P.value) {
				P.value = !0;
				try {
					if (await E.restartServer(), H) return;
					switch (D.success("Restart signal sent — waiting for the server to come back…"), await rn()) {
						case "recovered":
							Mt(), D.success("Server is back online.");
							break;
						case "no-dip":
							D.warning("The server kept answering throughout the wait — no restart was observed. Changes that need a restart may not be in effect yet.");
							break;
						case "timeout": D.error(`The server did not respond within ${Math.round(v.restartPollTimeoutMs / 1e3)}s. It may still be starting — reload this page in a moment.`);
					}
				} catch (e) {
					H || D.error(o(e, "Failed to restart server.", at?.locale));
				} finally {
					P.value = !1;
				}
			}
		}
		function on() {
			let e = {};
			for (let [t, n] of Object.entries(z)) {
				if (!n || q(t)) continue;
				let r = k.value[t];
				if (r !== "int" && r !== "float") continue;
				let i = (R[t] ?? "").trim();
				if (i === "") {
					e[t] = `${J(t)} requires a number.`;
					continue;
				}
				let a = Number(i);
				if (!Number.isFinite(a)) {
					e[t] = `${J(t)} must be a number.`;
					continue;
				}
				if (r === "int" && !Number.isInteger(a)) {
					e[t] = `${J(t)} must be a whole number.`;
					continue;
				}
				let { min: o, max: ee } = G(t);
				o !== void 0 && a < o ? e[t] = `${J(t)} must be at least ${o}.` : ee !== void 0 && a > ee && (e[t] = `${J(t)} must be at most ${ee}.`);
			}
			return e;
		}
		let sn = {
			all_methods_disabled: "admin.settingsRejectAllMethods",
			admin_lockout: "admin.settingsRejectAdminLockout"
		}, cn = /* @__PURE__ */ new Set([
			400,
			403,
			409,
			422
		]);
		function ln(e) {
			let t = e.replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/g, " ").trim();
			return t === "" ? null : t.length <= tt ? t : `${t.slice(0, tt)}…`;
		}
		function un(e, t) {
			let n = t ?? {}, r = typeof n.reason == "string" ? n.reason : "", i = sn[r];
			if (e === 422 && i) {
				let e = O(i), t = {};
				if (n.errors && typeof n.errors == "object") for (let r of Object.keys(n.errors)) t[r] = e;
				return {
					message: e,
					inlineErrors: Object.keys(t).length > 0 ? t : null
				};
			}
			if (e === 403) return {
				message: O("admin.settingsForbidden"),
				inlineErrors: null
			};
			if (e === 409) return {
				message: O("admin.settingsConflict"),
				inlineErrors: null
			};
			let a = typeof n.message == "string" ? ln(n.message) : null;
			return {
				message: a ? `${O("admin.settingsRejected")} (${a})` : O("admin.settingsRejected"),
				inlineErrors: null
			};
		}
		async function dn() {
			if (vt.value) return;
			if (Xt.value.length > 0) {
				let e = Xt.value.map(J).join(", ");
				D.error(`Fix the invalid JSON in ${e} before saving.`);
				return;
			}
			let n = on();
			if (Object.keys(n).length > 0) F.value = n, D.error("Fix the highlighted values before saving.");
			else {
				vt.value = !0, F.value = {};
				try {
					let e = {};
					for (let [t, n] of Object.entries(z)) {
						if (!n || q(t)) continue;
						let r = k.value[t], i = R[t] ?? "";
						e[t] = r === "bool" ? i === "true" || i === "1" : r === "int" || r === "float" ? Number(i) : r === "json" ? JSON.parse(i) : i;
					}
					for (let t of Object.keys(L)) $(t) && !q(t) && (e[t] = "");
					let t = await E.save(e);
					D.success("Settings saved."), Ht(t);
					for (let [t, n] of Object.entries(e)) {
						if (!Pt(t)) continue;
						let e = String(n ?? "");
						ct.value = {
							...ct.value,
							[t]: {
								set: e !== "",
								length: e.length
							}
						};
					}
					let n = Object.keys(e).filter((e) => wt.value.includes(e));
					n.length > 0 && jt(n);
				} catch (n) {
					if (n instanceof e && n.status === 400) {
						let e = n.body;
						e?.errors && Object.keys(e.errors).length > 0 ? (F.value = e.errors, D.error("Fix the validation errors.")) : D.error(un(n.status, n.body).message);
					} else if (n instanceof e && cn.has(n.status)) {
						let e = un(n.status, n.body);
						e.inlineErrors && (F.value = e.inlineErrors), D.error(e.message);
					} else D.error(t(ee(n), at?.locale, "Failed to save settings."));
				} finally {
					vt.value = !1;
				}
			}
		}
		fe(ve, null)?.value && ye(() => !yt.value || window.confirm("You have unsaved settings changes. Leave without saving them?"));
		function fn(e) {
			yt.value && (e.preventDefault(), e.returnValue = "");
		}
		return he(() => window.addEventListener("beforeunload", fn)), me(() => {
			H = !0, window.removeEventListener("beforeunload", fn);
		}), he(() => (kt(), Ut())), (e, t) => (y(), m("section", be, [
			t[25] ||= h("header", { class: "admin-settings__head" }, [h("h1", {
				id: "settings-heading",
				class: "admin-settings__title"
			}, "Settings")], -1),
			_(te, {
				links: C(ne).settings.links,
				details: C(ne).settings.details
			}, {
				default: w(() => [...t[2] ||= [
					g(" All of your server's configuration, grouped into tabs. Change fields on any tab, then click ", -1),
					h("strong", null, "Save settings", -1),
					g(" to apply only what you changed; a ", -1),
					h("strong", null, "custom", -1),
					g(" badge marks a value you have saved here, overriding the built-in default, and the ", -1),
					h("strong", null, "Advanced", -1),
					g(" switch unlocks the expert-tier fields. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			_t.value ? (y(), m("div", xe, [_(oe, {
				variant: "text",
				lines: 6
			})])) : N.value ? (y(), f(se, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load settings",
				description: N.value
			}, {
				actions: w(() => [_(c, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Ut
				}, {
					default: w(() => [...t[3] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (y(), m(u, { key: 2 }, [
				ut.value ? (y(), m("div", Se, " This server did not send settings metadata, so help, grouping and Advanced tiers are unavailable. Every setting is listed below with a name derived from its key. Update the server to restore the full settings experience. ")) : p("", !0),
				h("div", Ce, [_(ae, {
					modelValue: M.value,
					"onUpdate:modelValue": t[0] ||= (e) => M.value = e,
					tabs: ht.value,
					label: "Settings groups"
				}, null, 8, ["modelValue", "tabs"]), h("div", we, [t[4] ||= h("span", { class: "settings-advanced-toggle__label" }, "Advanced", -1), _(ie, {
					"model-value": C(it).advancedMode,
					"onUpdate:modelValue": t[1] ||= (e) => C(it).setAdvancedMode(e)
				}, null, 8, ["model-value"])])]),
				Et.value ? (y(), m("div", Te, [h("span", null, " Saved changes to " + S(Ot.value.join(", ")) + " require a server restart to take effect. ", 1), h("span", Ee, [h("button", {
					type: "button",
					class: "settings-restart-banner__btn",
					disabled: P.value,
					onClick: an
				}, S(P.value ? "Restarting…" : "Restart server"), 9, De), h("button", {
					type: "button",
					class: "settings-restart-banner__dismiss",
					disabled: P.value,
					onClick: Mt
				}, " Dismiss ", 8, Oe)])])) : p("", !0),
				h("div", ke, [Ct.value.length === 0 ? (y(), m("p", Ae, " No settings in this group. ")) : (y(), m("form", {
					key: 1,
					class: "admin-settings__form",
					onSubmit: _e(dn, ["prevent"])
				}, [(y(!0), m(u, null, ge(Ct.value, (e) => (y(), m("div", {
					key: e,
					class: "admin-settings__field"
				}, [
					W(e) === "bool" ? (y(), m(u, { key: 0 }, [h("div", je, [
						_(ie, {
							"model-value": R[e] === "true" || R[e] === "1",
							label: J(e),
							disabled: q(e),
							"onUpdate:modelValue": (t) => Q(e, t ? "true" : "false")
						}, null, 8, [
							"model-value",
							"label",
							"disabled",
							"onUpdate:modelValue"
						]),
						U(e) ? (y(), f(s, {
							key: 0,
							tone: "accent"
						}, {
							default: w(() => [...t[5] ||= [g("custom", -1)]]),
							_: 1
						})) : p("", !0),
						K(e) ? (y(), f(s, {
							key: 1,
							tone: "neutral",
							class: "field-advanced-badge"
						}, {
							default: w(() => [...t[6] ||= [g("Advanced", -1)]]),
							_: 1
						})) : p("", !0)
					]), Z(e) ? (y(), f(l, {
						key: 0,
						text: Y(e) ?? "",
						links: X(e)
					}, null, 8, ["text", "links"])) : p("", !0)], 64)) : W(e) === "int" || W(e) === "float" ? (y(), m(u, { key: 1 }, [
						h("label", {
							class: "admin-settings__label",
							for: `field-${e}`
						}, [
							g(S(J(e)) + " ", 1),
							U(e) ? (y(), f(s, {
								key: 0,
								tone: "accent"
							}, {
								default: w(() => [...t[7] ||= [g("custom", -1)]]),
								_: 1
							})) : p("", !0),
							K(e) ? (y(), f(s, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: w(() => [...t[8] ||= [g("Advanced", -1)]]),
								_: 1
							})) : p("", !0)
						], 8, Me),
						h("input", {
							id: `field-${e}`,
							class: "admin-settings__input",
							type: "number",
							value: R[e],
							min: G(e).min,
							max: G(e).max,
							step: W(e) === "float" ? "any" : void 0,
							placeholder: G(e).min === void 0 ? void 0 : `min: ${G(e).min}`,
							"aria-invalid": F.value[e] ? "true" : void 0,
							disabled: q(e),
							onInput: (t) => Q(e, t.target.value)
						}, null, 40, Ne),
						Z(e) ? (y(), f(l, {
							key: 0,
							text: Y(e) ?? "",
							links: X(e)
						}, null, 8, ["text", "links"])) : p("", !0)
					], 64)) : Wt(e) ? (y(), m(u, { key: 2 }, [
						h("label", {
							class: "admin-settings__label",
							for: `field-${e}`
						}, [
							g(S(J(e)) + " ", 1),
							U(e) ? (y(), f(s, {
								key: 0,
								tone: "accent"
							}, {
								default: w(() => [...t[9] ||= [g("custom", -1)]]),
								_: 1
							})) : p("", !0),
							K(e) ? (y(), f(s, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: w(() => [...t[10] ||= [g("Advanced", -1)]]),
								_: 1
							})) : p("", !0)
						], 8, Pe),
						_(re, {
							"model-value": R[e] ?? "",
							options: Gt(e),
							label: J(e),
							disabled: q(e),
							"onUpdate:modelValue": (t) => Q(e, String(t))
						}, null, 8, [
							"model-value",
							"options",
							"label",
							"disabled",
							"onUpdate:modelValue"
						]),
						Z(e) ? (y(), f(l, {
							key: 0,
							text: Y(e) ?? "",
							links: X(e)
						}, null, 8, ["text", "links"])) : p("", !0),
						Kt(e).length ? (y(), m("dl", Fe, [(y(!0), m(u, null, ge(Kt(e), (e) => (y(), m(u, { key: e.value }, [h("dt", Ie, S(e.label), 1), h("dd", Le, S(e.help), 1)], 64))), 128))])) : p("", !0)
					], 64)) : Nt(e) ? (y(), m(u, { key: 3 }, [
						h("label", {
							class: "admin-settings__label",
							for: `field-${e}`
						}, [
							g(S(J(e)) + " ", 1),
							U(e) ? (y(), f(s, {
								key: 0,
								tone: "accent"
							}, {
								default: w(() => [...t[11] ||= [g("custom", -1)]]),
								_: 1
							})) : p("", !0),
							K(e) ? (y(), f(s, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: w(() => [...t[12] ||= [g("Advanced", -1)]]),
								_: 1
							})) : p("", !0)
						], 8, Re),
						h("textarea", {
							id: `field-${e}`,
							class: pe(["admin-settings__input admin-settings__textarea", { "admin-settings__textarea--invalid": B[e] }]),
							rows: "6",
							spellcheck: "false",
							autocomplete: "off",
							value: R[e],
							"aria-invalid": B[e] ? "true" : void 0,
							disabled: q(e),
							onInput: (t) => Yt(e, t.target.value)
						}, null, 42, ze),
						Z(e) ? (y(), f(l, {
							key: 0,
							text: Y(e) ?? "",
							links: X(e)
						}, null, 8, ["text", "links"])) : p("", !0),
						B[e] ? (y(), m("span", Be, S(B[e]), 1)) : p("", !0)
					], 64)) : A.value[e]?.secret ? (y(), m(u, { key: 4 }, [
						h("label", {
							class: "admin-settings__label",
							for: `field-${e}`
						}, [
							g(S(J(e)) + " ", 1),
							U(e) ? (y(), f(s, {
								key: 0,
								tone: "accent"
							}, {
								default: w(() => [...t[13] ||= [g("custom", -1)]]),
								_: 1
							})) : p("", !0),
							K(e) ? (y(), f(s, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: w(() => [...t[14] ||= [g("Advanced", -1)]]),
								_: 1
							})) : p("", !0)
						], 8, Ve),
						h("p", {
							id: Rt(e),
							class: "admin-settings__secret-status"
						}, [$(e) ? (y(), m(u, { key: 0 }, [_(s, {
							tone: "warning",
							class: "admin-settings__secret-badge"
						}, {
							default: w(() => [...t[15] ||= [g("Will be removed", -1)]]),
							_: 1
						}), t[16] ||= h("span", { class: "admin-settings__secret-hint" }, " The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : Ft(e) === null ? (y(), m("span", Ue, " This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ")) : It(e) ? (y(), m(u, { key: 2 }, [_(s, {
							tone: "accent",
							class: "admin-settings__secret-badge"
						}, {
							default: w(() => [...t[17] ||= [g("Configured", -1)]]),
							_: 1
						}), h("span", We, " A value is stored (" + S(Lt(e)) + " " + S(C(ue)(Lt(e), "character", "characters")) + "). It is never sent to your browser. Leave this blank to keep it, or type a new one to replace it. ", 1)], 64)) : (y(), m(u, { key: 3 }, [_(s, {
							tone: "neutral",
							class: "admin-settings__secret-badge"
						}, {
							default: w(() => [...t[18] ||= [g("Not set", -1)]]),
							_: 1
						}), t[19] ||= h("span", { class: "admin-settings__secret-hint" }, " No value is stored yet. ", -1)], 64))], 8, He),
						h("div", Ge, [
							h("input", {
								id: `field-${e}`,
								class: "admin-settings__input",
								type: I[e] ? "text" : "password",
								autocomplete: "new-password",
								"data-lpignore": "true",
								"data-1p-ignore": "",
								"data-bwignore": "",
								"data-form-type": "other",
								"aria-describedby": Rt(e),
								placeholder: $(e) ? "Will be removed on save" : It(e) ? "Leave blank to keep the stored value" : `Enter ${J(e)}`,
								value: R[e],
								"aria-invalid": F.value[e] ? "true" : void 0,
								disabled: q(e) || $(e),
								onInput: (t) => Q(e, t.target.value)
							}, null, 40, Ke),
							Qt(e) ? (y(), f(c, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"left-icon": I[e] ? "eye-off" : "eye",
								"aria-label": I[e] ? `Hide ${J(e)}` : `Show ${J(e)}`,
								onClick: (t) => Zt(e)
							}, {
								default: w(() => [g(S(I[e] ? "Hide" : "Show"), 1)]),
								_: 2
							}, 1032, [
								"left-icon",
								"aria-label",
								"onClick"
							])) : p("", !0),
							$(e) ? (y(), f(c, {
								key: 1,
								variant: "ghost",
								size: "sm",
								"aria-label": `Keep the stored ${J(e)}`,
								onClick: (t) => tn(e)
							}, {
								default: w(() => [...t[20] ||= [g(" Undo ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : $t(e) ? (y(), f(c, {
								key: 2,
								variant: "ghost",
								size: "sm",
								"aria-label": `Remove the stored ${J(e)}`,
								onClick: (t) => en(e)
							}, {
								default: w(() => [...t[21] ||= [g(" Remove ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : p("", !0)
						]),
						Z(e) ? (y(), f(l, {
							key: 0,
							text: Y(e) ?? "",
							links: X(e)
						}, null, 8, ["text", "links"])) : p("", !0)
					], 64)) : (y(), m(u, { key: 5 }, [
						h("label", {
							class: "admin-settings__label",
							for: `field-${e}`
						}, [
							g(S(J(e)) + " ", 1),
							U(e) ? (y(), f(s, {
								key: 0,
								tone: "accent"
							}, {
								default: w(() => [...t[22] ||= [g("custom", -1)]]),
								_: 1
							})) : p("", !0),
							K(e) ? (y(), f(s, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: w(() => [...t[23] ||= [g("Advanced", -1)]]),
								_: 1
							})) : p("", !0)
						], 8, qe),
						h("input", {
							id: `field-${e}`,
							class: "admin-settings__input",
							type: "text",
							autocomplete: "off",
							value: R[e],
							"aria-invalid": F.value[e] ? "true" : void 0,
							disabled: q(e),
							onInput: (t) => Q(e, t.target.value)
						}, null, 40, Je),
						Z(e) ? (y(), f(l, {
							key: 0,
							text: Y(e) ?? "",
							links: X(e)
						}, null, 8, ["text", "links"])) : p("", !0)
					], 64)),
					Tt(e) ? (y(), m("span", Ye, " Requires a server restart to take effect ")) : p("", !0),
					F.value[e] ? (y(), m("span", Xe, S(F.value[e]), 1)) : p("", !0)
				]))), 128)), h("div", Ze, [bt.value.length > 0 ? (y(), m("p", Qe, S(C(ce)(bt.value.length, "change pending", "changes pending")) + ": " + S(xt.value.join(", ")), 1)) : p("", !0), _(c, {
					type: "submit",
					variant: "solid",
					size: "sm",
					disabled: !yt.value,
					loading: vt.value
				}, {
					default: w(() => [...t[24] ||= [g(" Save settings ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])])], 32))])
			], 64))
		]));
	}
}), [["__scopeId", "data-v-14234c10"]]);
export { T as default };

//# sourceMappingURL=SettingsPage-AIa1mARx.js.map