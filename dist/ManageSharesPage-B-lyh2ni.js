import { i as e } from "./client-DL2E_ucP.js";
import { t } from "./useToastStore-C4gUSEOn.js";
import { n } from "./useMessages--3m1KR6Q.js";
import { t as r } from "./ConfirmDialog-Bgw4PJQT.js";
import { r as i } from "./wireErrors-D0_rwBI2.js";
import { t as a } from "./normalize-BFykafcz.js";
import { t as o } from "./Badge-DRRm3QkH.js";
import { t as s } from "./Button-DMfACk-K.js";
import { t as c } from "./Skeleton-BPq_27c4.js";
import { t as l } from "./EmptyState-CIhLkd7d.js";
import { t as u } from "./PageHint-BSOH9HyF.js";
import { t as d } from "./hubHelpLinks-BNMhK6oW.js";
import { f } from "./messages-BXx_KK2R.js";
import { Fragment as p, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as x, onMounted as S, openBlock as C, ref as w, renderList as T, toDisplayString as E, unref as D, withCtx as O } from "vue";
// src/pages/ManageSharesPage.vue?vue&type=script&setup=true&lang.ts
var k = {
	class: "shares",
	"aria-labelledby": "shares-heading"
}, A = {
	key: 0,
	class: "shares__skel"
}, j = {
	key: 3,
	class: "shares__table-wrap"
}, M = {
	class: "shares__table",
	"aria-label": "Library shares"
}, N = { class: "shares__library" }, P = { class: "shares__date" }, F = { class: "shares__date" }, I = ["data-testid"], L = { class: "shares__actions" }, R = "Couldn’t load shares", z = /*#__PURE__*/ f(/* @__PURE__ */ b({
	__name: "ManageSharesPage",
	props: { client: {} },
	setup(f) {
		let b = x("phlixConfig", null), z = f.client ?? e, B = t(), V = w([]), H = w(!0), U = w(null), { t: W } = n(), G = w(null);
		async function K(e = !1) {
			e && (H.value = !0), U.value = null;
			try {
				let e = await z.get("/api/v1/me/shares/");
				V.value = (e.outgoing || []).map((e) => ({
					id: e.id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					shared_with: e.collaborator_name ?? e.collaborator_user_id ?? "",
					permissions: e.permission_level === "readwrite" ? "write" : "read",
					created_at: a(e.created_at) ?? "",
					expires_at: a(e.expires_at)
				}));
			} catch (e) {
				U.value = i(e, R, b?.locale), B.error(U.value);
			} finally {
				e && (H.value = !1);
			}
		}
		async function q(e) {
			try {
				await z.delete(`/api/v1/me/shares/${e}`), B.success(W("shares.revoked")), await K();
			} catch (e) {
				B.error(i(e, W("shares.revokeFailed"), b?.locale));
			} finally {
				G.value = null;
			}
		}
		async function J() {
			let e = G.value;
			e !== null && await q(e);
		}
		function Y(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		function X(e) {
			return e ? new Date(e) < /* @__PURE__ */ new Date() : !1;
		}
		function Z(e) {
			switch (e) {
				case "read": return "info";
				case "write": return "success";
				default: return "neutral";
			}
		}
		return S(() => K(!0)), (e, t) => (C(), g("section", k, [
			t[7] ||= _("header", { class: "shares__head" }, [_("h1", {
				id: "shares-heading",
				class: "shares__title"
			}, "Manage shares"), _("p", { class: "shares__subtitle" }, "View and manage your shared libraries.")], -1),
			y(u, {
				links: D(d)["manage-shares"].links,
				details: D(d)["manage-shares"].details
			}, {
				default: O(() => [...t[2] ||= [
					v(" The libraries you have shared with other people, with the permission you granted and any expiry. ", -1),
					_("strong", null, "Revoke", -1),
					v(" ends a share immediately. Libraries others have shared with you appear under ", -1),
					_("strong", null, "Shared with me", -1),
					v(". ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			H.value ? (C(), g("div", A, [y(c, {
				variant: "text",
				lines: 6
			})])) : U.value ? (C(), m(l, {
				key: 1,
				icon: "alert",
				title: R,
				description: U.value && U.value !== R ? U.value : void 0
			}, {
				actions: O(() => [y(s, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => K(!0)
				}, {
					default: O(() => [...t[3] ||= [v("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : V.value.length === 0 ? (C(), m(l, {
				key: 2,
				icon: "bookmark",
				title: "No library shares",
				description: "Libraries you share with others will appear here."
			})) : (C(), g("div", j, [_("table", M, [t[6] ||= _("thead", null, [_("tr", null, [
				_("th", { scope: "col" }, "Library"),
				_("th", { scope: "col" }, "Shared with"),
				_("th", { scope: "col" }, "Permission"),
				_("th", { scope: "col" }, "Created"),
				_("th", { scope: "col" }, "Expires"),
				_("th", {
					scope: "col",
					class: "shares__actions-col"
				}, "Actions")
			])], -1), _("tbody", null, [(C(!0), g(p, null, T(V.value, (e) => (C(), g("tr", { key: e.id }, [
				_("td", null, [_("span", N, E(e.library_name), 1)]),
				_("td", null, E(e.shared_with), 1),
				_("td", null, [y(o, { tone: Z(e.permissions) }, {
					default: O(() => [v(E(e.permissions), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				_("td", P, E(Y(e.created_at)), 1),
				_("td", F, [_("span", {
					class: "shares__expires",
					"data-testid": `expires-${e.id}`
				}, [v(E(Y(e.expires_at)) + " ", 1), X(e.expires_at) ? (C(), m(o, {
					key: 0,
					tone: "error"
				}, {
					default: O(() => [...t[4] ||= [v("Expired", -1)]]),
					_: 1
				})) : h("", !0)], 8, I)]),
				_("td", null, [_("div", L, [y(s, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Revoke share of ${e.library_name} with ${e.shared_with}`,
					onClick: (t) => G.value = e.id
				}, {
					default: O(() => [...t[5] ||= [v(" Revoke ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])])
			]))), 128))])])])),
			y(r, {
				open: G.value !== null,
				message: D(W)("shares.revokeConfirm"),
				"confirm-label": D(W)("shares.revokeLabel"),
				danger: "",
				"onUpdate:open": t[1] ||= (e) => {
					e || (G.value = null);
				},
				onConfirm: J
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-12cb1bfd"]]);
export { z as default };

//# sourceMappingURL=ManageSharesPage-B-lyh2ni.js.map