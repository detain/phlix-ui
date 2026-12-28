import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as l, onMounted as te, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vShow as h, withCtx as g, withDirectives as _ } from "vue";
import { i as ne } from "./client-DbDbbPbB.js";
import { n as v } from "./listbox-DGqPjnqk.js";
import { t as y } from "./useToastStore-C-q9iRWV.js";
import { r as b } from "./wireErrors-CJo7nKfv.js";
import { n as re } from "./useMessages-BKlx9AVz.js";
import { t as x } from "./Badge-CJI7UOFW.js";
import { t as S } from "./Button-CVU3keNo.js";
import { t as C } from "./Skeleton-DYrd5-QR.js";
import { t as w } from "./EmptyState-CfjhD5Pn.js";
import { t as ie } from "./PageHint-B1P_DlT5.js";
import { t as T } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as E } from "./normalize-C0eYP52c.js";
import { f as D } from "./messages-CB1FMGCV.js";
// src/pages/FederationSharesPage.vue?vue&type=script&setup=true&lang.ts
var ae = {
	class: "fed-shares",
	"aria-labelledby": "fed-shares-heading"
}, oe = ["aria-selected", "tabindex"], se = {
	key: 0,
	class: "fed-shares__tab-badge"
}, ce = ["aria-selected", "tabindex"], le = {
	id: "panel-incoming",
	role: "tabpanel",
	"aria-labelledby": "tab-incoming"
}, ue = {
	key: 0,
	class: "fed-shares__skel"
}, de = {
	key: 3,
	class: "fed-shares__table-wrap"
}, et = {
	class: "fed-shares__table",
	"aria-label": "Incoming library share offers"
}, tt = { class: "fed-shares__library" }, nt = { class: "fed-shares__date" }, rt = {
	key: 0,
	class: "fed-shares__actions"
}, it = {
	key: 1,
	class: "fed-shares__responded"
}, at = { key: 0 }, ot = {
	id: "panel-outgoing",
	role: "tabpanel",
	"aria-labelledby": "tab-outgoing"
}, st = {
	key: 0,
	class: "fed-shares__skel"
}, ct = {
	key: 3,
	class: "fed-shares__table-wrap"
}, lt = {
	class: "fed-shares__table",
	"aria-label": "Outgoing library shares"
}, O = { class: "fed-shares__library" }, k = { class: "fed-shares__peer" }, A = { class: "fed-shares__date" }, j = {
	key: 0,
	class: "fed-shares__actions"
}, M = "Couldn’t load outgoing shares", N = /*#__PURE__*/ D(/* @__PURE__ */ c({
	__name: "FederationSharesPage",
	props: { client: {} },
	setup(c) {
		let D = c.client ?? ne, N = y(), { t: P } = re(), F = ee("phlixConfig", null), I = d("incoming"), L = d([]), R = d([]), z = d(!1), B = d(!1), V = d(null), H = d(null), U = d(/* @__PURE__ */ new Set()), W = (e) => U.value.has(e), G = d(null), K = ["incoming", "outgoing"];
		function ut(e) {
			let t = K.map((e) => ({
				value: e,
				label: e
			})), n = K.indexOf(I.value), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = v(t, n, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = v(t, n, -1);
					break;
				case "Home":
					r = v(t, -1, 1);
					break;
				case "End":
					r = v(t, 0, -1);
					break;
				default: return;
			}
			r >= 0 && r !== n && (e.preventDefault(), I.value = K[r], function(e) {
				G.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(r));
		}
		function dt(e) {
			return e === "accepted" || e === "rejected" ? e : "pending";
		}
		function en(e) {
			return e === "active" || e === "revoked" ? e : "pending";
		}
		async function q() {
			z.value = !0, V.value = null;
			try {
				let e = await D.get("/api/v1/me/federation/library-shares/incoming");
				L.value = (e.incoming_offers || []).map((e) => ({
					id: e.id ?? "",
					peer_id: e.peer_id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: dt(e.status),
					offered_at: E(e.offered_at) ?? "",
					responded_at: e.responded_at ?? null,
					accepted_by: e.accepted_by ?? null
				}));
			} catch (e) {
				V.value = b(e, "Couldn’t load incoming share offers.", F?.locale), N.error(V.value);
			} finally {
				z.value = !1;
			}
		}
		async function J() {
			B.value = !0, H.value = null;
			try {
				let e = await D.get("/api/v1/me/federation/library-shares/outgoing");
				R.value = (e.outgoing_shares || []).map((e) => ({
					id: e.id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					peer_id: e.peer_id ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: en(e.status),
					shared_at: E(e.shared_at) ?? "",
					revoked_at: e.revoked_at ?? null
				}));
			} catch (e) {
				H.value = b(e, M, F?.locale), N.error(H.value);
			} finally {
				B.value = !1;
			}
		}
		async function Y() {
			await Promise.all([q(), J()]);
		}
		async function tn(e) {
			if (!W(e)) {
				U.value.add(e);
				try {
					await D.post(`/api/v1/me/federation/library-shares/incoming/${e}/accept`), N.success("Share offer accepted."), await Y();
				} catch (e) {
					N.error(b(e, "Couldn’t accept share offer.", F?.locale));
				} finally {
					U.value.delete(e);
				}
			}
		}
		async function nn(e) {
			if (!W(e)) {
				U.value.add(e);
				try {
					await D.post(`/api/v1/me/federation/library-shares/incoming/${e}/reject`), N.success("Share offer rejected."), await Y();
				} catch (e) {
					N.error(b(e, "Couldn’t reject share offer.", F?.locale));
				} finally {
					U.value.delete(e);
				}
			}
		}
		async function X(e) {
			if (!W(e)) {
				U.value.add(e);
				try {
					await D.delete(`/api/v1/me/federation/library-shares/outgoing/${e}`), N.success(P("shares.revoked")), await Y();
				} catch (e) {
					N.error(b(e, P("shares.revokeFailed"), F?.locale));
				} finally {
					U.value.delete(e);
				}
			}
		}
		function Z(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		function rn(e) {
			switch (e) {
				case "pending": return "warning";
				case "accepted": return "success";
				case "rejected": return "error";
				default: return "warning";
			}
		}
		function an(e) {
			switch (e) {
				case "pending": return "warning";
				case "active": return "success";
				case "revoked": return "neutral";
				default: return "warning";
			}
		}
		function on(e) {
			switch (e) {
				case "pending": return "Pending";
				case "active": return "Active";
				case "revoked": return "Revoked";
				default: return e;
			}
		}
		function Q(e) {
			return e === "readwrite" ? "success" : "info";
		}
		let $ = t(() => z.value && L.value.length === 0 && R.value.length === 0);
		return te(() => Y()), (t, c) => (u(), i("section", ae, [
			c[11] ||= a("header", { class: "fed-shares__head" }, [a("h1", {
				id: "fed-shares-heading",
				class: "fed-shares__title"
			}, "Federation library shares"), a("p", { class: "fed-shares__subtitle" }, "Manage library share offers between your federation peers.")], -1),
			s(ie, {
				links: m(T)["federation-shares"].links,
				details: m(T)["federation-shares"].details
			}, {
				default: g(() => [...c[2] ||= [
					o(" Library shares that flow between federated servers. ", -1),
					a("strong", null, "Incoming", -1),
					o(" lists libraries peers have offered this server, which you can accept or reject; ", -1),
					a("strong", null, "Outgoing", -1),
					o(" lists libraries this server has offered. An administrator feature. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("div", {
				ref_key: "tablistEl",
				ref: G,
				class: "fed-shares__tabs",
				role: "tablist",
				"aria-label": "Share offers",
				onKeydown: ut
			}, [a("button", {
				id: "tab-incoming",
				type: "button",
				role: "tab",
				class: l(["fed-shares__tab", { "is-active": I.value === "incoming" }]),
				"aria-selected": I.value === "incoming",
				"aria-controls": "panel-incoming",
				tabindex: I.value === "incoming" ? 0 : -1,
				onClick: c[0] ||= (e) => I.value = "incoming"
			}, [c[3] ||= o(" Incoming ", -1), L.value.filter((e) => e.status === "pending").length > 0 ? (u(), i("span", se, p(L.value.filter((e) => e.status === "pending").length), 1)) : r("", !0)], 10, oe), a("button", {
				id: "tab-outgoing",
				type: "button",
				role: "tab",
				class: l(["fed-shares__tab", { "is-active": I.value === "outgoing" }]),
				"aria-selected": I.value === "outgoing",
				"aria-controls": "panel-outgoing",
				tabindex: I.value === "outgoing" ? 0 : -1,
				onClick: c[1] ||= (e) => I.value = "outgoing"
			}, " Outgoing ", 10, ce)], 544),
			_(a("div", le, [$.value ? (u(), i("div", ue, [s(C, {
				variant: "text",
				lines: 6
			})])) : V.value ? (u(), n(w, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load incoming offers",
				description: V.value,
				role: "alert"
			}, {
				actions: g(() => [s(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: q
				}, {
					default: g(() => [...c[4] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : L.value.length === 0 ? (u(), n(w, {
				key: 2,
				icon: "bookmark",
				title: "No incoming library share offers",
				description: "Library share offers from other federation peers will appear here."
			})) : (u(), i("div", de, [a("table", et, [c[7] ||= a("thead", null, [a("tr", null, [
				a("th", { scope: "col" }, "Library"),
				a("th", { scope: "col" }, "Permission"),
				a("th", { scope: "col" }, "Status"),
				a("th", { scope: "col" }, "Offered"),
				a("th", {
					scope: "col",
					class: "fed-shares__actions-col"
				}, "Actions")
			])], -1), a("tbody", null, [(u(!0), i(e, null, f(L.value, (e) => (u(), i("tr", { key: e.id }, [
				a("td", null, [a("span", tt, p(e.library_name), 1)]),
				a("td", null, [s(x, { tone: Q(e.permission) }, {
					default: g(() => [o(p(e.permission), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", null, [s(x, { tone: rn(e.status) }, {
					default: g(() => [o(p(e.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", nt, p(Z(e.offered_at)), 1),
				a("td", null, [e.status === "pending" ? (u(), i("div", rt, [s(S, {
					variant: "solid",
					size: "sm",
					"aria-label": `Accept share of ${e.library_name}`,
					disabled: W(e.id),
					onClick: (t) => tn(e.id)
				}, {
					default: g(() => [...c[5] ||= [o(" Accept ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				]), s(S, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Reject share of ${e.library_name}`,
					disabled: W(e.id),
					onClick: (t) => nn(e.id)
				}, {
					default: g(() => [...c[6] ||= [o(" Reject ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])])) : (u(), i("span", it, [o(p(e.status === "accepted" ? "Accepted" : "Rejected") + " ", 1), e.responded_at ? (u(), i("span", at, " · " + p(Z(e.responded_at)), 1)) : r("", !0)]))])
			]))), 128))])])]))], 512), [[h, I.value === "incoming"]]),
			_(a("div", ot, [$.value ? (u(), i("div", st, [s(C, {
				variant: "text",
				lines: 6
			})])) : H.value ? (u(), n(w, {
				key: 1,
				icon: "alert",
				title: M,
				description: H.value && H.value !== M ? H.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [s(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: J
				}, {
					default: g(() => [...c[8] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : R.value.length === 0 ? (u(), n(w, {
				key: 2,
				icon: "bookmark",
				title: "No outgoing library shares",
				description: "Libraries you share with federation peers will appear here."
			})) : (u(), i("div", ct, [a("table", lt, [c[10] ||= a("thead", null, [a("tr", null, [
				a("th", { scope: "col" }, "Library"),
				a("th", { scope: "col" }, "Peer"),
				a("th", { scope: "col" }, "Permission"),
				a("th", { scope: "col" }, "Status"),
				a("th", { scope: "col" }, "Shared"),
				a("th", {
					scope: "col",
					class: "fed-shares__actions-col"
				}, "Actions")
			])], -1), a("tbody", null, [(u(!0), i(e, null, f(R.value, (e) => (u(), i("tr", { key: e.id }, [
				a("td", null, [a("span", O, p(e.library_name), 1)]),
				a("td", k, p(e.peer_id), 1),
				a("td", null, [s(x, { tone: Q(e.permission) }, {
					default: g(() => [o(p(e.permission), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", null, [s(x, { tone: an(e.status) }, {
					default: g(() => [o(p(on(e.status)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", A, p(Z(e.shared_at)), 1),
				a("td", null, [e.status === "revoked" ? r("", !0) : (u(), i("div", j, [s(S, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Revoke share of ${e.library_name}`,
					disabled: W(e.id),
					onClick: (t) => X(e.id)
				}, {
					default: g(() => [...c[9] ||= [o(" Revoke ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])]))])
			]))), 128))])])]))], 512), [[h, I.value === "outgoing"]])
		]));
	}
}), [["__scopeId", "data-v-ae68e2a9"]]);
export { N as default };

//# sourceMappingURL=FederationSharesPage-wMMhTCu9.js.map