import { C as e, b as t, t as n } from "./client-Uq9jxPhg.js";
import { n as r, t as i } from "./useSettingsPrefs-B2AmXBZr.js";
import { t as a } from "./useToastStore-C4gUSEOn.js";
import { r as o, t as ee } from "./wireErrors-BkDu4Iek.js";
import { t as s } from "./Badge-D7vacFbh.js";
import { t as te } from "./PageHint-p5HZfK21.js";
import { t as ne } from "./helpLinks-3xhEuW25.js";
import { t as c } from "./Button-BQPTR6UK.js";
import { t as re } from "./Select-iLGTwKH8.js";
import { t as ie } from "./Switch-qjpkMSF9.js";
import { t as ae } from "./Tabs-ClJ1l-G5.js";
import { t as oe } from "./Skeleton-GS8NHLEh.js";
import { t as se } from "./EmptyState-DjfWh3kt.js";
import { t as l } from "./HelpText-B3jlK4n_.js";
import { d as ce, n as le, u as ue } from "./useMessages-C6kR2SzQ.js";
import { n as de } from "./Icon-55iG1rR7.js";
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
}, $e = "other", et = "phlix-restart-pending", tt = 200, T = /*#__PURE__*/ de(/* @__PURE__ */ v({
	__name: "SettingsPage",
	props: {
		client: { default: void 0 },
		restartPollIntervalMs: { default: 1e3 },
		restartPollTimeoutMs: { default: 6e4 }
	},
	setup(de) {
		let v = de, T = fe("apiBase", ""), nt = d(() => typeof T == "string" ? T : T?.value ?? ""), rt = v.client ?? new n({ baseUrl: nt.value }), E = new r(rt), D = a(), O = i(), { t: k } = le(), it = fe("phlixConfig", null), at = x({}), ot = x([]), A = x({}), st = x({}), ct = x({}), lt = d(() => Object.keys(ct.value).length === 0 && Object.keys(A.value).length > 0);
		function ut(e) {
			return e.split(".").pop()?.replace(/[_-]+/g, " ").replace(/\b[a-z]/g, (e) => e.toUpperCase()) ?? e;
		}
		function dt(e) {
			return e.replace(/[_-]+/g, " ").replace(/\b[a-z]/g, (e) => e.toUpperCase());
		}
		function ft(e) {
			return e.replace(/[._-]+/g, " ").replace(/\b[a-z]/g, (e) => e.toUpperCase());
		}
		function pt(e) {
			return {
				label: ft(e),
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
		let j = d(() => {
			if (!lt.value) return ct.value;
			let e = {};
			for (let t of Object.keys(A.value)) e[t] = pt(t);
			return e;
		});
		function M(e) {
			return e?.group || $e;
		}
		let mt = d(() => {
			let e = new Set(Object.values(j.value).map((e) => M(e)));
			return Array.from(e).sort().map((e) => ({
				value: e,
				label: ht(e),
				muted: !O.advancedMode && Kt(e),
				badge: xt.value[e] || void 0
			}));
		});
		function ht(e) {
			for (let t of Object.values(j.value)) if (M(t) === e && typeof t.groupLabel == "string" && t.groupLabel !== "") return t.groupLabel;
			return dt(e);
		}
		let N = x(""), gt = x(!0), P = x(null), _t = x(!1), F = x(!1), I = x({}), L = b({}), R = b({}), z = b({}), B = b({}), V = b({}), vt = d(() => Object.values(B).some(Boolean) || Object.values(R).some(Boolean)), yt = d(() => {
			let e = Object.keys(B).filter((e) => B[e] && !q(e));
			for (let t of Object.keys(R)) R[t] && !q(t) && !e.includes(t) && e.push(t);
			return e;
		}), bt = d(() => yt.value.map(J)), xt = d(() => {
			let e = {};
			for (let t of yt.value) {
				let n = M(j.value[t]);
				e[n] = (e[n] ?? 0) + 1;
			}
			return e;
		}), St = d(() => Object.entries(j.value).filter(([, e]) => M(e) === N.value).map(([e]) => e)), Ct = d(() => Object.entries(j.value).filter(([, e]) => e.restart === !0).map(([e]) => e));
		function wt(e) {
			return j.value[e]?.restart === !0;
		}
		let H = x([]), Tt = d(() => H.value.length > 0), Et = d(() => `${et}:${nt.value || "default"}`), Dt = d(() => H.value.map((e) => J(e)));
		function Ot() {
			if (typeof localStorage < "u") try {
				let e = localStorage.getItem(Et.value);
				if (!e) return;
				let t = JSON.parse(e);
				Array.isArray(t) && (H.value = t.filter((e) => typeof e == "string"));
			} catch {}
		}
		function kt() {
			if (typeof localStorage < "u") try {
				H.value.length === 0 ? localStorage.removeItem(Et.value) : localStorage.setItem(Et.value, JSON.stringify(H.value));
			} catch {}
		}
		function At(e) {
			let t = /* @__PURE__ */ new Set([...H.value, ...e]);
			H.value = Array.from(t), kt();
		}
		function jt() {
			H.value = [], kt();
		}
		function U(e) {
			return ot.value.includes(e);
		}
		function Mt(e) {
			return W(e) === "json";
		}
		function Nt(e) {
			return j.value[e]?.secret === !0;
		}
		function Pt(e) {
			return st.value[e] ?? null;
		}
		function Ft(e) {
			return Pt(e)?.set === !0;
		}
		function It(e) {
			let t = Pt(e);
			return t?.set === !0 ? t.length : 0;
		}
		function Lt(e) {
			return `secret-status-${e}`;
		}
		function Rt(e, t) {
			if (Nt(e)) return "";
			if (Mt(e) || typeof t == "object" && t) try {
				return JSON.stringify(t ?? null, null, 2);
			} catch {
				return "";
			}
			return String(t ?? "");
		}
		function zt(e) {
			for (let e of Object.keys(z)) delete z[e];
			for (let e of Object.keys(V)) delete V[e];
			for (let [t, n] of Object.entries(e)) z[t] = Rt(t, n);
		}
		function Bt() {
			for (let e of Object.keys(B)) delete B[e];
			for (let e of Object.keys(L)) delete L[e];
			for (let e of Object.keys(R)) delete R[e];
		}
		function Vt(e) {
			at.value = e.settings, ot.value = e.overridden, e.secretStatus && (st.value = e.secretStatus), zt(e.settings), Bt();
		}
		async function Ht() {
			gt.value = !0, P.value = null;
			try {
				let e = await E.get();
				A.value = e.types, ct.value = e.meta, Vt(e), I.value = {}, (!N.value || !mt.value.some((e) => e.value === N.value)) && mt.value.length > 0 && (N.value = mt.value[0].value);
			} catch (e) {
				P.value = o(e, k("settings.loadFailed"), it?.locale), D.error(P.value);
			} finally {
				gt.value = !1;
			}
		}
		function W(e) {
			return A.value[e] ?? "string";
		}
		function Ut(e) {
			let t = j.value[e];
			return t != null && Array.isArray(t.enum) && t.enum.length > 0;
		}
		function Wt(e) {
			let t = j.value[e];
			if (!t || !Array.isArray(t.enum)) return [];
			let n = t.enumLabels;
			return t.enum.map((e) => ({
				value: e,
				label: n?.[e] ?? (e === "" ? "Auto" : e)
			}));
		}
		function Gt(e) {
			let t = j.value[e];
			if (!t || !Array.isArray(t.enum) || !t.optionHelp) return [];
			let n = t.optionHelp;
			return t.enum.filter((e) => typeof n[e] == "string" && n[e] !== "").map((e) => ({
				value: e,
				label: t.enumLabels?.[e] ?? (e === "" ? "Auto" : e),
				help: n[e]
			}));
		}
		function G(e) {
			let t = j.value[e];
			return t ? {
				min: typeof t.minimum == "number" ? t.minimum : void 0,
				max: typeof t.maximum == "number" ? t.maximum : void 0
			} : {};
		}
		function K(e) {
			return j.value[e]?.tier === "advanced";
		}
		function Kt(e) {
			let t = Object.keys(j.value).filter((t) => M(j.value[t]) === e);
			return t.length > 0 && t.every((e) => K(e));
		}
		function q(e) {
			return K(e) && !O.advancedMode;
		}
		function J(e) {
			return j.value[e]?.label || ut(e);
		}
		function Y(e) {
			return j.value[e]?.helpText;
		}
		function X(e) {
			return j.value[e]?.helpLinks;
		}
		function Z(e) {
			return !!Y(e) || (X(e)?.length ?? 0) > 0;
		}
		function Q(e, t) {
			z[e] = t, B[e] = t !== Rt(e, at.value[e]);
		}
		function qt(e) {
			try {
				return JSON.stringify(at.value[e] ?? null);
			} catch {
				return "";
			}
		}
		function Jt(e, t) {
			z[e] = t;
			try {
				let n = JSON.parse(t);
				delete V[e], B[e] = JSON.stringify(n) !== qt(e);
			} catch (t) {
				V[e] = `Invalid JSON: ${t instanceof Error ? t.message : "could not be parsed"}`, B[e] = !0;
			}
		}
		let Yt = d(() => Object.keys(V).filter((e) => B[e] && !q(e)));
		function Xt(e) {
			L[e] = !L[e];
		}
		function Zt(e) {
			return B[e] === !0 && !q(e) && !$(e);
		}
		function $(e) {
			return R[e] === !0;
		}
		function Qt(e) {
			return Nt(e) && !q(e) && Pt(e)?.set !== !1;
		}
		function $t(e) {
			R[e] = !0, Q(e, ""), L[e] = !1;
		}
		function en(e) {
			delete R[e];
		}
		function tn(e) {
			return new Promise((t) => setTimeout(t, e));
		}
		async function nn() {
			let e = Date.now(), t = v.restartPollIntervalMs;
			for (; Date.now() - e < v.restartPollTimeoutMs;) {
				await tn(t), t = Math.min(t + v.restartPollIntervalMs / 2, v.restartPollIntervalMs * 3);
				try {
					let e = await E.get();
					return A.value = e.types, ct.value = e.meta, Vt(e), I.value = {}, !0;
				} catch {}
			}
			return !1;
		}
		async function rn() {
			if (!F.value) {
				F.value = !0;
				try {
					await E.restartServer(), D.success("Restart signal sent — waiting for the server to come back…"), await nn() ? (jt(), D.success("Server is back online.")) : D.error(`The server did not respond within ${Math.round(v.restartPollTimeoutMs / 1e3)}s. It may still be starting — reload this page in a moment.`);
				} catch (e) {
					D.error(o(e, "Failed to restart server.", it?.locale));
				} finally {
					F.value = !1;
				}
			}
		}
		function an() {
			let e = {};
			for (let [t, n] of Object.entries(B)) {
				if (!n || q(t)) continue;
				let r = A.value[t];
				if (r !== "int" && r !== "float") continue;
				let i = (z[t] ?? "").trim();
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
		let on = {
			all_methods_disabled: "admin.settingsRejectAllMethods",
			admin_lockout: "admin.settingsRejectAdminLockout"
		}, sn = /* @__PURE__ */ new Set([
			400,
			403,
			409,
			422
		]);
		function cn(e) {
			let t = e.replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/g, " ").trim();
			return t === "" ? null : t.length <= tt ? t : `${t.slice(0, tt)}…`;
		}
		function ln(e, t) {
			let n = t ?? {}, r = typeof n.reason == "string" ? n.reason : "", i = on[r];
			if (e === 422 && i) {
				let e = k(i), t = {};
				if (n.errors && typeof n.errors == "object") for (let r of Object.keys(n.errors)) t[r] = e;
				return {
					message: e,
					inlineErrors: Object.keys(t).length > 0 ? t : null
				};
			}
			if (e === 403) return {
				message: k("admin.settingsForbidden"),
				inlineErrors: null
			};
			if (e === 409) return {
				message: k("admin.settingsConflict"),
				inlineErrors: null
			};
			let a = typeof n.message == "string" ? cn(n.message) : null;
			return {
				message: a ? `${k("admin.settingsRejected")} (${a})` : k("admin.settingsRejected"),
				inlineErrors: null
			};
		}
		async function un() {
			if (_t.value) return;
			if (Yt.value.length > 0) {
				let e = Yt.value.map(J).join(", ");
				D.error(`Fix the invalid JSON in ${e} before saving.`);
				return;
			}
			let n = an();
			if (Object.keys(n).length > 0) I.value = n, D.error("Fix the highlighted values before saving.");
			else {
				_t.value = !0, I.value = {};
				try {
					let e = {};
					for (let [t, n] of Object.entries(B)) {
						if (!n || q(t)) continue;
						let r = A.value[t], i = z[t] ?? "";
						e[t] = r === "bool" ? i === "true" || i === "1" : r === "int" || r === "float" ? Number(i) : r === "json" ? JSON.parse(i) : i;
					}
					for (let t of Object.keys(R)) $(t) && !q(t) && (e[t] = "");
					let t = await E.save(e);
					D.success("Settings saved."), Vt(t);
					for (let [t, n] of Object.entries(e)) {
						if (!Nt(t)) continue;
						let e = String(n ?? "");
						st.value = {
							...st.value,
							[t]: {
								set: e !== "",
								length: e.length
							}
						};
					}
					let n = Object.keys(e).filter((e) => Ct.value.includes(e));
					n.length > 0 && At(n);
				} catch (n) {
					if (n instanceof e && n.status === 400) {
						let e = n.body;
						e?.errors && Object.keys(e.errors).length > 0 ? (I.value = e.errors, D.error("Fix the validation errors.")) : D.error(ln(n.status, n.body).message);
					} else if (n instanceof e && sn.has(n.status)) {
						let e = ln(n.status, n.body);
						e.inlineErrors && (I.value = e.inlineErrors), D.error(e.message);
					} else D.error(t(ee(n), it?.locale, "Failed to save settings."));
				} finally {
					_t.value = !1;
				}
			}
		}
		fe(ve, null)?.value && ye(() => !vt.value || window.confirm("You have unsaved settings changes. Leave without saving them?"));
		function dn(e) {
			vt.value && (e.preventDefault(), e.returnValue = "");
		}
		return he(() => window.addEventListener("beforeunload", dn)), me(() => window.removeEventListener("beforeunload", dn)), he(() => (Ot(), Ht())), (e, t) => (y(), m("section", be, [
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
			gt.value ? (y(), m("div", xe, [_(oe, {
				variant: "text",
				lines: 6
			})])) : P.value ? (y(), f(se, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load settings",
				description: P.value
			}, {
				actions: w(() => [_(c, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Ht
				}, {
					default: w(() => [...t[3] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (y(), m(u, { key: 2 }, [
				lt.value ? (y(), m("div", Se, " This server did not send settings metadata, so help, grouping and Advanced tiers are unavailable. Every setting is listed below with a name derived from its key. Update the server to restore the full settings experience. ")) : p("", !0),
				h("div", Ce, [_(ae, {
					modelValue: N.value,
					"onUpdate:modelValue": t[0] ||= (e) => N.value = e,
					tabs: mt.value,
					label: "Settings groups"
				}, null, 8, ["modelValue", "tabs"]), h("div", we, [t[4] ||= h("span", { class: "settings-advanced-toggle__label" }, "Advanced", -1), _(ie, {
					"model-value": C(O).advancedMode,
					"onUpdate:modelValue": t[1] ||= (e) => C(O).setAdvancedMode(e)
				}, null, 8, ["model-value"])])]),
				Tt.value ? (y(), m("div", Te, [h("span", null, " Saved changes to " + S(Dt.value.join(", ")) + " require a server restart to take effect. ", 1), h("span", Ee, [h("button", {
					type: "button",
					class: "settings-restart-banner__btn",
					disabled: F.value,
					onClick: rn
				}, S(F.value ? "Restarting…" : "Restart server"), 9, De), h("button", {
					type: "button",
					class: "settings-restart-banner__dismiss",
					disabled: F.value,
					onClick: jt
				}, " Dismiss ", 8, Oe)])])) : p("", !0),
				h("div", ke, [St.value.length === 0 ? (y(), m("p", Ae, " No settings in this group. ")) : (y(), m("form", {
					key: 1,
					class: "admin-settings__form",
					onSubmit: _e(un, ["prevent"])
				}, [(y(!0), m(u, null, ge(St.value, (e) => (y(), m("div", {
					key: e,
					class: "admin-settings__field"
				}, [
					W(e) === "bool" ? (y(), m(u, { key: 0 }, [h("div", je, [
						_(ie, {
							"model-value": z[e] === "true" || z[e] === "1",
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
							value: z[e],
							min: G(e).min,
							max: G(e).max,
							step: W(e) === "float" ? "any" : void 0,
							placeholder: G(e).min === void 0 ? void 0 : `min: ${G(e).min}`,
							"aria-invalid": I.value[e] ? "true" : void 0,
							disabled: q(e),
							onInput: (t) => Q(e, t.target.value)
						}, null, 40, Ne),
						Z(e) ? (y(), f(l, {
							key: 0,
							text: Y(e) ?? "",
							links: X(e)
						}, null, 8, ["text", "links"])) : p("", !0)
					], 64)) : Ut(e) ? (y(), m(u, { key: 2 }, [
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
							"model-value": z[e] ?? "",
							options: Wt(e),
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
						Gt(e).length ? (y(), m("dl", Fe, [(y(!0), m(u, null, ge(Gt(e), (e) => (y(), m(u, { key: e.value }, [h("dt", Ie, S(e.label), 1), h("dd", Le, S(e.help), 1)], 64))), 128))])) : p("", !0)
					], 64)) : Mt(e) ? (y(), m(u, { key: 3 }, [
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
							class: pe(["admin-settings__input admin-settings__textarea", { "admin-settings__textarea--invalid": V[e] }]),
							rows: "6",
							spellcheck: "false",
							autocomplete: "off",
							value: z[e],
							"aria-invalid": V[e] ? "true" : void 0,
							disabled: q(e),
							onInput: (t) => Jt(e, t.target.value)
						}, null, 42, ze),
						Z(e) ? (y(), f(l, {
							key: 0,
							text: Y(e) ?? "",
							links: X(e)
						}, null, 8, ["text", "links"])) : p("", !0),
						V[e] ? (y(), m("span", Be, S(V[e]), 1)) : p("", !0)
					], 64)) : j.value[e]?.secret ? (y(), m(u, { key: 4 }, [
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
							id: Lt(e),
							class: "admin-settings__secret-status"
						}, [$(e) ? (y(), m(u, { key: 0 }, [_(s, {
							tone: "warning",
							class: "admin-settings__secret-badge"
						}, {
							default: w(() => [...t[15] ||= [g("Will be removed", -1)]]),
							_: 1
						}), t[16] ||= h("span", { class: "admin-settings__secret-hint" }, " The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : Pt(e) === null ? (y(), m("span", Ue, " This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ")) : Ft(e) ? (y(), m(u, { key: 2 }, [_(s, {
							tone: "accent",
							class: "admin-settings__secret-badge"
						}, {
							default: w(() => [...t[17] ||= [g("Configured", -1)]]),
							_: 1
						}), h("span", We, " A value is stored (" + S(It(e)) + " " + S(C(ce)(It(e), "character", "characters")) + "). It is never sent to your browser. Leave this blank to keep it, or type a new one to replace it. ", 1)], 64)) : (y(), m(u, { key: 3 }, [_(s, {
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
								type: L[e] ? "text" : "password",
								autocomplete: "new-password",
								"data-lpignore": "true",
								"data-1p-ignore": "",
								"data-bwignore": "",
								"data-form-type": "other",
								"aria-describedby": Lt(e),
								placeholder: $(e) ? "Will be removed on save" : Ft(e) ? "Leave blank to keep the stored value" : `Enter ${J(e)}`,
								value: z[e],
								"aria-invalid": I.value[e] ? "true" : void 0,
								disabled: q(e) || $(e),
								onInput: (t) => Q(e, t.target.value)
							}, null, 40, Ke),
							Zt(e) ? (y(), f(c, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"left-icon": L[e] ? "eye-off" : "eye",
								"aria-label": L[e] ? `Hide ${J(e)}` : `Show ${J(e)}`,
								onClick: (t) => Xt(e)
							}, {
								default: w(() => [g(S(L[e] ? "Hide" : "Show"), 1)]),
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
								onClick: (t) => en(e)
							}, {
								default: w(() => [...t[20] ||= [g(" Undo ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : Qt(e) ? (y(), f(c, {
								key: 2,
								variant: "ghost",
								size: "sm",
								"aria-label": `Remove the stored ${J(e)}`,
								onClick: (t) => $t(e)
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
							value: z[e],
							"aria-invalid": I.value[e] ? "true" : void 0,
							disabled: q(e),
							onInput: (t) => Q(e, t.target.value)
						}, null, 40, Je),
						Z(e) ? (y(), f(l, {
							key: 0,
							text: Y(e) ?? "",
							links: X(e)
						}, null, 8, ["text", "links"])) : p("", !0)
					], 64)),
					wt(e) ? (y(), m("span", Ye, " Requires a server restart to take effect ")) : p("", !0),
					I.value[e] ? (y(), m("span", Xe, S(I.value[e]), 1)) : p("", !0)
				]))), 128)), h("div", Ze, [yt.value.length > 0 ? (y(), m("p", Qe, S(C(ue)(yt.value.length, "change pending", "changes pending")) + ": " + S(bt.value.join(", ")), 1)) : p("", !0), _(c, {
					type: "submit",
					variant: "solid",
					size: "sm",
					disabled: !vt.value,
					loading: _t.value
				}, {
					default: w(() => [...t[24] ||= [g(" Save settings ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])])], 32))])
			], 64))
		]));
	}
}), [["__scopeId", "data-v-bc867747"]]);
export { T as default };

//# sourceMappingURL=SettingsPage-ZCLSgL1M.js.map