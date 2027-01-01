import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as ee, openBlock as u, ref as d, renderList as te, toDisplayString as f, unref as p, vModelText as m, withCtx as h, withDirectives as ne, withKeys as g, withModifiers as _ } from "vue";
import { t as re } from "./client-BX-_lJa2.js";
import { t as ie } from "./webhooks-BM3oXdw6.js";
import { t as ae } from "./useToastStore-C-q9iRWV.js";
import { r as oe } from "./wireErrors-DwE17KLg.js";
import { t as se } from "./useSequencedFetch-CL2OpUsD.js";
import { t as ce } from "./Badge-CU4oiu5A.js";
import { t as v } from "./Button-CvISsL1K.js";
import { t as le } from "./PageHint-CisNonli.js";
import { t as ue } from "./Skeleton-BYvmo4Wh.js";
import { t as y } from "./EmptyState-C0b6xKuh.js";
import { t as de } from "./Select-UjVKdRwh.js";
import { t as b } from "./helpLinks-CN9XVFOD.js";
import { l as x } from "./messages-BSikB7pl.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/WebhookLogsPage.vue?vue&type=script&setup=true&lang.ts
var et = {
	class: "admin-webhook-logs",
	"aria-labelledby": "webhook-logs-heading"
}, tt = { class: "admin-webhook-logs__filters" }, nt = { class: "admin-webhook-logs__filter" }, rt = { class: "admin-webhook-logs__filter" }, it = { class: "admin-webhook-logs__view-btns" }, at = { class: "admin-webhook-logs__filter" }, ot = { class: "admin-webhook-logs__filter admin-webhook-logs__filter--right" }, st = {
	key: 0,
	class: "admin-webhook-logs__count",
	role: "status",
	"aria-live": "polite"
}, ct = {
	key: 1,
	class: "admin-webhook-logs__count",
	role: "status",
	"aria-live": "polite"
}, lt = { class: "admin-webhook-logs__content" }, ut = {
	key: 0,
	class: "admin-webhook-logs__skel"
}, C = {
	class: "admin-webhook-logs__table",
	"aria-label": "Webhook delivery attempts"
}, w = [
	"aria-expanded",
	"aria-controls",
	"onClick",
	"onKeydown"
], T = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--event" }, E = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--status" }, D = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--attempt" }, O = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--url" }, k = { class: "admin-webhook-logs__url" }, A = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--code" }, j = { key: 0 }, dt = {
	key: 1,
	class: "admin-webhook-logs__no-code"
}, en = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--time" }, tn = ["id"], nn = {
	colspan: "6",
	class: "admin-webhook-logs__detail"
}, rn = { class: "admin-webhook-logs__detail-inner" }, an = { class: "admin-webhook-logs__detail-grid" }, on = { class: "admin-webhook-logs__detail-item" }, sn = { class: "admin-webhook-logs__detail-value" }, cn = { class: "admin-webhook-logs__detail-item" }, ln = { class: "admin-webhook-logs__detail-value" }, un = { class: "admin-webhook-logs__detail-item" }, dn = { class: "admin-webhook-logs__detail-value" }, er = {
	key: 0,
	class: "admin-webhook-logs__detail-item"
}, tr = { class: "admin-webhook-logs__detail-value admin-webhook-logs__detail-value--pre" }, nr = { class: "admin-webhook-logs__notice" }, M = "Couldn’t load webhook deliveries", N = 200, P = /*#__PURE__*/ S(/* @__PURE__ */ c({
	__name: "WebhookLogsPage",
	props: { client: {} },
	setup(c) {
		let S = c, P = l("apiBase", ""), rr = l("phlixConfig", null), ir = t(() => typeof P == "string" ? P : P?.value ?? ""), ar = new ie(S.client ?? new re({ baseUrl: ir.value })), F = ae(), I = d([]), L = d(0), R = d(!0), z = d(null), or = se(), B = d(""), V = d(""), H = d(""), sr = [
			{
				value: "",
				label: "All statuses"
			},
			{
				value: "pending",
				label: "Pending"
			},
			{
				value: "processing",
				label: "Processing"
			},
			{
				value: "delivered",
				label: "Delivered"
			},
			{
				value: "failed",
				label: "Failed"
			}
		], U = t(() => H.value ? I.value.filter((e) => e.status === H.value) : I.value), W = t(() => U.value.slice(0, N)), G = t(() => U.value.length > N);
		async function K(e) {
			R.value = !0, z.value = null;
			let t = e?.trim() ?? "", n = t ? { event_id: t } : {};
			await or.run(() => ar.list(n), {
				apply: (e) => {
					I.value = e.deliveries, L.value = e.total, V.value = t;
				},
				fail: (e) => {
					z.value = oe(e, M, rr?.locale), F.error(z.value), I.value = [], L.value = 0, V.value = "";
				},
				settle: () => {
					R.value = !1;
				}
			});
		}
		function cr() {
			B.value = "", K("");
		}
		function q() {
			let e = B.value.trim();
			!/^\d+$/.test(e) || Number(e) <= 0 ? F.error("Enter a positive numeric webhook event id to scope the view.") : K(e);
		}
		function lr(e) {
			switch (e) {
				case "delivered": return "success";
				case "failed": return "error";
				case "processing": return "warning";
				default: return "neutral";
			}
		}
		function J(e) {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : t.toLocaleString();
		}
		let Y = t(() => V.value !== ""), X = t(() => Y.value ? `Deliveries for event #${V.value}` : "Due retry backlog"), Z = d(null);
		function Q(e) {
			Z.value = Z.value === e ? null : e;
		}
		function $(e) {
			return `webhook-delivery-detail-${e}`;
		}
		return K(""), (t, c) => (u(), i("section", et, [
			c[16] ||= a("header", { class: "admin-webhook-logs__head" }, [a("h1", {
				id: "webhook-logs-heading",
				class: "admin-webhook-logs__title"
			}, "Webhook logs")], -1),
			s(le, {
				links: p(b)["webhook-logs"].links,
				details: p(b)["webhook-logs"].details
			}, {
				default: h(() => [...c[3] ||= [
					o(" The table shows the server’s ", -1),
					a("strong", null, "due retry backlog", -1),
					o(" by default, or every recorded attempt for one ", -1),
					a("strong", null, "webhook event", -1),
					o(" when scoped by Event ID. Retries run automatically (three attempts with backoff); there are no manual retry or delete actions because the server does not expose them. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("div", tt, [
				a("div", nt, [c[4] ||= a("label", {
					for: "event-id-input",
					class: "admin-webhook-logs__filter-label"
				}, "Event ID", -1), ne(a("input", {
					id: "event-id-input",
					"onUpdate:modelValue": c[0] ||= (e) => B.value = e,
					class: "admin-webhook-logs__event-input",
					type: "text",
					inputmode: "numeric",
					placeholder: "webhook_events id",
					onKeyup: g(q, ["enter"])
				}, null, 544), [[m, B.value]])]),
				a("div", rt, [c[7] ||= a("span", { class: "admin-webhook-logs__filter-label" }, "View", -1), a("div", it, [s(v, {
					variant: Y.value ? "ghost" : "solid",
					size: "sm",
					onClick: cr
				}, {
					default: h(() => [...c[5] ||= [o(" Pending retries ", -1)]]),
					_: 1
				}, 8, ["variant"]), s(v, {
					variant: Y.value ? "solid" : "ghost",
					size: "sm",
					disabled: !B.value.trim(),
					onClick: q
				}, {
					default: h(() => [...c[6] ||= [o(" Load event ", -1)]]),
					_: 1
				}, 8, ["variant", "disabled"])])]),
				a("div", at, [c[8] ||= a("label", {
					for: "status-filter",
					class: "admin-webhook-logs__filter-label"
				}, "Status (client filter)", -1), s(de, {
					id: "status-filter",
					modelValue: H.value,
					"onUpdate:modelValue": c[1] ||= (e) => H.value = e,
					options: sr
				}, null, 8, ["modelValue"])]),
				a("div", ot, [G.value ? (u(), i("span", st, " Showing " + f(W.value.length) + " of " + f(U.value.length) + " " + f(p(x)(U.value.length, "delivery", "deliveries")) + " " + f(Y.value ? "recorded for this event" : "due for retry") + " — " + f(X.value) + " (render ceiling " + f(N) + ": the rest stay in this response, not in the DOM; narrow the status filter to bring other rows into the window) ", 1)) : (u(), i("span", ct, f(W.value.length) + " of " + f(L.value) + " " + f(p(x)(L.value, "delivery", "deliveries")) + " — " + f(X.value), 1))])
			]),
			a("div", lt, [R.value && I.value.length === 0 ? (u(), i("div", ut, [s(ue, {
				variant: "text",
				lines: 8
			})])) : z.value ? (u(), n(y, {
				key: 1,
				title: M,
				description: z.value && z.value !== M ? z.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(v, {
					variant: "solid",
					size: "sm",
					onClick: c[2] ||= (e) => K(V.value)
				}, {
					default: h(() => [...c[9] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : W.value.length === 0 ? (u(), n(y, {
				key: 2,
				title: I.value.length === 0 ? "No webhook deliveries here" : "No rows match this status filter",
				description: I.value.length === 0 ? Y.value ? "No delivery attempts are recorded for this webhook event yet." : "Nothing is due for retry: the backlog is empty." : "Switch the status filter back to All statuses to see every returned row."
			}, null, 8, ["title", "description"])) : (u(), i(e, { key: 3 }, [a("table", C, [c[14] ||= a("thead", null, [a("tr", null, [
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--event"
				}, "Event"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--status"
				}, "Status"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--attempt"
				}, "Attempt"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--url"
				}, "Webhook URL"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--code"
				}, "Code"),
				a("th", {
					scope: "col",
					class: "admin-webhook-logs__col admin-webhook-logs__col--time"
				}, "Created")
			])], -1), a("tbody", null, [(u(!0), i(e, null, te(W.value, (t) => (u(), i(e, { key: t.id }, [a("tr", {
				class: ee(["admin-webhook-logs__row", { "admin-webhook-logs__row--expanded": Z.value === t.id }]),
				tabindex: "0",
				"aria-expanded": Z.value === t.id,
				"aria-controls": Z.value === t.id ? $(t.id) : void 0,
				"aria-label": "Delivery attempt: press Enter or Space to show details",
				onClick: (e) => Q(t.id),
				onKeydown: [g(_((e) => Q(t.id), ["prevent"]), ["enter"]), g(_((e) => Q(t.id), ["prevent"]), ["space"])]
			}, [
				a("td", T, " #" + f(t.event_id), 1),
				a("td", E, [s(ce, { tone: lr(t.status) }, {
					default: h(() => [o(f(t.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", D, f(t.attempt) + " of 3 ", 1),
				a("td", O, [a("code", k, f(t.webhook_url), 1)]),
				a("td", A, [t.response_code === null ? (u(), i("span", dt, "—")) : (u(), i("span", j, f(t.response_code), 1))]),
				a("td", en, f(J(t.created_at)), 1)
			], 42, w), Z.value === t.id ? (u(), i("tr", {
				key: 0,
				id: $(t.id),
				class: "admin-webhook-logs__detail-row"
			}, [a("td", nn, [a("div", rn, [a("div", an, [
				a("div", on, [c[10] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Delivery ID", -1), a("code", sn, f(t.id), 1)]),
				a("div", cn, [c[11] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Next retry", -1), a("span", ln, f(J(t.next_retry_at)), 1)]),
				a("div", un, [c[12] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Delivered at", -1), a("span", dn, f(J(t.delivered_at)), 1)])
			]), t.response_body ? (u(), i("div", er, [c[13] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Response body", -1), a("pre", tr, f(t.response_body), 1)])) : r("", !0)])])], 8, tn)) : r("", !0)], 64))), 128))])]), a("div", nr, [c[15] ||= o(" The server returns one complete view (no pagination); the counts above are of the rows in this response. ", -1), G.value ? (u(), i(e, { key: 0 }, [o(" This view is additionally sliced to the client render ceiling (" + f(N) + " rows) so a large backlog cannot freeze the table; rows past the ceiling are in this response, not on screen. Server-side pagination is a filed phlix-server change request. ")], 64)) : r("", !0)])], 64))])
		]));
	}
}), [["__scopeId", "data-v-9a4236c9"]]);
export { P as default };

//# sourceMappingURL=WebhookLogsPage-DmI8y2PG.js.map