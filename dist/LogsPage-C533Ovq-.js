import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, nextTick as u, onBeforeUnmount as d, onMounted as f, openBlock as p, ref as m, renderList as ee, toDisplayString as h, unref as g, watch as _, withCtx as v } from "vue";
import { t as te } from "./client-B6JBH9Bq.js";
import { n as ne, t as y } from "./logs-CCgMwPY_.js";
import { t as re } from "./useToastStore-C-q9iRWV.js";
import { f as b, o as ie } from "./messages-BRovIb0Y.js";
import { r as ae } from "./wireErrors-DnB4vTAI.js";
import { t as oe } from "./useSequencedFetch-CL2OpUsD.js";
import { t as se } from "./Select-Btv2mAHR.js";
import { t as ce } from "./PageHint-BACy9HjS.js";
import { t as le } from "./helpLinks-CN9XVFOD.js";
import { t as ue } from "./Switch-avDDkWAb.js";
import { t as x } from "./Button-NsYddPs-.js";
import { t as de } from "./Skeleton-iPg0HIoW.js";
import { t as et } from "./EmptyState-Cd1jDiuj.js";
// src/pages/admin/LogsPage.vue?vue&type=script&setup=true&lang.ts
var tt = {
	class: "admin-logs",
	"aria-labelledby": "logs-heading"
}, nt = { class: "admin-logs__controls" }, rt = { class: "admin-logs__field" }, it = { class: "admin-logs__field" }, at = {
	key: 0,
	class: "admin-logs__poll-error",
	role: "status"
}, ot = {
	key: 1,
	class: "admin-logs__update",
	role: "status",
	"data-testid": "logs-update-note"
}, st = {
	key: 2,
	class: "admin-logs__truncated",
	role: "note"
}, ct = {
	key: 3,
	class: "admin-logs__loading",
	"aria-hidden": "true"
}, lt = ["innerHTML"], ut = 5e3, dt = 6e3, S = "Couldn’t read log", C = /*#__PURE__*/ b(/* @__PURE__ */ c({
	__name: "LogsPage",
	props: { client: {} },
	setup(c) {
		let b = [
			200,
			500,
			1e3,
			2e3
		], C = {
			debug: "debug",
			info: "info",
			notice: "info",
			warning: "warning",
			error: "error",
			critical: "critical",
			alert: "critical",
			emergency: "critical"
		}, en = [
			["critical", /\b(critical|crit|alert|emerg)\b/i],
			["error", /\b(error|err)\b/i],
			["warning", /\b(warning|warn)\b/i],
			["notice", /\bnotice\b/i],
			["info", /\binfo\b/i],
			["debug", /\bdebug\b/i]
		];
		function w(e) {
			return e.replace(/[.-]\d{4}-\d{2}-\d{2}\.log$/, "");
		}
		function tn(e) {
			let t = e.slice(0, 100);
			for (let [e, n] of en) if (n.test(t)) return e;
			return null;
		}
		function nn(e) {
			let t = /("([^"]+)":\s*)("(?:[^"\\]|\\.)*"|\d+\.?\d*|true|false|null)/g, n = "", r = 0, i;
			for (; (i = t.exec(e)) !== null;) {
				n += T(e.slice(r, i.index));
				let t;
				t = i[3].startsWith("\"") ? `<span class="json-string">${T(i[3])}</span>` : i[3] === "true" || i[3] === "false" ? `<span class="json-boolean">${T(i[3])}</span>` : i[3] === "null" ? `<span class="json-null">${T(i[3])}</span>` : `<span class="json-number">${T(i[3])}</span>`, n += `<span class="json-key">${T(i[1])}</span>` + t, r = i.index + i[0].length;
			}
			return n += T(e.slice(r));
		}
		function T(e) {
			return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
		}
		let E = /* @__PURE__ */ new Map();
		function rn(e) {
			let t = E.get(e);
			if (t) return t;
			let n = "h23";
			if (e !== "en") try {
				let t = new Intl.DateTimeFormat(e, { hour: "numeric" }).resolvedOptions().hourCycle;
				n = t === "h11" || t === "h12" ? "h12" : "h23";
			} catch {
				n = "h23";
			}
			return E.set(e, n), n;
		}
		let D = /* @__PURE__ */ new Map();
		function an(e, t) {
			let n = `${e}|${t}`, r = D.get(n);
			if (!r) {
				let i = {
					hourCycle: t,
					hour: t === "h23" ? "2-digit" : "numeric",
					minute: "2-digit",
					second: "2-digit"
				};
				try {
					r = new Intl.DateTimeFormat(e, i);
				} catch {
					r = new Intl.DateTimeFormat("en", {
						...i,
						hourCycle: "h23",
						hour: "2-digit"
					});
				}
				D.set(n, r);
			}
			return r;
		}
		function on(e, t, n = /* @__PURE__ */ new Date(), r = "en") {
			if (isNaN(e.getTime())) return t;
			let i = t.match(/T\d{2}:\d{2}:\d{2}\.(\d+)/), a = i ? `.${i[1]}` : "", o = function(e) {
				let t = (e ?? "").trim().replace(/_/g, "-");
				return t === "" ? "en" : t;
			}(r), s = rn(o), c = an(o, s).formatToParts(e), l = (e) => c.find((t) => t.type === e)?.value ?? "", u = s === "h12" ? l("dayPeriod") : "", d = `${l("hour")}:${l("minute")}:${l("second")}${a}${u}`;
			return e.getFullYear() === n.getFullYear() && e.getMonth() === n.getMonth() && e.getDate() === n.getDate() ? d : `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")} ${d}`;
		}
		let sn = /^\[(?:DEBUG|INFO|WARNING|ERROR|CRITICAL|NOTICE|ALERT|EMERGENCY)\]\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:\.\d+)?\s+/i;
		function cn(e, t = "", n = !1, r = "en") {
			let i = e, a = e.replace(/\s+\[\]$/, ""), o = t;
			if (n) {
				let e = a.match(/^(\S+\.log)\s+/i);
				e && (o = w(e[1]), a = a.slice(e[0].length));
			}
			let s = NaN, c = "", l = a.match(/^\[([^\]]+)\]\s*/);
			if (l) {
				let e = l[1], t = new Date(e);
				isNaN(t.getTime()) ? c = e : (s = t.getTime(), c = on(t, e, /* @__PURE__ */ new Date(), r)), a = a.slice(l[0].length);
			}
			let u = "", d = null, f = a.match(/^([^.\s]+)\.(DEBUG|INFO|NOTICE|WARNING|ERROR|CRITICAL|ALERT|EMERGENCY):\s*/i);
			return f && (u = f[1], d = f[2].toLowerCase(), a = a.slice(f[0].length)), a = a.replace(sn, ""), d === null && u === "" && (d = tn(a)), {
				raw: i,
				timestamp: s,
				localTime: c,
				source: o,
				channel: u,
				level: d,
				message: a.trim()
			};
		}
		function O(e, t) {
			var n;
			let r = t ?? e.source;
			return `${r ? `${T(r)} ` : ""}${e.localTime ? `${T(e.localTime)} ` : ""}${e.channel ? `${function(e) {
				return `<span class="log-badge log-badge--channel">${T(e)}</span>`;
			}(e.channel)} ` : ""}${e.level ? `${n = e.level, `<span class="log-badge log-badge--${C[n] ?? "debug"}">${T(n.toUpperCase())}</span>`}: ` : ""}${e.message ? nn(e.message) : ""}`;
		}
		function k(e) {
			let t = 0x811c9dc5;
			for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
			return `${(t >>> 0).toString(36)}:${e.length}`;
		}
		let A = /* @__PURE__ */ new Map(), j = "", ln = c, M = l("apiBase", ""), N = l("phlixConfig", null), un = t(() => typeof M == "string" ? M : M?.value ?? ""), P = new ne(ln.client ?? new te({ baseUrl: un.value })), F = re(), I = m([]), L = m(""), R = m(200), z = m([]), dn = m(!1), B = m(!1), V = m(!0), H = m(null), U = m(null), W = m(null), G = null, er = oe(), tr = oe(), nr = t(() => I.value.length === 0 ? [{
			value: "",
			label: "(no log files)"
		}] : [{
			value: y,
			label: "All logs (combined)"
		}, ...I.value.map((e) => ({
			value: e.name,
			label: w(e.name)
		}))]), K = t(() => {
			let e = L.value === y, t = L.value && L.value !== "__all__" ? w(L.value) : "", n = /* @__PURE__ */ new Date(), r = `${n.getFullYear()}-${n.getMonth()}-${n.getDate()}`, i = N?.locale ?? "en", a = `${e ? "all" : "file"}|${t}|${r}|${i}`;
			a !== j && (A = /* @__PURE__ */ new Map(), j = a);
			let o = z.value.map((n) => {
				let r = A.get(n);
				if (r) return r;
				let a = cn(n, t, e, i), o = O(a), s = {
					info: a,
					single: o,
					fingerprint: k(o)
				};
				return A.size >= dt && A.clear(), A.set(n, s), s;
			}), s = [], c = /* @__PURE__ */ new Map(), l = (e, t) => {
				let n = t === void 0, r = n ? e.single : O(e.info, t), i = n ? e.fingerprint : k(r), a = c.get(i) ?? 0;
				c.set(i, a + 1), s.push({
					level: e.info.level,
					content: r,
					key: a === 0 ? i : `${i}#${a}`
				});
			}, u = 0;
			for (; u < o.length;) {
				let e = o[u];
				if (Number.isNaN(e.info.timestamp) && e.info.source === "") {
					l(e), u++;
					continue;
				}
				let t = [e], n = /* @__PURE__ */ new Set([e.info.source]), r = e.info.timestamp, i = u + 1;
				for (; i < o.length;) {
					let a = o[i];
					if (Math.abs(a.info.timestamp - r) <= 1e3 && a.info.message === e.info.message && !n.has(a.info.source)) t.push(a), n.add(a.info.source), r = a.info.timestamp, i++;
					else break;
				}
				t.length === 1 ? l(e) : l(e, [...new Set(t.map((e) => e.info.source))].sort().join(", ")), u = i;
			}
			return s;
		}), rr = t(() => b.map((e) => ({
			value: e,
			label: String(e)
		})));
		async function ir() {
			V.value = !0, H.value = null, await er.run(() => P.list(), {
				apply: (e) => {
					I.value = e, e.length > 0 && L.value === "" && (L.value = y), L.value !== "" && L.value !== "__all__" && !e.some((e) => e.name === L.value) && (L.value = y);
				},
				fail: (e) => {
					H.value = ae(e, "Couldn’t list logs.", N?.locale), F.error(H.value);
				},
				settle: () => {
					V.value = !1;
				}
			});
		}
		let q = m(null), J = 0, Y = m("");
		async function X(e = !1) {
			let t = L.value;
			if (t === "") return;
			let n = R.value;
			B.value = !0, await tr.run(async () => t === "__all__" ? P.tailAll(n) : P.tail(t, n), {
				apply: (e) => {
					let t = new Set(z.value), n = 0;
					for (let r of e.lines) t.has(r) || n++;
					z.value = e.lines, dn.value = e.truncated, U.value = null, q.value = null, J = 0, Y.value = n > 0 && t.size > 0 ? `${n} new ${ie(n, {
						one: "line",
						other: "lines"
					})}` : "", u(() => {
						W.value && (W.value.scrollTop = W.value.scrollHeight);
					});
				},
				fail: (t) => {
					let n = ae(t, S, N?.locale);
					z.value.length === 0 && (U.value = n), q.value = (/* @__PURE__ */ new Date()).toLocaleTimeString(), (e || J === 0) && F.error(n), J++;
				},
				settle: () => {
					B.value = !1;
				}
			});
		}
		function Z() {
			G !== null && (clearInterval(G), G = null);
		}
		function ar() {
			Z(), $.value && L.value !== "" && (G = setInterval(() => void X(), ut));
		}
		function Q() {
			document.hidden ? Z() : ar();
		}
		let $ = m(!1);
		return _([L, R], () => void X()), _([
			$,
			L,
			R
		], ar), f(() => {
			ir(), document.addEventListener("visibilitychange", Q);
		}), d(() => {
			Z(), document.removeEventListener("visibilitychange", Q);
		}), (t, c) => (p(), i("section", tt, [
			c[12] ||= a("header", { class: "admin-logs__head" }, [a("h1", {
				id: "logs-heading",
				class: "admin-logs__title"
			}, "Logs")], -1),
			s(ce, {
				links: g(le).logs.links,
				details: g(le).logs.details
			}, {
				default: v(() => [...c[5] ||= [
					o(" Read the server's log files to troubleshoot problems. Pick a file with the ", -1),
					a("strong", null, "File", -1),
					o(" menu (or ", -1),
					a("strong", null, "All logs", -1),
					o(" to merge them), set how many recent lines to show with ", -1),
					a("strong", null, "Lines", -1),
					o(", and press ", -1),
					a("strong", null, "Refresh", -1),
					o(" to reload. Turn on ", -1),
					a("strong", null, "Auto-refresh", -1),
					o(" to keep the newest entries streaming in every few seconds. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("div", nt, [
				a("label", rt, [c[6] ||= a("span", { class: "admin-logs__label" }, "File", -1), s(se, {
					modelValue: L.value,
					"onUpdate:modelValue": c[0] ||= (e) => L.value = e,
					options: nr.value,
					label: "Log file"
				}, null, 8, ["modelValue", "options"])]),
				a("label", it, [c[7] ||= a("span", { class: "admin-logs__label" }, "Lines", -1), s(se, {
					"model-value": R.value,
					options: rr.value,
					label: "Line count",
					"onUpdate:modelValue": c[1] ||= (e) => R.value = Number(e)
				}, null, 8, ["model-value", "options"])]),
				s(x, {
					variant: "outline",
					size: "sm",
					loading: B.value,
					disabled: L.value === "",
					onClick: c[2] ||= () => void X(!0)
				}, {
					default: v(() => [...c[8] ||= [o(" Refresh ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]),
				s(ue, {
					modelValue: $.value,
					"onUpdate:modelValue": c[3] ||= (e) => $.value = e,
					label: "Auto-refresh (5s)",
					class: "admin-logs__toggle"
				}, null, 8, ["modelValue"])
			]),
			q.value ? (p(), i("p", at, " Last update failed at " + h(q.value) + " — showing the most recent successful read. ", 1)) : r("", !0),
			Y.value ? (p(), i("p", ot, h(Y.value), 1)) : r("", !0),
			dn.value ? (p(), i("p", st, " Showing the most recent " + h(R.value) + " lines (" + h(L.value === g("__all__") ? "more lines available across files" : "file is larger") + "). ", 1)) : r("", !0),
			(V.value || B.value) && z.value.length === 0 ? (p(), i("div", ct, [s(de, {
				variant: "text",
				lines: 8
			})])) : H.value ? (p(), n(et, {
				key: 4,
				icon: "alert",
				title: "Couldn’t load log files",
				description: H.value,
				role: "alert"
			}, {
				actions: v(() => [s(x, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: ir
				}, {
					default: v(() => [...c[9] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : U.value ? (p(), n(et, {
				key: 5,
				icon: "alert",
				title: S,
				description: U.value && U.value !== S ? U.value : void 0,
				role: "alert"
			}, {
				actions: v(() => [s(x, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[4] ||= () => void X(!0)
				}, {
					default: v(() => [...c[10] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (p(), i("pre", {
				key: 6,
				ref_key: "preEl",
				ref: W,
				class: "admin-logs__output",
				"data-testid": "logs-output"
			}, [K.value.length === 0 ? (p(), i(e, { key: 0 }, [o("(no output)")], 64)) : (p(!0), i(e, { key: 1 }, ee(K.value, (t) => (p(), i(e, { key: t.key }, [a("span", { innerHTML: t.content }, null, 8, lt), c[11] ||= o("\n", -1)], 64))), 128))], 512))
		]));
	}
}), [["__scopeId", "data-v-b73983c2"]]);
export { C as default };

//# sourceMappingURL=LogsPage-C533Ovq-.js.map