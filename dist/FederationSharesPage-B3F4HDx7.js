import { i as e } from "./client-CK5-Gw7N.js";
import { n as t } from "./listbox-Dr6NFVBJ.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-DheLYjp4.js";
import { n as i } from "./useMessages-YyT0f4xD.js";
import { t as a } from "./Badge-WI8cqfTf.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as s } from "./Skeleton-hadcC6aV.js";
import { t as c } from "./EmptyState-BkTKUlNZ.js";
import { t as l } from "./PageHint-DW6JDPyw.js";
import { t as u } from "./hubHelpLinks-Cd1Fx0ej.js";
import { t as d } from "./normalize-BFykafcz.js";
import { f } from "./messages-CJrHtZON.js";
import { Fragment as p, computed as ee, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as te, normalizeClass as x, onMounted as ne, openBlock as S, ref as C, renderList as w, toDisplayString as T, unref as E, vShow as D, withCtx as O, withDirectives as k } from "vue";
// src/pages/FederationSharesPage.vue?vue&type=script&setup=true&lang.ts
var re = {
	class: "fed-shares",
	"aria-labelledby": "fed-shares-heading"
}, ie = ["aria-selected", "tabindex"], ae = {
	key: 0,
	class: "fed-shares__tab-badge"
}, oe = ["aria-selected", "tabindex"], se = {
	id: "panel-incoming",
	role: "tabpanel",
	"aria-labelledby": "tab-incoming"
}, ce = {
	key: 0,
	class: "fed-shares__skel"
}, le = {
	key: 3,
	class: "fed-shares__table-wrap"
}, ue = {
	class: "fed-shares__table",
	"aria-label": "Incoming library share offers"
}, de = { class: "fed-shares__library" }, fe = { class: "fed-shares__date" }, pe = {
	key: 0,
	class: "fed-shares__actions"
}, me = {
	key: 1,
	class: "fed-shares__responded"
}, he = { key: 0 }, ge = {
	id: "panel-outgoing",
	role: "tabpanel",
	"aria-labelledby": "tab-outgoing"
}, _e = {
	key: 0,
	class: "fed-shares__skel"
}, ve = {
	key: 3,
	class: "fed-shares__table-wrap"
}, ye = {
	class: "fed-shares__table",
	"aria-label": "Outgoing library shares"
}, be = { class: "fed-shares__library" }, xe = { class: "fed-shares__peer" }, A = { class: "fed-shares__date" }, j = {
	key: 0,
	class: "fed-shares__actions"
}, M = "Couldn’t load outgoing shares", N = /*#__PURE__*/ f(/* @__PURE__ */ b({
	__name: "FederationSharesPage",
	props: { client: {} },
	setup(f) {
		let b = f.client ?? e, N = n(), { t: P } = i(), F = te("phlixConfig", null), I = C("incoming"), L = C([]), R = C([]), z = C(!1), B = C(!1), V = C(null), H = C(null), U = C(/* @__PURE__ */ new Set()), W = (e) => U.value.has(e), G = C(null), K = ["incoming", "outgoing"];
		function Se(e) {
			G.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
		}
		function Ce(e) {
			let n = K.map((e) => ({
				value: e,
				label: e
			})), r = K.indexOf(I.value), i;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					i = t(n, r, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					i = t(n, r, -1);
					break;
				case "Home":
					i = t(n, -1, 1);
					break;
				case "End":
					i = t(n, 0, -1);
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
				let e = await b.get("/api/v1/me/federation/library-shares/incoming");
				L.value = (e.incoming_offers || []).map((e) => ({
					id: e.id ?? "",
					peer_id: e.peer_id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: we(e.status),
					offered_at: d(e.offered_at) ?? "",
					responded_at: e.responded_at ?? null,
					accepted_by: e.accepted_by ?? null
				}));
			} catch (e) {
				V.value = r(e, "Couldn’t load incoming share offers.", F?.locale), N.error(V.value);
			} finally {
				z.value = !1;
			}
		}
		async function J() {
			B.value = !0, H.value = null;
			try {
				let e = await b.get("/api/v1/me/federation/library-shares/outgoing");
				R.value = (e.outgoing_shares || []).map((e) => ({
					id: e.id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					peer_id: e.peer_id ?? "",
					permission: e.permission === "readwrite" ? "readwrite" : "read",
					status: Te(e.status),
					shared_at: d(e.shared_at) ?? "",
					revoked_at: e.revoked_at ?? null
				}));
			} catch (e) {
				H.value = r(e, M, F?.locale), N.error(H.value);
			} finally {
				B.value = !1;
			}
		}
		async function Y() {
			await Promise.all([q(), J()]);
		}
		async function Ee(e) {
			if (!W(e)) {
				U.value.add(e);
				try {
					await b.post(`/api/v1/me/federation/library-shares/incoming/${e}/accept`), N.success("Share offer accepted."), await Y();
				} catch (e) {
					N.error(r(e, "Couldn’t accept share offer.", F?.locale));
				} finally {
					U.value.delete(e);
				}
			}
		}
		async function X(e) {
			if (!W(e)) {
				U.value.add(e);
				try {
					await b.post(`/api/v1/me/federation/library-shares/incoming/${e}/reject`), N.success("Share offer rejected."), await Y();
				} catch (e) {
					N.error(r(e, "Couldn’t reject share offer.", F?.locale));
				} finally {
					U.value.delete(e);
				}
			}
		}
		async function De(e) {
			if (!W(e)) {
				U.value.add(e);
				try {
					await b.delete(`/api/v1/me/federation/library-shares/outgoing/${e}`), N.success(P("shares.revoked")), await Y();
				} catch (e) {
					N.error(r(e, P("shares.revokeFailed"), F?.locale));
				} finally {
					U.value.delete(e);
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
		let $ = ee(() => z.value && L.value.length === 0 && R.value.length === 0);
		return ne(() => Y()), (e, t) => (S(), g("section", re, [
			t[11] ||= _("header", { class: "fed-shares__head" }, [_("h1", {
				id: "fed-shares-heading",
				class: "fed-shares__title"
			}, "Federation library shares"), _("p", { class: "fed-shares__subtitle" }, "Manage library share offers between your federation peers.")], -1),
			y(l, {
				links: E(u)["federation-shares"].links,
				details: E(u)["federation-shares"].details
			}, {
				default: O(() => [...t[2] ||= [
					v(" Library shares that flow between federated servers. ", -1),
					_("strong", null, "Incoming", -1),
					v(" lists libraries peers have offered this server, which you can accept or reject; ", -1),
					_("strong", null, "Outgoing", -1),
					v(" lists libraries this server has offered. An administrator feature. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			_("div", {
				ref_key: "tablistEl",
				ref: G,
				class: "fed-shares__tabs",
				role: "tablist",
				"aria-label": "Share offers",
				onKeydown: Ce
			}, [_("button", {
				id: "tab-incoming",
				type: "button",
				role: "tab",
				class: x(["fed-shares__tab", { "is-active": I.value === "incoming" }]),
				"aria-selected": I.value === "incoming",
				"aria-controls": "panel-incoming",
				tabindex: I.value === "incoming" ? 0 : -1,
				onClick: t[0] ||= (e) => I.value = "incoming"
			}, [t[3] ||= v(" Incoming ", -1), L.value.filter((e) => e.status === "pending").length > 0 ? (S(), g("span", ae, T(L.value.filter((e) => e.status === "pending").length), 1)) : h("", !0)], 10, ie), _("button", {
				id: "tab-outgoing",
				type: "button",
				role: "tab",
				class: x(["fed-shares__tab", { "is-active": I.value === "outgoing" }]),
				"aria-selected": I.value === "outgoing",
				"aria-controls": "panel-outgoing",
				tabindex: I.value === "outgoing" ? 0 : -1,
				onClick: t[1] ||= (e) => I.value = "outgoing"
			}, " Outgoing ", 10, oe)], 544),
			k(_("div", se, [$.value ? (S(), g("div", ce, [y(s, {
				variant: "text",
				lines: 6
			})])) : V.value ? (S(), m(c, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load incoming offers",
				description: V.value
			}, {
				actions: O(() => [y(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: q
				}, {
					default: O(() => [...t[4] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : L.value.length === 0 ? (S(), m(c, {
				key: 2,
				icon: "bookmark",
				title: "No incoming library share offers",
				description: "Library share offers from other federation peers will appear here."
			})) : (S(), g("div", le, [_("table", ue, [t[7] ||= _("thead", null, [_("tr", null, [
				_("th", { scope: "col" }, "Library"),
				_("th", { scope: "col" }, "Permission"),
				_("th", { scope: "col" }, "Status"),
				_("th", { scope: "col" }, "Offered"),
				_("th", {
					scope: "col",
					class: "fed-shares__actions-col"
				}, "Actions")
			])], -1), _("tbody", null, [(S(!0), g(p, null, w(L.value, (e) => (S(), g("tr", { key: e.id }, [
				_("td", null, [_("span", de, T(e.library_name), 1)]),
				_("td", null, [y(a, { tone: Q(e.permission) }, {
					default: O(() => [v(T(e.permission), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				_("td", null, [y(a, { tone: Oe(e.status) }, {
					default: O(() => [v(T(e.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				_("td", fe, T(Z(e.offered_at)), 1),
				_("td", null, [e.status === "pending" ? (S(), g("div", pe, [y(o, {
					variant: "solid",
					size: "sm",
					"aria-label": `Accept share of ${e.library_name}`,
					disabled: W(e.id),
					onClick: (t) => Ee(e.id)
				}, {
					default: O(() => [...t[5] ||= [v(" Accept ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				]), y(o, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Reject share of ${e.library_name}`,
					disabled: W(e.id),
					onClick: (t) => X(e.id)
				}, {
					default: O(() => [...t[6] ||= [v(" Reject ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])])) : (S(), g("span", me, [v(T(e.status === "accepted" ? "Accepted" : "Rejected") + " ", 1), e.responded_at ? (S(), g("span", he, " · " + T(Z(e.responded_at)), 1)) : h("", !0)]))])
			]))), 128))])])]))], 512), [[D, I.value === "incoming"]]),
			k(_("div", ge, [$.value ? (S(), g("div", _e, [y(s, {
				variant: "text",
				lines: 6
			})])) : H.value ? (S(), m(c, {
				key: 1,
				icon: "alert",
				title: M,
				description: H.value && H.value !== M ? H.value : void 0
			}, {
				actions: O(() => [y(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: J
				}, {
					default: O(() => [...t[8] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : R.value.length === 0 ? (S(), m(c, {
				key: 2,
				icon: "bookmark",
				title: "No outgoing library shares",
				description: "Libraries you share with federation peers will appear here."
			})) : (S(), g("div", ve, [_("table", ye, [t[10] ||= _("thead", null, [_("tr", null, [
				_("th", { scope: "col" }, "Library"),
				_("th", { scope: "col" }, "Peer"),
				_("th", { scope: "col" }, "Permission"),
				_("th", { scope: "col" }, "Status"),
				_("th", { scope: "col" }, "Shared"),
				_("th", {
					scope: "col",
					class: "fed-shares__actions-col"
				}, "Actions")
			])], -1), _("tbody", null, [(S(!0), g(p, null, w(R.value, (e) => (S(), g("tr", { key: e.id }, [
				_("td", null, [_("span", be, T(e.library_name), 1)]),
				_("td", xe, T(e.peer_id), 1),
				_("td", null, [y(a, { tone: Q(e.permission) }, {
					default: O(() => [v(T(e.permission), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				_("td", null, [y(a, { tone: ke(e.status) }, {
					default: O(() => [v(T(Ae(e.status)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				_("td", A, T(Z(e.shared_at)), 1),
				_("td", null, [e.status === "revoked" ? h("", !0) : (S(), g("div", j, [y(o, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Revoke share of ${e.library_name}`,
					disabled: W(e.id),
					onClick: (t) => De(e.id)
				}, {
					default: O(() => [...t[9] ||= [v(" Revoke ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"disabled",
					"onClick"
				])]))])
			]))), 128))])])]))], 512), [[D, I.value === "outgoing"]])
		]));
	}
}), [["__scopeId", "data-v-24117706"]]);
export { N as default };

//# sourceMappingURL=FederationSharesPage-B3F4HDx7.js.map