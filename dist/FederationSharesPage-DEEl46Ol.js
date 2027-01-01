import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeClass as l, onMounted as te, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, vShow as h, withCtx as g, withDirectives as _ } from "vue";
import { i as ne } from "./client-BWZ05dEV.js";
import { r as v } from "./listbox-CDmE1tAs.js";
import { t as y } from "./useToastStore-C-q9iRWV.js";
import { r as b } from "./wireErrors-XXRZpLT4.js";
import { n as re } from "./useMessages-js6mzIvO.js";
import { t as x } from "./Badge-CU4oiu5A.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./Skeleton-BYvmo4Wh.js";
import { t as w } from "./EmptyState-C0b6xKuh.js";
import { t as ie } from "./PageHint-CW1Uz1nm.js";
import { t as T } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as E } from "./normalize-C0eYP52c.js";
import { t as D } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, ut = { class: "fed-shares__library" }, dt = { class: "fed-shares__peer" }, O = { class: "fed-shares__date" }, k = {
	key: 0,
	class: "fed-shares__actions"
}, A = "Couldn’t load outgoing shares", j = /*#__PURE__*/ D(/* @__PURE__ */ c({
	__name: "FederationSharesPage",
	props: { client: {} },
	setup(c) {
		let D = c.client ?? ne, j = y(), { t: M } = re(), N = ee("phlixConfig", null), P = d("incoming"), F = d([]), I = d([]), L = d(!1), R = d(!1), z = d(null), B = d(null), V = d(/* @__PURE__ */ new Set()), H = (e) => V.value.has(e), U = d(null), W = ["incoming", "outgoing"];
		function en(e) {
			let t = W.map((e) => ({
				value: e,
				label: e
			})), n = W.indexOf(P.value), r;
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
			r >= 0 && r !== n && (e.preventDefault(), P.value = W[r], function(e) {
				U.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(r));
		}
		function tn(e) {
			return e === "accepted" || e === "rejected" ? e : "pending";
		}
		function nn(e) {
			return e === "active" || e === "revoked" ? e : "pending";
		}
		async function G() {
			L.value = !0, z.value = null;
			try {
				let e = await D.get("/api/v1/me/federation/library-shares/incoming");
				F.value = (e.incoming_offers || []).map((e) => ({
					id: e.id ?? "",
					peer_id: e.peer_id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: tn(e.status),
					offered_at: E(e.offered_at) ?? "",
					responded_at: e.responded_at ?? null,
					accepted_by: e.accepted_by ?? null
				}));
			} catch (e) {
				z.value = b(e, "Couldn’t load incoming share offers.", N?.locale), j.error(z.value);
			} finally {
				L.value = !1;
			}
		}
		async function K() {
			R.value = !0, B.value = null;
			try {
				let e = await D.get("/api/v1/me/federation/library-shares/outgoing");
				I.value = (e.outgoing_shares || []).map((e) => ({
					id: e.id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					peer_id: e.peer_id ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: nn(e.status),
					shared_at: E(e.shared_at) ?? "",
					revoked_at: e.revoked_at ?? null
				}));
			} catch (e) {
				B.value = b(e, A, N?.locale), j.error(B.value);
			} finally {
				R.value = !1;
			}
		}
		async function q() {
			await Promise.all([G(), K()]);
		}
		async function rn(e) {
			if (!H(e)) {
				V.value.add(e);
				try {
					await D.post(`/api/v1/me/federation/library-shares/incoming/${e}/accept`), j.success("Share offer accepted."), await q();
				} catch (e) {
					j.error(b(e, "Couldn’t accept share offer.", N?.locale));
				} finally {
					V.value.delete(e);
				}
			}
		}
		async function an(e) {
			if (!H(e)) {
				V.value.add(e);
				try {
					await D.post(`/api/v1/me/federation/library-shares/incoming/${e}/reject`), j.success("Share offer rejected."), await q();
				} catch (e) {
					j.error(b(e, "Couldn’t reject share offer.", N?.locale));
				} finally {
					V.value.delete(e);
				}
			}
		}
		async function on(e) {
			if (!H(e)) {
				V.value.add(e);
				try {
					await D.delete(`/api/v1/me/federation/library-shares/outgoing/${e}`), j.success(M("shares.revoked")), await q();
				} catch (e) {
					j.error(b(e, M("shares.revokeFailed"), N?.locale));
				} finally {
					V.value.delete(e);
				}
			}
		}
		function J(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		let sn = {
			pending: "warning",
			accepted: "success",
			rejected: "error"
		}, cn = {
			pending: "warning",
			active: "success",
			revoked: "neutral"
		}, Y = {
			readwrite: "success",
			read: "info"
		};
		function X(e) {
			return Y[e];
		}
		let ln = {
			read: "shares.permRead",
			readwrite: "shares.permReadwrite"
		};
		function Z(e) {
			return M(ln[e]);
		}
		let un = {
			pending: "shares.statusPending",
			accepted: "shares.statusAccepted",
			rejected: "shares.statusRejected"
		};
		function Q(e) {
			return M(un[e]);
		}
		let dn = {
			pending: "shares.statusPending",
			active: "shares.statusActive",
			revoked: "shares.statusRevoked"
		}, $ = t(() => L.value && F.value.length === 0 && I.value.length === 0);
		return te(() => q()), (t, c) => (u(), i("section", ae, [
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
				ref: U,
				class: "fed-shares__tabs",
				role: "tablist",
				"aria-label": "Share offers",
				onKeydown: en
			}, [a("button", {
				id: "tab-incoming",
				type: "button",
				role: "tab",
				class: l(["fed-shares__tab", { "is-active": P.value === "incoming" }]),
				"aria-selected": P.value === "incoming",
				"aria-controls": "panel-incoming",
				tabindex: P.value === "incoming" ? 0 : -1,
				onClick: c[0] ||= (e) => P.value = "incoming"
			}, [c[3] ||= o(" Incoming ", -1), F.value.filter((e) => e.status === "pending").length > 0 ? (u(), i("span", se, p(F.value.filter((e) => e.status === "pending").length), 1)) : r("", !0)], 10, oe), a("button", {
				id: "tab-outgoing",
				type: "button",
				role: "tab",
				class: l(["fed-shares__tab", { "is-active": P.value === "outgoing" }]),
				"aria-selected": P.value === "outgoing",
				"aria-controls": "panel-outgoing",
				tabindex: P.value === "outgoing" ? 0 : -1,
				onClick: c[1] ||= (e) => P.value = "outgoing"
			}, " Outgoing ", 10, ce)], 544),
			_(a("div", le, [$.value ? (u(), i("div", ue, [s(C, {
				variant: "text",
				lines: 6
			})])) : z.value ? (u(), n(w, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load incoming offers",
				description: z.value,
				role: "alert"
			}, {
				actions: g(() => [s(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: G
				}, {
					default: g(() => [...c[4] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : F.value.length === 0 ? (u(), n(w, {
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
			])], -1), a("tbody", null, [(u(!0), i(e, null, f(F.value, (e) => (u(), i("tr", { key: e.id }, [
				a("td", null, [a("span", tt, p(e.library_name), 1)]),
				a("td", null, [s(x, { tone: X(e.permission) }, {
					default: g(() => [o(p(Z(e.permission)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", null, [s(x, { tone: function(e) {
					return sn[e];
				}(e.status) }, {
					default: g(() => [o(p(Q(e.status)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", nt, p(J(e.offered_at)), 1),
				a("td", null, [e.status === "pending" ? (u(), i("div", rt, [s(S, {
					variant: "solid",
					size: "sm",
					"aria-label": `Accept share of ${e.library_name}`,
					disabled: H(e.id),
					onClick: (t) => rn(e.id)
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
					disabled: H(e.id),
					onClick: (t) => an(e.id)
				}, {
					default: g(() => [...c[6] ||= [o(" Reject ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])])) : (u(), i("span", it, [o(p(Q(e.status)) + " ", 1), e.responded_at ? (u(), i("span", at, " · " + p(J(e.responded_at)), 1)) : r("", !0)]))])
			]))), 128))])])]))], 512), [[h, P.value === "incoming"]]),
			_(a("div", ot, [$.value ? (u(), i("div", st, [s(C, {
				variant: "text",
				lines: 6
			})])) : B.value ? (u(), n(w, {
				key: 1,
				icon: "alert",
				title: A,
				description: B.value && B.value !== A ? B.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [s(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: K
				}, {
					default: g(() => [...c[8] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : I.value.length === 0 ? (u(), n(w, {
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
			])], -1), a("tbody", null, [(u(!0), i(e, null, f(I.value, (e) => (u(), i("tr", { key: e.id }, [
				a("td", null, [a("span", ut, p(e.library_name), 1)]),
				a("td", dt, p(e.peer_id), 1),
				a("td", null, [s(x, { tone: X(e.permission) }, {
					default: g(() => [o(p(Z(e.permission)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", null, [s(x, { tone: function(e) {
					return cn[e];
				}(e.status) }, {
					default: g(() => [o(p(function(e) {
						return M(dn[e]);
					}(e.status)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				a("td", O, p(J(e.shared_at)), 1),
				a("td", null, [e.status === "revoked" ? r("", !0) : (u(), i("div", k, [s(S, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Revoke share of ${e.library_name}`,
					disabled: H(e.id),
					onClick: (t) => on(e.id)
				}, {
					default: g(() => [...c[9] ||= [o(" Revoke ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])]))])
			]))), 128))])])]))], 512), [[h, P.value === "outgoing"]])
		]));
	}
}), [["__scopeId", "data-v-4a3df4c0"]]);
export { j as default };

//# sourceMappingURL=FederationSharesPage-DEEl46Ol.js.map