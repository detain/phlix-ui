import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, withCtx as m } from "vue";
import { i as h } from "./client-BG7cRzUF.js";
import { t as g } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-C6wuD2F7.js";
import { t as v } from "./Badge-CS9ZZWvN.js";
import { t as y } from "./PageHint-C96kUqbP.js";
import { t as b } from "./Button-NYKBtkzu.js";
import { t as x } from "./Skeleton-BVcWFcX5.js";
import { t as S } from "./EmptyState-CJL3Q2sF.js";
import { f as C } from "./messages-1Ug7UduQ.js";
// src/pages/AuditLogsPage.vue?vue&type=script&setup=true&lang.ts
var w = {
	class: "audit",
	"aria-labelledby": "audit-heading"
}, T = {
	key: 0,
	class: "audit__skel"
}, E = {
	key: 3,
	class: "audit__content"
}, D = { class: "audit__table-wrap" }, O = {
	class: "audit__table",
	"aria-label": "Audit logs"
}, k = ["data-testid"], A = { class: "audit__details" }, j = { class: "audit__ip" }, M = { class: "audit__date" }, N = {
	key: 0,
	class: "audit__pagination",
	"aria-label": "Audit log pages"
}, P = {
	class: "audit__page-info",
	"aria-live": "polite"
}, F = 50, I = "Couldn’t load audit logs", L = /*#__PURE__*/ C(/* @__PURE__ */ s({
	__name: "AuditLogsPage",
	props: { client: {} },
	setup(s) {
		let C = s.client ?? h, L = g(), R = c("phlixConfig", null), z = d([]), B = d(!0), V = d(null), H = d(1), U = d(1);
		async function W(e = 1) {
			B.value = !0, V.value = null;
			try {
				let t = Math.max(0, (e - 1) * F), n = await C.get("/api/v1/me/audit-logs", {
					limit: String(F),
					offset: String(t)
				}), r = n.limit && n.limit > 0 ? n.limit : F;
				z.value = (n.logs || []).map((e) => ({
					id: e.id ?? "",
					action: e.action && e.action !== "" ? e.action : e.event ?? "",
					actor: e.actor ?? e.user_id ?? "",
					target: e.resource ?? void 0,
					details: e.reason ?? void 0,
					ip_address: e.ip_address ?? void 0,
					created_at: e.created_at ?? ""
				})), H.value = e, U.value = Math.max(1, Math.ceil((n.total || 0) / r));
			} catch (e) {
				V.value = _(e, I, R?.locale), L.error(V.value);
			} finally {
				B.value = !1;
			}
		}
		function G(e) {
			return e.includes("create") || e.includes("add") ? "success" : e.includes("delete") || e.includes("remove") ? "error" : e.includes("update") || e.includes("edit") ? "info" : e.includes("login") || e.includes("auth") ? "accent" : "neutral";
		}
		return l(() => W()), (s, c) => (u(), r("section", w, [
			c[8] ||= i("header", { class: "audit__head" }, [i("h1", {
				id: "audit-heading",
				class: "audit__title"
			}, "Audit logs"), i("p", { class: "audit__subtitle" }, "View system activity and user actions.")], -1),
			o(y, null, {
				default: m(() => [...c[3] ||= [
					a(" A running record of everything that happens on your hub — pairings, sign-ins, and other system and user actions — for security and troubleshooting. Entries are shown newest-first; use ", -1),
					i("strong", null, "Previous", -1),
					a(" and ", -1),
					i("strong", null, "Next", -1),
					a(" to page through the history. ", -1)
				]]),
				_: 1
			}),
			B.value ? (u(), r("div", T, [o(x, {
				variant: "text",
				lines: 8
			})])) : V.value ? (u(), t(S, {
				key: 1,
				icon: "alert",
				title: I,
				description: V.value && V.value !== I ? V.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [o(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[0] ||= (e) => W(H.value)
				}, {
					default: m(() => [...c[4] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : z.value.length === 0 ? (u(), t(S, {
				key: 2,
				icon: "list",
				title: "No audit logs",
				description: "System activity and user actions will appear here."
			})) : (u(), r("div", E, [i("div", D, [i("table", O, [c[5] ||= i("thead", null, [i("tr", null, [
				i("th", { scope: "col" }, "Action"),
				i("th", { scope: "col" }, "Actor"),
				i("th", { scope: "col" }, "Target"),
				i("th", { scope: "col" }, "Details"),
				i("th", { scope: "col" }, "IP"),
				i("th", { scope: "col" }, "Time")
			])], -1), i("tbody", null, [(u(!0), r(e, null, f(z.value, (e) => {
				var t;
				return u(), r("tr", { key: e.id }, [
					i("td", null, [i("span", { "data-testid": `action-${e.id}` }, [o(v, { tone: G(e.action) }, {
						default: m(() => [a(p(e.action), 1)]),
						_: 2
					}, 1032, ["tone"])], 8, k)]),
					i("td", null, p(e.actor), 1),
					i("td", null, p(e.target || "—"), 1),
					i("td", A, p(e.details || "—"), 1),
					i("td", j, p(e.ip_address || "—"), 1),
					i("td", M, p((t = e.created_at) ? new Date(t).toLocaleString() : "—"), 1)
				]);
			}), 128))])])]), U.value > 1 ? (u(), r("nav", N, [
				o(b, {
					variant: "ghost",
					size: "sm",
					"left-icon": "chevron-left",
					disabled: H.value <= 1,
					onClick: c[1] ||= (e) => W(H.value - 1)
				}, {
					default: m(() => [...c[6] ||= [a(" Previous ", -1)]]),
					_: 1
				}, 8, ["disabled"]),
				i("span", P, "Page " + p(H.value) + " of " + p(U.value), 1),
				o(b, {
					variant: "ghost",
					size: "sm",
					"right-icon": "chevron-right",
					disabled: H.value >= U.value,
					onClick: c[2] ||= (e) => W(H.value + 1)
				}, {
					default: m(() => [...c[7] ||= [a(" Next ", -1)]]),
					_: 1
				}, 8, ["disabled"])
			])) : n("", !0)]))
		]));
	}
}), [["__scopeId", "data-v-31411dac"]]);
export { L as default };

//# sourceMappingURL=AuditLogsPage-D2S0Cj77.js.map