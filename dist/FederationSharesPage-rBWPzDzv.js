import { F as e, i as t } from "./client-BnjOmKxh.js";
import { n } from "./listbox-Dr6NFVBJ.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-BRIGcQGr.js";
import { n as ee } from "./useMessages-ToYaSjFX.js";
import { t as a } from "./Badge-DFbUExY4.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as s } from "./Skeleton-D_aTkTGr.js";
import { t as c } from "./EmptyState-Cz57Fqfn.js";
import { t as te } from "./PageHint-7S_d7nxC.js";
import { t as l } from "./hubHelpLinks-BNMhK6oW.js";
import { t as u } from "./normalize-BFykafcz.js";
import { f as d } from "./messages-Ca6dwCDv.js";
import { Fragment as f, computed as ne, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createTextVNode as _, createVNode as v, defineComponent as y, inject as re, normalizeClass as b, onMounted as ie, openBlock as x, ref as S, renderList as C, toDisplayString as w, unref as T, vShow as E, withCtx as D, withDirectives as O } from "vue";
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
}, fe = {
	class: "fed-shares__table",
	"aria-label": "Incoming library share offers"
}, pe = { class: "fed-shares__library" }, me = { class: "fed-shares__date" }, he = {
	key: 0,
	class: "fed-shares__actions"
}, ge = {
	key: 1,
	class: "fed-shares__responded"
}, _e = { key: 0 }, ve = {
	id: "panel-outgoing",
	role: "tabpanel",
	"aria-labelledby": "tab-outgoing"
}, ye = {
	key: 0,
	class: "fed-shares__skel"
}, be = {
	key: 3,
	class: "fed-shares__table-wrap"
}, xe = {
	class: "fed-shares__table",
	"aria-label": "Outgoing library shares"
}, k = { class: "fed-shares__library" }, A = { class: "fed-shares__peer" }, j = { class: "fed-shares__date" }, M = {
	key: 0,
	class: "fed-shares__actions"
}, N = /*#__PURE__*/ d(/* @__PURE__ */ y({
	__name: "FederationSharesPage",
	props: { client: {} },
	setup(d) {
		let y = d.client ?? t, N = r(), { t: P } = ee(), F = re("phlixConfig", null), I = S("incoming"), L = S([]), R = S([]), z = S(!1), B = S(!1), V = S(null), H = S(null), U = S(/* @__PURE__ */ new Set()), W = (e) => U.value.has(e), G = S(null), K = ["incoming", "outgoing"];
		function Se(e) {
			G.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
		}
		function Ce(e) {
			let t = K.map((e) => ({
				value: e,
				label: e
			})), r = K.indexOf(I.value), i;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					i = n(t, r, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					i = n(t, r, -1);
					break;
				case "Home":
					i = n(t, -1, 1);
					break;
				case "End":
					i = n(t, 0, -1);
					break;
				default: return;
			}
			i >= 0 && i !== r && (e.preventDefault(), I.value = K[i], Se(i));
		}
		function we(e) {
			return e === "accepted" || e === "rejected" ? e : "pending";
		}
		function Te(e) {
			return e === "active" || e === "revoked" ? e : "pending";
		}
		async function q() {
			z.value = !0, V.value = null;
			try {
				let e = await y.get("/api/v1/me/federation/library-shares/incoming");
				L.value = (e.incoming_offers || []).map((e) => ({
					id: e.id ?? "",
					peer_id: e.peer_id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: we(e.status),
					offered_at: u(e.offered_at) ?? "",
					responded_at: e.responded_at ?? null,
					accepted_by: e.accepted_by ?? null
				}));
			} catch (e) {
				V.value = i(e, "Failed to load incoming share offers.", F?.locale), N.error(V.value);
			} finally {
				z.value = !1;
			}
		}
		async function J() {
			B.value = !0, H.value = null;
			try {
				let e = await y.get("/api/v1/me/federation/library-shares/outgoing");
				R.value = (e.outgoing_shares || []).map((e) => ({
					id: e.id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					peer_id: e.peer_id ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: Te(e.status),
					shared_at: u(e.shared_at) ?? "",
					revoked_at: e.revoked_at ?? null
				}));
			} catch (e) {
				H.value = i(e, "Failed to load outgoing shares.", F?.locale), N.error(H.value);
			} finally {
				B.value = !1;
			}
		}
		async function Y() {
			await Promise.all([q(), J()]);
		}
		async function Ee(t) {
			if (!W(t)) {
				U.value.add(t);
				try {
					await y.post(`/api/v1/me/federation/library-shares/incoming/${t}/accept`), N.success("Share offer accepted."), await Y();
				} catch (t) {
					N.error(e(t, "Failed to accept share offer."));
				} finally {
					U.value.delete(t);
				}
			}
		}
		async function X(t) {
			if (!W(t)) {
				U.value.add(t);
				try {
					await y.post(`/api/v1/me/federation/library-shares/incoming/${t}/reject`), N.success("Share offer rejected."), await Y();
				} catch (t) {
					N.error(e(t, "Failed to reject share offer."));
				} finally {
					U.value.delete(t);
				}
			}
		}
		async function De(t) {
			if (!W(t)) {
				U.value.add(t);
				try {
					await y.delete(`/api/v1/me/federation/library-shares/outgoing/${t}`), N.success(P("shares.revoked")), await Y();
				} catch (t) {
					N.error(e(t, P("shares.revokeFailed")));
				} finally {
					U.value.delete(t);
				}
			}
		}
		function Z(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		function Oe(e) {
			switch (e) {
				case "pending": return "warning";
				case "accepted": return "success";
				case "rejected": return "error";
				default: return "warning";
			}
		}
		function ke(e) {
			switch (e) {
				case "pending": return "warning";
				case "active": return "success";
				case "revoked": return "neutral";
				default: return "warning";
			}
		}
		function Ae(e) {
			switch (e) {
				case "pending": return "Pending";
				case "active": return "Active";
				case "revoked": return "Revoked";
				default: return e;
			}
		}
		function Q(e) {
			switch (e) {
				case "readwrite": return "success";
				default: return "info";
			}
		}
		let $ = ne(() => z.value && L.value.length === 0 && R.value.length === 0);
		return ie(() => Y()), (e, t) => (x(), h("section", ae, [
			t[11] ||= g("header", { class: "fed-shares__head" }, [g("h1", {
				id: "fed-shares-heading",
				class: "fed-shares__title"
			}, "Federation library shares"), g("p", { class: "fed-shares__subtitle" }, "Manage library share offers between your federation peers.")], -1),
			v(te, {
				links: T(l)["federation-shares"].links,
				details: T(l)["federation-shares"].details
			}, {
				default: D(() => [...t[2] ||= [
					_(" Library shares that flow between federated servers. ", -1),
					g("strong", null, "Incoming", -1),
					_(" lists libraries peers have offered this server, which you can accept or reject; ", -1),
					g("strong", null, "Outgoing", -1),
					_(" lists libraries this server has offered. An administrator feature. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			g("div", {
				ref_key: "tablistEl",
				ref: G,
				class: "fed-shares__tabs",
				role: "tablist",
				"aria-label": "Share offers",
				onKeydown: Ce
			}, [g("button", {
				id: "tab-incoming",
				type: "button",
				role: "tab",
				class: b(["fed-shares__tab", { "is-active": I.value === "incoming" }]),
				"aria-selected": I.value === "incoming",
				"aria-controls": "panel-incoming",
				tabindex: I.value === "incoming" ? 0 : -1,
				onClick: t[0] ||= (e) => I.value = "incoming"
			}, [t[3] ||= _(" Incoming ", -1), L.value.filter((e) => e.status === "pending").length > 0 ? (x(), h("span", se, w(L.value.filter((e) => e.status === "pending").length), 1)) : m("", !0)], 10, oe), g("button", {
				id: "tab-outgoing",
				type: "button",
				role: "tab",
				class: b(["fed-shares__tab", { "is-active": I.value === "outgoing" }]),
				"aria-selected": I.value === "outgoing",
				"aria-controls": "panel-outgoing",
				tabindex: I.value === "outgoing" ? 0 : -1,
				onClick: t[1] ||= (e) => I.value = "outgoing"
			}, " Outgoing ", 10, ce)], 544),
			O(g("div", le, [$.value ? (x(), h("div", ue, [v(s, {
				variant: "text",
				lines: 6
			})])) : V.value ? (x(), p(c, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load incoming offers",
				description: V.value
			}, {
				actions: D(() => [v(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: q
				}, {
					default: D(() => [...t[4] ||= [_("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : L.value.length === 0 ? (x(), p(c, {
				key: 2,
				icon: "bookmark",
				title: "No incoming library share offers",
				description: "Library share offers from other federation peers will appear here."
			})) : (x(), h("div", de, [g("table", fe, [t[7] ||= g("thead", null, [g("tr", null, [
				g("th", { scope: "col" }, "Library"),
				g("th", { scope: "col" }, "Permission"),
				g("th", { scope: "col" }, "Status"),
				g("th", { scope: "col" }, "Offered"),
				g("th", {
					scope: "col",
					class: "fed-shares__actions-col"
				}, "Actions")
			])], -1), g("tbody", null, [(x(!0), h(f, null, C(L.value, (e) => (x(), h("tr", { key: e.id }, [
				g("td", null, [g("span", pe, w(e.library_name), 1)]),
				g("td", null, [v(a, { tone: Q(e.permission) }, {
					default: D(() => [_(w(e.permission), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				g("td", null, [v(a, { tone: Oe(e.status) }, {
					default: D(() => [_(w(e.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				g("td", me, w(Z(e.offered_at)), 1),
				g("td", null, [e.status === "pending" ? (x(), h("div", he, [v(o, {
					variant: "solid",
					size: "sm",
					"aria-label": `Accept share of ${e.library_name}`,
					disabled: W(e.id),
					onClick: (t) => Ee(e.id)
				}, {
					default: D(() => [...t[5] ||= [_(" Accept ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				]), v(o, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Reject share of ${e.library_name}`,
					disabled: W(e.id),
					onClick: (t) => X(e.id)
				}, {
					default: D(() => [...t[6] ||= [_(" Reject ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])])) : (x(), h("span", ge, [_(w(e.status === "accepted" ? "Accepted" : "Rejected") + " ", 1), e.responded_at ? (x(), h("span", _e, " · " + w(Z(e.responded_at)), 1)) : m("", !0)]))])
			]))), 128))])])]))], 512), [[E, I.value === "incoming"]]),
			O(g("div", ve, [$.value ? (x(), h("div", ye, [v(s, {
				variant: "text",
				lines: 6
			})])) : H.value ? (x(), p(c, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load outgoing shares",
				description: H.value
			}, {
				actions: D(() => [v(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: J
				}, {
					default: D(() => [...t[8] ||= [_("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : R.value.length === 0 ? (x(), p(c, {
				key: 2,
				icon: "bookmark",
				title: "No outgoing library shares",
				description: "Libraries you share with federation peers will appear here."
			})) : (x(), h("div", be, [g("table", xe, [t[10] ||= g("thead", null, [g("tr", null, [
				g("th", { scope: "col" }, "Library"),
				g("th", { scope: "col" }, "Peer"),
				g("th", { scope: "col" }, "Permission"),
				g("th", { scope: "col" }, "Status"),
				g("th", { scope: "col" }, "Shared"),
				g("th", {
					scope: "col",
					class: "fed-shares__actions-col"
				}, "Actions")
			])], -1), g("tbody", null, [(x(!0), h(f, null, C(R.value, (e) => (x(), h("tr", { key: e.id }, [
				g("td", null, [g("span", k, w(e.library_name), 1)]),
				g("td", A, w(e.peer_id), 1),
				g("td", null, [v(a, { tone: Q(e.permission) }, {
					default: D(() => [_(w(e.permission), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				g("td", null, [v(a, { tone: ke(e.status) }, {
					default: D(() => [_(w(Ae(e.status)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				g("td", j, w(Z(e.shared_at)), 1),
				g("td", null, [e.status === "revoked" ? m("", !0) : (x(), h("div", M, [v(o, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Revoke share of ${e.library_name}`,
					disabled: W(e.id),
					onClick: (t) => De(e.id)
				}, {
					default: D(() => [...t[9] ||= [_(" Revoke ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])]))])
			]))), 128))])])]))], 512), [[E, I.value === "outgoing"]])
		]));
	}
}), [["__scopeId", "data-v-0b65fef7"]]);
export { N as default };

//# sourceMappingURL=FederationSharesPage-rBWPzDzv.js.map