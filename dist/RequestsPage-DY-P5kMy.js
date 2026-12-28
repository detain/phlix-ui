import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeClass as l, onMounted as ee, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m, withCtx as h } from "vue";
import { i as g } from "./client-rwzPLkyt.js";
import { t as _ } from "./useToastStore-C-q9iRWV.js";
import { r as v } from "./wireErrors-45dNZS2d.js";
import { t as te } from "./useSequencedFetch-CL2OpUsD.js";
import { t as y } from "./Badge-u0QdzKlo.js";
import { t as b } from "./Button-n-RtX8oL.js";
import { t as x } from "./Skeleton-C0omMph1.js";
import { t as S } from "./EmptyState-DV5LJXhi.js";
import { t as C } from "./PageHint-DL2folj6.js";
import { t as w } from "./Modal-SGE3zlRf.js";
import { t as T } from "./Input-Dc0C1E8F.js";
import { n as E } from "./listbox-DGqPjnqk.js";
import { t as D } from "./helpLinks-CN9XVFOD.js";
import { f as O } from "./messages-CGC3Uf5_.js";
// src/pages/admin/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var ne = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, re = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], ie = ["id", "aria-labelledby"], ae = {
	key: 0,
	class: "requests__skel"
}, oe = {
	key: 3,
	class: "requests__content"
}, se = { class: "requests__table-wrap" }, ce = {
	class: "requests__table",
	"aria-label": "Content requests"
}, k = { class: "requests__title-cell" }, A = { class: "requests__title-text" }, j = {
	key: 0,
	class: "requests__episode"
}, M = { key: 0 }, N = { class: "requests__tmdb" }, P = { class: "requests__date" }, F = { class: "requests__actions" }, I = {
	key: 2,
	class: "requests__action-note"
}, L = { class: "requests__deny-text" }, R = "Couldn’t load requests", z = /*#__PURE__*/ O(/* @__PURE__ */ s({
	__name: "RequestsPage",
	props: { client: {} },
	setup(s) {
		let O = c("phlixConfig", null), z = s.client ?? g, B = _(), V = [{
			id: "pending",
			label: "Pending"
		}, {
			id: "available",
			label: "Available"
		}], H = d([]), U = d(!0), W = d(null), G = d("pending"), K = d(/* @__PURE__ */ new Set()), q = d(null), le = te(), J = d(null), Y = d("");
		function ue(e) {
			return {
				id: String(e.id ?? ""),
				user_id: String(e.user_id ?? ""),
				type: e.type === "movie" || e.type === "series" ? e.type : "movie",
				tmdb_id: typeof e.tmdb_id == "number" ? e.tmdb_id : 0,
				title: String(e.title ?? ""),
				poster_url: e.poster_url === null ? null : String(e.poster_url),
				season: e.season === null ? null : typeof e.season == "number" ? e.season : null,
				episode: e.episode === null ? null : typeof e.episode == "number" ? e.episode : null,
				status: e.status === "pending" || e.status === "approved" || e.status === "available" || e.status === "rejected" ? e.status : "pending",
				rejection_reason: e.rejection_reason === null ? null : String(e.rejection_reason),
				created_at: String(e.created_at ?? ""),
				updated_at: String(e.updated_at ?? "")
			};
		}
		async function X(e) {
			U.value = !0, W.value = null, await le.run(() => z.get("/api/v1/admin/requests", { status: e }), {
				apply: (e) => {
					H.value = (e.requests || []).map(ue);
				},
				fail: (e) => {
					W.value = v(e, R, O?.locale), B.error(W.value);
				},
				settle: () => {
					U.value = !1;
				}
			});
		}
		async function de(e) {
			if (!K.value.has(e)) {
				K.value = /* @__PURE__ */ new Set([...K.value, e]);
				try {
					await z.post(`/api/v1/admin/requests/${e}/approve`), B.success("Request approved."), await X(G.value);
				} catch (e) {
					B.error(v(e, "Couldn’t approve request.", O?.locale));
				} finally {
					K.value = new Set([...K.value].filter((t) => t !== e));
				}
			}
		}
		async function Z(e, t = "") {
			if (!K.value.has(e)) {
				K.value = /* @__PURE__ */ new Set([...K.value, e]);
				try {
					let n = t.trim() === "" ? {} : { reason: t };
					await z.post(`/api/v1/admin/requests/${e}/deny`, n), B.success("Request denied."), await X(G.value);
				} catch (e) {
					B.error(v(e, "Couldn’t deny request.", O?.locale));
				} finally {
					K.value = new Set([...K.value].filter((t) => t !== e));
				}
			}
		}
		function Q() {
			J.value = null, Y.value = "";
		}
		function et(e) {
			e || Q();
		}
		function tt() {
			let e = J.value;
			if (!e) return;
			let t = Y.value;
			Q(), Z(e.id, t);
		}
		function $(e) {
			G.value = e, X(e);
		}
		function nt(e) {
			let t = V.findIndex((e) => e.id === G.value), n = V.map((e) => ({
				value: e.id,
				label: e.label
			})), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = E(n, t, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = E(n, t, -1);
					break;
				case "Home":
					r = E(n, -1, 1);
					break;
				case "End":
					r = E(n, 0, -1);
					break;
				default: return;
			}
			r >= 0 && r !== t && (e.preventDefault(), $(V[r].id), function(e) {
				q.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(r));
		}
		return ee(() => void X(G.value)), (s, c) => (u(), r("section", ne, [
			o(C, {
				links: m(D).requests.links,
				details: m(D).requests.details,
				title: "Request queue"
			}, {
				default: h(() => [...c[2] ||= [a(" Review and act on content requests from your users. ", -1)]]),
				_: 1
			}, 8, ["links", "details"]),
			i("div", {
				ref_key: "tablistEl",
				ref: q,
				class: "requests__tabs",
				role: "tablist",
				"aria-label": "Request status filter",
				onKeydown: nt
			}, [(u(), r(e, null, f(V, (e) => i("button", {
				id: `requests-tab-${e.id}`,
				key: e.id,
				type: "button",
				role: "tab",
				class: l(["requests__tab", { "requests__tab--active": G.value === e.id }]),
				"aria-selected": G.value === e.id,
				"aria-controls": G.value === e.id ? `requests-panel-${e.id}` : void 0,
				tabindex: G.value === e.id ? 0 : -1,
				onClick: (t) => $(e.id)
			}, p(e.label), 11, re)), 64))], 544),
			i("div", {
				id: `requests-panel-${G.value}`,
				class: "requests__panel",
				role: "tabpanel",
				"aria-labelledby": `requests-tab-${G.value}`,
				tabindex: "0"
			}, [U.value ? (u(), r("div", ae, [o(x, {
				variant: "text",
				lines: 8
			})])) : W.value ? (u(), t(S, {
				key: 1,
				icon: "alert",
				title: R,
				description: W.value && W.value !== R ? W.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [o(b, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[0] ||= (e) => X(G.value)
				}, {
					default: h(() => [...c[3] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (u(), t(S, {
				key: 2,
				icon: "list",
				title: "No requests",
				description: "No requests found for this status."
			})) : (u(), r("div", oe, [i("div", se, [i("table", ce, [c[6] ||= i("thead", null, [i("tr", null, [
				i("th", { scope: "col" }, "Title"),
				i("th", { scope: "col" }, "Type"),
				i("th", { scope: "col" }, "TMDB ID"),
				i("th", { scope: "col" }, "Submitted"),
				i("th", { scope: "col" }, "Status"),
				i("th", { scope: "col" }, "Actions")
			])], -1), i("tbody", null, [(u(!0), r(e, null, f(H.value, (e) => {
				var s;
				return u(), r("tr", { key: e.id }, [
					i("td", k, [i("span", A, p(e.title), 1), e.type === "series" && e.season !== null ? (u(), r("span", j, [a(" S" + p(e.season), 1), e.episode === null ? n("", !0) : (u(), r("span", M, "E" + p(e.episode), 1))])) : n("", !0)]),
					i("td", null, [o(y, { tone: e.type === "movie" ? "neutral" : "info" }, {
						default: h(() => [a(p(e.type === "movie" ? "Movie" : "Series"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					i("td", N, p(e.tmdb_id), 1),
					i("td", P, p((s = e.created_at) ? new Date(s).toLocaleString() : "—"), 1),
					i("td", null, [o(y, { tone: e.status === "pending" ? "warning" : e.status === "available" ? "success" : e.status === "approved" ? "info" : "error" }, {
						default: h(() => [a(p(e.status), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					i("td", F, [
						G.value === "pending" ? (u(), t(b, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "check",
							loading: K.value.has(e.id),
							disabled: K.value.has(e.id),
							onClick: (t) => de(e.id)
						}, {
							default: h(() => [...c[4] ||= [a(" Approve ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"disabled",
							"onClick"
						])) : n("", !0),
						G.value === "pending" ? (u(), t(b, {
							key: 1,
							variant: "ghost",
							size: "sm",
							"left-icon": "x",
							loading: K.value.has(e.id),
							disabled: K.value.has(e.id),
							class: "requests__deny-btn",
							onClick: (t) => function(e) {
								J.value = e, Y.value = "";
							}(e)
						}, {
							default: h(() => [...c[5] ||= [a(" Deny ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"disabled",
							"onClick"
						])) : n("", !0),
						G.value === "available" ? (u(), r("span", I, "—")) : n("", !0)
					])
				]);
			}), 128))])])])]))], 8, ie),
			o(w, {
				"model-value": J.value !== null,
				title: "Deny request",
				size: "sm",
				"onUpdate:modelValue": et
			}, {
				footer: h(() => [o(b, {
					variant: "ghost",
					size: "sm",
					onClick: Q
				}, {
					default: h(() => [...c[10] ||= [a("Cancel", -1)]]),
					_: 1
				}), o(b, {
					variant: "danger",
					size: "sm",
					onClick: tt
				}, {
					default: h(() => [...c[11] ||= [a("Deny", -1)]]),
					_: 1
				})]),
				default: h(() => [i("p", L, [
					c[8] ||= a(" Deny ", -1),
					i("strong", null, p(J.value?.title), 1),
					J.value?.type === "series" && J.value?.season !== null ? (u(), r(e, { key: 0 }, [
						a(" (S" + p(J.value?.season), 1),
						J.value?.episode === null ? n("", !0) : (u(), r(e, { key: 0 }, [a("E" + p(J.value?.episode), 1)], 64)),
						c[7] ||= a(") ", -1)
					], 64)) : n("", !0),
					c[9] ||= a(" ? ", -1)
				]), o(T, {
					modelValue: Y.value,
					"onUpdate:modelValue": c[1] ||= (e) => Y.value = e,
					label: "Rejection reason (optional)",
					placeholder: "Shared with the requester"
				}, null, 8, ["modelValue"])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-4f774b59"]]);
export { z as default };

//# sourceMappingURL=RequestsPage-DY-P5kMy.js.map