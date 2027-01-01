import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, nextTick as u, onBeforeUnmount as d, onMounted as f, openBlock as p, ref as m, renderList as ee, toDisplayString as h, unref as g, watch as te, withCtx as _ } from "vue";
import { t as ne } from "./client-C42mtboM.js";
import { n as re, t as v } from "./logs-Bofu-Lar.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { c as ae, o as oe } from "./messages-CKz8WYxI.js";
import { r as y } from "./wireErrors-Cr0wKtAT.js";
import { t as se } from "./useSequencedFetch-CL2OpUsD.js";
import { n as ce } from "./useMessages-Br-x7cJ8.js";
import { t as le } from "./Select-D-dsGxNW.js";
import { t as ue } from "./Input-BVLaI22y.js";
import { t as de } from "./Chip-CTQ2b8RS.js";
import { t as et } from "./PageHint-BNJy7G0I.js";
import { t as tt } from "./helpLinks-CN9XVFOD.js";
import { t as nt } from "./Switch-CqohTSce.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as rt } from "./Skeleton-BYvmo4Wh.js";
import { t as x } from "./EmptyState-C0b6xKuh.js";
import { t as it } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/LogsPage.vue?vue&type=script&setup=true&lang.ts
var at = {
	class: "admin-logs",
	"aria-labelledby": "logs-heading"
}, ot = { class: "admin-logs__controls" }, st = { class: "admin-logs__field" }, ct = { class: "admin-logs__field" }, lt = { class: "admin-logs__filterbar" }, ut = ["aria-label"], dt = { class: "admin-logs__label" }, en = { class: "admin-logs__chips" }, tn = {
	key: 0,
	class: "admin-logs__filtered",
	"data-testid": "logs-filtered-count"
}, nn = {
	key: 1,
	class: "admin-logs__poll-error",
	role: "status"
}, rn = {
	key: 2,
	class: "admin-logs__update",
	role: "status",
	"data-testid": "logs-update-note"
}, an = {
	key: 4,
	class: "admin-logs__truncated",
	role: "note"
}, on = {
	key: 5,
	class: "admin-logs__loading",
	"aria-hidden": "true"
}, sn = ["innerHTML"], cn = 5e3, ln = 6e3, S = "Couldn’t read log", un = 40, C = /*#__PURE__*/ it(/* @__PURE__ */ c({
	__name: "LogsPage",
	props: { client: {} },
	setup(c) {
		let it = [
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
		}, dn = [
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
		function er(e) {
			let t = e.slice(0, 100);
			for (let [e, n] of dn) if (n.test(t)) return e;
			return null;
		}
		function tr(e) {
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
		let nr = /* @__PURE__ */ new Map();
		function rr(e) {
			let t = nr.get(e);
			if (t) return t;
			let n = "h23";
			if (e !== "en") try {
				let t = new Intl.DateTimeFormat(e, { hour: "numeric" }).resolvedOptions().hourCycle;
				n = t === "h11" || t === "h12" ? "h12" : "h23";
			} catch {
				n = "h23";
			}
			return nr.set(e, n), n;
		}
		let ir = /* @__PURE__ */ new Map();
		function ar(e, t) {
			let n = `${e}|${t}`, r = ir.get(n);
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
				ir.set(n, r);
			}
			return r;
		}
		function or(e, t, n = /* @__PURE__ */ new Date(), r = "en") {
			if (isNaN(e.getTime())) return t;
			let i = t.match(/T\d{2}:\d{2}:\d{2}\.(\d+)/), a = i ? `.${i[1]}` : "", o = function(e) {
				let t = (e ?? "").trim().replace(/_/g, "-");
				return t === "" ? "en" : t;
			}(r), s = rr(o), c = ar(o, s).formatToParts(e), l = (e) => c.find((t) => t.type === e)?.value ?? "", u = s === "h12" ? l("dayPeriod") : "", d = `${l("hour")}:${l("minute")}:${l("second")}${a}${u}`;
			return e.getFullYear() === n.getFullYear() && e.getMonth() === n.getMonth() && e.getDate() === n.getDate() ? d : `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")} ${d}`;
		}
		let sr = /^\[(?:DEBUG|INFO|WARNING|ERROR|CRITICAL|NOTICE|ALERT|EMERGENCY)\]\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:\.\d+)?\s+/i;
		function cr(e, t = "", n = !1, r = "en") {
			let i = e, a = e.replace(/\s+\[\]$/, ""), o = t;
			if (n) {
				let e = a.match(/^(\S+\.log)\s+/i);
				e && (o = w(e[1]), a = a.slice(e[0].length));
			}
			let s = NaN, c = "", l = a.match(/^\[([^\]]+)\]\s*/);
			if (l) {
				let e = l[1], t = new Date(e);
				isNaN(t.getTime()) ? c = e : (s = t.getTime(), c = or(t, e, /* @__PURE__ */ new Date(), r)), a = a.slice(l[0].length);
			}
			let u = "", d = null, f = a.match(/^([^.\s]+)\.(DEBUG|INFO|NOTICE|WARNING|ERROR|CRITICAL|ALERT|EMERGENCY):\s*/i);
			return f && (u = f[1], d = f[2].toLowerCase(), a = a.slice(f[0].length)), a = a.replace(sr, ""), d === null && u === "" && (d = er(a)), {
				raw: i,
				timestamp: s,
				localTime: c,
				source: o,
				channel: u,
				level: d,
				message: a.trim()
			};
		}
		function lr(e, t) {
			var n;
			let r = t ?? e.source;
			return `${r ? `${T(r)} ` : ""}${e.localTime ? `${T(e.localTime)} ` : ""}${e.channel ? `${function(e) {
				return `<span class="log-badge log-badge--channel">${T(e)}</span>`;
			}(e.channel)} ` : ""}${e.level ? `${n = e.level, `<span class="log-badge log-badge--${C[n] ?? "debug"}">${T(n.toUpperCase())}</span>`}: ` : ""}${e.message ? tr(e.message) : ""}`;
		}
		function ur(e, t) {
			return [
				t ?? e.source,
				e.localTime,
				e.channel,
				e.level ?? "",
				e.message
			].filter((e) => e !== "").join(" ");
		}
		function dr(e) {
			let t = 0x811c9dc5;
			for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
			return `${(t >>> 0).toString(36)}:${e.length}`;
		}
		let E = /* @__PURE__ */ new Map(), ei = "", ti = c, D = l("apiBase", ""), O = l("phlixConfig", null), ni = t(() => typeof D == "string" ? D : D?.value ?? ""), k = new re(ti.client ?? new ne({ baseUrl: ni.value })), ri = ie(), { t: A } = ce(), j = m([]), M = m(""), N = m(200), P = m([]), ii = m(!1), F = m(!1), I = m(!0), L = m(null), R = m(null), z = m(null), B = null, V = m(0), ai = null;
		function oi(e) {
			return e.scrollHeight - e.scrollTop - e.clientHeight <= un;
		}
		function si() {
			z.value && oi(z.value) && (V.value = 0);
		}
		function ci() {
			z.value && (z.value.scrollTop = z.value.scrollHeight), V.value = 0;
		}
		let li = se(), ui = se(), di = t(() => j.value.length === 0 ? [{
			value: "",
			label: "(no log files)"
		}] : [{
			value: v,
			label: "All logs (combined)"
		}, ...j.value.map((e) => ({
			value: e.name,
			label: w(e.name)
		}))]);
		function ea() {
			let e = M.value === v, t = M.value && M.value !== "__all__" ? w(M.value) : "", n = /* @__PURE__ */ new Date(), r = `${n.getFullYear()}-${n.getMonth()}-${n.getDate()}`, i = O?.locale ?? "en";
			return {
				isCombined: e,
				fallbackSource: t,
				localeKey: i,
				context: `${e ? "all" : "file"}|${t}|${r}|${i}`
			};
		}
		function ta(e) {
			let { isCombined: t, fallbackSource: n, localeKey: r, context: i } = ea();
			i !== ei && (E = /* @__PURE__ */ new Map(), ei = i);
			let a = E.get(e);
			if (a) return a;
			let o = cr(e, n, t, r), s = lr(o), c = {
				info: o,
				single: s,
				plain: ur(o),
				fingerprint: dr(s)
			};
			return E.size >= ln && E.clear(), E.set(e, c), c;
		}
		let H = t(() => {
			let e = P.value.map(ta), t = [], n = /* @__PURE__ */ new Map(), r = (e, r) => {
				let i = r === void 0, a = i ? e.single : lr(e.info, r), o = i ? e.plain : ur(e.info, r), s = i ? e.fingerprint : dr(a), c = n.get(s) ?? 0;
				n.set(s, c + 1), t.push({
					level: e.info.level,
					content: a,
					text: o,
					key: c === 0 ? s : `${s}#${c}`
				});
			}, i = 0;
			for (; i < e.length;) {
				let t = e[i];
				if (Number.isNaN(t.info.timestamp) && t.info.source === "") {
					r(t), i++;
					continue;
				}
				let n = [t], a = /* @__PURE__ */ new Set([t.info.source]), o = t.info.timestamp, s = i + 1;
				for (; s < e.length;) {
					let r = e[s];
					if (Math.abs(r.info.timestamp - o) <= 1e3 && r.info.message === t.info.message && !a.has(r.info.source)) n.push(r), a.add(r.info.source), o = r.info.timestamp, s++;
					else break;
				}
				n.length === 1 ? r(t) : r(t, [...new Set(n.map((e) => e.info.source))].sort().join(", ")), i = s;
			}
			return t;
		}), na = t(() => it.map((e) => ({
			value: e,
			label: String(e)
		}))), U = m(""), W = m(/* @__PURE__ */ new Set()), ra = [...new Set(Object.values(C))], ia = t(() => U.value.trim().toLowerCase()), G = t(() => ia.value !== "" || W.value.size > 0);
		function aa(e, t) {
			if (W.value.size > 0 && (e === null || !W.value.has(C[e]))) return !1;
			let n = ia.value;
			return n === "" || t.toLowerCase().includes(n);
		}
		let K = t(() => G.value ? H.value.filter((e) => aa(e.level, e.text)) : H.value);
		function oa() {
			U.value = "", W.value = /* @__PURE__ */ new Set();
		}
		async function sa() {
			I.value = !0, L.value = null, await li.run(() => k.list(), {
				apply: (e) => {
					j.value = e, e.length > 0 && M.value === "" && (M.value = v), M.value !== "" && M.value !== "__all__" && !e.some((e) => e.name === M.value) && (M.value = v);
				},
				fail: (e) => {
					L.value = y(e, "Couldn’t list logs.", O?.locale), ri.error(L.value);
				},
				settle: () => {
					I.value = !1;
				}
			});
		}
		let q = m(null), J = 0, Y = m("");
		async function X(e = !1) {
			let t = M.value;
			if (t === "") return;
			let n = N.value;
			F.value = !0, await ui.run(async () => t === "__all__" ? k.tailAll(n) : k.tail(t, n), {
				apply: (e) => {
					let r = `${t}|${n}`, i = r !== ai;
					ai = r;
					let a = new Set(P.value), o = 0, s = 0;
					for (let t of e.lines) {
						if (a.has(t)) continue;
						o++;
						let e = ta(t);
						aa(e.info.level, e.plain) && s++;
					}
					(o > 0 || i) && (P.value = e.lines), ii.value = e.truncated, R.value = null, q.value = null, J = 0, Y.value = s > 0 && a.size > 0 ? `${s} new ${oe(s, {
						one: "line",
						other: "lines"
					})}` : "";
					let c = z.value;
					i || c === null || oi(c) ? (V.value = 0, u(() => {
						z.value && (z.value.scrollTop = z.value.scrollHeight);
					})) : V.value += s;
				},
				fail: (t) => {
					let n = y(t, S, O?.locale);
					P.value.length === 0 && (R.value = n), q.value = (/* @__PURE__ */ new Date()).toLocaleTimeString(), (e || J === 0) && ri.error(n), J++;
				},
				settle: () => {
					F.value = !1;
				}
			});
		}
		function Z() {
			B !== null && (clearInterval(B), B = null);
		}
		function ca() {
			Z(), $.value && M.value !== "" && (B = setInterval(() => void X(), cn));
		}
		function Q() {
			document.hidden ? Z() : ca();
		}
		let $ = m(!1);
		return te([M, N], () => void X()), te([
			$,
			M,
			N
		], ca), f(() => {
			sa(), document.addEventListener("visibilitychange", Q);
		}), d(() => {
			Z(), document.removeEventListener("visibilitychange", Q);
		}), (t, c) => (p(), i("section", at, [
			c[13] ||= a("header", { class: "admin-logs__head" }, [a("h1", {
				id: "logs-heading",
				class: "admin-logs__title"
			}, "Logs")], -1),
			s(et, {
				links: g(tt).logs.links,
				details: g(tt).logs.details
			}, {
				default: _(() => [...c[6] ||= [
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
			a("div", ot, [
				a("label", st, [c[7] ||= a("span", { class: "admin-logs__label" }, "File", -1), s(le, {
					modelValue: M.value,
					"onUpdate:modelValue": c[0] ||= (e) => M.value = e,
					options: di.value,
					label: "Log file"
				}, null, 8, ["modelValue", "options"])]),
				a("label", ct, [c[8] ||= a("span", { class: "admin-logs__label" }, "Lines", -1), s(le, {
					"model-value": N.value,
					options: na.value,
					label: "Line count",
					"onUpdate:modelValue": c[1] ||= (e) => N.value = Number(e)
				}, null, 8, ["model-value", "options"])]),
				s(b, {
					variant: "outline",
					size: "sm",
					loading: F.value,
					disabled: M.value === "",
					onClick: c[2] ||= () => void X(!0)
				}, {
					default: _(() => [...c[9] ||= [o(" Refresh ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]),
				s(nt, {
					modelValue: $.value,
					"onUpdate:modelValue": c[3] ||= (e) => $.value = e,
					label: "Auto-refresh (5s)",
					class: "admin-logs__toggle"
				}, null, 8, ["modelValue"])
			]),
			a("div", lt, [s(ue, {
				modelValue: U.value,
				"onUpdate:modelValue": c[4] ||= (e) => U.value = e,
				class: "admin-logs__filter-field",
				"data-testid": "logs-filter-text",
				label: g(A)("admin.logs.filterLabel"),
				placeholder: g(A)("admin.logs.filterPlaceholder")
			}, null, 8, [
				"modelValue",
				"label",
				"placeholder"
			]), a("div", {
				class: "admin-logs__levels",
				role: "group",
				"aria-label": g(A)("admin.logs.levelsLabel")
			}, [a("span", dt, h(g(A)("admin.logs.levelsLabel")), 1), a("div", en, [(p(), i(e, null, ee(ra, (e) => s(de, {
				key: e,
				selected: W.value.has(e),
				"aria-label": g(A)("admin.logs.levelChip", { level: e.toUpperCase() }),
				"onUpdate:selected": () => function(e) {
					let t = new Set(W.value);
					t.has(e) ? t.delete(e) : t.add(e), W.value = t;
				}(e)
			}, {
				default: _(() => [o(h(e.toUpperCase()), 1)]),
				_: 2
			}, 1032, [
				"selected",
				"aria-label",
				"onUpdate:selected"
			])), 64))])], 8, ut)]),
			G.value ? (p(), i("p", tn, h(g(A)("admin.logs.filteredCount", {
				shown: K.value.length,
				total: H.value.length
			})), 1)) : r("", !0),
			q.value ? (p(), i("p", nn, " Last update failed at " + h(q.value) + " — showing the most recent successful read. ", 1)) : r("", !0),
			Y.value ? (p(), i("p", rn, h(Y.value), 1)) : r("", !0),
			V.value > 0 ? (p(), n(b, {
				key: 3,
				class: "admin-logs__jump",
				variant: "outline",
				size: "sm",
				"left-icon": "arrow-down",
				"data-testid": "logs-jump-latest",
				onClick: ci
			}, {
				default: _(() => [o(" Jump to latest (" + h(V.value) + " new " + h(g(oe)(V.value, {
					one: "line",
					other: "lines"
				})) + ") ", 1)]),
				_: 1
			})) : r("", !0),
			ii.value ? (p(), i("p", an, " Showing the most recent " + h(g(ae)(N.value, "line", "lines")) + " (" + h(M.value === g("__all__") ? "more lines available across files" : "file is larger") + "). ", 1)) : r("", !0),
			(I.value || F.value) && P.value.length === 0 ? (p(), i("div", on, [s(rt, {
				variant: "text",
				lines: 8
			})])) : L.value ? (p(), n(x, {
				key: 6,
				icon: "alert",
				title: "Couldn’t load log files",
				description: L.value,
				role: "alert"
			}, {
				actions: _(() => [s(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: sa
				}, {
					default: _(() => [...c[10] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : R.value ? (p(), n(x, {
				key: 7,
				icon: "alert",
				title: S,
				description: R.value && R.value !== S ? R.value : void 0,
				role: "alert"
			}, {
				actions: _(() => [s(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[5] ||= () => void X(!0)
				}, {
					default: _(() => [...c[11] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : G.value && K.value.length === 0 && H.value.length > 0 ? (p(), n(x, {
				key: 8,
				icon: "search",
				"data-testid": "logs-filter-empty",
				title: g(A)("admin.logs.noMatchesTitle"),
				description: g(A)("admin.logs.noMatchesHint")
			}, {
				actions: _(() => [s(b, {
					variant: "solid",
					size: "sm",
					"data-testid": "logs-clear-filter-empty",
					onClick: oa
				}, {
					default: _(() => [o(h(g(A)("admin.logs.clearFilters")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : (p(), i("pre", {
				key: 9,
				ref_key: "preEl",
				ref: z,
				class: "admin-logs__output",
				"data-testid": "logs-output",
				onScroll: si
			}, [K.value.length === 0 ? (p(), i(e, { key: 0 }, [o("(no output)")], 64)) : (p(!0), i(e, { key: 1 }, ee(K.value, (t) => (p(), i(e, { key: t.key }, [a("span", { innerHTML: t.content }, null, 8, sn), c[12] ||= o("\n", -1)], 64))), 128))], 544))
		]));
	}
}), [["__scopeId", "data-v-684be670"]]);
export { C as default };

//# sourceMappingURL=LogsPage-DxwPK_l_.js.map