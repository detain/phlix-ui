import { i as e } from "./client-WlRfSKmL.js";
import { r as t } from "./wireErrors-IWJvig7q.js";
import { t as n } from "./normalize-BFykafcz.js";
import { t as r } from "./safeHref-Be5nFpx7.js";
import { t as i } from "./Badge-Ig175Oq8.js";
import { t as a } from "./Button-BL2R8l_1.js";
import { t as o } from "./Skeleton-DZ88oZf2.js";
import { t as s } from "./EmptyState-Bb6NljWZ.js";
import { t as c } from "./PageHint-C5JRxIfZ.js";
import { t as l } from "./hubHelpLinks-BNMhK6oW.js";
import { f as u } from "./messages-DJWXoUr6.js";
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
}, j = { class: "share-card__header" }, M = { class: "share-card__library" }, N = { class: "share-card__badges" }, P = { class: "share-card__body" }, F = { class: "share-card__details" }, I = { class: "share-card__detail" }, L = { class: "share-card__detail" }, R = { class: "share-card__detail" }, z = { class: "share-card__detail" }, B = { class: "share-card__footer" }, V = /*#__PURE__*/ u(/* @__PURE__ */ v({
	__name: "SharedWithMePage",
	props: { client: {} },
	setup(u) {
		let v = y("phlixConfig", null), V = u.client ?? e, H = C([]), U = C(!0), W = C(null);
		async function G(e = !1) {
			e && (U.value = !0), W.value = null;
			try {
				let e = await V.get("/api/v1/me/shares");
				H.value = [...e.incoming || []].sort((e, t) => (t.created_at ?? 0) - (e.created_at ?? 0));
			} catch (e) {
				W.value = t(e, "Failed to load shared libraries.", v?.locale);
			} finally {
				e && (U.value = !1);
			}
		}
		function K(e) {
			switch (e) {
				case "read": return "info";
				case "readwrite": return "success";
				default: return "neutral";
			}
		}
		function q(e) {
			return e === "readwrite" ? "Read / Write" : "Read only";
		}
		function J(e) {
			let t = n(e);
			return t ? new Date(t).toLocaleDateString() : "—";
		}
		function Y(e) {
			let t = n(e);
			return t ? new Date(t) < /* @__PURE__ */ new Date() : !1;
		}
		function X(e) {
			let t = e.access_urls?.[0];
			if (!t) return;
			let n = r(t);
			n && window.open(n, "_blank", "noopener,noreferrer");
		}
		return x(() => G(!0)), (e, t) => (S(), m("section", O, [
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
			U.value ? (S(), m("div", k, [_(o, {
				variant: "text",
				lines: 6
			})])) : W.value ? (S(), f(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load shared libraries",
				description: W.value
			}, {
				actions: D(() => [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => G(!0)
				}, {
					default: D(() => [...t[2] ||= [g(" Retry ", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (S(), f(s, {
				key: 2,
				icon: "bookmark",
				title: "No shared libraries",
				description: "Libraries shared with you will appear here."
			})) : (S(), m("div", A, [(S(!0), m(d, null, w(H.value, (e) => (S(), m("article", {
				key: e.share_id,
				class: b(["share-card", { "share-card--expired": Y(e.expires_at) }])
			}, [
				h("div", j, [h("h2", M, T(e.library_name), 1), h("div", N, [_(i, { tone: K(e.permission_level) }, {
					default: D(() => [g(T(q(e.permission_level)), 1)]),
					_: 2
				}, 1032, ["tone"]), Y(e.expires_at) ? (S(), f(i, {
					key: 0,
					tone: "error"
				}, {
					default: D(() => [...t[3] ||= [g("Expired", -1)]]),
					_: 1
				})) : p("", !0)])]),
				h("div", P, [h("dl", F, [
					h("div", I, [t[4] ||= h("dt", null, "Server", -1), h("dd", null, T(e.server_name), 1)]),
					h("div", L, [t[5] ||= h("dt", null, "Shared by", -1), h("dd", null, T(e.owner_name), 1)]),
					h("div", R, [t[6] ||= h("dt", null, "Received", -1), h("dd", null, T(J(e.created_at)), 1)]),
					h("div", z, [t[7] ||= h("dt", null, "Expires", -1), h("dd", null, T(e.expires_at === null ? "Never" : J(e.expires_at)), 1)])
				])]),
				h("div", B, [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "list",
					disabled: !e.access_urls?.length,
					title: e.access_urls?.length ? `Open ${e.server_name} at ${e.access_urls[0]}` : "This server has not reported a reachable URL yet",
					"aria-label": `Open ${e.server_name}`,
					onClick: (t) => X(e)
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
}), [["__scopeId", "data-v-1b9b0584"]]);
export { V as default };

//# sourceMappingURL=SharedWithMePage-B5_Z7TuZ.js.map