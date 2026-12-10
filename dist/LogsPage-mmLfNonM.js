import { t as e } from "./client-CK5-Gw7N.js";
import { n as t, t as n } from "./logs-CVlXFazi.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { f as i, o as a } from "./messages-CJrHtZON.js";
import { r as o } from "./wireErrors-DheLYjp4.js";
import { t as s } from "./useSequencedFetch-0ec7MUMi.js";
import { t as c } from "./Select-DVYWeYbz.js";
import { t as l } from "./PageHint-DW6JDPyw.js";
import { t as u } from "./helpLinks-BiOTyPos.js";
import { t as d } from "./Switch-Fjrzr4Hv.js";
import { t as f } from "./Button-vXcAhJq4.js";
import { t as ee } from "./Skeleton-hadcC6aV.js";
import { t as te } from "./EmptyState-BkTKUlNZ.js";
import { Fragment as p, computed as m, createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, inject as ne, nextTick as re, onBeforeUnmount as ie, onMounted as ae, openBlock as S, ref as C, renderList as oe, toDisplayString as w, unref as T, watch as E, withCtx as D } from "vue";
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
}, he = ["innerHTML"], ge = 5e3, _e = 6e3, O = "Couldn’t read log", ve = /*#__PURE__*/ i(/* @__PURE__ */ x({
	__name: "LogsPage",
	props: { client: {} },
	setup(i) {
		let x = [
			200,
			500,
			1e3,
			2e3
		], ve = {
			debug: "debug",
			info: "info",
			notice: "info",
			warning: "warning",
			error: "error",
			critical: "critical",
			alert: "critical",
			emergency: "critical"
		}, ye = [
			["critical", /\b(critical|crit|alert|emerg)\b/i],
			["error", /\b(error|err)\b/i],
			["warning", /\b(warning|warn)\b/i],
			["notice", /\bnotice\b/i],
			["info", /\binfo\b/i],
			["debug", /\bdebug\b/i]
		];
		function k(e) {
			return e.replace(/[.-]\d{4}-\d{2}-\d{2}\.log$/, "");
		}
		function be(e) {
			let t = e.slice(0, 100);
			for (let [e, n] of ye) if (n.test(t)) return e;
			return null;
		}
		function xe(e) {
			return e.replace(/\s+\[\]$/, "");
		}
		function Se(e) {
			let t = /("([^"]+)":\s*)("(?:[^"\\]|\\.)*"|\d+\.?\d*|true|false|null)/g, n = "", r = 0, i;
			for (; (i = t.exec(e)) !== null;) {
				n += A(e.slice(r, i.index));
				let t;
				t = i[3].startsWith("\"") ? `<span class="json-string">${A(i[3])}</span>` : i[3] === "true" || i[3] === "false" ? `<span class="json-boolean">${A(i[3])}</span>` : i[3] === "null" ? `<span class="json-null">${A(i[3])}</span>` : `<span class="json-number">${A(i[3])}</span>`, n += `<span class="json-key">${A(i[1])}</span>` + t, r = i.index + i[0].length;
			}
			return n += A(e.slice(r)), n;
		}
		function A(e) {
			return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
		}
		function Ce(e) {
			return `<span class="log-badge log-badge--${ve[e] ?? "debug"}">${A(e.toUpperCase())}</span>`;
		}
		function we(e) {
			return `<span class="log-badge log-badge--channel">${A(e)}</span>`;
		}
		function Te(e, t, n = /* @__PURE__ */ new Date()) {
			if (isNaN(e.getTime())) return t;
			let r = t.match(/T\d{2}:\d{2}:\d{2}\.(\d+)/), i = r ? `.${r[1]}` : "", a = e.getHours() >= 12 ? "PM" : "AM", o = `${e.getHours() % 12 || 12}:${String(e.getMinutes()).padStart(2, "0")}:${String(e.getSeconds()).padStart(2, "0")}${i}${a}`;
			return e.getFullYear() === n.getFullYear() && e.getMonth() === n.getMonth() && e.getDate() === n.getDate() ? o : `${`${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`} ${o}`;
		}
		let Ee = /^\[(?:DEBUG|INFO|WARNING|ERROR|CRITICAL|NOTICE|ALERT|EMERGENCY)\]\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}(?:\.\d+)?\s+/i;
		function De(e, t = "", n = !1) {
			let r = e, i = xe(e), a = t;
			if (n) {
				let e = i.match(/^(\S+\.log)\s+/i);
				e && (a = k(e[1]), i = i.slice(e[0].length));
			}
			let o = NaN, s = "", c = i.match(/^\[([^\]]+)\]\s*/);
			if (c) {
				let e = c[1], t = new Date(e);
				isNaN(t.getTime()) ? s = e : (o = t.getTime(), s = Te(t, e)), i = i.slice(c[0].length);
			}
			let l = "", u = null, d = i.match(/^([^.\s]+)\.(DEBUG|INFO|NOTICE|WARNING|ERROR|CRITICAL|ALERT|EMERGENCY):\s*/i);
			return d && (l = d[1], u = d[2].toLowerCase(), i = i.slice(d[0].length)), i = i.replace(Ee, ""), u === null && l === "" && (u = be(i)), {
				raw: r,
				timestamp: o,
				localTime: s,
				source: a,
				channel: l,
				level: u,
				message: i.trim()
			};
		}
		function Oe(e, t) {
			let n = t ?? e.source;
			return `${n ? `${A(n)} ` : ""}${e.localTime ? `${A(e.localTime)} ` : ""}${e.channel ? `${we(e.channel)} ` : ""}${e.level ? `${Ce(e.level)}: ` : ""}${e.message ? Se(e.message) : ""}`;
		}
		function ke(e) {
			let t = 2166136261;
			for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
			return `${(t >>> 0).toString(36)}:${e.length}`;
		}
		let j = /* @__PURE__ */ new Map(), M = "", Ae = i, N = ne("apiBase", ""), P = ne("phlixConfig", null), je = m(() => typeof N == "string" ? N : N?.value ?? ""), F = new t(Ae.client ?? new e({ baseUrl: je.value })), I = r(), L = C([]), R = C(""), z = C(200), B = C([]), V = C(!1), H = C(!1), U = C(!0), W = C(null), G = C(null), K = C(null), q = null, Me = s(), Ne = s(), Pe = m(() => L.value.length === 0 ? [{
			value: "",
			label: "(no log files)"
		}] : [{
			value: n,
			label: "All logs (combined)"
		}, ...L.value.map((e) => ({
			value: e.name,
			label: k(e.name)
		}))]), Fe = m(() => {
			let e = R.value === n, t = R.value && R.value !== "__all__" ? k(R.value) : "", r = /* @__PURE__ */ new Date(), i = `${r.getFullYear()}-${r.getMonth()}-${r.getDate()}`, a = `${e ? "all" : "file"}|${t}|${i}`;
			a !== M && (j = /* @__PURE__ */ new Map(), M = a);
			let o = B.value.map((n) => {
				let r = j.get(n);
				if (r) return r;
				let i = De(n, t, e), a = Oe(i), o = {
					info: i,
					single: a,
					fingerprint: ke(a)
				};
				return j.size >= _e && j.clear(), j.set(n, o), o;
			}), s = [], c = /* @__PURE__ */ new Map(), l = (e, t) => {
				let n = t === void 0, r = n ? e.single : Oe(e.info, t), i = n ? e.fingerprint : ke(r), a = c.get(i) ?? 0;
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
		}), Ie = m(() => x.map((e) => ({
			value: e,
			label: String(e)
		})));
		async function Le() {
			U.value = !0, W.value = null, await Me.run(() => F.list(), {
				apply: (e) => {
					L.value = e, e.length > 0 && R.value === "" && (R.value = n), R.value !== "" && R.value !== "__all__" && !e.some((e) => e.name === R.value) && (R.value = n);
				},
				fail: (e) => {
					W.value = o(e, "Couldn’t list logs.", P?.locale), I.error(W.value);
				},
				settle: () => {
					U.value = !1;
				}
			});
		}
		let J = C(null), Y = 0, X = C("");
		async function Z(e = !1) {
			let t = R.value;
			if (t === "") return;
			let n = z.value;
			H.value = !0, await Ne.run(async () => t === "__all__" ? F.tailAll(n) : F.tail(t, n), {
				apply: (e) => {
					let t = new Set(B.value), n = 0;
					for (let r of e.lines) t.has(r) || n++;
					B.value = e.lines, V.value = e.truncated, G.value = null, J.value = null, Y = 0, X.value = n > 0 && t.size > 0 ? `${n} new ${a(n, {
						one: "line",
						other: "lines"
					})}` : "", re(() => {
						K.value && (K.value.scrollTop = K.value.scrollHeight);
					});
				},
				fail: (t) => {
					let n = o(t, O, P?.locale);
					B.value.length === 0 && (G.value = n), J.value = (/* @__PURE__ */ new Date()).toLocaleTimeString(), (e || Y === 0) && I.error(n), Y++;
				},
				settle: () => {
					H.value = !1;
				}
			});
		}
		function Q() {
			q !== null && (clearInterval(q), q = null);
		}
		function Re() {
			Q(), $.value && R.value !== "" && (q = setInterval(() => void Z(), ge));
		}
		function ze() {
			document.hidden ? Q() : Re();
		}
		let $ = C(!1);
		return E([R, z], () => void Z()), E([
			$,
			R,
			z
		], Re), ae(() => {
			Le(), typeof document < "u" && document.addEventListener("visibilitychange", ze);
		}), ie(() => {
			Q(), typeof document < "u" && document.removeEventListener("visibilitychange", ze);
		}), (e, t) => (S(), _("section", se, [
			t[12] ||= v("header", { class: "admin-logs__head" }, [v("h1", {
				id: "logs-heading",
				class: "admin-logs__title"
			}, "Logs")], -1),
			b(l, {
				links: T(u).logs.links,
				details: T(u).logs.details
			}, {
				default: D(() => [...t[5] ||= [
					y(" Read the server's log files to troubleshoot problems. Pick a file with the ", -1),
					v("strong", null, "File", -1),
					y(" menu (or ", -1),
					v("strong", null, "All logs", -1),
					y(" to merge them), set how many recent lines to show with ", -1),
					v("strong", null, "Lines", -1),
					y(", and press ", -1),
					v("strong", null, "Refresh", -1),
					y(" to reload. Turn on ", -1),
					v("strong", null, "Auto-refresh", -1),
					y(" to keep the newest entries streaming in every few seconds. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			v("div", ce, [
				v("label", le, [t[6] ||= v("span", { class: "admin-logs__label" }, "File", -1), b(c, {
					modelValue: R.value,
					"onUpdate:modelValue": t[0] ||= (e) => R.value = e,
					options: Pe.value,
					label: "Log file"
				}, null, 8, ["modelValue", "options"])]),
				v("label", ue, [t[7] ||= v("span", { class: "admin-logs__label" }, "Lines", -1), b(c, {
					"model-value": z.value,
					options: Ie.value,
					label: "Line count",
					"onUpdate:modelValue": t[1] ||= (e) => z.value = Number(e)
				}, null, 8, ["model-value", "options"])]),
				b(f, {
					variant: "outline",
					size: "sm",
					loading: H.value,
					disabled: R.value === "",
					onClick: t[2] ||= () => void Z(!0)
				}, {
					default: D(() => [...t[8] ||= [y(" Refresh ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]),
				b(d, {
					modelValue: $.value,
					"onUpdate:modelValue": t[3] ||= (e) => $.value = e,
					label: "Auto-refresh (5s)",
					class: "admin-logs__toggle"
				}, null, 8, ["modelValue"])
			]),
			J.value ? (S(), _("p", de, " Last update failed at " + w(J.value) + " — showing the most recent successful read. ", 1)) : g("", !0),
			X.value ? (S(), _("p", fe, w(X.value), 1)) : g("", !0),
			V.value ? (S(), _("p", pe, " Showing the most recent " + w(z.value) + " lines (" + w(R.value === T("__all__") ? "more lines available across files" : "file is larger") + "). ", 1)) : g("", !0),
			(U.value || H.value) && B.value.length === 0 ? (S(), _("div", me, [b(ee, {
				variant: "text",
				lines: 8
			})])) : W.value ? (S(), h(te, {
				key: 4,
				icon: "alert",
				title: "Couldn’t load log files",
				description: W.value
			}, {
				actions: D(() => [b(f, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Le
				}, {
					default: D(() => [...t[9] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : G.value ? (S(), h(te, {
				key: 5,
				icon: "alert",
				title: O,
				description: G.value && G.value !== O ? G.value : void 0
			}, {
				actions: D(() => [b(f, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[4] ||= () => void Z(!0)
				}, {
					default: D(() => [...t[10] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (S(), _("pre", {
				key: 6,
				ref_key: "preEl",
				ref: K,
				class: "admin-logs__output",
				"data-testid": "logs-output"
			}, [Fe.value.length === 0 ? (S(), _(p, { key: 0 }, [y("(no output)")], 64)) : (S(!0), _(p, { key: 1 }, oe(Fe.value, (e) => (S(), _(p, { key: e.key }, [v("span", { innerHTML: e.content }, null, 8, he), t[11] ||= y("\n", -1)], 64))), 128))], 512))
		]));
	}
}), [["__scopeId", "data-v-c1902c3c"]]);
export { ve as default };

//# sourceMappingURL=LogsPage-mmLfNonM.js.map