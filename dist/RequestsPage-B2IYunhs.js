import { F as e, i as t } from "./client-BWfrGOLT.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { t as r } from "./useSequencedFetch-0ec7MUMi.js";
import { t as i } from "./Badge-DFbUExY4.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./Skeleton-D_aTkTGr.js";
import { t as s } from "./EmptyState-Cz57Fqfn.js";
import { t as c } from "./PageHint-7S_d7nxC.js";
import { t as l } from "./Modal-DLTjSKBY.js";
import { t as u } from "./Input-CyGbtfIJ.js";
import { n as d } from "./listbox-Dr6NFVBJ.js";
import { t as f } from "./helpLinks-3xhEuW25.js";
import { f as p } from "./messages-Ca6dwCDv.js";
import { Fragment as m, createBlock as h, createCommentVNode as g, createElementBlock as _, createElementVNode as v, createTextVNode as y, createVNode as b, defineComponent as x, normalizeClass as S, onMounted as C, openBlock as w, ref as T, renderList as E, toDisplayString as D, unref as O, withCtx as k } from "vue";
// src/pages/admin/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var A = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, j = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], ee = ["id", "aria-labelledby"], te = {
	key: 0,
	class: "requests__skel"
}, ne = {
	key: 3,
	class: "requests__content"
}, re = { class: "requests__table-wrap" }, ie = {
	class: "requests__table",
	"aria-label": "Content requests"
}, ae = { class: "requests__title-cell" }, M = { class: "requests__title-text" }, N = {
	key: 0,
	class: "requests__episode"
}, P = { key: 0 }, F = { class: "requests__tmdb" }, I = { class: "requests__date" }, L = { class: "requests__actions" }, R = {
	key: 2,
	class: "requests__action-note"
}, z = { class: "requests__deny-text" }, B = /*#__PURE__*/ p(/* @__PURE__ */ x({
	__name: "RequestsPage",
	props: { client: {} },
	setup(p) {
		let x = p.client ?? t, B = n(), V = [{
			id: "pending",
			label: "Pending"
		}, {
			id: "available",
			label: "Available"
		}], H = T([]), U = T(!0), W = T(null), G = T("pending"), K = T(/* @__PURE__ */ new Set()), q = T(null), oe = r(), J = T(null), Y = T("");
		function se(e) {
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
		async function X(t) {
			U.value = !0, W.value = null, await oe.run(() => x.get("/api/v1/admin/requests", { status: t }), {
				apply: (e) => {
					H.value = (e.requests || []).map(se);
				},
				fail: (t) => {
					W.value = e(t, "Failed to load requests."), B.error(W.value);
				},
				settle: () => {
					U.value = !1;
				}
			});
		}
		async function ce(t) {
			if (!K.value.has(t)) {
				K.value = /* @__PURE__ */ new Set([...K.value, t]);
				try {
					await x.post(`/api/v1/admin/requests/${t}/approve`), B.success("Request approved."), await X(G.value);
				} catch (t) {
					B.error(e(t, "Failed to approve request."));
				} finally {
					K.value = new Set([...K.value].filter((e) => e !== t));
				}
			}
		}
		async function le(t, n = "") {
			if (!K.value.has(t)) {
				K.value = /* @__PURE__ */ new Set([...K.value, t]);
				try {
					let e = n.trim() === "" ? {} : { reason: n };
					await x.post(`/api/v1/admin/requests/${t}/deny`, e), B.success("Request denied."), await X(G.value);
				} catch (t) {
					B.error(e(t, "Failed to deny request."));
				} finally {
					K.value = new Set([...K.value].filter((e) => e !== t));
				}
			}
		}
		function ue(e) {
			J.value = e, Y.value = "";
		}
		function Z() {
			J.value = null, Y.value = "";
		}
		function Q(e) {
			e || Z();
		}
		function de() {
			let e = J.value;
			if (!e) return;
			let t = Y.value;
			Z(), le(e.id, t);
		}
		function $(e) {
			G.value = e, X(e);
		}
		function fe(e) {
			q.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
		}
		function pe(e) {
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
			r >= 0 && r !== t && (e.preventDefault(), $(V[r].id), fe(r));
		}
		function me(e) {
			return e ? new Date(e).toLocaleString() : "—";
		}
		function he(e) {
			return e === "movie" ? "Movie" : "Series";
		}
		function ge(e) {
			return e === "movie" ? "neutral" : "info";
		}
		return C(() => void X(G.value)), (e, t) => (w(), _("section", A, [
			b(c, {
				links: O(f).requests.links,
				details: O(f).requests.details,
				title: "Request Queue"
			}, {
				default: k(() => [...t[2] ||= [y(" Review and act on content requests from your users. ", -1)]]),
				_: 1
			}, 8, ["links", "details"]),
			v("div", {
				ref_key: "tablistEl",
				ref: q,
				class: "requests__tabs",
				role: "tablist",
				"aria-label": "Request status filter",
				onKeydown: pe
			}, [(w(), _(m, null, E(V, (e) => v("button", {
				id: `requests-tab-${e.id}`,
				key: e.id,
				type: "button",
				role: "tab",
				class: S(["requests__tab", { "requests__tab--active": G.value === e.id }]),
				"aria-selected": G.value === e.id,
				"aria-controls": G.value === e.id ? `requests-panel-${e.id}` : void 0,
				tabindex: G.value === e.id ? 0 : -1,
				onClick: (t) => $(e.id)
			}, D(e.label), 11, j)), 64))], 544),
			v("div", {
				id: `requests-panel-${G.value}`,
				class: "requests__panel",
				role: "tabpanel",
				"aria-labelledby": `requests-tab-${G.value}`,
				tabindex: "0"
			}, [U.value ? (w(), _("div", te, [b(o, {
				variant: "text",
				lines: 8
			})])) : W.value ? (w(), h(s, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load requests",
				description: W.value
			}, {
				actions: k(() => [b(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[0] ||= (e) => X(G.value)
				}, {
					default: k(() => [...t[3] ||= [y("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : H.value.length === 0 ? (w(), h(s, {
				key: 2,
				icon: "list",
				title: "No requests",
				description: "No requests found for this status."
			})) : (w(), _("div", ne, [v("div", re, [v("table", ie, [t[6] ||= v("thead", null, [v("tr", null, [
				v("th", { scope: "col" }, "Title"),
				v("th", { scope: "col" }, "Type"),
				v("th", { scope: "col" }, "TMDB ID"),
				v("th", { scope: "col" }, "Submitted"),
				v("th", { scope: "col" }, "Status"),
				v("th", { scope: "col" }, "Actions")
			])], -1), v("tbody", null, [(w(!0), _(m, null, E(H.value, (e) => (w(), _("tr", { key: e.id }, [
				v("td", ae, [v("span", M, D(e.title), 1), e.type === "series" && e.season !== null ? (w(), _("span", N, [y(" S" + D(e.season), 1), e.episode === null ? g("", !0) : (w(), _("span", P, "E" + D(e.episode), 1))])) : g("", !0)]),
				v("td", null, [b(i, { tone: ge(e.type) }, {
					default: k(() => [y(D(he(e.type)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				v("td", F, D(e.tmdb_id), 1),
				v("td", I, D(me(e.created_at)), 1),
				v("td", null, [b(i, { tone: e.status === "pending" ? "warning" : e.status === "available" ? "success" : e.status === "approved" ? "info" : "error" }, {
					default: k(() => [y(D(e.status), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				v("td", L, [
					G.value === "pending" ? (w(), h(a, {
						key: 0,
						variant: "solid",
						size: "sm",
						"left-icon": "check",
						loading: K.value.has(e.id),
						disabled: K.value.has(e.id),
						onClick: (t) => ce(e.id)
					}, {
						default: k(() => [...t[4] ||= [y(" Approve ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"onClick"
					])) : g("", !0),
					G.value === "pending" ? (w(), h(a, {
						key: 1,
						variant: "ghost",
						size: "sm",
						"left-icon": "x",
						loading: K.value.has(e.id),
						disabled: K.value.has(e.id),
						class: "requests__deny-btn",
						onClick: (t) => ue(e)
					}, {
						default: k(() => [...t[5] ||= [y(" Deny ", -1)]]),
						_: 1
					}, 8, [
						"loading",
						"disabled",
						"onClick"
					])) : g("", !0),
					G.value === "available" ? (w(), _("span", R, "—")) : g("", !0)
				])
			]))), 128))])])])]))], 8, ee),
			b(l, {
				"model-value": J.value !== null,
				title: "Deny request",
				size: "sm",
				"onUpdate:modelValue": Q
			}, {
				footer: k(() => [b(a, {
					variant: "ghost",
					size: "sm",
					onClick: Z
				}, {
					default: k(() => [...t[10] ||= [y("Cancel", -1)]]),
					_: 1
				}), b(a, {
					variant: "danger",
					size: "sm",
					onClick: de
				}, {
					default: k(() => [...t[11] ||= [y("Deny", -1)]]),
					_: 1
				})]),
				default: k(() => [v("p", z, [
					t[8] ||= y(" Deny ", -1),
					v("strong", null, D(J.value?.title), 1),
					J.value?.type === "series" && J.value?.season !== null ? (w(), _(m, { key: 0 }, [
						y(" (S" + D(J.value?.season), 1),
						J.value?.episode === null ? g("", !0) : (w(), _(m, { key: 0 }, [y("E" + D(J.value?.episode), 1)], 64)),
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
}), [["__scopeId", "data-v-f29e4f0b"]]);
export { B as default };

//# sourceMappingURL=RequestsPage-B2IYunhs.js.map