import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeClass as l, onMounted as u, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as h, withCtx as g } from "vue";
import { i as _ } from "./client-xVUBlPak.js";
import { r as v } from "./wireErrors-DSe3aD-u.js";
import { t as y } from "./normalize-C0eYP52c.js";
import { t as b } from "./safeHref-DBJvnC9v.js";
import { t as x } from "./Badge-CU4oiu5A.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./Skeleton-BYvmo4Wh.js";
import { t as w } from "./EmptyState-C6OX1yXY.js";
import { t as T } from "./PageHint-BoDezRPV.js";
import { t as E } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as D } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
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
}, j = { class: "share-card__header" }, M = { class: "share-card__library" }, N = { class: "share-card__badges" }, P = { class: "share-card__body" }, F = { class: "share-card__details" }, I = { class: "share-card__detail" }, L = { class: "share-card__detail" }, R = { class: "share-card__detail" }, z = { class: "share-card__detail" }, B = { class: "share-card__footer" }, V = "Couldn’t load shared libraries", H = /*#__PURE__*/ D(/* @__PURE__ */ s({
	__name: "SharedWithMePage",
	props: { client: {} },
	setup(s) {
		let D = c("phlixConfig", null), H = s.client ?? _, U = f([]), W = f(!0), G = f(null);
		async function K(e = !1) {
			e && (W.value = !0), G.value = null;
			try {
				let e = await H.get("/api/v1/me/shares");
				U.value = [...e.incoming || []].sort((e, t) => (t.created_at ?? 0) - (e.created_at ?? 0));
			} catch (e) {
				G.value = v(e, V, D?.locale);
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
			let t = y(e);
			return t ? new Date(t).toLocaleDateString() : "—";
		}
		function Y(e) {
			let t = y(e);
			return t ? new Date(t) < /* @__PURE__ */ new Date() : !1;
		}
		function X(e) {
			let t = e.access_urls?.[0];
			if (!t) return;
			let n = b(t);
			n && window.open(n, "_blank", "noopener,noreferrer");
		}
		return u(() => K(!0)), (s, c) => (d(), r("section", O, [
			c[9] ||= i("header", { class: "shared-with-me__head" }, [i("h1", {
				id: "shared-with-me-heading",
				class: "shared-with-me__title"
			}, "Shared with me"), i("p", { class: "shared-with-me__subtitle" }, " Libraries shared with you by other users. ")], -1),
			o(T, {
				links: h(E)["shared-with-me"].links,
				details: h(E)["shared-with-me"].details
			}, {
				default: g(() => [...c[1] ||= [
					a(" Libraries other people have shared with you. Each card shows the owner, the server the library lives on, and whether you have ", -1),
					i("strong", null, "read-only", -1),
					a(" or ", -1),
					i("strong", null, "read and write", -1),
					a(" access. Only currently-active shares appear here. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			W.value ? (d(), r("div", k, [o(C, {
				variant: "text",
				lines: 6
			})])) : G.value ? (d(), t(w, {
				key: 1,
				icon: "alert",
				title: V,
				description: G.value && G.value !== V ? G.value : void 0,
				role: "alert"
			}, {
				actions: g(() => [o(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[0] ||= (e) => K(!0)
				}, {
					default: g(() => [...c[2] ||= [a(" Retry ", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : U.value.length === 0 ? (d(), t(w, {
				key: 2,
				icon: "bookmark",
				title: "No shared libraries",
				description: "Libraries shared with you will appear here."
			})) : (d(), r("div", A, [(d(!0), r(e, null, p(U.value, (e) => (d(), r("article", {
				key: e.share_id,
				class: l(["share-card", { "share-card--expired": Y(e.expires_at) }])
			}, [
				i("div", j, [i("h2", M, m(e.library_name), 1), i("div", N, [o(x, { tone: q(e.permission_level) }, {
					default: g(() => [a(m(e.permission_level === "readwrite" ? "Read / Write" : "Read only"), 1)]),
					_: 2
				}, 1032, ["tone"]), Y(e.expires_at) ? (d(), t(x, {
					key: 0,
					tone: "error"
				}, {
					default: g(() => [...c[3] ||= [a("Expired", -1)]]),
					_: 1
				})) : n("", !0)])]),
				i("div", P, [i("dl", F, [
					i("div", I, [c[4] ||= i("dt", null, "Server", -1), i("dd", null, m(e.server_name), 1)]),
					i("div", L, [c[5] ||= i("dt", null, "Shared by", -1), i("dd", null, m(e.owner_name), 1)]),
					i("div", R, [c[6] ||= i("dt", null, "Received", -1), i("dd", null, m(J(e.created_at)), 1)]),
					i("div", z, [c[7] ||= i("dt", null, "Expires", -1), i("dd", null, m(e.expires_at === null ? "Never" : J(e.expires_at)), 1)])
				])]),
				i("div", B, [o(S, {
					variant: "solid",
					size: "sm",
					"left-icon": "list",
					disabled: !e.access_urls?.length,
					title: e.access_urls?.length ? `Open ${e.server_name} at ${e.access_urls[0]}` : "This server has not reported a reachable URL yet",
					"aria-label": `Open ${e.server_name}`,
					onClick: (t) => X(e)
				}, {
					default: g(() => [...c[8] ||= [a(" Open server ", -1)]]),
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
}), [["__scopeId", "data-v-a74f9581"]]);
export { H as default };

//# sourceMappingURL=SharedWithMePage-CiwHgRhN.js.map