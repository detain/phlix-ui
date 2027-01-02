import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as l, onMounted as te, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vShow as h, withCtx as g, withDirectives as _ } from "vue";
import { i as ne } from "./client-xVUBlPak.js";
import { r as v } from "./listbox-CDmE1tAs.js";
import { t as re } from "./useToastStore-C-q9iRWV.js";
import { r as y } from "./wireErrors-DSe3aD-u.js";
import { n as ie } from "./useMessages-du0UkR0w.js";
import { t as b } from "./Badge-CU4oiu5A.js";
import { t as x } from "./Button-CvISsL1K.js";
import { t as ae } from "./ConfirmDialog-8ussXG8K.js";
import { t as S } from "./Skeleton-BYvmo4Wh.js";
import { t as C } from "./EmptyState-C6OX1yXY.js";
import { t as oe } from "./PageHint-BoDezRPV.js";
import { t as w } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as T } from "./normalize-C0eYP52c.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/FederationSharesPage.vue?vue&type=script&setup=true&lang.ts
var se = {
	class: "fed-shares",
	"aria-labelledby": "fed-shares-heading"
}, ce = ["aria-selected", "tabindex"], le = {
	key: 0,
	class: "fed-shares__tab-badge"
}, ue = ["aria-selected", "tabindex"], de = {
	id: "panel-incoming",
	role: "tabpanel",
	"aria-labelledby": "tab-incoming"
}, et = {
	key: 0,
	class: "fed-shares__skel"
}, tt = {
	key: 3,
	class: "fed-shares__table-wrap"
}, nt = {
	class: "fed-shares__table",
	"aria-label": "Incoming library share offers"
}, rt = { class: "fed-shares__library" }, it = { class: "fed-shares__date" }, at = {
	key: 0,
	class: "fed-shares__actions"
}, ot = {
	key: 1,
	class: "fed-shares__responded"
}, st = { key: 0 }, ct = {
	id: "panel-outgoing",
	role: "tabpanel",
	"aria-labelledby": "tab-outgoing"
}, lt = {
	key: 0,
	class: "fed-shares__skel"
}, ut = {
	key: 3,
	class: "fed-shares__table-wrap"
}, dt = {
	class: "fed-shares__table",
	"aria-label": "Outgoing library shares"
}, en = { class: "fed-shares__library" }, tn = { class: "fed-shares__peer" }, D = { class: "fed-shares__date" }, O = {
	key: 0,
	class: "fed-shares__actions"
}, k = "Couldn’t load outgoing shares", A = /*#__PURE__*/ E(/* @__PURE__ */ c({
	__name: "FederationSharesPage",
	props: { client: {} },
	setup(c) {
		let E = c.client ?? ne, A = re(), { t: j } = ie(), M = ee("phlixConfig", null), N = d("incoming"), P = d([]), F = d([]), I = d(!1), L = d(!1), R = d(null), z = d(null), B = d(/* @__PURE__ */ new Set()), V = (e) => B.value.has(e), H = d(null);
		function nn(e) {
			e || (H.value = null);
		}
		async function rn() {
			let e = H.value;
			e !== null && await un(e.id);
		}
		let U = d(null), W = ["incoming", "outgoing"];
		function an(e) {
			let t = W.map((e) => ({
				value: e,
				label: e
			})), n = W.indexOf(N.value), r;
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
			r >= 0 && r !== n && (e.preventDefault(), N.value = W[r], function(e) {
				U.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(r));
		}
		function on(e) {
			return e === "accepted" || e === "rejected" ? e : "pending";
		}
		function sn(e) {
			return e === "active" || e === "revoked" ? e : "pending";
		}
		async function G() {
			I.value = !0, R.value = null;
			try {
				let e = await E.get("/api/v1/me/federation/library-shares/incoming");
				P.value = (e.incoming_offers || []).map((e) => ({
					id: e.id ?? "",
					peer_id: e.peer_id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: on(e.status),
					offered_at: T(e.offered_at) ?? "",
					responded_at: e.responded_at ?? null,
					accepted_by: e.accepted_by ?? null
				}));
			} catch (e) {
				R.value = y(e, "Couldn’t load incoming share offers.", M?.locale), A.error(R.value);
			} finally {
				I.value = !1;
			}
		}
		async function K() {
			L.value = !0, z.value = null;
			try {
				let e = await E.get("/api/v1/me/federation/library-shares/outgoing");
				F.value = (e.outgoing_shares || []).map((e) => ({
					id: e.id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					peer_id: e.peer_id ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: sn(e.status),
					shared_at: T(e.shared_at) ?? "",
					revoked_at: e.revoked_at ?? null
				}));
			} catch (e) {
				z.value = y(e, k, M?.locale), A.error(z.value);
			} finally {
				L.value = !1;
			}
		}
		async function q() {
			await Promise.all([G(), K()]);
		}
		async function cn(e) {
			if (!V(e)) {
				B.value.add(e);
				try {
					await E.post(`/api/v1/me/federation/library-shares/incoming/${e}/accept`), A.success("Share offer accepted."), await q();
				} catch (e) {
					A.error(y(e, "Couldn’t accept share offer.", M?.locale));
				} finally {
					B.value.delete(e);
				}
			}
		}
		async function ln(e) {
			if (!V(e)) {
				B.value.add(e);
				try {
					await E.post(`/api/v1/me/federation/library-shares/incoming/${e}/reject`), A.success("Share offer rejected."), await q();
				} catch (e) {
					A.error(y(e, "Couldn’t reject share offer.", M?.locale));
				} finally {
					B.value.delete(e);
				}
			}
		}
		async function un(e) {
			if (!V(e)) {
				B.value.add(e);
				try {
					await E.delete(`/api/v1/me/federation/library-shares/outgoing/${e}`), A.success(j("shares.revoked")), await q();
				} catch (e) {
					A.error(y(e, j("shares.revokeFailed"), M?.locale));
				} finally {
					B.value.delete(e);
				}
			}
		}
		function J(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		let dn = {
			pending: "warning",
			accepted: "success",
			rejected: "error"
		}, Y = {
			pending: "warning",
			active: "success",
			revoked: "neutral"
		}, er = {
			readwrite: "success",
			read: "info"
		};
		function X(e) {
			return er[e];
		}
		let tr = {
			read: "shares.permRead",
			readwrite: "shares.permReadwrite"
		};
		function Z(e) {
			return j(tr[e]);
		}
		let nr = {
			pending: "shares.statusPending",
			accepted: "shares.statusAccepted",
			rejected: "shares.statusRejected"
		};
		function Q(e) {
			return j(nr[e]);
		}
		let rr = {
			pending: "shares.statusPending",
			active: "shares.statusActive",
			revoked: "shares.statusRevoked"
		}, $ = t(() => I.value && P.value.length === 0 && F.value.length === 0);
		return te(() => q()), (t, c) => (u(), i("section", se, [
			c[11] ||= a("header", { class: "fed-shares__head" }, [a("h1", {
				id: "fed-shares-heading",
				class: "fed-shares__title"
			}, "Federation library shares"), a("p", { class: "fed-shares__subtitle" }, "Manage library share offers between your federation peers.")], -1),
			s(oe, {
				links: m(w)["federation-shares"].links,
				details: m(w)["federation-shares"].details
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
				ref: U,
				class: "fed-shares__tabs",
				role: "tablist",
				"aria-label": "Share offers",
				onKeydown: an
			}, [a("button", {
				id: "tab-incoming",
				type: "button",
				role: "tab",
				class: l(["fed-shares__tab", { "is-active": N.value === "incoming" }]),
				"aria-selected": N.value === "incoming",
				"aria-controls": "panel-incoming",
				tabindex: N.value === "incoming" ? 0 : -1,
				onClick: c[0] ||= (e) => N.value = "incoming"
			}, [c[3] ||= o(" Incoming ", -1), P.value.filter((e) => e.status === "pending").length > 0 ? (u(), i("span", le, p(P.value.filter((e) => e.status === "pending").length), 1)) : r("", !0)], 10, ce), a("button", {
				id: "tab-outgoing",
				type: "button",
				role: "tab",
				class: l(["fed-shares__tab", { "is-active": N.value === "outgoing" }]),
				"aria-selected": N.value === "outgoing",
				"aria-controls": "panel-outgoing",
				tabindex: N.value === "outgoing" ? 0 : -1,
				onClick: c[1] ||= (e) => N.value = "outgoing"
			}, " Outgoing ", 10, ue)], 544),
			_(a("div", de, [$.value ? (u(), i("div", et, [s(S, {
				variant: "text",
				lines: 6
			})])) : R.value ? (u(), n(C, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load incoming offers",
				description: R.value,
				role: "alert"
			}, {
				actions: g(() => [s(x, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: G
				}, {
					default: g(() => [...c[4] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : P.value.length === 0 ? (u(), n(C, {
				key: 2,
				icon: "bookmark",
				title: "No incoming library share offers",
				description: "Library share offers from other federation peers will appear here."
			})) : (u(), i("div", tt, [a("table", nt, [c[7] ||= a("thead", null, [a("tr", null, [
				a("th", { scope: "col" }, "Library"),
				a("th", { scope: "col" }, "Permission"),
				a("th", { scope: "col" }, "Status"),
				a("th", { scope: "col" }, "Offered"),
				a("th", {
					scope: "col",
					class: "fed-shares__actions-col"
				}, "Actions")
			])], -1), a("tbody", null, [(u(!0), i(e, null, f(P.value, (e) => (u(), i("tr", { key: e.id }, [
				a("td", null, [a("span", rt, p(e.library_name), 1)]),
				a("td", null, [s(b, { tone: X(e.permission) }, {
					default: g(() => [o(p(Z(e.permission)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", null, [s(b, { tone: function(e) {
					return dn[e];
				}(e.status) }, {
					default: g(() => [o(p(Q(e.status)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", it, p(J(e.offered_at)), 1),
				a("td", null, [e.status === "pending" ? (u(), i("div", at, [s(x, {
					variant: "solid",
					size: "sm",
					"aria-label": `Accept share of ${e.library_name}`,
					disabled: V(e.id),
					onClick: (t) => cn(e.id)
				}, {
					default: g(() => [...c[5] ||= [o(" Accept ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				]), s(x, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Reject share of ${e.library_name}`,
					disabled: V(e.id),
					onClick: (t) => ln(e.id)
				}, {
					default: g(() => [...c[6] ||= [o(" Reject ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])])) : (u(), i("span", ot, [o(p(Q(e.status)) + " ", 1), e.responded_at ? (u(), i("span", st, " · " + p(J(e.responded_at)), 1)) : r("", !0)]))])
			]))), 128))])])]))], 512), [[h, N.value === "incoming"]]),
			_(a("div", ct, [$.value ? (u(), i("div", lt, [s(S, {
				variant: "text",
				lines: 6
			})])) : z.value ? (u(), n(C, {
				key: 1,
				icon: "alert",
				title: k,
				description: z.value && z.value !== k ? z.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [s(x, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: K
				}, {
					default: g(() => [...c[8] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : F.value.length === 0 ? (u(), n(C, {
				key: 2,
				icon: "bookmark",
				title: "No outgoing library shares",
				description: "Libraries you share with federation peers will appear here."
			})) : (u(), i("div", ut, [a("table", dt, [c[10] ||= a("thead", null, [a("tr", null, [
				a("th", { scope: "col" }, "Library"),
				a("th", { scope: "col" }, "Peer"),
				a("th", { scope: "col" }, "Permission"),
				a("th", { scope: "col" }, "Status"),
				a("th", { scope: "col" }, "Shared"),
				a("th", {
					scope: "col",
					class: "fed-shares__actions-col"
				}, "Actions")
			])], -1), a("tbody", null, [(u(!0), i(e, null, f(F.value, (e) => (u(), i("tr", { key: e.id }, [
				a("td", null, [a("span", en, p(e.library_name), 1)]),
				a("td", tn, p(e.peer_id), 1),
				a("td", null, [s(b, { tone: X(e.permission) }, {
					default: g(() => [o(p(Z(e.permission)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", null, [s(b, { tone: function(e) {
					return Y[e];
				}(e.status) }, {
					default: g(() => [o(p(function(e) {
						return j(rr[e]);
					}(e.status)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", D, p(J(e.shared_at)), 1),
				a("td", null, [e.status === "revoked" ? r("", !0) : (u(), i("div", O, [s(x, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Revoke share of ${e.library_name}`,
					disabled: V(e.id),
					onClick: (t) => function(e) {
						H.value = e;
					}(e)
				}, {
					default: g(() => [...c[9] ||= [o(" Revoke ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])]))])
			]))), 128))])])]))], 512), [[h, N.value === "outgoing"]]),
			s(ae, {
				open: H.value !== null,
				message: m(j)("shares.revokeConfirm"),
				"confirm-label": m(j)("itemActions.remove"),
				danger: "",
				action: rn,
				"onUpdate:open": nn
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-e1d7d707"]]);
export { A as default };

//# sourceMappingURL=FederationSharesPage-BITHUlx5.js.map