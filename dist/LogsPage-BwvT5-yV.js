import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, nextTick as u, onBeforeUnmount as d, onMounted as ee, openBlock as f, ref as p, renderList as te, toDisplayString as m, unref as h, watch as g, withCtx as _ } from "vue";
import { t as ne } from "./client-QmEItb09.js";
import { n as re, t as v } from "./logs-C9FVJiFT.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { f as y, o as ae } from "./messages-DNOvS52D.js";
import { r as b } from "./wireErrors-CahVLVZN.js";
import { t as x } from "./useSequencedFetch-CL2OpUsD.js";
import { t as oe } from "./Select-DVeoh14h.js";
import { t as se } from "./PageHint-CjVXuhQ7.js";
import { t as S } from "./helpLinks-CN9XVFOD.js";
import { t as ce } from "./Switch-DVaqt9p5.js";
import { t as C } from "./Button-BPdIqb1d.js";
import { t as le } from "./Skeleton-DcwNpP2V.js";
import { t as w } from "./EmptyState-0x_3GxOz.js";
// src/pages/admin/LogsPage.vue?vue&type=script&setup=true&lang.ts
var ue = {
	class: "admin-logs",
	"aria-labelledby": "logs-heading"
}, de = { class: "admin-logs__controls" }, et = { class: "admin-logs__field" }, tt = { class: "admin-logs__field" }, nt = {
	key: 0,
	class: "admin-logs__poll-error",
	role: "status"
}, rt = {
	key: 1,
	class: "admin-logs__update",
	role: "status",
	"data-testid": "logs-update-note"
}, it = {
	key: 2,
	class: "admin-logs__truncated",
	role: "note"
}, at = {
	key: 3,
	class: "admin-logs__loading",
	"aria-hidden": "true"
}, ot = ["innerHTML"], st = 5e3, ct = 6e3, T = "Couldn’t read log", E = /*#__PURE__*/ y(/* @__PURE__ */ c({
	__name: "LogsPage",
	props: { client: {} },
	setup(c) {
		let y = [
			200,
			500,
			1e3,
			2e3
		], E = {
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
		function D(e) {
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
				n += O(e.slice(r, i.index));
				let t;
				t = i[3].startsWith("\"") ? `<span class="json-string">${O(i[3])}</span>` : i[3] === "true" || i[3] === "false" ? `<span class="json-boolean">${O(i[3])}</span>` : i[3] === "null" ? `<span class="json-null">${O(i[3])}</span>` : `<span class="json-number">${O(i[3])}</span>`, n += `<span class="json-key">${O(i[1])}</span>` + t, r = i.index + i[0].length;
			}
			return n += O(e.slice(r));
		}
		function O(e) {
			return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
		}
		function en(e, t, n = /* @__PURE__ */ new Date()) {
			if (isNaN(e.getTime())) return t;
			let r = t.match(/T\d{2}:\d{2}:\d{2}\.(\d+)/), i = r ? `.${r[1]}` : "", a = e.getHours() >= 12 ? "PM" : "AM", o = `${e.getHours() % 12 || 12}:${String(e.getMinutes()).padStart(2, "0")}:${String(e.getSeconds()).padStart(2, "0")}${i}${a}`;
			return e.getFullYear() === n.getFullYear() && e.getMonth() === n.getMonth() && e.getDate() === n.getDate() ? o : `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")} ${o}`;
		}
		let tn = /^\[(?:DEBUG|INFO|WARNING|ERROR|CRITICAL|NOTICE|ALERT|EMERGENCY)\]\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:\.\d+)?\s+/i;
		function nn(e, t = "", n = !1) {
			let r = e, i = e.replace(/\s+\[\]$/, ""), a = t;
			if (n) {
				let e = i.match(/^(\S+\.log)\s+/i);
				e && (a = D(e[1]), i = i.slice(e[0].length));
			}
			let o = NaN, s = "", c = i.match(/^\[([^\]]+)\]\s*/);
			if (c) {
				let e = c[1], t = new Date(e);
				isNaN(t.getTime()) ? s = e : (o = t.getTime(), s = en(t, e)), i = i.slice(c[0].length);
			}
			let l = "", u = null, d = i.match(/^([^.\s]+)\.(DEBUG|INFO|NOTICE|WARNING|ERROR|CRITICAL|ALERT|EMERGENCY):\s*/i);
			return d && (l = d[1], u = d[2].toLowerCase(), i = i.slice(d[0].length)), i = i.replace(tn, ""), u === null && l === "" && (u = ut(i)), {
				raw: r,
				timestamp: o,
				localTime: s,
				source: a,
				channel: l,
				level: u,
				message: i.trim()
			};
		}
		function rn(e, t) {
			var n;
			let r = t ?? e.source;
			return `${r ? `${O(r)} ` : ""}${e.localTime ? `${O(e.localTime)} ` : ""}${e.channel ? `${function(e) {
				return `<span class="log-badge log-badge--channel">${O(e)}</span>`;
			}(e.channel)} ` : ""}${e.level ? `${n = e.level, `<span class="log-badge log-badge--${E[n] ?? "debug"}">${O(n.toUpperCase())}</span>`}: ` : ""}${e.message ? dt(e.message) : ""}`;
		}
		function an(e) {
			let t = 0x811c9dc5;
			for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
			return `${(t >>> 0).toString(36)}:${e.length}`;
		}
		let k = /* @__PURE__ */ new Map(), A = "", on = c, j = l("apiBase", ""), M = l("phlixConfig", null), sn = t(() => typeof j == "string" ? j : j?.value ?? ""), N = new re(on.client ?? new ne({ baseUrl: sn.value })), P = ie(), F = p([]), I = p(""), L = p(200), R = p([]), z = p(!1), B = p(!1), V = p(!0), H = p(null), U = p(null), W = p(null), G = null, cn = x(), ln = x(), un = t(() => F.value.length === 0 ? [{
			value: "",
			label: "(no log files)"
		}] : [{
			value: v,
			label: "All logs (combined)"
		}, ...F.value.map((e) => ({
			value: e.name,
			label: D(e.name)
		}))]), K = t(() => {
			let e = I.value === v, t = I.value && I.value !== "__all__" ? D(I.value) : "", n = /* @__PURE__ */ new Date(), r = `${n.getFullYear()}-${n.getMonth()}-${n.getDate()}`, i = `${e ? "all" : "file"}|${t}|${r}`;
			i !== A && (k = /* @__PURE__ */ new Map(), A = i);
			let a = R.value.map((n) => {
				let r = k.get(n);
				if (r) return r;
				let i = nn(n, t, e), a = rn(i), o = {
					info: i,
					single: a,
					fingerprint: an(a)
				};
				return k.size >= ct && k.clear(), k.set(n, o), o;
			}), o = [], s = /* @__PURE__ */ new Map(), c = (e, t) => {
				let n = t === void 0, r = n ? e.single : rn(e.info, t), i = n ? e.fingerprint : an(r), a = s.get(i) ?? 0;
				s.set(i, a + 1), o.push({
					level: e.info.level,
					content: r,
					key: a === 0 ? i : `${i}#${a}`
				});
			}, l = 0;
			for (; l < a.length;) {
				let e = a[l];
				if (Number.isNaN(e.info.timestamp) && e.info.source === "") {
					c(e), l++;
					continue;
				}
				let t = [e], n = /* @__PURE__ */ new Set([e.info.source]), r = e.info.timestamp, i = l + 1;
				for (; i < a.length;) {
					let o = a[i];
					if (Math.abs(o.info.timestamp - r) <= 1e3 && o.info.message === e.info.message && !n.has(o.info.source)) t.push(o), n.add(o.info.source), r = o.info.timestamp, i++;
					else break;
				}
				t.length === 1 ? c(e) : c(e, [...new Set(t.map((e) => e.info.source))].sort().join(", ")), l = i;
			}
			return o;
		}), dn = t(() => y.map((e) => ({
			value: e,
			label: String(e)
		})));
		async function q() {
			V.value = !0, H.value = null, await cn.run(() => N.list(), {
				apply: (e) => {
					F.value = e, e.length > 0 && I.value === "" && (I.value = v), I.value !== "" && I.value !== "__all__" && !e.some((e) => e.name === I.value) && (I.value = v);
				},
				fail: (e) => {
					H.value = b(e, "Couldn’t list logs.", M?.locale), P.error(H.value);
				},
				settle: () => {
					V.value = !1;
				}
			});
		}
		let J = p(null), Y = 0, X = p("");
		async function Z(e = !1) {
			let t = I.value;
			if (t === "") return;
			let n = L.value;
			B.value = !0, await ln.run(async () => t === "__all__" ? N.tailAll(n) : N.tail(t, n), {
				apply: (e) => {
					let t = new Set(R.value), n = 0;
					for (let r of e.lines) t.has(r) || n++;
					R.value = e.lines, z.value = e.truncated, U.value = null, J.value = null, Y = 0, X.value = n > 0 && t.size > 0 ? `${n} new ${ae(n, {
						one: "line",
						other: "lines"
					})}` : "", u(() => {
						W.value && (W.value.scrollTop = W.value.scrollHeight);
					});
				},
				fail: (t) => {
					let n = b(t, T, M?.locale);
					R.value.length === 0 && (U.value = n), J.value = (/* @__PURE__ */ new Date()).toLocaleTimeString(), (e || Y === 0) && P.error(n), Y++;
				},
				settle: () => {
					B.value = !1;
				}
			});
		}
		function Q() {
			G !== null && (clearInterval(G), G = null);
		}
		function er() {
			Q(), $.value && I.value !== "" && (G = setInterval(() => void Z(), st));
		}
		function tr() {
			document.hidden ? Q() : er();
		}
		let $ = p(!1);
		return g([I, L], () => void Z()), g([
			$,
			I,
			L
		], er), ee(() => {
			q(), typeof document < "u" && document.addEventListener("visibilitychange", tr);
		}), d(() => {
			Q(), typeof document < "u" && document.removeEventListener("visibilitychange", tr);
		}), (t, c) => (f(), i("section", ue, [
			c[12] ||= a("header", { class: "admin-logs__head" }, [a("h1", {
				id: "logs-heading",
				class: "admin-logs__title"
			}, "Logs")], -1),
			s(se, {
				links: h(S).logs.links,
				details: h(S).logs.details
			}, {
				default: _(() => [...c[5] ||= [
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
			a("div", de, [
				a("label", et, [c[6] ||= a("span", { class: "admin-logs__label" }, "File", -1), s(oe, {
					modelValue: I.value,
					"onUpdate:modelValue": c[0] ||= (e) => I.value = e,
					options: un.value,
					label: "Log file"
				}, null, 8, ["modelValue", "options"])]),
				a("label", tt, [c[7] ||= a("span", { class: "admin-logs__label" }, "Lines", -1), s(oe, {
					"model-value": L.value,
					options: dn.value,
					label: "Line count",
					"onUpdate:modelValue": c[1] ||= (e) => L.value = Number(e)
				}, null, 8, ["model-value", "options"])]),
				s(C, {
					variant: "outline",
					size: "sm",
					loading: B.value,
					disabled: I.value === "",
					onClick: c[2] ||= () => void Z(!0)
				}, {
					default: _(() => [...c[8] ||= [o(" Refresh ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]),
				s(ce, {
					modelValue: $.value,
					"onUpdate:modelValue": c[3] ||= (e) => $.value = e,
					label: "Auto-refresh (5s)",
					class: "admin-logs__toggle"
				}, null, 8, ["modelValue"])
			]),
			J.value ? (f(), i("p", nt, " Last update failed at " + m(J.value) + " — showing the most recent successful read. ", 1)) : r("", !0),
			X.value ? (f(), i("p", rt, m(X.value), 1)) : r("", !0),
			z.value ? (f(), i("p", it, " Showing the most recent " + m(L.value) + " lines (" + m(I.value === h("__all__") ? "more lines available across files" : "file is larger") + "). ", 1)) : r("", !0),
			(V.value || B.value) && R.value.length === 0 ? (f(), i("div", at, [s(le, {
				variant: "text",
				lines: 8
			})])) : H.value ? (f(), n(w, {
				key: 4,
				icon: "alert",
				title: "Couldn’t load log files",
				description: H.value
			}, {
				actions: _(() => [s(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: q
				}, {
					default: _(() => [...c[9] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : U.value ? (f(), n(w, {
				key: 5,
				icon: "alert",
				title: T,
				description: U.value && U.value !== T ? U.value : void 0
			}, {
				actions: _(() => [s(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[4] ||= () => void Z(!0)
				}, {
					default: _(() => [...c[10] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (f(), i("pre", {
				key: 6,
				ref_key: "preEl",
				ref: W,
				class: "admin-logs__output",
				"data-testid": "logs-output"
			}, [K.value.length === 0 ? (f(), i(e, { key: 0 }, [o("(no output)")], 64)) : (f(!0), i(e, { key: 1 }, te(K.value, (t) => (f(), i(e, { key: t.key }, [a("span", { innerHTML: t.content }, null, 8, ot), c[11] ||= o("\n", -1)], 64))), 128))], 512))
		]));
	}
}), [["__scopeId", "data-v-c1902c3c"]]);
export { E as default };

//# sourceMappingURL=LogsPage-BwvT5-yV.js.map