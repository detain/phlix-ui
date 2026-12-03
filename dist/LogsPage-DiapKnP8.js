import { F as e, t } from "./client-BnjOmKxh.js";
import { n, t as r } from "./logs-DKshLarq.js";
import { t as i } from "./useToastStore-C4gUSEOn.js";
import { f as a, o } from "./messages-Ca6dwCDv.js";
import { t as s } from "./Select-CP6rhuYs.js";
import { t as c } from "./PageHint-7S_d7nxC.js";
import { t as l } from "./helpLinks-3xhEuW25.js";
import { t as u } from "./Switch-BfBVqF_w.js";
import { t as d } from "./Button-Cw7aBDq5.js";
import { t as ee } from "./Skeleton-D_aTkTGr.js";
import { t as te } from "./EmptyState-Cz57Fqfn.js";
import { Fragment as f, computed as p, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as ne, nextTick as re, onBeforeUnmount as ie, onMounted as ae, openBlock as x, ref as S, renderList as oe, toDisplayString as C, unref as w, watch as T, withCtx as E } from "vue";
// src/pages/admin/LogsPage.vue?vue&type=script&setup=true&lang.ts
var se = {
	class: "admin-logs",
	"aria-labelledby": "logs-heading"
}, ce = { class: "admin-logs__controls" }, le = { class: "admin-logs__field" }, ue = { class: "admin-logs__field" }, de = {
	key: 0,
	class: "admin-logs__poll-error",
	role: "status"
}, fe = {
	key: 1,
	class: "admin-logs__update",
	role: "status",
	"data-testid": "logs-update-note"
}, pe = {
	key: 2,
	class: "admin-logs__truncated",
	role: "note"
}, me = {
	key: 3,
	class: "admin-logs__loading",
	"aria-hidden": "true"
}, he = ["innerHTML"], ge = 5e3, _e = 6e3, D = /*#__PURE__*/ a(/* @__PURE__ */ b({
	__name: "LogsPage",
	props: { client: {} },
	setup(a) {
		let b = [
			200,
			500,
			1e3,
			2e3
		], D = {
			debug: "debug",
			info: "info",
			notice: "info",
			warning: "warning",
			error: "error",
			critical: "critical",
			alert: "critical",
			emergency: "critical"
		}, ve = [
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
		function ye(e) {
			let t = e.slice(0, 100);
			for (let [e, n] of ve) if (n.test(t)) return e;
			return null;
		}
		function be(e) {
			return e.replace(/\s+\[\]$/, "");
		}
		function xe(e) {
			let t = /("([^"]+)":\s*)("(?:[^"\\]|\\.)*"|\d+\.?\d*|true|false|null)/g, n = "", r = 0, i;
			for (; (i = t.exec(e)) !== null;) {
				n += k(e.slice(r, i.index));
				let t;
				t = i[3].startsWith("\"") ? `<span class="json-string">${k(i[3])}</span>` : i[3] === "true" || i[3] === "false" ? `<span class="json-boolean">${k(i[3])}</span>` : i[3] === "null" ? `<span class="json-null">${k(i[3])}</span>` : `<span class="json-number">${k(i[3])}</span>`, n += `<span class="json-key">${k(i[1])}</span>` + t, r = i.index + i[0].length;
			}
			return n += k(e.slice(r)), n;
		}
		function k(e) {
			return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
		}
		function Se(e) {
			return `<span class="log-badge log-badge--${D[e] ?? "debug"}">${k(e.toUpperCase())}</span>`;
		}
		function Ce(e) {
			return `<span class="log-badge log-badge--channel">${k(e)}</span>`;
		}
		function we(e, t, n = /* @__PURE__ */ new Date()) {
			if (isNaN(e.getTime())) return t;
			let r = t.match(/T\d{2}:\d{2}:\d{2}\.(\d+)/), i = r ? `.${r[1]}` : "", a = e.getHours() >= 12 ? "PM" : "AM", o = `${e.getHours() % 12 || 12}:${String(e.getMinutes()).padStart(2, "0")}:${String(e.getSeconds()).padStart(2, "0")}${i}${a}`;
			return e.getFullYear() === n.getFullYear() && e.getMonth() === n.getMonth() && e.getDate() === n.getDate() ? o : `${`${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`} ${o}`;
		}
		let Te = /^\[(?:DEBUG|INFO|WARNING|ERROR|CRITICAL|NOTICE|ALERT|EMERGENCY)\]\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:\.\d+)?\s+/i;
		function Ee(e, t = "", n = !1) {
			let r = e, i = be(e), a = t;
			if (n) {
				let e = i.match(/^(\S+\.log)\s+/i);
				e && (a = O(e[1]), i = i.slice(e[0].length));
			}
			let o = NaN, s = "", c = i.match(/^\[([^\]]+)\]\s*/);
			if (c) {
				let e = c[1], t = new Date(e);
				isNaN(t.getTime()) ? s = e : (o = t.getTime(), s = we(t, e)), i = i.slice(c[0].length);
			}
			let l = "", u = null, d = i.match(/^([^.\s]+)\.(DEBUG|INFO|NOTICE|WARNING|ERROR|CRITICAL|ALERT|EMERGENCY):\s*/i);
			return d && (l = d[1], u = d[2].toLowerCase(), i = i.slice(d[0].length)), i = i.replace(Te, ""), u === null && l === "" && (u = ye(i)), {
				raw: r,
				timestamp: o,
				localTime: s,
				source: a,
				channel: l,
				level: u,
				message: i.trim()
			};
		}
		function De(e, t) {
			let n = t ?? e.source;
			return `${n ? `${k(n)} ` : ""}${e.localTime ? `${k(e.localTime)} ` : ""}${e.channel ? `${Ce(e.channel)} ` : ""}${e.level ? `${Se(e.level)}: ` : ""}${e.message ? xe(e.message) : ""}`;
		}
		function A(e) {
			let t = 2166136261;
			for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
			return `${(t >>> 0).toString(36)}:${e.length}`;
		}
		let j = /* @__PURE__ */ new Map(), M = "", Oe = a, N = ne("apiBase", ""), ke = p(() => typeof N == "string" ? N : N?.value ?? ""), P = new n(Oe.client ?? new t({ baseUrl: ke.value })), F = i(), I = S([]), L = S(""), R = S(200), z = S([]), B = S(!1), V = S(!1), H = S(!0), U = S(null), W = S(null), G = S(null), K = null, Ae = p(() => I.value.length === 0 ? [{
			value: "",
			label: "(no log files)"
		}] : [{
			value: r,
			label: "All logs (combined)"
		}, ...I.value.map((e) => ({
			value: e.name,
			label: O(e.name)
		}))]), q = p(() => {
			let e = L.value === r, t = L.value && L.value !== "__all__" ? O(L.value) : "", n = /* @__PURE__ */ new Date(), i = `${n.getFullYear()}-${n.getMonth()}-${n.getDate()}`, a = `${e ? "all" : "file"}|${t}|${i}`;
			a !== M && (j = /* @__PURE__ */ new Map(), M = a);
			let o = z.value.map((n) => {
				let r = j.get(n);
				if (r) return r;
				let i = Ee(n, t, e), a = De(i), o = {
					info: i,
					single: a,
					fingerprint: A(a)
				};
				return j.size >= _e && j.clear(), j.set(n, o), o;
			}), s = [], c = /* @__PURE__ */ new Map(), l = (e, t) => {
				let n = t === void 0, r = n ? e.single : De(e.info, t), i = n ? e.fingerprint : A(r), a = c.get(i) ?? 0;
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
		}), je = p(() => b.map((e) => ({
			value: e,
			label: String(e)
		})));
		async function Me() {
			H.value = !0, U.value = null;
			try {
				let e = await P.list();
				I.value = e, e.length > 0 && L.value === "" && (L.value = r), L.value !== "" && L.value !== "__all__" && !e.some((e) => e.name === L.value) && (L.value = r);
			} catch (t) {
				U.value = e(t, "Failed to list logs."), F.error(U.value);
			} finally {
				H.value = !1;
			}
		}
		let J = S(null), Y = 0, X = S("");
		async function Z(t = !1) {
			let n = L.value;
			if (n !== "") {
				V.value = !0;
				try {
					let e = n === "__all__" ? await P.tailAll(R.value) : await P.tail(n, R.value), t = new Set(z.value), r = 0;
					for (let n of e.lines) t.has(n) || r++;
					z.value = e.lines, B.value = e.truncated, W.value = null, J.value = null, Y = 0, X.value = r > 0 && t.size > 0 ? `${r} new ${o(r, {
						one: "line",
						other: "lines"
					})}` : "", re(() => {
						G.value && (G.value.scrollTop = G.value.scrollHeight);
					});
				} catch (n) {
					let r = e(n, "Failed to read log.");
					z.value.length === 0 && (W.value = r), J.value = (/* @__PURE__ */ new Date()).toLocaleTimeString(), (t || Y === 0) && F.error(r), Y++;
				} finally {
					V.value = !1;
				}
			}
		}
		function Q() {
			K !== null && (clearInterval(K), K = null);
		}
		function Ne() {
			Q(), $.value && L.value !== "" && (K = setInterval(() => void Z(), ge));
		}
		function Pe() {
			document.hidden ? Q() : Ne();
		}
		let $ = S(!1);
		return T([L, R], () => void Z()), T([
			$,
			L,
			R
		], Ne), ae(() => {
			Me(), typeof document < "u" && document.addEventListener("visibilitychange", Pe);
		}), ie(() => {
			Q(), typeof document < "u" && document.removeEventListener("visibilitychange", Pe);
		}), (e, t) => (x(), g("section", se, [
			t[12] ||= _("header", { class: "admin-logs__head" }, [_("h1", {
				id: "logs-heading",
				class: "admin-logs__title"
			}, "Logs")], -1),
			y(c, {
				links: w(l).logs.links,
				details: w(l).logs.details
			}, {
				default: E(() => [...t[5] ||= [
					v(" Read the server's log files to troubleshoot problems. Pick a file with the ", -1),
					_("strong", null, "File", -1),
					v(" menu (or ", -1),
					_("strong", null, "All logs", -1),
					v(" to merge them), set how many recent lines to show with ", -1),
					_("strong", null, "Lines", -1),
					v(", and press ", -1),
					_("strong", null, "Refresh", -1),
					v(" to reload. Turn on ", -1),
					_("strong", null, "Auto-refresh", -1),
					v(" to keep the newest entries streaming in every few seconds. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			_("div", ce, [
				_("label", le, [t[6] ||= _("span", { class: "admin-logs__label" }, "File", -1), y(s, {
					modelValue: L.value,
					"onUpdate:modelValue": t[0] ||= (e) => L.value = e,
					options: Ae.value,
					label: "Log file"
				}, null, 8, ["modelValue", "options"])]),
				_("label", ue, [t[7] ||= _("span", { class: "admin-logs__label" }, "Lines", -1), y(s, {
					"model-value": R.value,
					options: je.value,
					label: "Line count",
					"onUpdate:modelValue": t[1] ||= (e) => R.value = Number(e)
				}, null, 8, ["model-value", "options"])]),
				y(d, {
					variant: "outline",
					size: "sm",
					loading: V.value,
					disabled: L.value === "",
					onClick: t[2] ||= () => void Z(!0)
				}, {
					default: E(() => [...t[8] ||= [v(" Refresh ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]),
				y(u, {
					modelValue: $.value,
					"onUpdate:modelValue": t[3] ||= (e) => $.value = e,
					label: "Auto-refresh (5s)",
					class: "admin-logs__toggle"
				}, null, 8, ["modelValue"])
			]),
			J.value ? (x(), g("p", de, " Last update failed at " + C(J.value) + " — showing the most recent successful read. ", 1)) : h("", !0),
			X.value ? (x(), g("p", fe, C(X.value), 1)) : h("", !0),
			B.value ? (x(), g("p", pe, " Showing the most recent " + C(R.value) + " lines (" + C(L.value === w("__all__") ? "more lines available across files" : "file is larger") + "). ", 1)) : h("", !0),
			(H.value || V.value) && z.value.length === 0 ? (x(), g("div", me, [y(ee, {
				variant: "text",
				lines: 8
			})])) : U.value ? (x(), m(te, {
				key: 4,
				icon: "alert",
				title: "Couldn’t load log files",
				description: U.value
			}, {
				actions: E(() => [y(d, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Me
				}, {
					default: E(() => [...t[9] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : W.value ? (x(), m(te, {
				key: 5,
				icon: "alert",
				title: "Couldn’t read log",
				description: W.value
			}, {
				actions: E(() => [y(d, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[4] ||= () => void Z(!0)
				}, {
					default: E(() => [...t[10] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (x(), g("pre", {
				key: 6,
				ref_key: "preEl",
				ref: G,
				class: "admin-logs__output",
				"data-testid": "logs-output"
			}, [q.value.length === 0 ? (x(), g(f, { key: 0 }, [v("(no output)")], 64)) : (x(!0), g(f, { key: 1 }, oe(q.value, (e) => (x(), g(f, { key: e.key }, [_("span", { innerHTML: e.content }, null, 8, he), t[11] ||= v("\n", -1)], 64))), 128))], 512))
		]));
	}
}), [["__scopeId", "data-v-43e8e673"]]);
export { D as default };

//# sourceMappingURL=LogsPage-DiapKnP8.js.map