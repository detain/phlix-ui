import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as ee, openBlock as u, ref as d, renderList as te, toDisplayString as f, unref as p, vModelText as ne, withCtx as m, withDirectives as re, withKeys as h, withModifiers as g } from "vue";
import { t as ie } from "./client-B6JBH9Bq.js";
import { t as ae } from "./webhooks-CTaOsk2C.js";
import { t as oe } from "./useToastStore-C-q9iRWV.js";
import { r as se } from "./wireErrors-DnB4vTAI.js";
import { t as ce } from "./useSequencedFetch-CL2OpUsD.js";
import { t as le } from "./Badge-EFGTgCXr.js";
import { t as _ } from "./Button-NsYddPs-.js";
import { t as ue } from "./PageHint-BACy9HjS.js";
import { t as de } from "./Skeleton-iPg0HIoW.js";
import { t as v } from "./EmptyState-Cd1jDiuj.js";
import { t as et } from "./Select-Btv2mAHR.js";
import { t as y } from "./helpLinks-CN9XVFOD.js";
import { f as b, l as tt } from "./messages-BRovIb0Y.js";
// src/pages/admin/WebhookLogsPage.vue?vue&type=script&setup=true&lang.ts
var nt = {
	class: "admin-webhook-logs",
	"aria-labelledby": "webhook-logs-heading"
}, rt = { class: "admin-webhook-logs__filters" }, it = { class: "admin-webhook-logs__filter" }, at = { class: "admin-webhook-logs__filter" }, ot = { class: "admin-webhook-logs__view-btns" }, st = { class: "admin-webhook-logs__filter" }, x = { class: "admin-webhook-logs__filter admin-webhook-logs__filter--right" }, S = {
	class: "admin-webhook-logs__count",
	role: "status",
	"aria-live": "polite"
}, C = { class: "admin-webhook-logs__content" }, w = {
	key: 0,
	class: "admin-webhook-logs__skel"
}, T = {
	class: "admin-webhook-logs__table",
	"aria-label": "Webhook delivery attempts"
}, E = [
	"aria-expanded",
	"aria-controls",
	"onClick",
	"onKeydown"
], D = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--event" }, O = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--status" }, k = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--attempt" }, A = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--url" }, j = { class: "admin-webhook-logs__url" }, M = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--code" }, N = { key: 0 }, P = {
	key: 1,
	class: "admin-webhook-logs__no-code"
}, ct = { class: "admin-webhook-logs__cell admin-webhook-logs__cell--time" }, lt = ["id"], F = {
	colspan: "6",
	class: "admin-webhook-logs__detail"
}, ut = { class: "admin-webhook-logs__detail-inner" }, dt = { class: "admin-webhook-logs__detail-grid" }, en = { class: "admin-webhook-logs__detail-item" }, tn = { class: "admin-webhook-logs__detail-value" }, nn = { class: "admin-webhook-logs__detail-item" }, rn = { class: "admin-webhook-logs__detail-value" }, an = { class: "admin-webhook-logs__detail-item" }, on = { class: "admin-webhook-logs__detail-value" }, sn = {
	key: 0,
	class: "admin-webhook-logs__detail-item"
}, cn = { class: "admin-webhook-logs__detail-value admin-webhook-logs__detail-value--pre" }, I = "Couldn’t load webhook deliveries", L = /*#__PURE__*/ b(/* @__PURE__ */ c({
	__name: "WebhookLogsPage",
	props: { client: {} },
	setup(c) {
		let b = c, L = l("apiBase", ""), ln = l("phlixConfig", null), un = t(() => typeof L == "string" ? L : L?.value ?? ""), dn = new ae(b.client ?? new ie({ baseUrl: un.value })), R = oe(), z = d([]), B = d(0), V = d(!0), H = d(null), er = ce(), U = d(""), W = d(""), G = d(""), tr = [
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
		], K = t(() => G.value ? z.value.filter((e) => e.status === G.value) : z.value);
		async function q(e) {
			V.value = !0, H.value = null;
			let t = e?.trim() ?? "", n = t ? { event_id: t } : {};
			await er.run(() => dn.list(n), {
				apply: (e) => {
					z.value = e.deliveries, B.value = e.total, W.value = t;
				},
				fail: (e) => {
					H.value = se(e, I, ln?.locale), R.error(H.value), z.value = [], B.value = 0, W.value = "";
				},
				settle: () => {
					V.value = !1;
				}
			});
		}
		function nr() {
			U.value = "", q("");
		}
		function J() {
			let e = U.value.trim();
			!/^\d+$/.test(e) || Number(e) <= 0 ? R.error("Enter a positive numeric webhook event id to scope the view.") : q(e);
		}
		function rr(e) {
			switch (e) {
				case "delivered": return "success";
				case "failed": return "error";
				case "processing": return "warning";
				default: return "neutral";
			}
		}
		function Y(e) {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : t.toLocaleString();
		}
		let X = t(() => W.value !== ""), ir = t(() => X.value ? `Deliveries for event #${W.value}` : "Due retry backlog"), Z = d(null);
		function Q(e) {
			Z.value = Z.value === e ? null : e;
		}
		function $(e) {
			return `webhook-delivery-detail-${e}`;
		}
		return q(""), (t, c) => (u(), i("section", nt, [
			c[16] ||= a("header", { class: "admin-webhook-logs__head" }, [a("h1", {
				id: "webhook-logs-heading",
				class: "admin-webhook-logs__title"
			}, "Webhook logs")], -1),
			s(ue, {
				links: p(y)["webhook-logs"].links,
				details: p(y)["webhook-logs"].details
			}, {
				default: m(() => [...c[3] ||= [
					o(" The table shows the server’s ", -1),
					a("strong", null, "due retry backlog", -1),
					o(" by default, or every recorded attempt for one ", -1),
					a("strong", null, "webhook event", -1),
					o(" when scoped by Event ID. Retries run automatically (three attempts with backoff); there are no manual retry or delete actions because the server does not expose them. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("div", rt, [
				a("div", it, [c[4] ||= a("label", {
					for: "event-id-input",
					class: "admin-webhook-logs__filter-label"
				}, "Event ID", -1), re(a("input", {
					id: "event-id-input",
					"onUpdate:modelValue": c[0] ||= (e) => U.value = e,
					class: "admin-webhook-logs__event-input",
					type: "text",
					inputmode: "numeric",
					placeholder: "webhook_events id",
					onKeyup: h(J, ["enter"])
				}, null, 544), [[ne, U.value]])]),
				a("div", at, [c[7] ||= a("span", { class: "admin-webhook-logs__filter-label" }, "View", -1), a("div", ot, [s(_, {
					variant: X.value ? "ghost" : "solid",
					size: "sm",
					onClick: nr
				}, {
					default: m(() => [...c[5] ||= [o(" Pending retries ", -1)]]),
					_: 1
				}, 8, ["variant"]), s(_, {
					variant: X.value ? "solid" : "ghost",
					size: "sm",
					disabled: !U.value.trim(),
					onClick: J
				}, {
					default: m(() => [...c[6] ||= [o(" Load event ", -1)]]),
					_: 1
				}, 8, ["variant", "disabled"])])]),
				a("div", st, [c[8] ||= a("label", {
					for: "status-filter",
					class: "admin-webhook-logs__filter-label"
				}, "Status (client filter)", -1), s(et, {
					id: "status-filter",
					modelValue: G.value,
					"onUpdate:modelValue": c[1] ||= (e) => G.value = e,
					options: tr
				}, null, 8, ["modelValue"])]),
				a("div", x, [a("span", S, f(K.value.length) + " of " + f(B.value) + " " + f(p(tt)(B.value, "delivery", "deliveries")) + " — " + f(ir.value), 1)])
			]),
			a("div", C, [V.value ? (u(), i("div", w, [s(de, {
				variant: "text",
				lines: 8
			})])) : H.value ? (u(), n(v, {
				key: 1,
				title: I,
				description: H.value && H.value !== I ? H.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(_, {
					variant: "solid",
					size: "sm",
					onClick: c[2] ||= (e) => q(W.value)
				}, {
					default: m(() => [...c[9] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : K.value.length === 0 ? (u(), n(v, {
				key: 2,
				title: z.value.length === 0 ? "No webhook deliveries here" : "No rows match this status filter",
				description: z.value.length === 0 ? X.value ? "No delivery attempts are recorded for this webhook event yet." : "Nothing is due for retry: the backlog is empty." : "Switch the status filter back to All statuses to see every returned row."
			}, null, 8, ["title", "description"])) : (u(), i(e, { key: 3 }, [a("table", T, [c[14] ||= a("thead", null, [a("tr", null, [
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
			])], -1), a("tbody", null, [(u(!0), i(e, null, te(K.value, (t) => (u(), i(e, { key: t.id }, [a("tr", {
				class: ee(["admin-webhook-logs__row", { "admin-webhook-logs__row--expanded": Z.value === t.id }]),
				tabindex: "0",
				"aria-expanded": Z.value === t.id,
				"aria-controls": Z.value === t.id ? $(t.id) : void 0,
				"aria-label": "Delivery attempt: press Enter or Space to show details",
				onClick: (e) => Q(t.id),
				onKeydown: [h(g((e) => Q(t.id), ["prevent"]), ["enter"]), h(g((e) => Q(t.id), ["prevent"]), ["space"])]
			}, [
				a("td", D, " #" + f(t.event_id), 1),
				a("td", O, [s(le, { tone: rr(t.status) }, {
					default: m(() => [o(f(t.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", k, f(t.attempt) + " of 3 ", 1),
				a("td", A, [a("code", j, f(t.webhook_url), 1)]),
				a("td", M, [t.response_code === null ? (u(), i("span", P, "—")) : (u(), i("span", N, f(t.response_code), 1))]),
				a("td", ct, f(Y(t.created_at)), 1)
			], 42, E), Z.value === t.id ? (u(), i("tr", {
				key: 0,
				id: $(t.id),
				class: "admin-webhook-logs__detail-row"
			}, [a("td", F, [a("div", ut, [a("div", dt, [
				a("div", en, [c[10] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Delivery ID", -1), a("code", tn, f(t.id), 1)]),
				a("div", nn, [c[11] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Next retry", -1), a("span", rn, f(Y(t.next_retry_at)), 1)]),
				a("div", an, [c[12] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Delivered at", -1), a("span", on, f(Y(t.delivered_at)), 1)])
			]), t.response_body ? (u(), i("div", sn, [c[13] ||= a("span", { class: "admin-webhook-logs__detail-label" }, "Response body", -1), a("pre", cn, f(t.response_body), 1)])) : r("", !0)])])], 8, lt)) : r("", !0)], 64))), 128))])]), c[15] ||= a("div", { class: "admin-webhook-logs__notice" }, " The server returns one complete view (no pagination); the counts above are of the rows in this response. ", -1)], 64))])
		]));
	}
}), [["__scopeId", "data-v-731c4f8a"]]);
export { L as default };

//# sourceMappingURL=WebhookLogsPage-C40za-Lr.js.map