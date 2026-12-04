import { i as e } from "./client-Bt3HbM1L.js";
import { t } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-Bk26I41o.js";
import { t as r } from "./Badge-DMKatuAb.js";
import { t as i } from "./PageHint-vrWPQg0_.js";
import { t as a } from "./Button-CwZhd4pO.js";
import { t as o } from "./Skeleton-BA2JbByw.js";
import { t as s } from "./EmptyState-CSOPsLyB.js";
import { f as c } from "./messages-otwvvF1J.js";
import { Fragment as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, inject as _, onMounted as v, openBlock as y, ref as b, renderList as x, toDisplayString as S, withCtx as C } from "vue";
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
}, F = 50, I = "Couldn’t load audit logs", L = /*#__PURE__*/ c(/* @__PURE__ */ g({
	__name: "AuditLogsPage",
	props: { client: {} },
	setup(c) {
		let g = c.client ?? e, L = t(), R = _("phlixConfig", null), z = b([]), B = b(!0), V = b(null), H = b(1), U = b(1);
		async function W(e = 1) {
			B.value = !0, V.value = null;
			try {
				let t = Math.max(0, (e - 1) * F), n = await g.get("/api/v1/me/audit-logs", {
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
				V.value = n(e, I, R?.locale), L.error(V.value);
			} finally {
				B.value = !1;
			}
		}
		function G(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		function K(e) {
			return e.includes("create") || e.includes("add") ? "success" : e.includes("delete") || e.includes("remove") ? "error" : e.includes("update") || e.includes("edit") ? "info" : e.includes("login") || e.includes("auth") ? "accent" : "neutral";
		}
		return v(() => W()), (e, t) => (y(), f("section", w, [
			t[8] ||= p("header", { class: "audit__head" }, [p("h1", {
				id: "audit-heading",
				class: "audit__title"
			}, "Audit logs"), p("p", { class: "audit__subtitle" }, "View system activity and user actions.")], -1),
			h(i, null, {
				default: C(() => [...t[3] ||= [
					m(" A running record of everything that happens on your hub — pairings, sign-ins, and other system and user actions — for security and troubleshooting. Entries are shown newest-first; use ", -1),
					p("strong", null, "Previous", -1),
					m(" and ", -1),
					p("strong", null, "Next", -1),
					m(" to page through the history. ", -1)
				]]),
				_: 1
			}),
			B.value ? (y(), f("div", T, [h(o, {
				variant: "text",
				lines: 8
			})])) : V.value ? (y(), u(s, {
				key: 1,
				icon: "alert",
				title: I,
				description: V.value && V.value !== I ? V.value : void 0
			}, {
				actions: C(() => [h(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => W(H.value)
				}, {
					default: C(() => [...t[4] ||= [m("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : z.value.length === 0 ? (y(), u(s, {
				key: 2,
				icon: "list",
				title: "No audit logs",
				description: "System activity and user actions will appear here."
			})) : (y(), f("div", E, [p("div", D, [p("table", O, [t[5] ||= p("thead", null, [p("tr", null, [
				p("th", { scope: "col" }, "Action"),
				p("th", { scope: "col" }, "Actor"),
				p("th", { scope: "col" }, "Target"),
				p("th", { scope: "col" }, "Details"),
				p("th", { scope: "col" }, "IP"),
				p("th", { scope: "col" }, "Time")
			])], -1), p("tbody", null, [(y(!0), f(l, null, x(z.value, (e) => (y(), f("tr", { key: e.id }, [
				p("td", null, [p("span", { "data-testid": `action-${e.id}` }, [h(r, { tone: K(e.action) }, {
					default: C(() => [m(S(e.action), 1)]),
					_: 2
				}, 1032, ["tone"])], 8, k)]),
				p("td", null, S(e.actor), 1),
				p("td", null, S(e.target || "—"), 1),
				p("td", A, S(e.details || "—"), 1),
				p("td", j, S(e.ip_address || "—"), 1),
				p("td", M, S(G(e.created_at)), 1)
			]))), 128))])])]), U.value > 1 ? (y(), f("nav", N, [
				h(a, {
					variant: "ghost",
					size: "sm",
					"left-icon": "chevron-left",
					disabled: H.value <= 1,
					onClick: t[1] ||= (e) => W(H.value - 1)
				}, {
					default: C(() => [...t[6] ||= [m(" Previous ", -1)]]),
					_: 1
				}, 8, ["disabled"]),
				p("span", P, "Page " + S(H.value) + " of " + S(U.value), 1),
				h(a, {
					variant: "ghost",
					size: "sm",
					"right-icon": "chevron-right",
					disabled: H.value >= U.value,
					onClick: t[2] ||= (e) => W(H.value + 1)
				}, {
					default: C(() => [...t[7] ||= [m(" Next ", -1)]]),
					_: 1
				}, 8, ["disabled"])
			])) : d("", !0)]))
		]));
	}
}), [["__scopeId", "data-v-88d6adc1"]]);
export { L as default };

//# sourceMappingURL=AuditLogsPage-YY3YVtgz.js.map