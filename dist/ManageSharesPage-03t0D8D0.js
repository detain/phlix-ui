import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, withCtx as h } from "vue";
import { i as g } from "./client-Di6G7Ka3.js";
import { t as _ } from "./useToastStore-C-q9iRWV.js";
import { n as v } from "./useMessages-CHdJ-LPD.js";
import { t as y } from "./ConfirmDialog-Br_nOhyj.js";
import { r as b } from "./wireErrors-Dk2wZOLC.js";
import { t as x } from "./normalize-C0eYP52c.js";
import { t as S } from "./Badge-CU4oiu5A.js";
import { t as C } from "./Button-CvISsL1K.js";
import { t as w } from "./Skeleton-BYvmo4Wh.js";
import { t as T } from "./EmptyState-C6OX1yXY.js";
import { t as E } from "./PageHint-r85R4vtG.js";
import { t as D } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as O } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, N = { class: "shares__library" }, P = { class: "shares__date" }, F = { class: "shares__date" }, I = ["data-testid"], L = { class: "shares__actions" }, R = "Couldn’t load shares", z = /*#__PURE__*/ O(/* @__PURE__ */ s({
	__name: "ManageSharesPage",
	props: { client: {} },
	setup(s) {
		let O = c("phlixConfig", null), z = s.client ?? g, B = _(), V = d([]), H = d(!0), U = d(null), { t: W } = v(), G = d(null), K = d(!1);
		async function q(e = !1) {
			e && (H.value = !0), U.value = null;
			try {
				let e = await z.get("/api/v1/me/shares/");
				V.value = (e.outgoing || []).map((e) => ({
					id: e.id ?? "",
					library_id: e.library_id ?? "",
					library_name: e.library_name ?? "",
					shared_with: e.collaborator_name ?? e.collaborator_user_id ?? "",
					permissions: e.permission_level === "readwrite" ? "write" : "read",
					created_at: x(e.created_at) ?? "",
					expires_at: x(e.expires_at)
				}));
			} catch (e) {
				U.value = b(e, R, O?.locale), B.error(U.value);
			} finally {
				e && (H.value = !1);
			}
		}
		async function J(e) {
			try {
				await z.delete(`/api/v1/me/shares/${e}`), B.success(W("shares.revoked")), await q();
			} catch (e) {
				B.error(b(e, W("shares.revokeFailed"), O?.locale));
			} finally {
				G.value = null;
			}
		}
		async function Y() {
			let e = G.value;
			if (!(e === null || K.value)) {
				K.value = !0;
				try {
					await J(e);
				} finally {
					K.value = !1;
				}
			}
		}
		function X(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		function Z(e) {
			switch (e) {
				case "read": return "info";
				case "write": return "success";
				default: return "neutral";
			}
		}
		return l(() => q(!0)), (s, c) => (u(), r("section", k, [
			c[7] ||= i("header", { class: "shares__head" }, [i("h1", {
				id: "shares-heading",
				class: "shares__title"
			}, "Manage shares"), i("p", { class: "shares__subtitle" }, "View and manage your shared libraries.")], -1),
			o(E, {
				links: m(D)["manage-shares"].links,
				details: m(D)["manage-shares"].details
			}, {
				default: h(() => [...c[2] ||= [
					a(" The libraries you have shared with other people, with the permission you granted and any expiry. ", -1),
					i("strong", null, "Revoke", -1),
					a(" ends a share immediately. Libraries others have shared with you appear under ", -1),
					i("strong", null, "Shared with me", -1),
					a(". ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			H.value ? (u(), r("div", A, [o(w, {
				variant: "text",
				lines: 6
			})])) : U.value ? (u(), t(T, {
				key: 1,
				icon: "alert",
				title: R,
				description: U.value && U.value !== R ? U.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [o(C, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[0] ||= (e) => q(!0)
				}, {
					default: h(() => [...c[3] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : V.value.length === 0 ? (u(), t(T, {
				key: 2,
				icon: "bookmark",
				title: "No library shares",
				description: "Libraries you share with others will appear here."
			})) : (u(), r("div", j, [i("table", M, [c[6] ||= i("thead", null, [i("tr", null, [
				i("th", { scope: "col" }, "Library"),
				i("th", { scope: "col" }, "Shared with"),
				i("th", { scope: "col" }, "Permission"),
				i("th", { scope: "col" }, "Created"),
				i("th", { scope: "col" }, "Expires"),
				i("th", {
					scope: "col",
					class: "shares__actions-col"
				}, "Actions")
			])], -1), i("tbody", null, [(u(!0), r(e, null, f(V.value, (e) => {
				var s;
				return u(), r("tr", { key: e.id }, [
					i("td", null, [i("span", N, p(e.library_name), 1)]),
					i("td", null, p(e.shared_with), 1),
					i("td", null, [o(S, { tone: Z(e.permissions) }, {
						default: h(() => [a(p(e.permissions), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					i("td", P, p(X(e.created_at)), 1),
					i("td", F, [i("span", {
						class: "shares__expires",
						"data-testid": `expires-${e.id}`
					}, [a(p(X(e.expires_at)) + " ", 1), (s = e.expires_at) && new Date(s) < /* @__PURE__ */ new Date() ? (u(), t(S, {
						key: 0,
						tone: "error"
					}, {
						default: h(() => [...c[4] ||= [a("Expired", -1)]]),
						_: 1
					})) : n("", !0)], 8, I)]),
					i("td", null, [i("div", L, [o(C, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Revoke share of ${e.library_name} with ${e.shared_with}`,
						onClick: (t) => G.value = e.id
					}, {
						default: h(() => [...c[5] ||= [a(" Revoke ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])])])
				]);
			}), 128))])])])),
			o(y, {
				open: G.value !== null,
				message: m(W)("shares.revokeConfirm"),
				"confirm-label": m(W)("shares.revokeLabel"),
				danger: "",
				action: Y,
				"onUpdate:open": c[1] ||= (e) => {
					e || (G.value = null);
				}
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), [["__scopeId", "data-v-cea011bf"]]);
export { z as default };

//# sourceMappingURL=ManageSharesPage-03t0D8D0.js.map