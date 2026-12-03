import { F as e, i as t } from "./client-BnjOmKxh.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { t as r } from "./Badge-DFbUExY4.js";
import { t as i } from "./Button-Cw7aBDq5.js";
import { t as ee } from "./Skeleton-D_aTkTGr.js";
import { t as a } from "./EmptyState-Cz57Fqfn.js";
import { t as o } from "./PageHint-7S_d7nxC.js";
import { t as te } from "./Modal-DLTjSKBY.js";
import { t as ne } from "./Input-CyGbtfIJ.js";
import { n as s } from "./listbox-Dr6NFVBJ.js";
import { t as c } from "./helpLinks-3xhEuW25.js";
import { f as l } from "./messages-Ca6dwCDv.js";
import { Fragment as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, normalizeClass as v, onMounted as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, withCtx as T } from "vue";
// src/pages/admin/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var E = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, D = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], O = ["id", "aria-labelledby"], k = {
	key: 0,
	class: "requests__skel"
}, A = {
	key: 3,
	class: "requests__content"
}, j = { class: "requests__table-wrap" }, M = {
	class: "requests__table",
	"aria-label": "Content requests"
}, re = { class: "requests__title-cell" }, ie = { class: "requests__title-text" }, N = {
	key: 0,
	class: "requests__episode"
}, P = { key: 0 }, F = { class: "requests__tmdb" }, I = { class: "requests__date" }, L = { class: "requests__actions" }, R = {
	key: 2,
	class: "requests__action-note"
}, z = { class: "requests__deny-text" }, B = /*#__PURE__*/ l(/* @__PURE__ */ _({
	__name: "RequestsPage",
	props: { client: {} },
	setup(l) {
		let _ = l.client ?? t, B = n(), V = [{
			id: "pending",
			label: "Pending"
		}, {
			id: "available",
			label: "Available"
		}], H = x([]), U = x(!0), W = x(null), G = x("pending"), K = x(/* @__PURE__ */ new Set()), q = x(null), J = x(null), Y = x("");
		function ae(e) {
			return {
				id: String(e.id ?? ""),
				user_id: String(e.user_id ?? ""),
				type: e.type === "movie" || e.type === "series" ? e.type : "movie",
				tmdb_id: typeof e.tmdb_id == "number" ? e.tmdb_id : 0,
				title: String(e.title ?? ""),
				poster_url: e.poster_url === null ? null : String(e.poster_url),
				season: e.season === null ? null : typeof e.season == "number" ? e.season : null,
				episode: e.episode === null ? null : typeof e.episode == "number" ? e.episode : null,
				status: e.status === "pending" || e.status === "approved" || e.status === "available" || e.status === "rejected" ? e.status : "pending",
				rejection_reason: e.rejection_reason === null ? null : String(e.rejection_reason),
				created_at: String(e.created_at ?? ""),
				updated_at: String(e.updated_at ?? "")
			};
		}
		async function X(t) {
			U.value = !0, W.value = null;
			try {
				let e = await _.get("/api/v1/admin/requests", { status: t });
				H.value = (e.requests || []).map(ae);
			} catch (t) {
				W.value = e(t, "Failed to load requests."), B.error(W.value);
			} finally {
				U.value = !1;
			}
		}
		async function oe(t) {
			if (!K.value.has(t)) {
				K.value = /* @__PURE__ */ new Set([...K.value, t]);
				try {
					await _.post(`/api/v1/admin/requests/${t}/approve`), B.success("Request approved."), await X(G.value);
				} catch (t) {
					B.error(e(t, "Failed to approve request."));
				} finally {
					K.value = new Set([...K.value].filter((e) => e !== t));
				}
			}
		}
		async function Z(t, n = "") {
			if (!K.value.has(t)) {
				K.value = /* @__PURE__ */ new Set([...K.value, t]);
				try {
					let e = n.trim() === "" ? {} : { reason: n };
					await _.post(`/api/v1/admin/requests/${t}/deny`, e), B.success("Request denied."), await X(G.value);
				} catch (t) {
					B.error(e(t, "Failed to deny request."));
				} finally {
					K.value = new Set([...K.value].filter((e) => e !== t));
				}
			}
		}
		function se(e) {
			J.value = e, Y.value = "";
		}
		function Q() {
			J.value = null, Y.value = "";
		}
		function ce(e) {
			e || Q();
		}
		function le() {
			let e = J.value;
			if (!e) return;
			let t = Y.value;
			Q(), Z(e.id, t);
		}
		function $(e) {
			G.value = e, X(e);
		}
		function ue(e) {
			q.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
		}
		function de(e) {
			let t = V.findIndex((e) => e.id === G.value), n = V.map((e) => ({
				value: e.id,
				label: e.label
			})), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = s(n, t, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = s(n, t, -1);
					break;
				case "Home":
					r = s(n, -1, 1);
					break;
				case "End":
					r = s(n, 0, -1);
					break;
				default: return;
			}
			r >= 0 && r !== t && (e.preventDefault(), $(V[r].id), ue(r));
		}
		function fe(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		function pe(e) {
			return e === "movie" ? "Movie" : "Series";
		}
		function me(e) {
			return e === "movie" ? "neutral" : "info";
		}
		return y(() => void X(G.value)), (e, t) => (b(), p("section", E, [
			g(o, {
				links: w(c).requests.links,
				details: w(c).requests.details,
				title: "Request Queue"
			}, {
				default: T(() => [...t[2] ||= [h(" Review and act on content requests from your users. ", -1)]]),
				_: 1
			}, 8, ["links", "details"]),
			m("div", {
				ref_key: "tablistEl",
				ref: q,
				class: "requests__tabs",
				role: "tablist",
				"aria-label": "Request status filter",
				onKeydown: de
			}, [(b(), p(u, null, S(V, (e) => m("button", {
				id: `requests-tab-${e.id}`,
				key: e.id,
				type: "button",
				role: "tab",
				class: v(["requests__tab", { "requests__tab--active": G.value === e.id }]),
				"aria-selected": G.value === e.id,
				"aria-controls": G.value === e.id ? `requests-panel-${e.id}` : void 0,
				tabindex: G.value === e.id ? 0 : -1,
				onClick: (t) => $(e.id)
			}, C(e.label), 11, D)), 64))], 544),
			m("div", {
				id: `requests-panel-${G.value}`,
				class: "requests__panel",
				role: "tabpanel",
				"aria-labelledby": `requests-tab-${G.value}`,
				tabindex: "0"
			}, [U.value ? (b(), p("div", k, [g(ee, {
				variant: "text",
				lines: 8
			})])) : W.value ? (b(), d(a, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load requests",
				description: W.value
			}, {
				actions: T(() => [g(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => X(G.value)
				}, {
					default: T(() => [...t[3] ||= [h("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (b(), d(a, {
				key: 2,
				icon: "list",
				title: "No requests",
				description: "No requests found for this status."
			})) : (b(), p("div", A, [m("div", j, [m("table", M, [t[6] ||= m("thead", null, [m("tr", null, [
				m("th", { scope: "col" }, "Title"),
				m("th", { scope: "col" }, "Type"),
				m("th", { scope: "col" }, "TMDB ID"),
				m("th", { scope: "col" }, "Submitted"),
				m("th", { scope: "col" }, "Status"),
				m("th", { scope: "col" }, "Actions")
			])], -1), m("tbody", null, [(b(!0), p(u, null, S(H.value, (e) => (b(), p("tr", { key: e.id }, [
				m("td", re, [m("span", ie, C(e.title), 1), e.type === "series" && e.season !== null ? (b(), p("span", N, [h(" S" + C(e.season), 1), e.episode === null ? f("", !0) : (b(), p("span", P, "E" + C(e.episode), 1))])) : f("", !0)]),
				m("td", null, [g(r, { tone: me(e.type) }, {
					default: T(() => [h(C(pe(e.type)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				m("td", F, C(e.tmdb_id), 1),
				m("td", I, C(fe(e.created_at)), 1),
				m("td", null, [g(r, { tone: e.status === "pending" ? "warning" : e.status === "available" ? "success" : e.status === "approved" ? "info" : "error" }, {
					default: T(() => [h(C(e.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				m("td", L, [
					G.value === "pending" ? (b(), d(i, {
						key: 0,
						variant: "solid",
						size: "sm",
						"left-icon": "check",
						loading: K.value.has(e.id),
						disabled: K.value.has(e.id),
						onClick: (t) => oe(e.id)
					}, {
						default: T(() => [...t[4] ||= [h(" Approve ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"onClick"
					])) : f("", !0),
					G.value === "pending" ? (b(), d(i, {
						key: 1,
						variant: "ghost",
						size: "sm",
						"left-icon": "x",
						loading: K.value.has(e.id),
						disabled: K.value.has(e.id),
						class: "requests__deny-btn",
						onClick: (t) => se(e)
					}, {
						default: T(() => [...t[5] ||= [h(" Deny ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"onClick"
					])) : f("", !0),
					G.value === "available" ? (b(), p("span", R, "—")) : f("", !0)
				])
			]))), 128))])])])]))], 8, O),
			g(te, {
				"model-value": J.value !== null,
				title: "Deny request",
				size: "sm",
				"onUpdate:modelValue": ce
			}, {
				footer: T(() => [g(i, {
					variant: "ghost",
					size: "sm",
					onClick: Q
				}, {
					default: T(() => [...t[10] ||= [h("Cancel", -1)]]),
					_: 1
				}), g(i, {
					variant: "danger",
					size: "sm",
					onClick: le
				}, {
					default: T(() => [...t[11] ||= [h("Deny", -1)]]),
					_: 1
				})]),
				default: T(() => [m("p", z, [
					t[8] ||= h(" Deny ", -1),
					m("strong", null, C(J.value?.title), 1),
					J.value?.type === "series" && J.value?.season !== null ? (b(), p(u, { key: 0 }, [
						h(" (S" + C(J.value?.season), 1),
						J.value?.episode === null ? f("", !0) : (b(), p(u, { key: 0 }, [h("E" + C(J.value?.episode), 1)], 64)),
						t[7] ||= h(") ", -1)
					], 64)) : f("", !0),
					t[9] ||= h(" ? ", -1)
				]), g(ne, {
					modelValue: Y.value,
					"onUpdate:modelValue": t[1] ||= (e) => Y.value = e,
					label: "Rejection reason (optional)",
					placeholder: "Shared with the requester"
				}, null, 8, ["modelValue"])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-4394756c"]]);
export { B as default };

//# sourceMappingURL=RequestsPage-CxDlXRP1.js.map