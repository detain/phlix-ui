import { F as e, t } from "./client-CUJH-9ca.js";
import { n, t as r } from "./logs-Cb4V8ZIi.js";
import { t as i } from "./useToastStore-C4gUSEOn.js";
import { f as a, o } from "./messages-Ca6dwCDv.js";
import { t as s } from "./useSequencedFetch-0ec7MUMi.js";
import { t as c } from "./Select-DOecifi6.js";
import { t as l } from "./PageHint-7S_d7nxC.js";
import { t as u } from "./helpLinks-3xhEuW25.js";
import { t as d } from "./Switch-BfBVqF_w.js";
import { t as f } from "./Button-Cw7aBDq5.js";
import { t as ee } from "./Skeleton-D_aTkTGr.js";
import { t as p } from "./EmptyState-Cz57Fqfn.js";
import { Fragment as m, computed as h, createBlock as g, createCommentVNode as _, createElementBlock as v, createElementVNode as y, createTextVNode as b, createVNode as x, defineComponent as te, inject as ne, nextTick as re, onBeforeUnmount as ie, onMounted as ae, openBlock as S, ref as C, renderList as oe, toDisplayString as w, unref as T, watch as E, withCtx as D } from "vue";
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
}, he = ["innerHTML"], ge = 5e3, _e = 6e3, ve = /*#__PURE__*/ a(/* @__PURE__ */ te({
	__name: "LogsPage",
	props: { client: {} },
	setup(a) {
		let te = [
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
		function O(e) {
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
				n += k(e.slice(r, i.index));
				let t;
				t = i[3].startsWith("\"") ? `<span class="json-string">${k(i[3])}</span>` : i[3] === "true" || i[3] === "false" ? `<span class="json-boolean">${k(i[3])}</span>` : i[3] === "null" ? `<span class="json-null">${k(i[3])}</span>` : `<span class="json-number">${k(i[3])}</span>`, n += `<span class="json-key">${k(i[1])}</span>` + t, r = i.index + i[0].length;
			}
			return n += k(e.slice(r)), n;
		}
		function k(e) {
			return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
		}
		function Ce(e) {
			return `<span class="log-badge log-badge--${ve[e] ?? "debug"}">${k(e.toUpperCase())}</span>`;
		}
		function we(e) {
			return `<span class="log-badge log-badge--channel">${k(e)}</span>`;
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
				e && (a = O(e[1]), i = i.slice(e[0].length));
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
		function A(e, t) {
			let n = t ?? e.source;
			return `${n ? `${k(n)} ` : ""}${e.localTime ? `${k(e.localTime)} ` : ""}${e.channel ? `${we(e.channel)} ` : ""}${e.level ? `${Ce(e.level)}: ` : ""}${e.message ? Se(e.message) : ""}`;
		}
		function j(e) {
			let t = 2166136261;
			for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
			return `${(t >>> 0).toString(36)}:${e.length}`;
		}
		let M = /* @__PURE__ */ new Map(), N = "", Oe = a, P = ne("apiBase", ""), ke = h(() => typeof P == "string" ? P : P?.value ?? ""), F = new n(Oe.client ?? new t({ baseUrl: ke.value })), I = i(), L = C([]), R = C(""), z = C(200), B = C([]), Ae = C(!1), V = C(!1), H = C(!0), U = C(null), W = C(null), G = C(null), K = null, je = s(), Me = s(), Ne = h(() => L.value.length === 0 ? [{
			value: "",
			label: "(no log files)"
		}] : [{
			value: r,
			label: "All logs (combined)"
		}, ...L.value.map((e) => ({
			value: e.name,
			label: O(e.name)
		}))]), Pe = h(() => {
			let e = R.value === r, t = R.value && R.value !== "__all__" ? O(R.value) : "", n = /* @__PURE__ */ new Date(), i = `${n.getFullYear()}-${n.getMonth()}-${n.getDate()}`, a = `${e ? "all" : "file"}|${t}|${i}`;
			a !== N && (M = /* @__PURE__ */ new Map(), N = a);
			let o = B.value.map((n) => {
				let r = M.get(n);
				if (r) return r;
				let i = De(n, t, e), a = A(i), o = {
					info: i,
					single: a,
					fingerprint: j(a)
				};
				return M.size >= _e && M.clear(), M.set(n, o), o;
			}), s = [], c = /* @__PURE__ */ new Map(), l = (e, t) => {
				let n = t === void 0, r = n ? e.single : A(e.info, t), i = n ? e.fingerprint : j(r), a = c.get(i) ?? 0;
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
		}), Fe = h(() => te.map((e) => ({
			value: e,
			label: String(e)
		})));
		async function Ie() {
			H.value = !0, U.value = null, await je.run(() => F.list(), {
				apply: (e) => {
					L.value = e, e.length > 0 && R.value === "" && (R.value = r), R.value !== "" && R.value !== "__all__" && !e.some((e) => e.name === R.value) && (R.value = r);
				},
				fail: (t) => {
					U.value = e(t, "Failed to list logs."), I.error(U.value);
				},
				settle: () => {
					H.value = !1;
				}
			});
		}
		let q = C(null), J = 0, Y = C("");
		async function X(t = !1) {
			let n = R.value;
			if (n === "") return;
			let r = z.value;
			V.value = !0, await Me.run(async () => n === "__all__" ? F.tailAll(r) : F.tail(n, r), {
				apply: (e) => {
					let t = new Set(B.value), n = 0;
					for (let r of e.lines) t.has(r) || n++;
					B.value = e.lines, Ae.value = e.truncated, W.value = null, q.value = null, J = 0, Y.value = n > 0 && t.size > 0 ? `${n} new ${o(n, {
						one: "line",
						other: "lines"
					})}` : "", re(() => {
						G.value && (G.value.scrollTop = G.value.scrollHeight);
					});
				},
				fail: (n) => {
					let r = e(n, "Failed to read log.");
					B.value.length === 0 && (W.value = r), q.value = (/* @__PURE__ */ new Date()).toLocaleTimeString(), (t || J === 0) && I.error(r), J++;
				},
				settle: () => {
					V.value = !1;
				}
			});
		}
		function Z() {
			K !== null && (clearInterval(K), K = null);
		}
		function Le() {
			Z(), $.value && R.value !== "" && (K = setInterval(() => void X(), ge));
		}
		function Q() {
			document.hidden ? Z() : Le();
		}
		let $ = C(!1);
		return E([R, z], () => void X()), E([
			$,
			R,
			z
		], Le), ae(() => {
			Ie(), typeof document < "u" && document.addEventListener("visibilitychange", Q);
		}), ie(() => {
			Z(), typeof document < "u" && document.removeEventListener("visibilitychange", Q);
		}), (e, t) => (S(), v("section", se, [
			t[12] ||= y("header", { class: "admin-logs__head" }, [y("h1", {
				id: "logs-heading",
				class: "admin-logs__title"
			}, "Logs")], -1),
			x(l, {
				links: T(u).logs.links,
				details: T(u).logs.details
			}, {
				default: D(() => [...t[5] ||= [
					b(" Read the server's log files to troubleshoot problems. Pick a file with the ", -1),
					y("strong", null, "File", -1),
					b(" menu (or ", -1),
					y("strong", null, "All logs", -1),
					b(" to merge them), set how many recent lines to show with ", -1),
					y("strong", null, "Lines", -1),
					b(", and press ", -1),
					y("strong", null, "Refresh", -1),
					b(" to reload. Turn on ", -1),
					y("strong", null, "Auto-refresh", -1),
					b(" to keep the newest entries streaming in every few seconds. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			y("div", ce, [
				y("label", le, [t[6] ||= y("span", { class: "admin-logs__label" }, "File", -1), x(c, {
					modelValue: R.value,
					"onUpdate:modelValue": t[0] ||= (e) => R.value = e,
					options: Ne.value,
					label: "Log file"
				}, null, 8, ["modelValue", "options"])]),
				y("label", ue, [t[7] ||= y("span", { class: "admin-logs__label" }, "Lines", -1), x(c, {
					"model-value": z.value,
					options: Fe.value,
					label: "Line count",
					"onUpdate:modelValue": t[1] ||= (e) => z.value = Number(e)
				}, null, 8, ["model-value", "options"])]),
				x(f, {
					variant: "outline",
					size: "sm",
					loading: V.value,
					disabled: R.value === "",
					onClick: t[2] ||= () => void X(!0)
				}, {
					default: D(() => [...t[8] ||= [b(" Refresh ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"]),
				x(d, {
					modelValue: $.value,
					"onUpdate:modelValue": t[3] ||= (e) => $.value = e,
					label: "Auto-refresh (5s)",
					class: "admin-logs__toggle"
				}, null, 8, ["modelValue"])
			]),
			q.value ? (S(), v("p", de, " Last update failed at " + w(q.value) + " — showing the most recent successful read. ", 1)) : _("", !0),
			Y.value ? (S(), v("p", fe, w(Y.value), 1)) : _("", !0),
			Ae.value ? (S(), v("p", pe, " Showing the most recent " + w(z.value) + " lines (" + w(R.value === T("__all__") ? "more lines available across files" : "file is larger") + "). ", 1)) : _("", !0),
			(H.value || V.value) && B.value.length === 0 ? (S(), v("div", me, [x(ee, {
				variant: "text",
				lines: 8
			})])) : U.value ? (S(), g(p, {
				key: 4,
				icon: "alert",
				title: "Couldn’t load log files",
				description: U.value
			}, {
				actions: D(() => [x(f, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: Ie
				}, {
					default: D(() => [...t[9] ||= [b("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : W.value ? (S(), g(p, {
				key: 5,
				icon: "alert",
				title: "Couldn’t read log",
				description: W.value
			}, {
				actions: D(() => [x(f, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[4] ||= () => void X(!0)
				}, {
					default: D(() => [...t[10] ||= [b("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (S(), v("pre", {
				key: 6,
				ref_key: "preEl",
				ref: G,
				class: "admin-logs__output",
				"data-testid": "logs-output"
			}, [Pe.value.length === 0 ? (S(), v(m, { key: 0 }, [b("(no output)")], 64)) : (S(!0), v(m, { key: 1 }, oe(Pe.value, (e) => (S(), v(m, { key: e.key }, [y("span", { innerHTML: e.content }, null, 8, he), t[11] ||= b("\n", -1)], 64))), 128))], 512))
		]));
	}
}), [["__scopeId", "data-v-230f72ca"]]);
export { ve as default };

//# sourceMappingURL=LogsPage-CTjR55Tw.js.map