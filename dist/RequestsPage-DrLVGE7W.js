import { i as e } from "./client-DL2E_ucP.js";
import { t } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-D0_rwBI2.js";
import { t as r } from "./useSequencedFetch-0ec7MUMi.js";
import { t as i } from "./Badge-DRRm3QkH.js";
import { t as a } from "./Button-DMfACk-K.js";
import { t as o } from "./Skeleton-BPq_27c4.js";
import { t as s } from "./EmptyState-CIhLkd7d.js";
import { t as c } from "./PageHint-BSOH9HyF.js";
import { t as l } from "./Modal-CE1cABoW.js";
import { t as u } from "./Input-CvGkZVr6.js";
import { n as d } from "./listbox-Dr6NFVBJ.js";
import { t as f } from "./helpLinks-Bdocw1Yg.js";
import { f as p } from "./messages-BXx_KK2R.js";
import { Fragment as m, createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, inject as S, normalizeClass as C, onMounted as w, openBlock as T, ref as E, renderList as D, toDisplayString as O, unref as k, withCtx as A } from "vue";
// src/pages/admin/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var j = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, ee = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], te = ["id", "aria-labelledby"], ne = {
	key: 0,
	class: "requests__skel"
}, re = {
	key: 3,
	class: "requests__content"
}, ie = { class: "requests__table-wrap" }, ae = {
	class: "requests__table",
	"aria-label": "Content requests"
}, oe = { class: "requests__title-cell" }, se = { class: "requests__title-text" }, ce = {
	key: 0,
	class: "requests__episode"
}, M = { key: 0 }, N = { class: "requests__tmdb" }, P = { class: "requests__date" }, F = { class: "requests__actions" }, I = {
	key: 2,
	class: "requests__action-note"
}, L = { class: "requests__deny-text" }, R = "Couldn’t load requests", z = /*#__PURE__*/ p(/* @__PURE__ */ x({
	__name: "RequestsPage",
	props: { client: {} },
	setup(p) {
		let x = S("phlixConfig", null), z = p.client ?? e, B = t(), V = [{
			id: "pending",
			label: "Pending"
		}, {
			id: "available",
			label: "Available"
		}], H = E([]), U = E(!0), W = E(null), G = E("pending"), K = E(/* @__PURE__ */ new Set()), q = E(null), le = r(), J = E(null), Y = E("");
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
					W.value = n(e, R, x?.locale), B.error(W.value);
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
					B.error(n(e, "Couldn’t approve request.", x?.locale));
				} finally {
					K.value = new Set([...K.value].filter((t) => t !== e));
				}
			}
		}
		async function fe(e, t = "") {
			if (!K.value.has(e)) {
				K.value = /* @__PURE__ */ new Set([...K.value, e]);
				try {
					let n = t.trim() === "" ? {} : { reason: t };
					await z.post(`/api/v1/admin/requests/${e}/deny`, n), B.success("Request denied."), await X(G.value);
				} catch (e) {
					B.error(n(e, "Couldn’t deny request.", x?.locale));
				} finally {
					K.value = new Set([...K.value].filter((t) => t !== e));
				}
			}
		}
		function pe(e) {
			J.value = e, Y.value = "";
		}
		function Z() {
			J.value = null, Y.value = "";
		}
		function me(e) {
			e || Z();
		}
		function Q() {
			let e = J.value;
			if (!e) return;
			let t = Y.value;
			Z(), fe(e.id, t);
		}
		function $(e) {
			G.value = e, X(e);
		}
		function he(e) {
			q.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
		}
		function ge(e) {
			let t = V.findIndex((e) => e.id === G.value), n = V.map((e) => ({
				value: e.id,
				label: e.label
			})), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = d(n, t, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = d(n, t, -1);
					break;
				case "Home":
					r = d(n, -1, 1);
					break;
				case "End":
					r = d(n, 0, -1);
					break;
				default: return;
			}
			r >= 0 && r !== t && (e.preventDefault(), $(V[r].id), he(r));
		}
		function _e(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		function ve(e) {
			return e === "movie" ? "Movie" : "Series";
		}
		function ye(e) {
			return e === "movie" ? "neutral" : "info";
		}
		return w(() => void X(G.value)), (e, t) => (T(), _("section", j, [
			b(c, {
				links: k(f).requests.links,
				details: k(f).requests.details,
				title: "Request queue"
			}, {
				default: A(() => [...t[2] ||= [y(" Review and act on content requests from your users. ", -1)]]),
				_: 1
			}, 8, ["links", "details"]),
			v("div", {
				ref_key: "tablistEl",
				ref: q,
				class: "requests__tabs",
				role: "tablist",
				"aria-label": "Request status filter",
				onKeydown: ge
			}, [(T(), _(m, null, D(V, (e) => v("button", {
				id: `requests-tab-${e.id}`,
				key: e.id,
				type: "button",
				role: "tab",
				class: C(["requests__tab", { "requests__tab--active": G.value === e.id }]),
				"aria-selected": G.value === e.id,
				"aria-controls": G.value === e.id ? `requests-panel-${e.id}` : void 0,
				tabindex: G.value === e.id ? 0 : -1,
				onClick: (t) => $(e.id)
			}, O(e.label), 11, ee)), 64))], 544),
			v("div", {
				id: `requests-panel-${G.value}`,
				class: "requests__panel",
				role: "tabpanel",
				"aria-labelledby": `requests-tab-${G.value}`,
				tabindex: "0"
			}, [U.value ? (T(), _("div", ne, [b(o, {
				variant: "text",
				lines: 8
			})])) : W.value ? (T(), h(s, {
				key: 1,
				icon: "alert",
				title: R,
				description: W.value && W.value !== R ? W.value : void 0
			}, {
				actions: A(() => [b(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => X(G.value)
				}, {
					default: A(() => [...t[3] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (T(), h(s, {
				key: 2,
				icon: "list",
				title: "No requests",
				description: "No requests found for this status."
			})) : (T(), _("div", re, [v("div", ie, [v("table", ae, [t[6] ||= v("thead", null, [v("tr", null, [
				v("th", { scope: "col" }, "Title"),
				v("th", { scope: "col" }, "Type"),
				v("th", { scope: "col" }, "TMDB ID"),
				v("th", { scope: "col" }, "Submitted"),
				v("th", { scope: "col" }, "Status"),
				v("th", { scope: "col" }, "Actions")
			])], -1), v("tbody", null, [(T(!0), _(m, null, D(H.value, (e) => (T(), _("tr", { key: e.id }, [
				v("td", oe, [v("span", se, O(e.title), 1), e.type === "series" && e.season !== null ? (T(), _("span", ce, [y(" S" + O(e.season), 1), e.episode === null ? g("", !0) : (T(), _("span", M, "E" + O(e.episode), 1))])) : g("", !0)]),
				v("td", null, [b(i, { tone: ye(e.type) }, {
					default: A(() => [y(O(ve(e.type)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				v("td", N, O(e.tmdb_id), 1),
				v("td", P, O(_e(e.created_at)), 1),
				v("td", null, [b(i, { tone: e.status === "pending" ? "warning" : e.status === "available" ? "success" : e.status === "approved" ? "info" : "error" }, {
					default: A(() => [y(O(e.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				v("td", F, [
					G.value === "pending" ? (T(), h(a, {
						key: 0,
						variant: "solid",
						size: "sm",
						"left-icon": "check",
						loading: K.value.has(e.id),
						disabled: K.value.has(e.id),
						onClick: (t) => de(e.id)
					}, {
						default: A(() => [...t[4] ||= [y(" Approve ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"onClick"
					])) : g("", !0),
					G.value === "pending" ? (T(), h(a, {
						key: 1,
						variant: "ghost",
						size: "sm",
						"left-icon": "x",
						loading: K.value.has(e.id),
						disabled: K.value.has(e.id),
						class: "requests__deny-btn",
						onClick: (t) => pe(e)
					}, {
						default: A(() => [...t[5] ||= [y(" Deny ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"onClick"
					])) : g("", !0),
					G.value === "available" ? (T(), _("span", I, "—")) : g("", !0)
				])
			]))), 128))])])])]))], 8, te),
			b(l, {
				"model-value": J.value !== null,
				title: "Deny request",
				size: "sm",
				"onUpdate:modelValue": me
			}, {
				footer: A(() => [b(a, {
					variant: "ghost",
					size: "sm",
					onClick: Z
				}, {
					default: A(() => [...t[10] ||= [y("Cancel", -1)]]),
					_: 1
				}), b(a, {
					variant: "danger",
					size: "sm",
					onClick: Q
				}, {
					default: A(() => [...t[11] ||= [y("Deny", -1)]]),
					_: 1
				})]),
				default: A(() => [v("p", L, [
					t[8] ||= y(" Deny ", -1),
					v("strong", null, O(J.value?.title), 1),
					J.value?.type === "series" && J.value?.season !== null ? (T(), _(m, { key: 0 }, [
						y(" (S" + O(J.value?.season), 1),
						J.value?.episode === null ? g("", !0) : (T(), _(m, { key: 0 }, [y("E" + O(J.value?.episode), 1)], 64)),
						t[7] ||= y(") ", -1)
					], 64)) : g("", !0),
					t[9] ||= y(" ? ", -1)
				]), b(u, {
					modelValue: Y.value,
					"onUpdate:modelValue": t[1] ||= (e) => Y.value = e,
					label: "Rejection reason (optional)",
					placeholder: "Shared with the requester"
				}, null, 8, ["modelValue"])]),
				_: 1
			}, 8, ["model-value"])
		]));
	}
}), [["__scopeId", "data-v-cb11f114"]]);
export { z as default };

//# sourceMappingURL=RequestsPage-DrLVGE7W.js.map