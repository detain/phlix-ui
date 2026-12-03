import { F as e, i as t } from "./client-BnjOmKxh.js";
import { t as n } from "./normalize-BFykafcz.js";
import { t as r } from "./safeHref-Be5nFpx7.js";
import { t as i } from "./Badge-DFbUExY4.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./Skeleton-D_aTkTGr.js";
import { t as s } from "./EmptyState-Cz57Fqfn.js";
import { t as c } from "./PageHint-7S_d7nxC.js";
import { t as l } from "./hubHelpLinks-BNMhK6oW.js";
import { f as u } from "./messages-Ca6dwCDv.js";
import { Fragment as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, normalizeClass as y, onMounted as b, openBlock as x, ref as S, renderList as C, toDisplayString as w, unref as T, withCtx as E } from "vue";
// src/pages/SharedWithMePage.vue?vue&type=script&setup=true&lang.ts
var D = {
	class: "shared-with-me",
	"aria-labelledby": "shared-with-me-heading"
}, O = {
	key: 0,
	class: "shared-with-me__skel"
}, k = {
	key: 3,
	class: "shared-with-me__grid"
}, A = { class: "share-card__header" }, j = { class: "share-card__library" }, M = { class: "share-card__badges" }, N = { class: "share-card__body" }, P = { class: "share-card__details" }, F = { class: "share-card__detail" }, I = { class: "share-card__detail" }, L = { class: "share-card__detail" }, R = { class: "share-card__detail" }, z = { class: "share-card__footer" }, B = /*#__PURE__*/ u(/* @__PURE__ */ v({
	__name: "SharedWithMePage",
	props: { client: {} },
	setup(u) {
		let v = u.client ?? t, B = S([]), V = S(!0), H = S(null);
		async function U(t = !1) {
			t && (V.value = !0), H.value = null;
			try {
				let e = await v.get("/api/v1/me/shares");
				B.value = [...e.incoming || []].sort((e, t) => (t.created_at ?? 0) - (e.created_at ?? 0));
			} catch (t) {
				H.value = e(t, "Failed to load shared libraries.");
			} finally {
				t && (V.value = !1);
			}
		}
		function W(e) {
			switch (e) {
				case "read": return "info";
				case "readwrite": return "success";
				default: return "neutral";
			}
		}
		function G(e) {
			return e === "readwrite" ? "Read / Write" : "Read only";
		}
		function K(e) {
			let t = n(e);
			return t ? new Date(t).toLocaleDateString() : "—";
		}
		function q(e) {
			let t = n(e);
			return t ? new Date(t) < /* @__PURE__ */ new Date() : !1;
		}
		function J(e) {
			let t = e.access_urls?.[0];
			if (!t) return;
			let n = r(t);
			n && window.open(n, "_blank", "noopener,noreferrer");
		}
		return b(() => U(!0)), (e, t) => (x(), m("section", D, [
			t[9] ||= h("header", { class: "shared-with-me__head" }, [h("h1", {
				id: "shared-with-me-heading",
				class: "shared-with-me__title"
			}, "Shared with me"), h("p", { class: "shared-with-me__subtitle" }, " Libraries shared with you by other users. ")], -1),
			_(c, {
				links: T(l)["shared-with-me"].links,
				details: T(l)["shared-with-me"].details
			}, {
				default: E(() => [...t[1] ||= [
					g(" Libraries other people have shared with you. Each card shows the owner, the server the library lives on, and whether you have ", -1),
					h("strong", null, "read-only", -1),
					g(" or ", -1),
					h("strong", null, "read and write", -1),
					g(" access. Only currently-active shares appear here. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			V.value ? (x(), m("div", O, [_(o, {
				variant: "text",
				lines: 6
			})])) : H.value ? (x(), f(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load shared libraries",
				description: H.value
			}, {
				actions: E(() => [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => U(!0)
				}, {
					default: E(() => [...t[2] ||= [g(" Retry ", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : B.value.length === 0 ? (x(), f(s, {
				key: 2,
				icon: "bookmark",
				title: "No shared libraries",
				description: "Libraries shared with you will appear here."
			})) : (x(), m("div", k, [(x(!0), m(d, null, C(B.value, (e) => (x(), m("article", {
				key: e.share_id,
				class: y(["share-card", { "share-card--expired": q(e.expires_at) }])
			}, [
				h("div", A, [h("h2", j, w(e.library_name), 1), h("div", M, [_(i, { tone: W(e.permission_level) }, {
					default: E(() => [g(w(G(e.permission_level)), 1)]),
					_: 2
				}, 1032, ["tone"]), q(e.expires_at) ? (x(), f(i, {
					key: 0,
					tone: "error"
				}, {
					default: E(() => [...t[3] ||= [g("Expired", -1)]]),
					_: 1
				})) : p("", !0)])]),
				h("div", N, [h("dl", P, [
					h("div", F, [t[4] ||= h("dt", null, "Server", -1), h("dd", null, w(e.server_name), 1)]),
					h("div", I, [t[5] ||= h("dt", null, "Shared by", -1), h("dd", null, w(e.owner_name), 1)]),
					h("div", L, [t[6] ||= h("dt", null, "Received", -1), h("dd", null, w(K(e.created_at)), 1)]),
					h("div", R, [t[7] ||= h("dt", null, "Expires", -1), h("dd", null, w(e.expires_at === null ? "Never" : K(e.expires_at)), 1)])
				])]),
				h("div", z, [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "list",
					disabled: !e.access_urls?.length,
					title: e.access_urls?.length ? `Open ${e.server_name} at ${e.access_urls[0]}` : "This server has not reported a reachable URL yet",
					"aria-label": `Open ${e.server_name}`,
					onClick: (t) => J(e)
				}, {
					default: E(() => [...t[8] ||= [g(" Open Server ", -1)]]),
					_: 1
				}, 8, [
					"disabled",
					"title",
					"aria-label",
					"onClick"
				])])
			], 2))), 128))]))
		]));
	}
}), [["__scopeId", "data-v-90158f25"]]);
export { B as default };

//# sourceMappingURL=SharedWithMePage-D10bdO32.js.map