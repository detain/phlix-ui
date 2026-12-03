import { E as e, i as t } from "./client-B9-TpTBU.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { n as r } from "./useMessages-ToYaSjFX.js";
import { t as i } from "./ConfirmDialog-DG4AvfRS.js";
import { t as a } from "./normalize-BFykafcz.js";
import { t as o } from "./Badge-DFbUExY4.js";
import { t as s } from "./Button-Cw7aBDq5.js";
import { t as c } from "./Skeleton-D_aTkTGr.js";
import { t as l } from "./EmptyState-Cz57Fqfn.js";
import { t as u } from "./PageHint-7S_d7nxC.js";
import { t as d } from "./hubHelpLinks-BNMhK6oW.js";
import { f } from "./messages-Ca6dwCDv.js";
import { Fragment as p, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, onMounted as x, openBlock as S, ref as C, renderList as w, toDisplayString as T, unref as E, withCtx as D } from "vue";
// src/pages/ManageSharesPage.vue?vue&type=script&setup=true&lang.ts
var O = {
	class: "shares",
	"aria-labelledby": "shares-heading"
}, k = {
	key: 0,
	class: "shares__skel"
}, A = {
	key: 3,
	class: "shares__table-wrap"
}, j = {
	class: "shares__table",
	"aria-label": "Library shares"
}, M = { class: "shares__library" }, N = { class: "shares__date" }, P = { class: "shares__date" }, F = ["data-testid"], I = { class: "shares__actions" }, L = /*#__PURE__*/ f(/* @__PURE__ */ b({
	__name: "ManageSharesPage",
	props: { client: {} },
	setup(f) {
		let b = f.client ?? t, L = n(), R = C([]), z = C(!0), B = C(null), { t: V } = r(), H = C(null);
		async function U(t = !1) {
			t && (z.value = !0), B.value = null;
			try {
				let e = await b.get("/api/v1/me/shares/");
				R.value = (e.outgoing || []).map((e) => ({
					id: e.id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					shared_with: e.collaborator_name ?? e.collaborator_user_id ?? "",
					permissions: e.permission_level === "readwrite" ? "write" : "read",
					created_at: a(e.created_at) ?? "",
					expires_at: a(e.expires_at)
				}));
			} catch (t) {
				B.value = e(t, "Failed to load shares."), L.error(B.value);
			} finally {
				t && (z.value = !1);
			}
		}
		async function W(t) {
			try {
				await b.delete(`/api/v1/me/shares/${t}`), L.success(V("shares.revoked")), await U();
			} catch (t) {
				L.error(e(t, V("shares.revokeFailed")));
			} finally {
				H.value = null;
			}
		}
		async function G() {
			let e = H.value;
			e !== null && await W(e);
		}
		function K(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		function q(e) {
			return e ? new Date(e) < /* @__PURE__ */ new Date() : !1;
		}
		function J(e) {
			switch (e) {
				case "read": return "info";
				case "write": return "success";
				default: return "neutral";
			}
		}
		return x(() => U(!0)), (e, t) => (S(), g("section", O, [
			t[7] ||= _("header", { class: "shares__head" }, [_("h1", {
				id: "shares-heading",
				class: "shares__title"
			}, "Manage shares"), _("p", { class: "shares__subtitle" }, "View and manage your shared libraries.")], -1),
			y(u, {
				links: E(d)["manage-shares"].links,
				details: E(d)["manage-shares"].details
			}, {
				default: D(() => [...t[2] ||= [
					v(" The libraries you have shared with other people, with the permission you granted and any expiry. ", -1),
					_("strong", null, "Revoke", -1),
					v(" ends a share immediately. Libraries others have shared with you appear under ", -1),
					_("strong", null, "Shared with me", -1),
					v(". ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			z.value ? (S(), g("div", k, [y(c, {
				variant: "text",
				lines: 6
			})])) : B.value ? (S(), m(l, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load shares",
				description: B.value
			}, {
				actions: D(() => [y(s, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => U(!0)
				}, {
					default: D(() => [...t[3] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : R.value.length === 0 ? (S(), m(l, {
				key: 2,
				icon: "bookmark",
				title: "No library shares",
				description: "Libraries you share with others will appear here."
			})) : (S(), g("div", A, [_("table", j, [t[6] ||= _("thead", null, [_("tr", null, [
				_("th", { scope: "col" }, "Library"),
				_("th", { scope: "col" }, "Shared with"),
				_("th", { scope: "col" }, "Permission"),
				_("th", { scope: "col" }, "Created"),
				_("th", { scope: "col" }, "Expires"),
				_("th", {
					scope: "col",
					class: "shares__actions-col"
				}, "Actions")
			])], -1), _("tbody", null, [(S(!0), g(p, null, w(R.value, (e) => (S(), g("tr", { key: e.id }, [
				_("td", null, [_("span", M, T(e.library_name), 1)]),
				_("td", null, T(e.shared_with), 1),
				_("td", null, [y(o, { tone: J(e.permissions) }, {
					default: D(() => [v(T(e.permissions), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				_("td", N, T(K(e.created_at)), 1),
				_("td", P, [_("span", {
					class: "shares__expires",
					"data-testid": `expires-${e.id}`
				}, [v(T(K(e.expires_at)) + " ", 1), q(e.expires_at) ? (S(), m(o, {
					key: 0,
					tone: "error"
				}, {
					default: D(() => [...t[4] ||= [v("Expired", -1)]]),
					_: 1
				})) : h("", !0)], 8, F)]),
				_("td", null, [_("div", I, [y(s, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Revoke share of ${e.library_name} with ${e.shared_with}`,
					onClick: (t) => H.value = e.id
				}, {
					default: D(() => [...t[5] ||= [v(" Revoke ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])])
			]))), 128))])])])),
			y(i, {
				open: H.value !== null,
				message: E(V)("shares.revokeConfirm"),
				"confirm-label": E(V)("shares.revokeLabel"),
				danger: "",
				"onUpdate:open": t[1] ||= (e) => {
					e || (H.value = null);
				},
				onConfirm: G
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-c4f43366"]]);
export { L as default };

//# sourceMappingURL=ManageSharesPage-C-vUOqKb.js.map