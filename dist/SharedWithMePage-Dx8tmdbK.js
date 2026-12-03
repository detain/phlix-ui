import { i as e } from "./client-DL2E_ucP.js";
import { r as t } from "./wireErrors-D0_rwBI2.js";
import { t as n } from "./normalize-BFykafcz.js";
import { t as r } from "./safeHref-Be5nFpx7.js";
import { t as i } from "./Badge-DRRm3QkH.js";
import { t as a } from "./Button-DMfACk-K.js";
import { t as o } from "./Skeleton-BPq_27c4.js";
import { t as s } from "./EmptyState-CIhLkd7d.js";
import { t as c } from "./PageHint-BSOH9HyF.js";
import { t as l } from "./hubHelpLinks-BNMhK6oW.js";
import { f as u } from "./messages-BXx_KK2R.js";
import { Fragment as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createTextVNode as g, createVNode as _, defineComponent as v, inject as y, normalizeClass as b, onMounted as x, openBlock as S, ref as C, renderList as w, toDisplayString as T, unref as E, withCtx as D } from "vue";
// src/pages/SharedWithMePage.vue?vue&type=script&setup=true&lang.ts
var O = {
	class: "shared-with-me",
	"aria-labelledby": "shared-with-me-heading"
}, k = {
	key: 0,
	class: "shared-with-me__skel"
}, A = {
	key: 3,
	class: "shared-with-me__grid"
}, j = { class: "share-card__header" }, M = { class: "share-card__library" }, N = { class: "share-card__badges" }, P = { class: "share-card__body" }, F = { class: "share-card__details" }, I = { class: "share-card__detail" }, L = { class: "share-card__detail" }, R = { class: "share-card__detail" }, z = { class: "share-card__detail" }, B = { class: "share-card__footer" }, V = "Couldn’t load shared libraries", H = /*#__PURE__*/ u(/* @__PURE__ */ v({
	__name: "SharedWithMePage",
	props: { client: {} },
	setup(u) {
		let v = y("phlixConfig", null), H = u.client ?? e, U = C([]), W = C(!0), G = C(null);
		async function K(e = !1) {
			e && (W.value = !0), G.value = null;
			try {
				let e = await H.get("/api/v1/me/shares");
				U.value = [...e.incoming || []].sort((e, t) => (t.created_at ?? 0) - (e.created_at ?? 0));
			} catch (e) {
				G.value = t(e, V, v?.locale);
			} finally {
				e && (W.value = !1);
			}
		}
		function q(e) {
			switch (e) {
				case "read": return "info";
				case "readwrite": return "success";
				default: return "neutral";
			}
		}
		function J(e) {
			return e === "readwrite" ? "Read / Write" : "Read only";
		}
		function Y(e) {
			let t = n(e);
			return t ? new Date(t).toLocaleDateString() : "—";
		}
		function X(e) {
			let t = n(e);
			return t ? new Date(t) < /* @__PURE__ */ new Date() : !1;
		}
		function Z(e) {
			let t = e.access_urls?.[0];
			if (!t) return;
			let n = r(t);
			n && window.open(n, "_blank", "noopener,noreferrer");
		}
		return x(() => K(!0)), (e, t) => (S(), m("section", O, [
			t[9] ||= h("header", { class: "shared-with-me__head" }, [h("h1", {
				id: "shared-with-me-heading",
				class: "shared-with-me__title"
			}, "Shared with me"), h("p", { class: "shared-with-me__subtitle" }, " Libraries shared with you by other users. ")], -1),
			_(c, {
				links: E(l)["shared-with-me"].links,
				details: E(l)["shared-with-me"].details
			}, {
				default: D(() => [...t[1] ||= [
					g(" Libraries other people have shared with you. Each card shows the owner, the server the library lives on, and whether you have ", -1),
					h("strong", null, "read-only", -1),
					g(" or ", -1),
					h("strong", null, "read and write", -1),
					g(" access. Only currently-active shares appear here. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			W.value ? (S(), m("div", k, [_(o, {
				variant: "text",
				lines: 6
			})])) : G.value ? (S(), f(s, {
				key: 1,
				icon: "alert",
				title: V,
				description: G.value && G.value !== V ? G.value : void 0
			}, {
				actions: D(() => [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => K(!0)
				}, {
					default: D(() => [...t[2] ||= [g(" Retry ", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : U.value.length === 0 ? (S(), f(s, {
				key: 2,
				icon: "bookmark",
				title: "No shared libraries",
				description: "Libraries shared with you will appear here."
			})) : (S(), m("div", A, [(S(!0), m(d, null, w(U.value, (e) => (S(), m("article", {
				key: e.share_id,
				class: b(["share-card", { "share-card--expired": X(e.expires_at) }])
			}, [
				h("div", j, [h("h2", M, T(e.library_name), 1), h("div", N, [_(i, { tone: q(e.permission_level) }, {
					default: D(() => [g(T(J(e.permission_level)), 1)]),
					_: 2
				}, 1032, ["tone"]), X(e.expires_at) ? (S(), f(i, {
					key: 0,
					tone: "error"
				}, {
					default: D(() => [...t[3] ||= [g("Expired", -1)]]),
					_: 1
				})) : p("", !0)])]),
				h("div", P, [h("dl", F, [
					h("div", I, [t[4] ||= h("dt", null, "Server", -1), h("dd", null, T(e.server_name), 1)]),
					h("div", L, [t[5] ||= h("dt", null, "Shared by", -1), h("dd", null, T(e.owner_name), 1)]),
					h("div", R, [t[6] ||= h("dt", null, "Received", -1), h("dd", null, T(Y(e.created_at)), 1)]),
					h("div", z, [t[7] ||= h("dt", null, "Expires", -1), h("dd", null, T(e.expires_at === null ? "Never" : Y(e.expires_at)), 1)])
				])]),
				h("div", B, [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "list",
					disabled: !e.access_urls?.length,
					title: e.access_urls?.length ? `Open ${e.server_name} at ${e.access_urls[0]}` : "This server has not reported a reachable URL yet",
					"aria-label": `Open ${e.server_name}`,
					onClick: (t) => Z(e)
				}, {
					default: D(() => [...t[8] ||= [g(" Open Server ", -1)]]),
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
}), [["__scopeId", "data-v-3e77b1f3"]]);
export { H as default };

//# sourceMappingURL=SharedWithMePage-Dx8tmdbK.js.map