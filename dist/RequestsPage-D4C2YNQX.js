import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeClass as ee, onMounted as te, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, withCtx as m } from "vue";
import { i as h } from "./client-zzAxaS7L.js";
import { t as g } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-B2uk8Cbg.js";
import { t as ne } from "./useSequencedFetch-CL2OpUsD.js";
import { t as v } from "./Badge-CU4oiu5A.js";
import { t as y } from "./Button-CvISsL1K.js";
import { t as b } from "./Skeleton-BYvmo4Wh.js";
import { t as x } from "./EmptyState-C0b6xKuh.js";
import { t as S } from "./PageHint-CisNonli.js";
import { t as C } from "./Modal-BIBLHPXk.js";
import { t as w } from "./Input-1uw4l44n.js";
import { r as T } from "./listbox-CDmE1tAs.js";
import { t as E } from "./helpLinks-CN9XVFOD.js";
import { t as D } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var re = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, ie = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], ae = ["id", "aria-labelledby"], oe = {
	key: 0,
	class: "requests__skel"
}, se = {
	key: 3,
	class: "requests__content"
}, ce = {
	key: 0,
	class: "requests__cap-note",
	role: "status"
}, le = { class: "requests__table-wrap" }, ue = {
	class: "requests__table",
	"aria-label": "Content requests"
}, de = { class: "requests__title-cell" }, et = { class: "requests__title-text" }, tt = {
	key: 0,
	class: "requests__episode"
}, O = { key: 0 }, k = { class: "requests__tmdb" }, A = { class: "requests__date" }, j = { class: "requests__actions" }, M = {
	key: 2,
	class: "requests__action-note"
}, N = { class: "requests__deny-text" }, P = "Couldn’t load requests", F = 100, I = /*#__PURE__*/ D(/* @__PURE__ */ s({
	__name: "RequestsPage",
	props: { client: {} },
	setup(s) {
		let D = c("phlixConfig", null), I = s.client ?? h, L = g(), R = [{
			id: "pending",
			label: "Pending"
		}, {
			id: "available",
			label: "Available"
		}], z = u([]), B = u(!0), V = u(null), H = u("pending"), U = u(/* @__PURE__ */ new Set()), W = u(null), nt = ne(), G = u(null), K = u("");
		function rt(e) {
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
		let q = u(!1), J = u(0);
		function Y(e) {
			let t = Date.parse(String(e.created_at ?? ""));
			return Number.isFinite(t) ? t : 0;
		}
		async function X(e) {
			B.value = !0, V.value = null, await nt.run(() => I.get("/api/v1/admin/requests", { status: e }), {
				apply: (e) => {
					let t = e.requests || [];
					J.value = t.length, q.value = t.length > F, z.value = t.slice().sort((e, t) => Y(t) - Y(e)).slice(0, F).map(rt);
				},
				fail: (e) => {
					V.value = _(e, P, D?.locale), L.error(V.value);
				},
				settle: () => {
					B.value = !1;
				}
			});
		}
		async function it(e) {
			if (!U.value.has(e)) {
				U.value = /* @__PURE__ */ new Set([...U.value, e]);
				try {
					await I.post(`/api/v1/admin/requests/${e}/approve`), L.success("Request approved."), await X(H.value);
				} catch (e) {
					L.error(_(e, "Couldn’t approve request.", D?.locale));
				} finally {
					U.value = new Set([...U.value].filter((t) => t !== e));
				}
			}
		}
		async function at(e, t = "") {
			if (!U.value.has(e)) {
				U.value = /* @__PURE__ */ new Set([...U.value, e]);
				try {
					let n = t.trim() === "" ? {} : { reason: t };
					await I.post(`/api/v1/admin/requests/${e}/deny`, n), L.success("Request denied."), await X(H.value);
				} catch (e) {
					L.error(_(e, "Couldn’t deny request.", D?.locale));
				} finally {
					U.value = new Set([...U.value].filter((t) => t !== e));
				}
			}
		}
		function Z() {
			G.value = null, K.value = "";
		}
		function Q(e) {
			e || Z();
		}
		function ot() {
			let e = G.value;
			if (!e) return;
			let t = K.value;
			Z(), at(e.id, t);
		}
		function $(e) {
			H.value = e, X(e);
		}
		function st(e) {
			let t = R.findIndex((e) => e.id === H.value), n = R.map((e) => ({
				value: e.id,
				label: e.label
			})), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = T(n, t, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = T(n, t, -1);
					break;
				case "Home":
					r = T(n, -1, 1);
					break;
				case "End":
					r = T(n, 0, -1);
					break;
				default: return;
			}
			r >= 0 && r !== t && (e.preventDefault(), $(R[r].id), function(e) {
				W.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(r));
		}
		return te(() => void X(H.value)), (s, c) => (l(), r("section", re, [
			o(S, {
				links: p(E).requests.links,
				details: p(E).requests.details,
				title: "Request queue"
			}, {
				default: m(() => [...c[2] ||= [a(" Review and act on content requests from your users. ", -1)]]),
				_: 1
			}, 8, ["links", "details"]),
			i("div", {
				ref_key: "tablistEl",
				ref: W,
				class: "requests__tabs",
				role: "tablist",
				"aria-label": "Request status filter",
				onKeydown: st
			}, [(l(), r(e, null, d(R, (e) => i("button", {
				id: `requests-tab-${e.id}`,
				key: e.id,
				type: "button",
				role: "tab",
				class: ee(["requests__tab", { "requests__tab--active": H.value === e.id }]),
				"aria-selected": H.value === e.id,
				"aria-controls": H.value === e.id ? `requests-panel-${e.id}` : void 0,
				tabindex: H.value === e.id ? 0 : -1,
				onClick: (t) => $(e.id)
			}, f(e.label), 11, ie)), 64))], 544),
			i("div", {
				id: `requests-panel-${H.value}`,
				class: "requests__panel",
				role: "tabpanel",
				"aria-labelledby": `requests-tab-${H.value}`,
				tabindex: "0"
			}, [B.value ? (l(), r("div", oe, [o(b, {
				variant: "text",
				lines: 8
			})])) : V.value ? (l(), t(x, {
				key: 1,
				icon: "alert",
				title: P,
				description: V.value && V.value !== P ? V.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [o(y, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[0] ||= (e) => X(H.value)
				}, {
					default: m(() => [...c[3] ||= [a("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : z.value.length === 0 ? (l(), t(x, {
				key: 2,
				icon: "list",
				title: "No requests",
				description: "No requests found for this status."
			})) : (l(), r("div", se, [q.value ? (l(), r("p", ce, " Showing the newest " + f(F) + " of " + f(J.value) + " requests. Older requests are hidden until the queue endpoint supports paging. ", 1)) : n("", !0), i("div", le, [i("table", ue, [c[6] ||= i("thead", null, [i("tr", null, [
				i("th", { scope: "col" }, "Title"),
				i("th", { scope: "col" }, "Type"),
				i("th", { scope: "col" }, "TMDB ID"),
				i("th", { scope: "col" }, "Submitted"),
				i("th", { scope: "col" }, "Status"),
				i("th", { scope: "col" }, "Actions")
			])], -1), i("tbody", null, [(l(!0), r(e, null, d(z.value, (e) => {
				var s;
				return l(), r("tr", { key: e.id }, [
					i("td", de, [i("span", et, f(e.title), 1), e.type === "series" && e.season !== null ? (l(), r("span", tt, [a(" S" + f(e.season), 1), e.episode === null ? n("", !0) : (l(), r("span", O, "E" + f(e.episode), 1))])) : n("", !0)]),
					i("td", null, [o(v, { tone: e.type === "movie" ? "neutral" : "info" }, {
						default: m(() => [a(f(e.type === "movie" ? "Movie" : "Series"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					i("td", k, f(e.tmdb_id), 1),
					i("td", A, f((s = e.created_at) ? new Date(s).toLocaleString() : "—"), 1),
					i("td", null, [o(v, { tone: e.status === "pending" ? "warning" : e.status === "available" ? "success" : e.status === "approved" ? "info" : "error" }, {
						default: m(() => [a(f(e.status), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					i("td", j, [
						H.value === "pending" ? (l(), t(y, {
							key: 0,
							variant: "solid",
							size: "sm",
							"left-icon": "check",
							loading: U.value.has(e.id),
							disabled: U.value.has(e.id),
							onClick: (t) => it(e.id)
						}, {
							default: m(() => [...c[4] ||= [a(" Approve ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"disabled",
							"onClick"
						])) : n("", !0),
						H.value === "pending" ? (l(), t(y, {
							key: 1,
							variant: "ghost",
							size: "sm",
							"left-icon": "x",
							loading: U.value.has(e.id),
							disabled: U.value.has(e.id),
							class: "requests__deny-btn",
							onClick: (t) => function(e) {
								G.value = e, K.value = "";
							}(e)
						}, {
							default: m(() => [...c[5] ||= [a(" Deny ", -1)]]),
							_: 1
						}, 8, [
							"loading",
							"disabled",
							"onClick"
						])) : n("", !0),
						H.value === "available" ? (l(), r("span", M, "—")) : n("", !0)
					])
				]);
			}), 128))])])])]))], 8, ae),
			o(C, {
				"model-value": G.value !== null,
				title: "Deny request",
				size: "sm",
				"onUpdate:modelValue": Q
			}, {
				footer: m(() => [o(y, {
					variant: "ghost",
					size: "sm",
					onClick: Z
				}, {
					default: m(() => [...c[10] ||= [a("Cancel", -1)]]),
					_: 1
				}), o(y, {
					variant: "danger",
					size: "sm",
					onClick: ot
				}, {
					default: m(() => [...c[11] ||= [a("Deny", -1)]]),
					_: 1
				})]),
				default: m(() => [i("p", N, [
					c[8] ||= a(" Deny ", -1),
					i("strong", null, f(G.value?.title), 1),
					G.value?.type === "series" && G.value?.season !== null ? (l(), r(e, { key: 0 }, [
						a(" (S" + f(G.value?.season), 1),
						G.value?.episode === null ? n("", !0) : (l(), r(e, { key: 0 }, [a("E" + f(G.value?.episode), 1)], 64)),
						c[7] ||= a(") ", -1)
					], 64)) : n("", !0),
					c[9] ||= a(" ? ", -1)
				]), o(w, {
					modelValue: K.value,
					"onUpdate:modelValue": c[1] ||= (e) => K.value = e,
					label: "Rejection reason (optional)",
					placeholder: "Shared with the requester"
				}, null, 8, ["modelValue"])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-6743ae4b"]]);
export { I as default };

//# sourceMappingURL=RequestsPage-D4C2YNQX.js.map