import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as te, onBeforeUnmount as ne, onMounted as re, openBlock as l, reactive as u, ref as d, renderList as ie, toDisplayString as f, unref as p, withCtx as m, withModifiers as ae } from "vue";
import { matchedRouteKey as oe, onBeforeRouteLeave as se } from "vue-router";
import { N as ce, S as le, t as ue } from "./client-8Rvw_Gil.js";
import { n as de, t as et } from "./useSettingsPrefs-Aokv17N9.js";
import { t as tt } from "./useToastStore-C-q9iRWV.js";
import { r as nt, t as rt } from "./wireErrors-5kOR09Rr.js";
import { t as h } from "./Badge-CU4oiu5A.js";
import { t as it } from "./PageHint-BbbBoHH9.js";
import { t as at } from "./helpLinks-CN9XVFOD.js";
import { t as g } from "./Button-CvISsL1K.js";
import { t as ot } from "./Select-Bs2Mnt7E.js";
import { t as st } from "./Switch-VowvPqLp.js";
import { t as ct } from "./Tabs-DyPDj964.js";
import { t as lt } from "./Skeleton-BYvmo4Wh.js";
import { t as ut } from "./EmptyState-C0b6xKuh.js";
import { t as _ } from "./HelpText-B9nGcGQs.js";
import { c as dt, l as en } from "./messages-RxH5gpln.js";
import { n as tn } from "./useMessages-DQ3mfOpP.js";
import { t as v } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/SettingsPage.vue?vue&type=script&setup=true&lang.ts
var nn = {
	class: "admin-settings",
	"aria-labelledby": "settings-heading"
}, rn = {
	key: 0,
	class: "admin-settings__skel"
}, an = {
	key: 0,
	class: "settings-meta-notice",
	role: "status"
}, on = { class: "admin-settings__header-row" }, sn = { class: "settings-advanced-toggle" }, cn = {
	key: 1,
	class: "settings-restart-banner",
	role: "alert"
}, ln = { class: "settings-restart-banner__actions" }, un = ["disabled"], dn = ["disabled"], er = { class: "admin-settings__panel" }, tr = {
	key: 0,
	class: "admin-settings__empty",
	role: "status"
}, nr = { class: "admin-settings__row" }, rr = ["for"], ir = [
	"id",
	"value",
	"min",
	"max",
	"step",
	"placeholder",
	"aria-invalid",
	"disabled",
	"onInput"
], ar = ["for"], or = {
	key: 1,
	class: "admin-settings__option-help"
}, sr = { class: "admin-settings__option-help-term" }, cr = { class: "admin-settings__option-help-desc" }, lr = ["for"], ur = [
	"id",
	"value",
	"aria-invalid",
	"disabled",
	"onInput"
], dr = {
	key: 1,
	class: "admin-settings__error",
	role: "alert"
}, ei = ["for"], ti = ["id"], ni = {
	key: 1,
	class: "admin-settings__secret-hint"
}, ri = { class: "admin-settings__secret-hint" }, ii = { class: "admin-settings__row" }, ai = [
	"id",
	"type",
	"aria-describedby",
	"placeholder",
	"value",
	"aria-invalid",
	"disabled",
	"onInput"
], oi = ["for"], si = [
	"id",
	"value",
	"aria-invalid",
	"disabled",
	"onInput"
], ci = {
	key: 6,
	class: "field-restart-note"
}, li = {
	key: 7,
	class: "admin-settings__error",
	role: "alert"
}, ui = { class: "admin-settings__actions" }, di = {
	key: 0,
	class: "admin-settings__pending",
	role: "status"
}, ea = "other", ta = "phlix-restart-pending", na = 200, y = /*#__PURE__*/ v(/* @__PURE__ */ c({
	__name: "SettingsPage",
	props: {
		client: { default: void 0 },
		restartPollIntervalMs: { default: 1e3 },
		restartPollTimeoutMs: { default: 6e4 }
	},
	setup(c) {
		let v = c, y = ee("apiBase", ""), ra = t(() => typeof y == "string" ? y : y?.value ?? ""), ia = v.client ?? new ue({ baseUrl: ra.value }), b = new de(ia), x = tt(), S = et(), { t: C } = tn(), aa = ee("phlixConfig", null), oa = d({}), sa = d([]), w = d({}), T = d({}), E = d({}), ca = t(() => Object.keys(E.value).length === 0 && Object.keys(w.value).length > 0);
		function la(e) {
			return {
				label: e.replace(/[._-]+/g, " ").replace(/\b[a-z]/g, (e) => e.toUpperCase()),
				helpText: "",
				helpLinks: [],
				tier: "standard",
				group: ea,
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
		let D = t(() => {
			if (!ca.value) return E.value;
			let e = {};
			for (let t of Object.keys(w.value)) e[t] = la(t);
			return e;
		});
		function O(e) {
			return e?.group || ea;
		}
		let k = t(() => {
			let e = new Set(Object.values(D.value).map((e) => O(e)));
			return Array.from(e).sort().map((e) => ({
				value: e,
				label: ua(e),
				muted: !S.advancedMode && function(e) {
					let t = Object.keys(D.value).filter((t) => O(D.value[t]) === e);
					return t.length > 0 && t.every((e) => K(e));
				}(e),
				badge: ro.value[e] || void 0
			}));
		});
		function ua(e) {
			for (let t of Object.values(D.value)) if (O(t) === e && typeof t.groupLabel == "string" && t.groupLabel !== "") return t.groupLabel;
			return e.replace(/[_-]+/g, " ").replace(/\b[a-z]/g, (e) => e.toUpperCase());
		}
		let A = d(""), da = d(!0), j = d(null), M = d(!1), N = d(!1), P = d({}), F = u({}), I = u({}), L = u({}), R = u({}), z = u({}), eo = t(() => Object.values(R).some(Boolean) || Object.values(I).some(Boolean)), to = t(() => {
			let e = Object.keys(R).filter((e) => R[e] && !q(e));
			for (let t of Object.keys(I)) I[t] && !q(t) && !e.includes(t) && e.push(t);
			return e;
		}), no = t(() => to.value.map(J)), ro = t(() => {
			let e = {};
			for (let t of to.value) {
				let n = O(D.value[t]);
				e[n] = (e[n] ?? 0) + 1;
			}
			return e;
		}), io = t(() => Object.entries(D.value).filter(([, e]) => O(e) === A.value).map(([e]) => e)), ao = t(() => Object.entries(D.value).filter(([, e]) => e.restart === !0).map(([e]) => e)), B = d([]), oo = t(() => B.value.length > 0), so = t(() => `${ta}:${ra.value || "default"}`), co = t(() => B.value.map((e) => J(e)));
		function lo() {
			if (typeof localStorage < "u") try {
				let e = localStorage.getItem(so.value);
				if (!e) return;
				let t = JSON.parse(e);
				Array.isArray(t) && (B.value = t.filter((e) => typeof e == "string"));
			} catch {}
		}
		function uo() {
			if (typeof localStorage < "u") try {
				B.value.length === 0 ? localStorage.removeItem(so.value) : localStorage.setItem(so.value, JSON.stringify(B.value));
			} catch {}
		}
		function es(e) {
			let t = /* @__PURE__ */ new Set([...B.value, ...e]);
			B.value = Array.from(t), uo();
		}
		function ts() {
			B.value = [], uo();
		}
		let V = !1;
		function H(e) {
			return sa.value.includes(e);
		}
		function ns(e) {
			return W(e) === "json";
		}
		function rs(e) {
			return D.value[e]?.secret === !0;
		}
		function U(e) {
			return T.value[e] ?? null;
		}
		function is(e) {
			return U(e)?.set === !0;
		}
		function as(e) {
			let t = U(e);
			return t?.set === !0 ? t.length : 0;
		}
		function os(e) {
			return `secret-status-${e}`;
		}
		function ss(e, t) {
			if (rs(e)) return "";
			if (ns(e) || typeof t == "object" && t) try {
				return JSON.stringify(t ?? null, null, 2);
			} catch {
				return "";
			}
			return String(t ?? "");
		}
		function cs(e) {
			for (let e of Object.keys(L)) delete L[e];
			for (let e of Object.keys(z)) delete z[e];
			for (let [t, n] of Object.entries(e)) L[t] = ss(t, n);
		}
		function ls() {
			for (let e of Object.keys(R)) delete R[e];
			for (let e of Object.keys(F)) delete F[e];
			for (let e of Object.keys(I)) delete I[e];
		}
		function us(e, t = !0) {
			oa.value = e.settings, sa.value = e.overridden, e.secretStatus && (T.value = e.secretStatus), t && (cs(e.settings), ls());
		}
		async function ds() {
			da.value = !0, j.value = null;
			try {
				let e = await b.get();
				w.value = e.types, E.value = e.meta, us(e), P.value = {}, (!A.value || !k.value.some((e) => e.value === A.value)) && k.value.length > 0 && (A.value = k.value[0].value);
			} catch (e) {
				j.value = nt(e, C("settings.loadFailed"), aa?.locale), x.error(j.value);
			} finally {
				da.value = !1;
			}
		}
		function W(e) {
			return w.value[e] ?? "string";
		}
		function ec(e) {
			let t = D.value[e];
			if (!t || !Array.isArray(t.enum)) return [];
			let n = t.enumLabels;
			return t.enum.map((e) => ({
				value: e,
				label: n?.[e] ?? (e === "" ? "Auto" : e)
			}));
		}
		function tc(e) {
			let t = D.value[e];
			if (!t || !Array.isArray(t.enum) || !t.optionHelp) return [];
			let n = t.optionHelp;
			return t.enum.filter((e) => typeof n[e] == "string" && n[e] !== "").map((e) => ({
				value: e,
				label: t.enumLabels?.[e] ?? (e === "" ? "Auto" : e),
				help: n[e]
			}));
		}
		function G(e) {
			let t = D.value[e];
			return t ? {
				min: typeof t.minimum == "number" ? t.minimum : void 0,
				max: typeof t.maximum == "number" ? t.maximum : void 0
			} : {};
		}
		function K(e) {
			return D.value[e]?.tier === "advanced";
		}
		function q(e) {
			return K(e) && !S.advancedMode;
		}
		function J(e) {
			return D.value[e]?.label || (e.split(".").pop()?.replace(/[_-]+/g, " ").replace(/\b[a-z]/g, (e) => e.toUpperCase()) ?? e);
		}
		function Y(e) {
			return D.value[e]?.helpText;
		}
		function X(e) {
			return D.value[e]?.helpLinks;
		}
		function Z(e) {
			return !!Y(e) || (X(e)?.length ?? 0) > 0;
		}
		function Q(e, t) {
			L[e] = t, R[e] = t !== ss(e, oa.value[e]);
		}
		function nc(e) {
			try {
				return JSON.stringify(oa.value[e] ?? null);
			} catch {
				return "";
			}
		}
		let rc = /at position (\d+)/;
		function ic(e, t) {
			L[e] = t;
			try {
				let n = JSON.parse(t);
				delete z[e], R[e] = JSON.stringify(n) !== nc(e);
			} catch (t) {
				let n = t instanceof Error ? rc.exec(t.message)?.[1] : void 0;
				z[e] = n === void 0 ? C("admin.settingsInvalidJson") : C("admin.settingsInvalidJsonAt", { position: n }), R[e] = !0;
			}
		}
		let ac = t(() => Object.keys(z).filter((e) => R[e] && !q(e)));
		function $(e) {
			return I[e] === !0;
		}
		function oc(e) {
			return new Promise((t) => setTimeout(t, e));
		}
		async function sc() {
			let e = Date.now(), t = v.restartPollIntervalMs, n = !1;
			for (; Date.now() - e < v.restartPollTimeoutMs;) {
				if (await oc(t), V) return "disposed";
				t = Math.min(t + v.restartPollIntervalMs / 2, v.restartPollIntervalMs * 3);
				try {
					let e = await b.get();
					if (V) return "disposed";
					w.value = e.types, E.value = e.meta;
					let t = eo.value;
					if (us(e, !t), t || (P.value = {}), n) return "recovered";
				} catch {
					n = !0;
				}
			}
			return n ? "timeout" : "no-dip";
		}
		async function cc() {
			if (!N.value) {
				N.value = !0;
				try {
					if (await b.restartServer(), V) return;
					switch (x.success("Restart signal sent — waiting for the server to come back…"), await sc()) {
						case "recovered":
							ts(), x.success("Server is back online.");
							break;
						case "no-dip":
							x.warning("The server kept answering throughout the wait — no restart was observed. Changes that need a restart may not be in effect yet.");
							break;
						case "timeout": x.error(`The server did not respond within ${Math.round(v.restartPollTimeoutMs / 1e3)}s. It may still be starting — reload this page in a moment.`);
					}
				} catch (e) {
					V || x.error(nt(e, "Couldn’t restart server.", aa?.locale));
				} finally {
					N.value = !1;
				}
			}
		}
		function lc() {
			let e = {};
			for (let [t, n] of Object.entries(R)) {
				if (!n || q(t)) continue;
				let r = w.value[t];
				if (r !== "int" && r !== "float") continue;
				let i = (L[t] ?? "").trim();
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
				let { min: o, max: s } = G(t);
				o !== void 0 && a < o ? e[t] = `${J(t)} must be at least ${o}.` : s !== void 0 && a > s && (e[t] = `${J(t)} must be at most ${s}.`);
			}
			return e;
		}
		let uc = {
			all_methods_disabled: "admin.settingsRejectAllMethods",
			admin_lockout: "admin.settingsRejectAdminLockout"
		}, dc = /* @__PURE__ */ new Set([
			400,
			403,
			409,
			422
		]);
		function el(e) {
			let t = e?.errors;
			if (!t || typeof t != "object") return {};
			let n = {};
			for (let [e, r] of Object.entries(t)) n[e] = typeof r == "string" ? r : String(r);
			return n;
		}
		function tl(e) {
			return typeof e == "string" && Object.hasOwn(uc, e) ? uc[e] : void 0;
		}
		function nl(e) {
			return tl(e?.reason) !== void 0;
		}
		function rl(e, t) {
			let n = t ?? {}, r = tl(n.reason);
			if (r && (e === 422 || e === 400)) {
				let e = C(r), t = {};
				if (n.errors && typeof n.errors == "object") for (let r of Object.keys(n.errors)) t[r] = e;
				return {
					message: e,
					inlineErrors: Object.keys(t).length > 0 ? t : null
				};
			}
			if (e === 403) return {
				message: C("admin.settingsForbidden"),
				inlineErrors: null
			};
			if (e === 409) return {
				message: C("admin.settingsConflict"),
				inlineErrors: null
			};
			let i = typeof n.message == "string" ? function(e) {
				let t = e.replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/g, " ").trim();
				return t === "" ? null : t.length <= na ? t : `${t.slice(0, na)}…`;
			}(n.message) : null;
			return {
				message: i ? C("admin.settingsRejectedDetail", { detail: i }) : C("admin.settingsRejected"),
				inlineErrors: null
			};
		}
		async function il() {
			if (M.value) return;
			if (ac.value.length > 0) {
				let e = ac.value.map(J).join(", ");
				x.error(C("admin.fixBeforeSaving", { keys: e }));
				return;
			}
			let e = lc();
			if (Object.keys(e).length > 0) P.value = e, x.error(C("admin.fixBeforeSaving", { keys: Object.keys(e).map(J).join(", ") }));
			else {
				M.value = !0, P.value = {};
				try {
					let e = {};
					for (let [t, n] of Object.entries(R)) {
						if (!n || q(t)) continue;
						let r = w.value[t], i = L[t] ?? "";
						e[t] = r === "bool" ? i === "true" || i === "1" : r === "int" || r === "float" ? Number(i) : r === "json" ? JSON.parse(i) : i;
					}
					for (let t of Object.keys(I)) $(t) && !q(t) && (e[t] = "");
					let t = await b.save(e);
					x.success(C("admin.settingsSaved")), us(t);
					for (let [t, n] of Object.entries(e)) {
						if (!rs(t)) continue;
						let e = String(n ?? "");
						T.value = {
							...T.value,
							[t]: {
								set: e !== "",
								length: e.length
							}
						};
					}
					let n = Object.keys(e).filter((e) => ao.value.includes(e));
					n.length > 0 && es(n);
				} catch (e) {
					if (e instanceof ce && e.status === 400) {
						let t = el(e.body);
						if (Object.keys(t).length > 0 && !nl(e.body)) P.value = t, x.error(C("admin.fixBeforeSaving", { keys: Object.keys(t).map(J).join(", ") }));
						else {
							let t = rl(e.status, e.body);
							t.inlineErrors && (P.value = t.inlineErrors), x.error(t.message);
						}
					} else if (e instanceof ce && dc.has(e.status)) {
						let t = rl(e.status, e.body);
						t.inlineErrors && (P.value = t.inlineErrors), x.error(t.message);
					} else x.error(le(rt(e), aa?.locale, "Couldn’t save settings."));
				} finally {
					M.value = !1;
				}
			}
		}
		ee(oe, null)?.value && se(() => !eo.value || window.confirm("You have unsaved settings changes. Leave without saving them?"));
		function al(e) {
			eo.value && (e.preventDefault(), e.returnValue = "");
		}
		return re(() => window.addEventListener("beforeunload", al)), ne(() => {
			V = !0, window.removeEventListener("beforeunload", al);
		}), re(() => (lo(), ds())), (t, c) => (l(), i("section", nn, [
			c[25] ||= a("header", { class: "admin-settings__head" }, [a("h1", {
				id: "settings-heading",
				class: "admin-settings__title"
			}, "Settings")], -1),
			s(it, {
				links: p(at).settings.links,
				details: p(at).settings.details
			}, {
				default: m(() => [...c[2] ||= [
					o(" All of your server's configuration, grouped into tabs. Change fields on any tab, then click ", -1),
					a("strong", null, "Save settings", -1),
					o(" to apply only what you changed; a ", -1),
					a("strong", null, "custom", -1),
					o(" badge marks a value you have saved here, overriding the built-in default, and the ", -1),
					a("strong", null, "Advanced", -1),
					o(" switch unlocks the expert-tier fields. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			da.value ? (l(), i("div", rn, [s(lt, {
				variant: "text",
				lines: 6
			})])) : j.value ? (l(), n(ut, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load settings",
				description: j.value,
				role: "alert"
			}, {
				actions: m(() => [s(g, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: ds
				}, {
					default: m(() => [...c[3] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (l(), i(e, { key: 2 }, [
				ca.value ? (l(), i("div", an, " This server did not send settings metadata, so help, grouping and Advanced tiers are unavailable. Every setting is listed below with a name derived from its key. Update the server to restore the full settings experience. ")) : r("", !0),
				a("div", on, [s(ct, {
					modelValue: A.value,
					"onUpdate:modelValue": c[0] ||= (e) => A.value = e,
					tabs: k.value,
					label: "Settings groups"
				}, null, 8, ["modelValue", "tabs"]), a("div", sn, [c[4] ||= a("span", { class: "settings-advanced-toggle__label" }, "Advanced", -1), s(st, {
					"model-value": p(S).advancedMode,
					"onUpdate:modelValue": c[1] ||= (e) => p(S).setAdvancedMode(e)
				}, null, 8, ["model-value"])])]),
				oo.value ? (l(), i("div", cn, [a("span", null, " Saved changes to " + f(co.value.join(", ")) + " require a server restart to take effect. ", 1), a("span", ln, [a("button", {
					type: "button",
					class: "settings-restart-banner__btn",
					disabled: N.value,
					onClick: cc
				}, f(N.value ? "Restarting…" : "Restart server"), 9, un), a("button", {
					type: "button",
					class: "settings-restart-banner__dismiss",
					disabled: N.value,
					onClick: ts
				}, " Dismiss ", 8, dn)])])) : r("", !0),
				a("div", er, [io.value.length === 0 ? (l(), i("p", tr, " No settings in this group. ")) : (l(), i("form", {
					key: 1,
					class: "admin-settings__form",
					onSubmit: ae(il, ["prevent"])
				}, [(l(!0), i(e, null, ie(io.value, (t) => (l(), i("div", {
					key: t,
					class: "admin-settings__field"
				}, [
					W(t) === "bool" ? (l(), i(e, { key: 0 }, [a("div", nr, [
						s(st, {
							"model-value": L[t] === "true" || L[t] === "1",
							label: J(t),
							disabled: q(t),
							"onUpdate:modelValue": (e) => Q(t, e ? "true" : "false")
						}, null, 8, [
							"model-value",
							"label",
							"disabled",
							"onUpdate:modelValue"
						]),
						H(t) ? (l(), n(h, {
							key: 0,
							tone: "accent"
						}, {
							default: m(() => [...c[5] ||= [o("custom", -1)]]),
							_: 1
						})) : r("", !0),
						K(t) ? (l(), n(h, {
							key: 1,
							tone: "neutral",
							class: "field-advanced-badge"
						}, {
							default: m(() => [...c[6] ||= [o("Advanced", -1)]]),
							_: 1
						})) : r("", !0)
					]), Z(t) ? (l(), n(_, {
						key: 0,
						text: Y(t) ?? "",
						links: X(t)
					}, null, 8, ["text", "links"])) : r("", !0)], 64)) : W(t) === "int" || W(t) === "float" ? (l(), i(e, { key: 1 }, [
						a("label", {
							class: "admin-settings__label",
							for: `field-${t}`
						}, [
							o(f(J(t)) + " ", 1),
							H(t) ? (l(), n(h, {
								key: 0,
								tone: "accent"
							}, {
								default: m(() => [...c[7] ||= [o("custom", -1)]]),
								_: 1
							})) : r("", !0),
							K(t) ? (l(), n(h, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: m(() => [...c[8] ||= [o("Advanced", -1)]]),
								_: 1
							})) : r("", !0)
						], 8, rr),
						a("input", {
							id: `field-${t}`,
							class: "admin-settings__input",
							type: "number",
							value: L[t],
							min: G(t).min,
							max: G(t).max,
							step: W(t) === "float" ? "any" : void 0,
							placeholder: G(t).min === void 0 ? void 0 : `min: ${G(t).min}`,
							"aria-invalid": P.value[t] ? "true" : void 0,
							disabled: q(t),
							onInput: (e) => Q(t, e.target.value)
						}, null, 40, ir),
						Z(t) ? (l(), n(_, {
							key: 0,
							text: Y(t) ?? "",
							links: X(t)
						}, null, 8, ["text", "links"])) : r("", !0)
					], 64)) : function(e) {
						let t = D.value[e];
						return t != null && Array.isArray(t.enum) && t.enum.length > 0;
					}(t) ? (l(), i(e, { key: 2 }, [
						a("label", {
							class: "admin-settings__label",
							for: `field-${t}`
						}, [
							o(f(J(t)) + " ", 1),
							H(t) ? (l(), n(h, {
								key: 0,
								tone: "accent"
							}, {
								default: m(() => [...c[9] ||= [o("custom", -1)]]),
								_: 1
							})) : r("", !0),
							K(t) ? (l(), n(h, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: m(() => [...c[10] ||= [o("Advanced", -1)]]),
								_: 1
							})) : r("", !0)
						], 8, ar),
						s(ot, {
							"model-value": L[t] ?? "",
							options: ec(t),
							label: J(t),
							disabled: q(t),
							"onUpdate:modelValue": (e) => Q(t, String(e))
						}, null, 8, [
							"model-value",
							"options",
							"label",
							"disabled",
							"onUpdate:modelValue"
						]),
						Z(t) ? (l(), n(_, {
							key: 0,
							text: Y(t) ?? "",
							links: X(t)
						}, null, 8, ["text", "links"])) : r("", !0),
						tc(t).length ? (l(), i("dl", or, [(l(!0), i(e, null, ie(tc(t), (t) => (l(), i(e, { key: t.value }, [a("dt", sr, f(t.label), 1), a("dd", cr, f(t.help), 1)], 64))), 128))])) : r("", !0)
					], 64)) : ns(t) ? (l(), i(e, { key: 3 }, [
						a("label", {
							class: "admin-settings__label",
							for: `field-${t}`
						}, [
							o(f(J(t)) + " ", 1),
							H(t) ? (l(), n(h, {
								key: 0,
								tone: "accent"
							}, {
								default: m(() => [...c[11] ||= [o("custom", -1)]]),
								_: 1
							})) : r("", !0),
							K(t) ? (l(), n(h, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: m(() => [...c[12] ||= [o("Advanced", -1)]]),
								_: 1
							})) : r("", !0)
						], 8, lr),
						a("textarea", {
							id: `field-${t}`,
							class: te(["admin-settings__input admin-settings__textarea", { "admin-settings__textarea--invalid": z[t] }]),
							rows: "6",
							spellcheck: "false",
							autocomplete: "off",
							value: L[t],
							"aria-invalid": z[t] ? "true" : void 0,
							disabled: q(t),
							onInput: (e) => ic(t, e.target.value)
						}, null, 42, ur),
						Z(t) ? (l(), n(_, {
							key: 0,
							text: Y(t) ?? "",
							links: X(t)
						}, null, 8, ["text", "links"])) : r("", !0),
						z[t] ? (l(), i("span", dr, f(z[t]), 1)) : r("", !0)
					], 64)) : D.value[t]?.secret ? (l(), i(e, { key: 4 }, [
						a("label", {
							class: "admin-settings__label",
							for: `field-${t}`
						}, [
							o(f(J(t)) + " ", 1),
							H(t) ? (l(), n(h, {
								key: 0,
								tone: "accent"
							}, {
								default: m(() => [...c[13] ||= [o("custom", -1)]]),
								_: 1
							})) : r("", !0),
							K(t) ? (l(), n(h, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: m(() => [...c[14] ||= [o("Advanced", -1)]]),
								_: 1
							})) : r("", !0)
						], 8, ei),
						a("p", {
							id: os(t),
							class: "admin-settings__secret-status"
						}, [$(t) ? (l(), i(e, { key: 0 }, [s(h, {
							tone: "warning",
							class: "admin-settings__secret-badge"
						}, {
							default: m(() => [...c[15] ||= [o("Will be removed", -1)]]),
							_: 1
						}), c[16] ||= a("span", { class: "admin-settings__secret-hint" }, " The stored value will be deleted when you save. Undo to keep it. ", -1)], 64)) : U(t) === null ? (l(), i("span", ni, " This server did not report whether a value is stored. Type a new one to replace whatever is there; leave it blank to keep it. ")) : is(t) ? (l(), i(e, { key: 2 }, [s(h, {
							tone: "accent",
							class: "admin-settings__secret-badge"
						}, {
							default: m(() => [...c[17] ||= [o("Configured", -1)]]),
							_: 1
						}), a("span", ri, " A value is stored (" + f(as(t)) + " " + f(p(en)(as(t), "character", "characters")) + "). It is never sent to your browser. Leave this blank to keep it, or type a new one to replace it. ", 1)], 64)) : (l(), i(e, { key: 3 }, [s(h, {
							tone: "neutral",
							class: "admin-settings__secret-badge"
						}, {
							default: m(() => [...c[18] ||= [o("Not set", -1)]]),
							_: 1
						}), c[19] ||= a("span", { class: "admin-settings__secret-hint" }, " No value is stored yet. ", -1)], 64))], 8, ti),
						a("div", ii, [
							a("input", {
								id: `field-${t}`,
								class: "admin-settings__input",
								type: F[t] ? "text" : "password",
								autocomplete: "new-password",
								"data-lpignore": "true",
								"data-1p-ignore": "",
								"data-bwignore": "",
								"data-form-type": "other",
								"aria-describedby": os(t),
								placeholder: $(t) ? "Will be removed on save" : is(t) ? "Leave blank to keep the stored value" : `Enter ${J(t)}`,
								value: L[t],
								"aria-invalid": P.value[t] ? "true" : void 0,
								disabled: q(t) || $(t),
								onInput: (e) => Q(t, e.target.value)
							}, null, 40, ai),
							R[t] === !0 && !q(t) && !$(t) ? (l(), n(g, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"left-icon": F[t] ? "eye-off" : "eye",
								"aria-label": F[t] ? `Hide ${J(t)}` : `Show ${J(t)}`,
								onClick: (e) => function(e) {
									F[e] = !F[e];
								}(t)
							}, {
								default: m(() => [o(f(F[t] ? "Hide" : "Show"), 1)]),
								_: 2
							}, 1032, [
								"left-icon",
								"aria-label",
								"onClick"
							])) : r("", !0),
							$(t) ? (l(), n(g, {
								key: 1,
								variant: "ghost",
								size: "sm",
								"aria-label": `Keep the stored ${J(t)}`,
								onClick: (e) => function(e) {
									delete I[e];
								}(t)
							}, {
								default: m(() => [...c[20] ||= [o(" Undo ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : rs(t) && !q(t) && U(t)?.set !== !1 ? (l(), n(g, {
								key: 2,
								variant: "ghost",
								size: "sm",
								"aria-label": `Remove the stored ${J(t)}`,
								onClick: (e) => function(e) {
									I[e] = !0, Q(e, ""), F[e] = !1;
								}(t)
							}, {
								default: m(() => [...c[21] ||= [o(" Remove ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])) : r("", !0)
						]),
						Z(t) ? (l(), n(_, {
							key: 0,
							text: Y(t) ?? "",
							links: X(t)
						}, null, 8, ["text", "links"])) : r("", !0)
					], 64)) : (l(), i(e, { key: 5 }, [
						a("label", {
							class: "admin-settings__label",
							for: `field-${t}`
						}, [
							o(f(J(t)) + " ", 1),
							H(t) ? (l(), n(h, {
								key: 0,
								tone: "accent"
							}, {
								default: m(() => [...c[22] ||= [o("custom", -1)]]),
								_: 1
							})) : r("", !0),
							K(t) ? (l(), n(h, {
								key: 1,
								tone: "neutral",
								class: "field-advanced-badge"
							}, {
								default: m(() => [...c[23] ||= [o("Advanced", -1)]]),
								_: 1
							})) : r("", !0)
						], 8, oi),
						a("input", {
							id: `field-${t}`,
							class: "admin-settings__input",
							type: "text",
							autocomplete: "off",
							value: L[t],
							"aria-invalid": P.value[t] ? "true" : void 0,
							disabled: q(t),
							onInput: (e) => Q(t, e.target.value)
						}, null, 40, si),
						Z(t) ? (l(), n(_, {
							key: 0,
							text: Y(t) ?? "",
							links: X(t)
						}, null, 8, ["text", "links"])) : r("", !0)
					], 64)),
					function(e) {
						return D.value[e]?.restart === !0;
					}(t) ? (l(), i("span", ci, " Requires a server restart to take effect ")) : r("", !0),
					P.value[t] ? (l(), i("span", li, f(P.value[t]), 1)) : r("", !0)
				]))), 128)), a("div", ui, [to.value.length > 0 ? (l(), i("p", di, f(p(dt)(to.value.length, "change pending", "changes pending")) + ": " + f(no.value.join(", ")), 1)) : r("", !0), s(g, {
					type: "submit",
					variant: "solid",
					size: "sm",
					disabled: !eo.value,
					loading: M.value
				}, {
					default: m(() => [...c[24] ||= [o(" Save settings ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])])], 32))])
			], 64))
		]));
	}
}), [["__scopeId", "data-v-7f32da68"]]);
export { y as default };

//# sourceMappingURL=SettingsPage-Bx9st0HA.js.map