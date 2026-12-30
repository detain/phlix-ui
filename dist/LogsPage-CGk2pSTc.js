import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, nextTick as u, onBeforeUnmount as d, onMounted as f, openBlock as p, ref as m, renderList as ee, toDisplayString as h, unref as g, watch as _, withCtx as v } from "vue";
import { t as te } from "./client-C4QuD_p4.js";
import { n as ne, t as y } from "./logs-CvvF6uYs.js";
import { t as re } from "./useToastStore-C-q9iRWV.js";
import { o as ie } from "./messages-rwAML7s7.js";
import { r as b } from "./wireErrors-DDd5aW8l.js";
import { t as x } from "./useSequencedFetch-CL2OpUsD.js";
import { t as S } from "./Select-DfBH7ZJa.js";
import { t as ae } from "./PageHint-D_n8wNcD.js";
import { t as C } from "./helpLinks-CN9XVFOD.js";
import { t as oe } from "./Switch-BLSeq7yU.js";
import { t as w } from "./Button-CuF_qgrT.js";
import { t as se } from "./Skeleton-C0xAhLqP.js";
import { t as T } from "./EmptyState-CWbF6ybR.js";
import { n as E } from "./Icon-CkPyiVbe.js";
// src/pages/admin/LogsPage.vue?vue&type=script&setup=true&lang.ts
var ce = {
	class: "admin-logs",
	"aria-labelledby": "logs-heading"
}, le = { class: "admin-logs__controls" }, ue = { class: "admin-logs__field" }, de = { class: "admin-logs__field" }, et = {
	key: 0,
	class: "admin-logs__poll-error",
	role: "status"
}, tt = {
	key: 1,
	class: "admin-logs__update",
	role: "status",
	"data-testid": "logs-update-note"
}, nt = {
	key: 3,
	class: "admin-logs__truncated",
	role: "note"
}, rt = {
	key: 4,
	class: "admin-logs__loading",
	"aria-hidden": "true"
}, it = ["innerHTML"], at = 5e3, ot = 6e3, D = "Couldn’t read log", st = 40, ct = /*#__PURE__*/ E(/* @__PURE__ */ c({
	__name: "LogsPage",
	props: { client: {} },
	setup(c) {
		let E = [
			200,
			500,
			1e3,
			2e3
		], ct = {
			debug: "debug",
			info: "info",
			notice: "info",
			warning: "warning",
			error: "error",
			critical: "critical",
			alert: "critical",
			emergency: "critical"
		}, lt = [
			["critical", /\b(critical|crit|alert|emerg)\b/i],
			["error", /\b(error|err)\b/i],
			["warning", /\b(warning|warn)\b/i],
			["notice", /\bnotice\b/i],
			["info", /\binfo\b/i],
			["debug", /\bdebug\b/i]
		];
		function O(e) {
			return e.replace(/[.-]\d{4}-\d{2}-\d{2}\.log$/, "");
		}
		function ut(e) {
			let t = e.slice(0, 100);
			for (let [e, n] of lt) if (n.test(t)) return e;
			return null;
		}
		function dt(e) {
			let t = /("([^"]+)":\s*)("(?:[^"\\]|\\.)*"|\d+\.?\d*|true|false|null)/g, n = "", r = 0, i;
			for (; (i = t.exec(e)) !== null;) {
				n += k(e.slice(r, i.index));
				let t;
				t = i[3].startsWith("\"") ? `<span class="json-string">${k(i[3])}</span>` : i[3] === "true" || i[3] === "false" ? `<span class="json-boolean">${k(i[3])}</span>` : i[3] === "null" ? `<span class="json-null">${k(i[3])}</span>` : `<span class="json-number">${k(i[3])}</span>`, n += `<span class="json-key">${k(i[1])}</span>` + t, r = i.index + i[0].length;
			}
			return n += k(e.slice(r));
		}
		function k(e) {
			return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
		}
		let en = /* @__PURE__ */ new Map();
		function tn(e) {
			let t = en.get(e);
			if (t) return t;
			let n = "h23";
			if (e !== "en") try {
				let t = new Intl.DateTimeFormat(e, { hour: "numeric" }).resolvedOptions().hourCycle;
				n = t === "h11" || t === "h12" ? "h12" : "h23";
			} catch {
				n = "h23";
			}
			return en.set(e, n), n;
		}
		let nn = /* @__PURE__ */ new Map();
		function rn(e, t) {
			let n = `${e}|${t}`, r = nn.get(n);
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
				nn.set(n, r);
			}
			return r;
		}
		function an(e, t, n = /* @__PURE__ */ new Date(), r = "en") {
			if (isNaN(e.getTime())) return t;
			let i = t.match(/T\d{2}:\d{2}:\d{2}\.(\d+)/), a = i ? `.${i[1]}` : "", o = function(e) {
				let t = (e ?? "").trim().replace(/_/g, "-");
				return t === "" ? "en" : t;
			}(r), s = tn(o), c = rn(o, s).formatToParts(e), l = (e) => c.find((t) => t.type === e)?.value ?? "", u = s === "h12" ? l("dayPeriod") : "", d = `${l("hour")}:${l("minute")}:${l("second")}${a}${u}`;
			return e.getFullYear() === n.getFullYear() && e.getMonth() === n.getMonth() && e.getDate() === n.getDate() ? d : `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")} ${d}`;
		}
		let on = /^\[(?:DEBUG|INFO|WARNING|ERROR|CRITICAL|NOTICE|ALERT|EMERGENCY)\]\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:\.\d+)?\s+/i;
		function sn(e, t = "", n = !1, r = "en") {
			let i = e, a = e.replace(/\s+\[\]$/, ""), o = t;
			if (n) {
				let e = a.match(/^(\S+\.log)\s+/i);
				e && (o = O(e[1]), a = a.slice(e[0].length));
			}
			let s = NaN, c = "", l = a.match(/^\[([^\]]+)\]\s*/);
			if (l) {
				let e = l[1], t = new Date(e);
				isNaN(t.getTime()) ? c = e : (s = t.getTime(), c = an(t, e, /* @__PURE__ */ new Date(), r)), a = a.slice(l[0].length);
			}
			let u = "", d = null, f = a.match(/^([^.\s]+)\.(DEBUG|INFO|NOTICE|WARNING|ERROR|CRITICAL|ALERT|EMERGENCY):\s*/i);
			return f && (u = f[1], d = f[2].toLowerCase(), a = a.slice(f[0].length)), a = a.replace(on, ""), d === null && u === "" && (d = ut(a)), {
				raw: i,
				timestamp: s,
				localTime: c,
				source: o,
				channel: u,
				level: d,
				message: a.trim()
			};
		}
		function cn(e, t) {
			var n;
			let r = t ?? e.source;
			return `${r ? `${k(r)} ` : ""}${e.localTime ? `${k(e.localTime)} ` : ""}${e.channel ? `${function(e) {
				return `<span class="log-badge log-badge--channel">${k(e)}</span>`;
			}(e.channel)} ` : ""}${e.level ? `${n = e.level, `<span class="log-badge log-badge--${ct[n] ?? "debug"}">${k(n.toUpperCase())}</span>`}: ` : ""}${e.message ? dt(e.message) : ""}`;
		}
		function ln(e) {
			let t = 0x811c9dc5;
			for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
			return `${(t >>> 0).toString(36)}:${e.length}`;
		}
		let A = /* @__PURE__ */ new Map(), j = "", un = c, M = l("apiBase", ""), N = l("phlixConfig", null), dn = t(() => typeof M == "string" ? M : M?.value ?? ""), P = new ne(un.client ?? new te({ baseUrl: dn.value })), F = re(), I = m([]), L = m(""), R = m(200), z = m([]), B = m(!1), V = m(!1), H = m(!0), U = m(null), W = m(null), G = m(null), K = null, q = m(0), er = null;
		function tr(e) {
			return e.scrollHeight - e.scrollTop - e.clientHeight <= st;
		}
		function nr() {
			G.value && tr(G.value) && (q.value = 0);
		}
		function rr() {
			G.value && (G.value.scrollTop = G.value.scrollHeight), q.value = 0;
		}
		let ir = x(), ar = x(), or = t(() => I.value.length === 0 ? [{
			value: "",
			label: "(no log files)"
		}] : [{
			value: y,
			label: "All logs (combined)"
		}, ...I.value.map((e) => ({
			value: e.name,
			label: O(e.name)
		}))]), sr = t(() => {
			let e = L.value === y, t = L.value && L.value !== "__all__" ? O(L.value) : "", n = /* @__PURE__ */ new Date(), r = `${n.getFullYear()}-${n.getMonth()}-${n.getDate()}`, i = N?.locale ?? "en", a = `${e ? "all" : "file"}|${t}|${r}|${i}`;
			a !== j && (A = /* @__PURE__ */ new Map(), j = a);
			let o = z.value.map((n) => {
				let r = A.get(n);
				if (r) return r;
				let a = sn(n, t, e, i), o = cn(a), s = {
					info: a,
					single: o,
					fingerprint: ln(o)
				};
				return A.size >= ot && A.clear(), A.set(n, s), s;
			}), s = [], c = /* @__PURE__ */ new Map(), l = (e, t) => {
				let n = t === void 0, r = n ? e.single : cn(e.info, t), i = n ? e.fingerprint : ln(r), a = c.get(i) ?? 0;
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
		}), cr = t(() => E.map((e) => ({
			value: e,
			label: String(e)
		})));
		async function lr() {
			H.value = !0, U.value = null, await ir.run(() => P.list(), {
				apply: (e) => {
					I.value = e, e.length > 0 && L.value === "" && (L.value = y), L.value !== "" && L.value !== "__all__" && !e.some((e) => e.name === L.value) && (L.value = y);
				},
				fail: (e) => {
					U.value = b(e, "Couldn’t list logs.", N?.locale), F.error(U.value);
				},
				settle: () => {
					H.value = !1;
				}
			});
		}
		let J = m(null), Y = 0, X = m("");
		async function Z(e = !1) {
			let t = L.value;
			if (t === "") return;
			let n = R.value;
			V.value = !0, await ar.run(async () => t === "__all__" ? P.tailAll(n) : P.tail(t, n), {
				apply: (e) => {
					let r = `${t}|${n}`, i = r !== er;
					er = r;
					let a = new Set(z.value), o = 0;
					for (let t of e.lines) a.has(t) || o++;
					(o > 0 || i) && (z.value = e.lines), B.value = e.truncated, W.value = null, J.value = null, Y = 0, X.value = o > 0 && a.size > 0 ? `${o} new ${ie(o, {
						one: "line",
						other: "lines"
					})}` : "";
					let s = G.value;
					i || s === null || tr(s) ? (q.value = 0, u(() => {
						G.value && (G.value.scrollTop = G.value.scrollHeight);
					})) : q.value += o;
				},
				fail: (t) => {
					let n = b(t, D, N?.locale);
					z.value.length === 0 && (W.value = n), J.value = (/* @__PURE__ */ new Date()).toLocaleTimeString(), (e || Y === 0) && F.error(n), Y++;
				},
				settle: () => {
					V.value = !1;
				}
			});
		}
		function Q() {
			K !== null && (clearInterval(K), K = null);
		}
		function ur() {
			Q(), $.value && L.value !== "" && (K = setInterval(() => void Z(), at));
		}
		function dr() {
			document.hidden ? Q() : ur();
		}
		let $ = m(!1);
		return _([L, R], () => void Z()), _([
			$,
			L,
			R
		], ur), f(() => {
			lr(), document.addEventListener("visibilitychange", dr);
		}), d(() => {
			Q(), document.removeEventListener("visibilitychange", dr);
		}), (t, c) => (p(), i("section", ce, [
			c[12] ||= a("header", { class: "admin-logs__head" }, [a("h1", {
				id: "logs-heading",
				class: "admin-logs__title"
			}, "Logs")], -1),
			s(ae, {
				links: g(C).logs.links,
				details: g(C).logs.details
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
			a("div", le, [
				a("label", ue, [c[6] ||= a("span", { class: "admin-logs__label" }, "File", -1), s(S, {
					modelValue: L.value,
					"onUpdate:modelValue": c[0] ||= (e) => L.value = e,
					options: or.value,
					label: "Log file"
				}, null, 8, ["modelValue", "options"])]),
				a("label", de, [c[7] ||= a("span", { class: "admin-logs__label" }, "Lines", -1), s(S, {
					"model-value": R.value,
					options: cr.value,
					label: "Line count",
					"onUpdate:modelValue": c[1] ||= (e) => R.value = Number(e)
				}, null, 8, ["model-value", "options"])]),
				s(w, {
					variant: "outline",
					size: "sm",
					loading: V.value,
					disabled: L.value === "",
					onClick: c[2] ||= () => void Z(!0)
				}, {
					default: v(() => [...c[8] ||= [o(" Refresh ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]),
				s(oe, {
					modelValue: $.value,
					"onUpdate:modelValue": c[3] ||= (e) => $.value = e,
					label: "Auto-refresh (5s)",
					class: "admin-logs__toggle"
				}, null, 8, ["modelValue"])
			]),
			J.value ? (p(), i("p", et, " Last update failed at " + h(J.value) + " — showing the most recent successful read. ", 1)) : r("", !0),
			X.value ? (p(), i("p", tt, h(X.value), 1)) : r("", !0),
			q.value > 0 ? (p(), n(w, {
				key: 2,
				class: "admin-logs__jump",
				variant: "outline",
				size: "sm",
				"left-icon": "arrow-down",
				"data-testid": "logs-jump-latest",
				onClick: rr
			}, {
				default: v(() => [o(" Jump to latest (" + h(q.value) + " new " + h(g(ie)(q.value, {
					one: "line",
					other: "lines"
				})) + ") ", 1)]),
				_: 1
			})) : r("", !0),
			B.value ? (p(), i("p", nt, " Showing the most recent " + h(R.value) + " lines (" + h(L.value === g("__all__") ? "more lines available across files" : "file is larger") + "). ", 1)) : r("", !0),
			(H.value || V.value) && z.value.length === 0 ? (p(), i("div", rt, [s(se, {
				variant: "text",
				lines: 8
			})])) : U.value ? (p(), n(T, {
				key: 5,
				icon: "alert",
				title: "Couldn’t load log files",
				description: U.value,
				role: "alert"
			}, {
				actions: v(() => [s(w, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: lr
				}, {
					default: v(() => [...c[9] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : W.value ? (p(), n(T, {
				key: 6,
				icon: "alert",
				title: D,
				description: W.value && W.value !== D ? W.value : void 0,
				role: "alert"
			}, {
				actions: v(() => [s(w, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[4] ||= () => void Z(!0)
				}, {
					default: v(() => [...c[10] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (p(), i("pre", {
				key: 7,
				ref_key: "preEl",
				ref: G,
				class: "admin-logs__output",
				"data-testid": "logs-output",
				onScroll: nr
			}, [sr.value.length === 0 ? (p(), i(e, { key: 0 }, [o("(no output)")], 64)) : (p(!0), i(e, { key: 1 }, ee(sr.value, (t) => (p(), i(e, { key: t.key }, [a("span", { innerHTML: t.content }, null, 8, it), c[11] ||= o("\n", -1)], 64))), 128))], 544))
		]));
	}
}), [["__scopeId", "data-v-19138cbe"]]);
export { ct as default };

//# sourceMappingURL=LogsPage-CGk2pSTc.js.map